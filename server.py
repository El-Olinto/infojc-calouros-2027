"""FastAPI server for Portal dos Calouros INFOJC 2027 (Render-ready)."""
import base64
import hashlib
import hmac
import json
import math
import os
import re
import secrets
import time
import unicodedata
from contextlib import asynccontextmanager
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, Field

import db

BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"


def _load_dotenv() -> None:
    env_path = BASE_DIR / ".env"
    if not env_path.exists():
        return
    for line in env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip())


_load_dotenv()

ADMIN_USER = os.getenv("ADMIN_USER", "comissao2027")
ADMIN_PASS = os.getenv("ADMIN_PASS", "")
ADMIN_PASS_HASH = os.getenv("ADMIN_PASS_HASH", "").strip()
_ADMIN_SALT = b"infojc-admin-v1"
_ADMIN_DEFAULT_HASH = "8a3876cc503fee2b04b94fe6ab41a46941af6d63abb70a73ff733492507ef0db"


def _admin_pass_ok(pw: str) -> bool:
    if ADMIN_PASS:
        return hmac.compare_digest(pw, ADMIN_PASS)
    dk = hashlib.pbkdf2_hmac("sha256", pw.encode("utf-8"), _ADMIN_SALT, 200000).hex()
    target_hash = ADMIN_PASS_HASH or _ADMIN_DEFAULT_HASH
    return hmac.compare_digest(dk, target_hash)


_LOGIN_FAILS: dict = {}
_GUESS_COUNT: dict = {}
_ARCADE_RATE: dict = {}
_GAME_SECRET_CACHE: list = []


def _client_ip(request) -> str:
    fwd = request.headers.get("x-forwarded-for", "")
    return (fwd.split(",")[0].strip() or (request.client.host if request.client else "?"))


def _check_arcade_rate(request: Request, action: str, limit: int, window_sec: int = 60) -> None:
    """Enforce a per-IP sliding-window rate limit for arcade endpoints."""
    ip = _client_ip(request)
    key = (action, ip)
    now = time.time()
    if len(_ARCADE_RATE) > 5000:
        _ARCADE_RATE.clear()
    hits = [t for t in _ARCADE_RATE.get(key, []) if now - t < window_sec]
    if len(hits) >= limit:
        raise HTTPException(status_code=429, detail="Muitas requisições. Aguarde um momento.")
    hits.append(now)
    _ARCADE_RATE[key] = hits


def _game_secret() -> bytes:
    if not _GAME_SECRET_CACHE:
        _GAME_SECRET_CACHE.append(db.get_or_create_secret("game_hmac_secret").encode())
    return _GAME_SECRET_CACHE[0]


def _gsign(payload: dict) -> str:
    import base64, json as _j
    b = base64.urlsafe_b64encode(_j.dumps(payload, separators=(",", ":")).encode()).decode()
    return b + "." + hmac.new(_game_secret(), b.encode(), hashlib.sha256).hexdigest()


def _gverify(tok: str):
    import base64, json as _j
    try:
        b, sig = (tok or "").split(".", 1)
        if not hmac.compare_digest(sig, hmac.new(_game_secret(), b.encode(), hashlib.sha256).hexdigest()):
            return None
        return _j.loads(base64.urlsafe_b64decode(b.encode()))
    except Exception:
        return None

SESSION_SECRET = os.getenv("SESSION_SECRET", secrets.token_hex(32))
COOKIE_NAME = "infojc_admin_session"
SESSION_TTL = 60 * 60 * 12  # 12h


PERSONALIDADES_CURSO = {
    "criativo_madrugada": {
        "title": "O(a) Criativo(a) da Madrugada",
        "short": "Criativo da Madrugada",
        "code": "ARQUÉTIPO 01 • MENTE NOTURNA",
        "tagline": "Transforma o caos em arte, mas briga com o próprio relógio.",
        "luz": "Sua imaginação enxerga beleza e soluções originais onde todo mundo só vê obrigação. Quando a inspiração bate, você produz algo único.",
        "sombra": "Procrastina esperando a 'vontade certa', começa 10 ideias com empolgação e abandona metade no caminho, além de bagunçar o próprio sono e rotina.",
        "conselho": "Não espere inspiração perfeita para agir: comece feio, mas comece cedo. Criatividade sem constância vira frustração.",
        "study": "Luz: enxerga soluções originais onde outros só veem obrigação. Sombra: procrastina esperando inspiração e acumula projetos inacabados.",
        "traits": ["Visão estética", "Originalidade", "Risco de procrastinação"],
        "accent": "#F8D872",
    },
    "resolvedor_bo": {
        "title": "O(a) Resolvedor(a) de B.O.",
        "short": "Resolvedor de B.O.",
        "code": "ARQUÉTIPO 02 • SANGUE FRIO",
        "tagline": "Brilha no incêndio, mas às vezes espera pegar fogo para agir.",
        "luz": "Quando todo mundo entra em pânico, sua mente esfria e encontra saída prática. Você transmite segurança nos piores momentos.",
        "sombra": "Vicia na adrenalina da última hora, deixa pendências acumularem porque confia demais no improviso e esconde quando está exausto(a).",
        "conselho": "Você não precisa estar em crise para mostrar valor. Resolver problemas antes que eles explodam também é força.",
        "study": "Luz: mantém a calma e encontra saída quando tudo trava. Sombra: confia demais no improviso, deixa acumular e esconde o próprio cansaço.",
        "traits": ["Sangue frio", "Desenrolado(a)", "Refém da urgência"],
        "accent": "#60A5FA",
    },
    "estrategista": {
        "title": "O(a) Estrategista do Grupo",
        "short": "Estrategista",
        "code": "ARQUÉTIPO 03 • ARQUITETO DE PLANOS",
        "tagline": "Prevê três passos à frente, mas sofre quando perde o controle.",
        "luz": "Transforma bagunça em plano claro, cumpre o que promete e dá direção para qualquer equipe não se perder.",
        "sombra": "Pode ser controlador(a) e ansioso(a) quando algo sai do roteiro, ficando impaciente ou duro(a) com quem tem ritmo diferente do seu.",
        "conselho": "Solte um pouco as rédeas: nem tudo que sai do seu plano dá errado, e pessoas não são peças de xadrez.",
        "study": "Luz: transforma caos em direção e cumpre prazos. Sombra: tendência ao controle, ansiedade com imprevistos e impaciência com o ritmo alheio.",
        "traits": ["Visão tática", "Disciplina", "Apego ao controle"],
        "accent": "#34D399",
    },
    "curioso_sem_freio": {
        "title": "O(a) Curioso(a) Sem Freio",
        "short": "Curioso Sem Freio",
        "code": "ARQUÉTIPO 04 • EXPLORADOR NATO",
        "tagline": "Aprende rápido qualquer novidade, mas enjoa quando vira rotina.",
        "luz": "Tem sede genuína de descobrir o mundo, testa sem medo de errar e traz energia nova para qualquer conversa ou projeto.",
        "sombra": "Dispersão crônica: perde o foco fácil, abandona o que ficou chato ou trabalhoso no meio e troca profundidade por estímulo novo.",
        "conselho": "Explorar é incrível, mas o resultado real mora em terminar pelo menos uma coisa antes de abrir a próxima aba.",
        "study": "Luz: aprende rápido e testa sem medo. Sombra: dispersa fácil, abandona tarefas no meio quando ficam difíceis ou rotineiras.",
        "traits": ["Mente inquieta", "Aprende testando", "Dispersão fácil"],
        "accent": "#FB923C",
    },
    "mente_analitica": {
        "title": "O(a) Mente Analítica",
        "short": "Mente Analítica",
        "code": "ARQUÉTIPO 05 • LÓGICA CIRÚRGICA",
        "tagline": "Enxerga a verdade oculta, mas às vezes se isola dentro da própria cabeça.",
        "luz": "Percebe falhas que ninguém notou, pensa com clareza impressionante e não se deixa levar por conversa rasa ou manipulação.",
        "sombra": "Sofre com overthinking (pensa tanto até paralisar), se distancia emocionalmente e pode soar frio(a), seco(a) ou crítico(a) sem perceber.",
        "conselho": "Nem tudo na vida se resolve com lógica pura — sentir e se abrir também exigem coragem.",
        "study": "Luz: enxerga detalhes e falhas ocultas com precisão. Sombra: overthinking paralisante, distanciamento emocional e tom crítico.",
        "traits": ["Observação aguda", "Lógica pura", "Risco de frieza"],
        "accent": "#A78BFA",
    },
    "comunicador": {
        "title": "O(a) Comunicador(a) da Turma",
        "short": "Comunicador",
        "code": "ARQUÉTIPO 06 • ENERGIA SOCIAL",
        "tagline": "Conecta todo mundo com carisma, mas teme o silêncio e a rejeição.",
        "luz": "Quebra o gelo em segundos, expressa ideias com naturalidade e faz as pessoas se sentirem vistas e incluídas.",
        "sombra": "Às vezes fala antes de refletir, busca aprovação do grupo para se sentir suficiente e fica inquieto(a) quando está sozinho(a) consigo.",
        "conselho": "Seu valor não depende de quantas pessoas estão aplaudindo hoje. Aprender a gostar do seu próprio silêncio te torna livre.",
        "study": "Luz: carisma natural e conexão instantânea. Sombra: busca validação externa constante e evita ficar a sós com os próprios pensamentos.",
        "traits": ["Carisma vivo", "Oratória fácil", "Busca validação"],
        "accent": "#F472B6",
    },
    "cafe_e_foco": {
        "title": "O(a) Competitivo(a) do Café & Foco",
        "short": "Café & Foco",
        "code": "ARQUÉTIPO 07 • OBSTINAÇÃO",
        "tagline": "Entrega tudo com garra, mas transforma descanso em culpa.",
        "luz": "Tem força de vontade rara: quando coloca uma meta na cabeça, supera obstáculos que fariam a maioria desistir.",
        "sombra": "Mede o próprio valor só pelo desempenho, cobra-se de forma pesada, sente culpa ao descansar e flerta com esgotamento mental.",
        "conselho": "Descansar não é preguiça, é manutenção. Você não é uma máquina de bater metas.",
        "study": "Luz: determinação rara e foco em metas. Sombra: autocobrança pesada, culpa ao descansar e tendência ao esgotamento.",
        "traits": ["Determinação", "Alta entrega", "Culpa ao parar"],
        "accent": "#FBBF24",
    },
    "guardiao_empatico": {
        "title": "O(a) Guardião(ã) Empático(a)",
        "short": "Guardião Empático",
        "code": "ARQUÉTIPO 08 • ESCUTA PROFUNDA",
        "tagline": "Cuida de todo mundo ao redor, mas esquece de colocar limites.",
        "luz": "Sente o clima emocional da sala antes de qualquer palavra, acolhe com sinceridade e é o porto seguro de quem confia em você.",
        "sombra": "Absorve problemas que não são seus, engole sapo para evitar conflito e se anula tentando salvar ou agradar quem não pediu.",
        "conselho": "Dizer 'não' não te torna egoísta. Quem cuida de todos sem cuidar de si acaba quebrando em silêncio.",
        "study": "Luz: acolhimento genuíno e escuta rara. Sombra: absorve dores alheias, evita conflitos a qualquer custo e esquece os próprios limites.",
        "traits": ["Empatia real", "Porto seguro", "Dificuldade em dizer não"],
        "accent": "#34D399",
    },
    "espirito_livre": {
        "title": "O(a) Espírito Livre",
        "short": "Espírito Livre",
        "code": "ARQUÉTIPO 09 • AUTONOMIA LEVE",
        "tagline": "Traz leveza onde chega, mas foge quando a responsabilidade aperta.",
        "luz": "Adapta-se a qualquer ambiente sem drama, não se prende a rótulos e lembra as pessoas de que a vida também precisa ser vivida.",
        "sombra": "Detesta compromissos rígidos, pode sumir ou desconectar quando algo fica pesado demais e evita encarar consequências de frente.",
        "conselho": "Liberdade de verdade não é fugir de tudo que prende — é escolher o que vale a pena sustentar.",
        "study": "Luz: leveza, humor e adaptação rápida. Sombra: foge de compromissos rígidos e evita encarar pressões duradouras.",
        "traits": ["Adaptável", "Zero rótulos", "Foge de cobranças"],
        "accent": "#38BDF8",
    },
    "perfeccionista": {
        "title": "O(a) Perfeccionista Silencioso(a)",
        "short": "Perfeccionista",
        "code": "ARQUÉTIPO 10 • RIGOR INTERNO",
        "tagline": "Tem padrão altíssimo, mas trava por medo de não ficar perfeito.",
        "luz": "Possui capricho, senso crítico refinado e respeito pelo que faz — quando entrega algo, dá para confiar na qualidade.",
        "sombra": "Autocrítica cruel: sofre por erros pequenos, adia entregas por medo de julgamento e nunca acha que o próprio esforço foi suficiente.",
        "conselho": "O perfeito que nunca sai do papel perde para o bom que foi entregue. Erros são dados, não sentença.",
        "study": "Luz: capricho e padrão elevado de qualidade. Sombra: autocrítica severa e paralisia por medo de errar ou ser julgado(a).",
        "traits": ["Alto padrão", "Olhar detalhista", "Autocrítica severa"],
        "accent": "#E6B641",
    },
    "visionario": {
        "title": "O(a) Visionário(a) Idealista",
        "short": "Visionário",
        "code": "ARQUÉTIPO 11 • HORIZONTE AMPLO",
        "tagline": "Enxerga o futuro possível, mas se frustra com a lentidão do presente.",
        "luz": "Pensa grande, questiona o 'sempre foi assim' e tem ideias com propósito que inspiram as pessoas a irem além do básico.",
        "sombra": "Impaciente com tarefas operacionais e lentas, idealiza demais cenários e pessoas, e se desmotiva quando a realidade parece medíocre.",
        "conselho": "Grandes visões precisam de pés no chão. Construir o extraordinário começa aceitando os passos simples de hoje.",
        "study": "Luz: pensamento amplo e propósito inspirador. Sombra: frustração com a realidade lenta e impaciência com detalhes práticos.",
        "traits": ["Mente de futuro", "Propósito forte", "Frustração fácil"],
        "accent": "#67E8F9",
    },
    "diplomata": {
        "title": "O(a) Diplomata / Ponte",
        "short": "Diplomata",
        "code": "ARQUÉTIPO 12 • EQUILÍBRIO SOCIAL",
        "tagline": "Une mundos opostos, mas às vezes se esconde atrás da neutralidade.",
        "luz": "Tem inteligência emocional para transitar entre grupos diferentes, traduzir conflitos e manter o respeito sem perder a classe.",
        "sombra": "Fica em cima do muro para não desagradar ninguém, adia posicionamentos firmes e guarda mágoas calado(a) até explodir ou se afastar.",
        "conselho": "Paz sem verdade é só silêncio desconfortável. Você pode ser gentil e, ao mesmo tempo, firme no que pensa.",
        "study": "Luz: mediação madura e trânsito entre grupos. Sombra: evita posicionamentos duros para agradar e guarda incômodos em silêncio.",
        "traits": ["Mediação", "Jogo de cintura", "Evita confronto"],
        "accent": "#2DD4BF",
    },
}

PSYCH_DIMENSIONS = [
    {"key": "abertura", "label": "Abertura & Imaginação"},
    {"key": "conscienciosidade", "label": "Ordem & Rigor"},
    {"key": "extroversao", "label": "Energia Social"},
    {"key": "amabilidade", "label": "Empatia & Harmonia"},
    {"key": "resiliencia", "label": "Controle Emocional"},
    {"key": "analise", "label": "Pensamento Crítico"},
]

ARCHETYPE_VECTORS = {
    "criativo_madrugada": {"abertura": 96, "conscienciosidade": 28, "extroversao": 30, "amabilidade": 62, "resiliencia": 44, "analise": 50},
    "resolvedor_bo":      {"abertura": 64, "conscienciosidade": 42, "extroversao": 62, "amabilidade": 54, "resiliencia": 98, "analise": 78},
    "estrategista":       {"abertura": 36, "conscienciosidade": 98, "extroversao": 62, "amabilidade": 26, "resiliencia": 98, "analise": 78},
    "curioso_sem_freio":  {"abertura": 95, "conscienciosidade": 24, "extroversao": 78, "amabilidade": 66, "resiliencia": 58, "analise": 60},
    "mente_analitica":    {"abertura": 66, "conscienciosidade": 68, "extroversao": 20, "amabilidade": 34, "resiliencia": 82, "analise": 99},
    "comunicador":        {"abertura": 60, "conscienciosidade": 22, "extroversao": 99, "amabilidade": 90, "resiliencia": 72, "analise": 38},
    "cafe_e_foco":        {"abertura": 46, "conscienciosidade": 94, "extroversao": 30, "amabilidade": 36, "resiliencia": 68, "analise": 86},
    "guardiao_empatico":  {"abertura": 48, "conscienciosidade": 62, "extroversao": 64, "amabilidade": 99, "resiliencia": 20, "analise": 54},
    "espirito_livre":     {"abertura": 90, "conscienciosidade": 18, "extroversao": 84, "amabilidade": 66, "resiliencia": 80, "analise": 36},
    "perfeccionista":     {"abertura": 52, "conscienciosidade": 98, "extroversao": 24, "amabilidade": 40, "resiliencia": 32, "analise": 90},
    "visionario":         {"abertura": 98, "conscienciosidade": 58, "extroversao": 46, "amabilidade": 36, "resiliencia": 58, "analise": 96},
    "diplomata":          {"abertura": 58, "conscienciosidade": 46, "extroversao": 84, "amabilidade": 98, "resiliencia": 88, "analise": 54},
}

PSYCH_QUESTIONS = [
    {
        "id": "q1",
        "facet": "Diante do Desconhecido",
        "oracle_intro": "Vou começar lendo como sua mente reage quando ninguém te dá um mapa...",
        "prompt": "Você cai em uma situação totalmente nova, sem regras claras e sem ninguém mandando. O que acontece dentro de você nos primeiros minutos?",
        "options": [
            {"id": "a", "label": "Sinto um frio na barriga bom: minha cabeça já começa a inventar um jeito diferente de fazer aquilo.", "weights": {"abertura": 20, "conscienciosidade": -6, "extroversao": 4}},
            {"id": "b", "label": "Fico desconfortável até conseguir organizar prioridades, entender as regras e montar um plano.", "weights": {"conscienciosidade": 22, "analise": 8, "resiliencia": -4}},
            {"id": "c", "label": "Observo em silêncio o ambiente e as pessoas antes de me expor ou dar qualquer passo.", "weights": {"analise": 20, "extroversao": -14, "resiliencia": 6}},
            {"id": "d", "label": "Puxo assunto com alguém por perto — descobrir juntos é muito mais leve do que ficar só.", "weights": {"extroversao": 22, "amabilidade": 12}},
            {"id": "e", "label": "Não me abalo: vou testando na prática e ajustando conforme o que der certo ou errado.", "weights": {"resiliencia": 18, "abertura": 12, "conscienciosidade": -6}},
        ],
    },
    {
        "id": "q2",
        "facet": "A Raiz da Procrastinação",
        "oracle_intro": "Agora seja brutalmente sincero(a) comigo... ninguém aqui está te julgando.",
        "prompt": "Quando você adia uma tarefa importante até quase não dar mais tempo, qual costuma ser o verdadeiro motivo?",
        "options": [
            {"id": "a", "label": "Medo silencioso de começar e não ficar tão bom ou perfeito quanto eu exijo de mim.", "weights": {"conscienciosidade": 14, "analise": 12, "resiliencia": -16}},
            {"id": "b", "label": "Fico esperando 'o clima' ou a inspiração bater, e quando vejo já perdi horas em outra coisa.", "weights": {"abertura": 16, "conscienciosidade": -18}},
            {"id": "c", "label": "Confio demais que na pressão da última hora eu dou um jeito — e acabo só funcionando no caos.", "weights": {"resiliencia": 16, "conscienciosidade": -14, "extroversao": 4}},
            {"id": "d", "label": "Me distraio com 50 coisas novas mais interessantes e esqueço da obrigação chata.", "weights": {"abertura": 18, "extroversao": 8, "conscienciosidade": -18}},
            {"id": "e", "label": "Raramente adio: fico tão ansioso(a) com pendências que prefiro resolver logo para ter paz.", "weights": {"conscienciosidade": 22, "resiliencia": 6, "abertura": -6}},
        ],
    },
    {
        "id": "q3",
        "facet": "Conflito & Atrito",
        "oracle_intro": "Interessante... agora quero ver como você se comporta quando o clima pesa.",
        "prompt": "Alguém próximo (ou do seu grupo) faz algo injusto ou que te irrita profundamente. Qual é a sua reação real?",
        "options": [
            {"id": "a", "label": "Engulo seco e tento apaziguar para não gerar briga, mas fico remoendo aquilo depois.", "weights": {"amabilidade": 22, "resiliencia": -12, "extroversao": -6}},
            {"id": "b", "label": "Falo de forma direta e racional o que está errado, mesmo que o clima fique meio frio ou tenso.", "weights": {"analise": 18, "resiliencia": 10, "amabilidade": -14}},
            {"id": "c", "label": "Tento ouvir os dois lados e traduzir a conversa para ninguém sair machucado, mesmo evitando tomar lado duro.", "weights": {"amabilidade": 20, "extroversao": 12, "resiliencia": 10}},
            {"id": "d", "label": "Chamo para conversar na hora e resolver olho no olho, não suporto clima estranho no ar.", "weights": {"extroversao": 20, "resiliencia": 10, "amabilidade": 6}},
            {"id": "e", "label": "Me afasto em silêncio e corto o vínculo emocional por dentro, sem fazer escândalo.", "weights": {"extroversao": -16, "analise": 12, "amabilidade": -8}},
        ],
    },
    {
        "id": "q4",
        "facet": "Voz Interna & Autocrítica",
        "oracle_intro": "Minha bola de cristal captou um padrão... me diga qual dessas frases sua mente repete quando você erra:",
        "prompt": "Quando você comete uma falha visível na frente de outras pessoas, o que ecoa na sua cabeça?",
        "options": [
            {"id": "a", "label": "'Como eu deixei passar isso? Eu devia ter revisado mais, que vergonha.'", "weights": {"conscienciosidade": 14, "analise": 14, "resiliencia": -18}},
            {"id": "b", "label": "'Será que agora vão me achar incapaz ou chato(a)?' (me preocupo muito com o que pensaram).", "weights": {"extroversao": 10, "amabilidade": 12, "resiliencia": -14}},
            {"id": "c", "label": "'Ok, deu ruim. O que eu preciso mudar agora para consertar isso rápido?'", "weights": {"resiliencia": 22, "analise": 10}},
            {"id": "d", "label": "'Faz parte, ninguém é perfeito' — dou uma risada interna e sigo em frente sem carregar peso.", "weights": {"resiliencia": 18, "abertura": 8, "conscienciosidade": -10}},
            {"id": "e", "label": "Fico analisando cada segundo do erro em loop por horas tentando entender a lógica da falha.", "weights": {"analise": 22, "resiliencia": -10, "extroversao": -8}},
        ],
    },
    {
        "id": "q5",
        "facet": "Bateria Social & Solidão",
        "oracle_intro": "Sinto sua energia oscilando... vamos medir como você recarrega de verdade.",
        "prompt": "Fim de semana inteiro sem ninguém te chamar, sem mensagens e sem compromissos. Como você se sente no domingo à noite?",
        "options": [
            {"id": "a", "label": "Renovado(a) e em paz! Silêncio e espaço próprio são o meu oxigênio.", "weights": {"extroversao": -20, "analise": 10, "abertura": 8}},
            {"id": "b", "label": "Inquieto(a) ou meio vazio(a) — preciso de gente, conversa e movimento para me sentir vivo(a).", "weights": {"extroversao": 24, "amabilidade": 8, "resiliencia": -6}},
            {"id": "c", "label": "Depende: se consegui criar, aprender ou avançar num projeto meu, valeu demais; senão, sinto culpa.", "weights": {"conscienciosidade": 16, "abertura": 10, "extroversao": -6}},
            {"id": "d", "label": "Super tranquilo(a) — aproveito para viajar nas minhas ideias, ouvir música e não dever satisfação a ninguém.", "weights": {"abertura": 18, "conscienciosidade": -10, "resiliencia": 10}},
        ],
    },
    {
        "id": "q6",
        "facet": "Controle vs. Liberdade",
        "oracle_intro": "Estou quase enxergando sua sombra e sua luz... responda sem pensar muito:",
        "prompt": "O que te tira do sério mais rápido no convívio com outras pessoas?",
        "options": [
            {"id": "a", "label": "Gente enrolada, sem compromisso, que atrasa tudo e faz de qualquer jeito.", "weights": {"conscienciosidade": 22, "amabilidade": -12, "analise": 8}},
            {"id": "b", "label": "Gente rígida demais, cheia de regras e cobranças, que sufoca qualquer espontaneidade.", "weights": {"abertura": 18, "conscienciosidade": -18, "resiliencia": 6}},
            {"id": "c", "label": "Gente fria, grosseira ou que humilha os outros só para parecer superior.", "weights": {"amabilidade": 24, "resiliencia": -4}},
            {"id": "d", "label": "Conversa rasa, drama sem lógica ou gente que fala muito e não resolve nada.", "weights": {"analise": 20, "resiliencia": 10, "amabilidade": -12}},
            {"id": "e", "label": "Clima fechado, gente antipática ou grupos que excluem quem acabou de chegar.", "weights": {"extroversao": 18, "amabilidade": 16}},
        ],
    },
    {
        "id": "q7",
        "facet": "Tomada de Risco & Ambição",
        "oracle_intro": "Interessante... sua aura mudou de cor agora. Me diga:",
        "prompt": "Entre essas duas escolhas de vida, qual te atrai mais — mesmo sabendo do preço?",
        "options": [
            {"id": "a", "label": "Segurança e previsibilidade: saber exatamente onde estou pisando e ter tudo sob controle.", "weights": {"conscienciosidade": 20, "resiliencia": 8, "abertura": -14}},
            {"id": "b", "label": "Impacto e visão grande: arriscar algo ambicioso que mude o jogo, mesmo que muitos achem loucura.", "weights": {"abertura": 22, "analise": 10, "extroversao": 6}},
            {"id": "c", "label": "Liberdade total: poder mudar de rota quando eu quiser, sem ficar preso(a) a um caminho só.", "weights": {"abertura": 18, "conscienciosidade": -18, "resiliencia": 10}},
            {"id": "d", "label": "Excelência e maestria: ser referência no que faço por mérito, esforço e disciplina extrema.", "weights": {"conscienciosidade": 20, "analise": 14, "amabilidade": -8}},
            {"id": "e", "label": "Conexão e pertencimento: construir laços fortes e fazer diferença real na vida das pessoas próximas.", "weights": {"amabilidade": 22, "extroversao": 12}},
        ],
    },
    {
        "id": "q8",
        "facet": "Quando Tudo Sai do Controle",
        "oracle_intro": "Vou testar sua resistência emocional agora...",
        "prompt": "Um plano que você dedicou semanas desmorona por culpa de terceiros. Qual é sua reação mais verdadeira?",
        "options": [
            {"id": "a", "label": "Fico frustrado(a) por dentro, mas assumo a bronca, improviso um plano B e salvo o que dá.", "weights": {"resiliencia": 24, "analise": 8}},
            {"id": "b", "label": "Sinto raiva silenciosa da irresponsabilidade alheia e acabo querendo fazer tudo sozinho(a) da próxima vez.", "weights": {"conscienciosidade": 18, "amabilidade": -14, "extroversao": -8}},
            {"id": "c", "label": "Fico muito mal emocionalmente, mas ainda tento consolar quem errou para não piorar o clima.", "weights": {"amabilidade": 22, "resiliencia": -14}},
            {"id": "d", "label": "Dou de ombros depois de respirar — se não deu certo assim, talvez seja sinal para tentar outro caminho.", "weights": {"abertura": 16, "resiliencia": 14, "conscienciosidade": -10}},
            {"id": "e", "label": "Analiso friamente onde o sistema falhou para nunca mais depender de um ponto frágil igual.", "weights": {"analise": 22, "conscienciosidade": 10, "amabilidade": -8}},
        ],
    },
    {
        "id": "q9",
        "facet": "Seu Maior Ponto Cego",
        "oracle_intro": "Estamos chegando fundo na sua mente. Escolha a frase que mais dói admitir — porque tem um fundo de verdade:",
        "prompt": "Qual dessas críticas, se alguém próximo te dissesse hoje, você saberia lá no fundo que tem razão?",
        "options": [
            {"id": "a", "label": "'Você pensa demais, complica tudo na sua cabeça e às vezes parece distante ou frio(a).'", "weights": {"analise": 22, "extroversao": -12, "amabilidade": -10}},
            {"id": "b", "label": "'Você começa mil coisas com fogo, mas falta disciplina para terminar o que não te empolga mais.'", "weights": {"abertura": 20, "conscienciosidade": -20}},
            {"id": "c", "label": "'Você quer controlar tudo do seu jeito e fica insuportável quando as coisas saem da sua régua.'", "weights": {"conscienciosidade": 22, "amabilidade": -12, "resiliencia": -6}},
            {"id": "d", "label": "'Você absorve problema dos outros, evita se posicionar e esquece de se proteger.'", "weights": {"amabilidade": 24, "resiliencia": -12}},
            {"id": "e", "label": "'Você precisa de movimento e atenção o tempo todo e foge de encarar seus silêncios.'", "weights": {"extroversao": 22, "resiliencia": -8, "analise": -6}},
        ],
    },
    {
        "id": "q10",
        "facet": "Estilo de Trabalho & Criatividade",
        "oracle_intro": "Quase lá... estou conectando os pontos do seu arquétipo.",
        "prompt": "Quando você precisa produzir algo do zero e ninguém está olhando, como seu cérebro funciona melhor?",
        "options": [
            {"id": "a", "label": "No silêncio da noite ou madrugada, mergulhado(a) em música e ideias sem hora para parar.", "weights": {"abertura": 20, "extroversao": -10, "conscienciosidade": -8}},
            {"id": "b", "label": "Com checklist aberto, tempo cronometrado e foco obsessivo até zerar cada meta.", "weights": {"conscienciosidade": 22, "resiliencia": 8, "amabilidade": -4}},
            {"id": "c", "label": "Debatendo e construindo junto com outras pessoas — minha mente acende na troca.", "weights": {"extroversao": 20, "amabilidade": 12}},
            {"id": "d", "label": "Pesquisando a fundo os porquês e testando hipóteses antes de escrever ou montar qualquer coisa.", "weights": {"analise": 22, "abertura": 8}},
            {"id": "e", "label": "Sem roteiro fixo: vou seguindo a intuição e mudando o rumo no meio se achar algo mais genial.", "weights": {"abertura": 18, "conscienciosidade": -14, "resiliencia": 8}},
        ],
    },
    {
        "id": "q11",
        "facet": "Relação com Sucesso & Descanso",
        "oracle_intro": "Penúltima pergunta... essa revela como você trata a si mesmo(a).",
        "prompt": "Num dia em que você não produziu nada 'útil' (só descansou ou rolou o feed), como você vai dormir?",
        "options": [
            {"id": "a", "label": "Com peso na consciência, sentindo que perdi tempo e que estou ficando para trás.", "weights": {"conscienciosidade": 18, "resiliencia": -16, "analise": 6}},
            {"id": "b", "label": "Normal, amanhã eu resolvo — descanso também faz parte e eu não vou me torturar por isso.", "weights": {"resiliencia": 18, "conscienciosidade": -8}},
            {"id": "c", "label": "Frustrado(a) por ter tido ideias boas na cabeça e não ter tirado nenhuma do papel.", "weights": {"abertura": 16, "resiliencia": -8}},
            {"id": "d", "label": "Só fico mal se deixei alguém na mão; se estava tudo em paz com as pessoas, durmo bem.", "weights": {"amabilidade": 18, "extroversao": 6}},
        ],
    },
    {
        "id": "q12",
        "facet": "A Essência Final",
        "oracle_intro": "Última pergunta! Olhe dentro da bola de cristal e escolha a verdade que mais te define:",
        "prompt": "Se alguém fosse resumir o seu papel natural em qualquer grupo da vida (amigos, família ou turma), qual seria?",
        "options": [
            {"id": "a", "label": "Quem traz as ideias diferentes, o olhar criativo ou a visão de futuro que ninguém tinha pensado.", "weights": {"abertura": 22, "analise": 6}},
            {"id": "b", "label": "Quem organiza a bagunça, cobra o rumo e garante que as coisas realmente aconteçam.", "weights": {"conscienciosidade": 22, "resiliencia": 8}},
            {"id": "c", "label": "Quem acolhe, escuta sem julgar e mantém todo mundo unido quando o clima pesa.", "weights": {"amabilidade": 24, "extroversao": 8}},
            {"id": "d", "label": "Quem resolve o impossível na hora H ou enxerga a falha oculta que salvou todo mundo.", "weights": {"resiliencia": 18, "analise": 16}},
            {"id": "e", "label": "Quem anima o ambiente, puxa conversa e faz todo mundo se sentir parte da mesma história.", "weights": {"extroversao": 24, "amabilidade": 10}},
        ],
    },
]

_PSYCH_WEIGHT_INDEX = {
    q["id"]: {opt["id"]: opt["weights"] for opt in q["options"]}
    for q in PSYCH_QUESTIONS
}


def _sign_token(username: str) -> str:
    payload = json.dumps({"u": username, "exp": int(time.time()) + SESSION_TTL}).encode("utf-8")
    b64 = base64.urlsafe_b64encode(payload).decode("ascii")
    sig = hmac.new(SESSION_SECRET.encode("utf-8"), b64.encode("ascii"), hashlib.sha256).hexdigest()
    return f"{b64}.{sig}"


def _verify_token(token: str | None) -> str | None:
    if not token or "." not in token:
        return None
    try:
        b64, sig = token.split(".", 1)
        expected = hmac.new(SESSION_SECRET.encode("utf-8"), b64.encode("ascii"), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(sig, expected):
            return None
        data = json.loads(base64.urlsafe_b64decode(b64.encode("ascii")).decode("utf-8"))
        if int(data.get("exp", 0)) < int(time.time()):
            return None
        return data.get("u")
    except Exception:
        return None


def require_admin(request: Request) -> str:
    user = _verify_token(request.cookies.get(COOKIE_NAME))
    if not user:
        raise HTTPException(status_code=401, detail="Não autenticado.")
    return user


@asynccontextmanager
async def lifespan(_app: FastAPI):
    db.init_db()
    yield


app = FastAPI(title="INFOJC Calouros 2027", lifespan=lifespan)


# --- Schemas ---
class VerifyRequest(BaseModel):
    nome: str = Field(..., min_length=3, max_length=120)
    inscricao: str = Field(default="", max_length=30)


class ProfileCreateRequest(BaseModel):
    nome: str = Field(..., min_length=2, max_length=80)
    apelido: str = Field(default="", max_length=40)
    cidade: str = Field(default="", max_length=60)
    area_interesse: str = Field(default="Programação", max_length=40)
    expectativa: str = Field(default="", max_length=160)
    recado: str = Field(default="", max_length=240)
    estilo_grupo: str = Field(default="", max_length=40)
    reacao_imprevisto: str = Field(default="", max_length=40)
    horario_pico: str = Field(default="", max_length=40)
    respostas: dict[str, str] = Field(default_factory=dict)


class LoginRequest(BaseModel):
    username: str
    password: str


class SettingsUpdateRequest(BaseModel):
    settings: dict[str, str]


class FaqRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=240)
    answer: str = Field(..., min_length=3, max_length=1200)
    sort_order: int = 0


class StudentCreateRequest(BaseModel):
    nome: str = Field(..., min_length=3, max_length=120)
    inscricao: str = Field(default="", max_length=30)
    cota: str = Field(default="AC", max_length=20)
    colocacao: str = Field(default="", max_length=10)


class ProfileApproveRequest(BaseModel):
    approved: bool


class CommissionMemberRequest(BaseModel):
    nome: str = Field(..., min_length=2, max_length=80)
    cargo: str = Field(..., min_length=2, max_length=120)
    photo_url: str = Field(default="", max_length=350000)
    sort_order: int = 99


def _cosine_similarity(vec_a: list[float], vec_b: list[float]) -> float:
    dot = sum(a * b for a, b in zip(vec_a, vec_b))
    norm_a = math.sqrt(sum(a * a for a in vec_a))
    norm_b = math.sqrt(sum(b * b for b in vec_b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)


def compute_personality(body: ProfileCreateRequest) -> dict:
    dim_keys = [d["key"] for d in PSYCH_DIMENSIONS]
    raw_dims = {k: 45.0 for k in dim_keys}

    # 1. Score multi-dimensional answers from the 8 psychological questions
    answered_count = 0
    for q_id, opt_id in (body.respostas or {}).items():
        weights = _PSYCH_WEIGHT_INDEX.get(q_id, {}).get(opt_id)
        if not weights:
            continue
        answered_count += 1
        for dim, delta in weights.items():
            if dim in raw_dims:
                raw_dims[dim] += float(delta)

    # Fallback compatibility if legacy fields are sent without respostas
    if answered_count == 0:
        legacy_boosts = {
            "visual": {"abertura": 25, "analise": 5},
            "salvar": {"resiliencia": 25, "analise": 10},
            "organizar": {"conscienciosidade": 25, "extroversao": 8},
            "testar": {"abertura": 22, "extroversao": 8, "conscienciosidade": -8},
            "analisar": {"analise": 25, "extroversao": -12},
            "apresentar": {"extroversao": 25, "amabilidade": 10},
            "focar": {"conscienciosidade": 20, "analise": 12},
        }
        for val in (body.estilo_grupo, body.reacao_imprevisto, body.horario_pico):
            for dim, delta in legacy_boosts.get(val, {}).items():
                raw_dims[dim] += float(delta)

    # Clamp dimensions to [10, 100]
    user_dims = {k: round(max(10.0, min(100.0, raw_dims[k])), 1) for k in dim_keys}
    user_vec = [user_dims[k] for k in dim_keys]

    # 2. Hybrid psychometric matching: Cosine Similarity (shape) + Inverse Euclidean Distance (magnitude)
    max_dist = math.sqrt(len(dim_keys) * (90.0 ** 2))
    affinities: dict[str, float] = {}
    for arch_key, centroid in ARCHETYPE_VECTORS.items():
        arch_vec = [float(centroid[k]) for k in dim_keys]
        cos_sim = _cosine_similarity(user_vec, arch_vec)
        euc_dist = math.sqrt(sum((u - a) ** 2 for u, a in zip(user_vec, arch_vec)))
        inv_euc = max(0.0, 1.0 - (euc_dist / max_dist))
        affinities[arch_key] = (0.55 * cos_sim + 0.45 * inv_euc) * 100.0

    # 3. Subtle calibration from area_interesse and free-text signals (never overrides psychology)
    area_nudge = {
        "Web & Design": ("criativo_madrugada", 2.0),
        "Jogos Digitais": ("criativo_madrugada", 1.8),
        "Programação": ("cafe_e_foco", 1.5),
        "Redes & Infra": ("resolvedor_bo", 2.0),
        "Robótica & Hardware": ("curioso_sem_freio", 2.0),
        "IA & Dados": ("mente_analitica", 2.0),
        "Projetos & Gestão": ("estrategista", 2.0),
        "Comunicação & Eventos": ("comunicador", 2.0),
    }
    if body.area_interesse in area_nudge:
        k_nudge, bonus = area_nudge[body.area_interesse]
        affinities[k_nudge] += bonus

    text = f"{body.expectativa} {body.recado}".lower()
    keyword_nudges = [
        ("criativo_madrugada", ("design", "arte", "bonito", "criativ", "video", "foto", "visual")),
        ("comunicador", ("amizade", "conhecer", "galera", "turma", "conversar", "apresentar")),
        ("cafe_e_foco", ("desafio", "meta", "melhor", "foco", "passar", "vencer")),
        ("estrategista", ("organiza", "projeto", "equipe", "planej", "lider")),
        ("curioso_sem_freio", ("curios", "aprender", "novo", "testar", "robo", "explorar")),
        ("mente_analitica", ("lógica", "logica", "resolver", "pensar", "dados", "analis")),
        ("resolvedor_bo", ("problema", "consertar", "ajudar", "salvar", "pressao", "pressão")),
        ("guardiao_empatico", ("ajudar", "acolher", "cuidar", "ouvir", "empatia")),
        ("visionario", ("futuro", "mudar", "sonho", "impacto", "mundo")),
        ("diplomata", ("paz", "unir", "equilibrio", "equilíbrio", "respeito")),
    ]
    for arch_key, words in keyword_nudges:
        if any(w in text for w in words):
            affinities[arch_key] += 1.2

    ranked = sorted(
        affinities.items(),
        key=lambda item: (-round(item[1], 4), hashlib.sha256(f"{body.nome}:{item[0]}".encode("utf-8")).hexdigest()),
    )
    best_key, best_score = ranked[0]
    sec_key, sec_score = ranked[1]

    return {
        "key": best_key,
        **PERSONALIDADES_CURSO[best_key],
        "affinity": min(99, max(55, round(best_score))),
        "secondary": {
            "key": sec_key,
            "title": PERSONALIDADES_CURSO[sec_key]["title"],
            "short": PERSONALIDADES_CURSO[sec_key]["short"],
            "affinity": min(98, max(50, round(sec_score))),
        },
        "dimensions": [
            {"key": d["key"], "label": d["label"], "score": round(user_dims[d["key"]])}
            for d in PSYCH_DIMENSIONS
        ],
    }


# --- Public API ---
@app.get("/api/health")
def health():
    return {"ok": True, "db": "postgres" if db.USE_POSTGRES else "sqlite"}


@app.get("/api/site")
def get_site_data():
    students = db.list_approved_students()
    quota_counts: dict[str, int] = {}
    for s in students:
        quota_counts[s["cota"]] = quota_counts.get(s["cota"], 0) + 1
    return {
        "settings": db.get_settings(),
        "faq": db.list_faq(),
        "approvedStudents": students,
        "approvedNames": [s["nome"] for s in students],
        "approvedCount": len(students),
        "quotaCounts": quota_counts,
        "quotaLabels": db.COTA_LABELS,
        "personalities": PERSONALIDADES_CURSO,
        "psychQuestions": PSYCH_QUESTIONS,
        "psychDimensions": PSYCH_DIMENSIONS,
        "commission": db.list_commission(),
        "profiles": db.list_profiles(include_unapproved=False),
    }


@app.post("/api/verify")
def verify_student(body: VerifyRequest):
    match = db.verify_approved_student(body.nome, body.inscricao)
    if not match:
        raise HTTPException(
            status_code=404,
            detail="Não encontramos seus dados na lista oficial de aprovados de Informática Vespertino (JC) 2027. Confira a grafia e tente novamente.",
        )
    return {"ok": True, "student": match}


@app.post("/api/profiles")
def submit_profile(body: ProfileCreateRequest):
    pers = compute_personality(body)
    profile = db.create_profile(
        nome=body.nome,
        apelido=body.apelido,
        cidade=body.cidade,
        area_interesse=body.area_interesse,
        expectativa=body.expectativa,
        recado=body.recado,
        personalidade=pers["title"],
        personalidade_key=pers["key"],
    )
    return {"ok": True, "profile": profile, "personality": pers}


# --- Admin Auth & API ---
@app.get("/api/admin/me")
def admin_me(user: str = Depends(require_admin)):
    return {"ok": True, "username": user}


@app.post("/api/admin/login")
def admin_login(body: LoginRequest, response: Response, request: Request):
    import time as _t
    ip = _client_ip(request)
    fails = [x for x in _LOGIN_FAILS.get(ip, []) if _t.time() - x < 600]
    if len(fails) >= 5:
        raise HTTPException(status_code=429, detail="Muitas tentativas. Aguarde 10 minutos.")
    u_ok = hmac.compare_digest(body.username.strip(), ADMIN_USER)
    p_ok = _admin_pass_ok(body.password)
    if not (u_ok and p_ok):
        fails.append(_t.time())
        _LOGIN_FAILS[ip] = fails
        raise HTTPException(status_code=401, detail="Usuário ou senha inválidos.")
    token = _sign_token(ADMIN_USER)
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="strict",
        secure=(request.url.scheme == "https" or request.headers.get("x-forwarded-proto") == "https"),
        max_age=SESSION_TTL,
    )
    _LOGIN_FAILS.pop(ip, None)
    return {"ok": True, "username": ADMIN_USER}


@app.post("/api/admin/logout")
def admin_logout(response: Response):
    response.delete_cookie(COOKIE_NAME)
    return {"ok": True}


@app.post("/api/admin/profiles/approve-all")
def admin_approve_all_profiles(_user: str = Depends(require_admin)):
    _ensure_db()
    count = db.admin_approve_all_profiles()
    return {"ok": True, "approved_count": count}


@app.delete("/api/admin/games/termo/{score_id}")
def admin_delete_termo(score_id: int, _user: str = Depends(require_admin)):
    _ensure_db()
    if not db.admin_delete_termo_score(score_id):
        raise HTTPException(status_code=404, detail="Registro do InfoTermo não encontrado.")
    return {"ok": True}


@app.delete("/api/admin/games/arcade/{score_id}")
def admin_delete_arcade(score_id: int, _user: str = Depends(require_admin)):
    _ensure_db()
    if not db.admin_delete_arcade_score(score_id):
        raise HTTPException(status_code=404, detail="Registro do InfoArcade não encontrado.")
    return {"ok": True}


@app.delete("/api/admin/games/story/{player_key}")
def admin_delete_story(player_key: str, _user: str = Depends(require_admin)):
    _ensure_db()
    if not db.admin_delete_story_player(player_key):
        raise HTTPException(status_code=404, detail="Jogador do Crônicas não encontrado.")
    return {"ok": True}


@app.get("/api/admin/backup")
def admin_backup(_user: str = Depends(require_admin)):
    _ensure_db()
    payload = db.export_admin_backup()
    return JSONResponse(
        content=payload,
        headers={"Content-Disposition": 'attachment; filename="infojc-calouros-2027-backup.json"'},
    )


@app.get("/api/admin/dashboard")
def admin_dashboard(_user: str = Depends(require_admin)):
    return {
        "settings": db.get_settings(),
        "faq": db.list_faq(),
        "students": db.list_approved_students(),
        "commission": db.list_commission(),
        "profiles": db.list_profiles(include_unapproved=True),
        "termo_scores": db.admin_list_termo_scores(),
        "arcade_scores": db.admin_list_arcade_scores(),
        "story_players": db.admin_list_story_players(),
        "feedback": db.list_portal_feedback(),
        "cronicas_status": get_cronicas_release_status(),
    }


@app.put("/api/admin/settings")
def admin_update_settings(body: SettingsUpdateRequest, _user: str = Depends(require_admin)):
    return {"ok": True, "settings": db.update_settings(body.settings)}


@app.post("/api/admin/faq")
def admin_create_faq(body: FaqRequest, _user: str = Depends(require_admin)):
    item = db.create_faq(body.question, body.answer, body.sort_order)
    return {"ok": True, "item": item}


@app.put("/api/admin/faq/{faq_id}")
def admin_update_faq(faq_id: int, body: FaqRequest, _user: str = Depends(require_admin)):
    if not db.update_faq(faq_id, body.question, body.answer, body.sort_order):
        raise HTTPException(status_code=404, detail="FAQ não encontrado.")
    return {"ok": True}


@app.delete("/api/admin/faq/{faq_id}")
def admin_delete_faq(faq_id: int, _user: str = Depends(require_admin)):
    if not db.delete_faq(faq_id):
        raise HTTPException(status_code=404, detail="FAQ não encontrado.")
    return {"ok": True}


@app.post("/api/admin/students")
def admin_add_student(body: StudentCreateRequest, _user: str = Depends(require_admin)):
    student = db.add_approved_student(body.nome, body.inscricao, body.cota, body.colocacao)
    return {"ok": True, "student": student}


@app.delete("/api/admin/students/{student_id}")
def admin_delete_student(student_id: int, _user: str = Depends(require_admin)):
    if not db.delete_approved_student(student_id):
        raise HTTPException(status_code=404, detail="Aluno não encontrado.")
    return {"ok": True}


@app.patch("/api/admin/profiles/{profile_id}")
def admin_toggle_profile(profile_id: int, body: ProfileApproveRequest, _user: str = Depends(require_admin)):
    if not db.set_profile_approved(profile_id, body.approved):
        raise HTTPException(status_code=404, detail="Perfil não encontrado.")
    return {"ok": True}


@app.delete("/api/admin/profiles/{profile_id}")
def admin_delete_profile(profile_id: int, _user: str = Depends(require_admin)):
    if not db.delete_profile(profile_id):
        raise HTTPException(status_code=404, detail="Perfil não encontrado.")
    return {"ok": True}


@app.post("/api/admin/commission")
def admin_add_commission(body: CommissionMemberRequest, _user: str = Depends(require_admin)):
    member = db.create_commission_member(body.nome, body.cargo, body.photo_url, body.sort_order)
    return {"ok": True, "member": member}


@app.put("/api/admin/commission/{member_id}")
def admin_update_commission(member_id: int, body: CommissionMemberRequest, _user: str = Depends(require_admin)):
    if not db.update_commission_member(member_id, body.nome, body.cargo, body.photo_url):
        raise HTTPException(status_code=404, detail="Membro não encontrado.")
    return {"ok": True}


@app.delete("/api/admin/commission/{member_id}")
def admin_delete_commission(member_id: int, _user: str = Depends(require_admin)):
    if not db.delete_commission_member(member_id):
        raise HTTPException(status_code=404, detail="Membro não encontrado.")
    return {"ok": True}


# --- Jogos: InfoTermo & Arcade (Pythos Bug Hunt) ---
TERMO_EPOCH = date(2026, 12, 25)
TERMO_WORD_LENGTH = 5
TERMO_MAX_ATTEMPTS = 7
TERMO_HINT_UNLOCK_AFTER = 2

TERMO_WORDS: list[dict[str, str]] = [
    {"word": "CACHE", "hint": "Memória rápida que guarda dados usados com frequência."},
    {"word": "MOUSE", "hint": "Periférico que você move na mesa para controlar o cursor na tela."},
    {"word": "SENHA", "hint": "Combinação secreta usada para proteger sua conta."},
    {"word": "LOGIN", "hint": "Ato de entrar em um sistema ou aplicativo com sua conta."},
    {"word": "TECLA", "hint": "Cada botão do teclado que você aperta para digitar."},
    {"word": "DADOS", "hint": "Informações guardadas em tabelas, arquivos ou bancos."},
    {"word": "TURMA", "hint": "Grupo de alunos que estuda junto na mesma sala."},
    {"word": "PROVA", "hint": "Avaliação que todo estudante faz para testar o que aprendeu."},
    {"word": "NOTAS", "hint": "Pontuação recebida nas atividades e provas da escola."},
    {"word": "CURSO", "hint": "Formação que você escolheu no IFRN, como Informática."},
    {"word": "AULAS", "hint": "Encontros diários com os professores para aprender conteúdo novo."},
    {"word": "LIVRO", "hint": "Fonte clássica de leitura e estudo na biblioteca."},
    {"word": "SALAS", "hint": "Espaços do campus onde acontecem as aulas."},
    {"word": "EMAIL", "hint": "Correio eletrônico usado para enviar mensagens e trabalhos."},
    {"word": "AUDIO", "hint": "Som, voz ou música reproduzida no computador ou celular."},
    {"word": "VIDEO", "hint": "Sequência de imagens em movimento com som."},
    {"word": "TEXTO", "hint": "Conteúdo escrito em documentos, mensagens ou código."},
    {"word": "LISTA", "hint": "Conjunto de itens organizados um abaixo do outro."},
    {"word": "REDES", "hint": "Conectam computadores para trocarem informações e internet."},
    {"word": "FONTE", "hint": "Peça que leva energia ao computador ou estilo de letra."},
    {"word": "BOTAO", "hint": "Elemento da tela que você clica para executar uma ação."},
    {"word": "TELAS", "hint": "Monitores ou displays onde o sistema exibe tudo."},
    {"word": "JOGOS", "hint": "Aplicativos interativos feitos para se divertir (como este!)."},
    {"word": "TEMPO", "hint": "O que o cronômetro marca durante sua partida."},
    {"word": "NIVEL", "hint": "Fase ou etapa de dificuldade em um jogo."},
    {"word": "CAMPO", "hint": "Espaço em um formulário onde você digita uma informação."},
    {"word": "CHAVE", "hint": "Serve para abrir acessos ou proteger informações."},
    {"word": "PONTO", "hint": "Unidade usada para somar no placar ou marcar uma posição."},
    {"word": "PIXEL", "hint": "Menor pontinho colorido que forma a imagem na tela."},
    {"word": "LINUX", "hint": "Sistema operacional livre muito usado nos laboratórios."},
    {"word": "VALOR", "hint": "Número ou informação guardada dentro de uma variável."},
    {"word": "NUVEM", "hint": "Armazenamento de arquivos pela internet (como o Drive)."},
    {"word": "FIBRA", "hint": "Cabo de internet super rápido que transmite luz."},
    {"word": "MODEM", "hint": "Aparelho que conecta sua casa ao sinal da internet."},
    {"word": "BYTES", "hint": "Unidade básica para medir o tamanho de arquivos."},
    {"word": "FRAME", "hint": "Cada quadro de imagem em uma animação ou jogo."},
    {"word": "SHIFT", "hint": "Tecla usada para digitar letras maiúsculas."},
    {"word": "INPUT", "hint": "Informação que entra em um programa pelo teclado ou mouse."},
    {"word": "TOKEN", "hint": "Código temporário usado para confirmar seu acesso."},
    {"word": "DEBUG", "hint": "Procurar e corrigir erros escondidos no programa."},
    {"word": "STACK", "hint": "Conjunto de tecnologias usadas juntas em um projeto."},
    {"word": "BUILD", "hint": "Etapa de montar e preparar um aplicativo antes de publicar."},
    {"word": "PATCH", "hint": "Atualização rápida feita para corrigir um problema."},
    {"word": "MERGE", "hint": "Juntar duas alterações diferentes no mesmo projeto."},
    {"word": "ARRAY", "hint": "Lista de valores guardados em sequência na programação."},
    {"word": "INDEX", "hint": "Número que indica a posição de um item em uma lista."},
    {"word": "FLOAT", "hint": "Tipo de número com casas decimais na programação."},
    {"word": "CLASS", "hint": "Molde usado para criar objetos em programação."},
    {"word": "VETOR", "hint": "Estrutura que guarda vários valores em sequência."},
    {"word": "PILHA", "hint": "Estrutura onde o último item que entra é o primeiro a sair."},
    {"word": "GRAFO", "hint": "Pontos ligados por linhas, usado em mapas e rotas."},
    {"word": "CIFRA", "hint": "Código secreto usado para esconder uma mensagem."},
    {"word": "SHELL", "hint": "Tela de texto onde você digita comandos direto no sistema."},
    {"word": "ROBOS", "hint": "Máquinas programáveis que realizam tarefas sozinhas."},
    {"word": "SIGLA", "hint": "Nome encurtado como IFRN ou INFO."},
    {"word": "NORMA", "hint": "Regra combinada para organizar trabalhos ou código."},
    {"word": "ETAPA", "hint": "Cada parte em que dividimos um projeto."},
    {"word": "DELTA", "hint": "Símbolo matemático que indica mudança ou diferença."},
    {"word": "FLUXO", "hint": "Caminho contínuo por onde passam dados ou ideias."},
    {"word": "SERIE", "hint": "Sequência organizada de itens ou episódios."},
    {"word": "EXATO", "hint": "Resultado certinho, sem erro nem sobra."},
    {"word": "FATOR", "hint": "Elemento que multiplica ou influencia um resultado."},
]


def _normalize_termo_word(text: str) -> str:
    if not text:
        return ""
    decomposed = unicodedata.normalize("NFKD", str(text))
    ascii_only = "".join(ch for ch in decomposed if not unicodedata.combining(ch))
    return re.sub(r"[^A-Z]", "", ascii_only.upper())


def _evaluate_termo_guess(guess: str, target: str) -> list[str]:
    """Official 2-pass Wordle/Termo evaluation handling repeated letters."""
    length = len(target)
    states = ["absent"] * length
    remaining: dict[str, int] = {}

    for i in range(length):
        if guess[i] == target[i]:
            states[i] = "correct"
        else:
            ch = target[i]
            remaining[ch] = remaining.get(ch, 0) + 1

    for i in range(length):
        if states[i] == "correct":
            continue
        ch = guess[i]
        if remaining.get(ch, 0) > 0:
            states[i] = "present"
            remaining[ch] -= 1

    return states


def _sanitize_player_name(name: str) -> str:
    cleaned = re.sub(r"[\x00-\x1f\x7f<>\"'&`]", "", str(name or ""))
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    if len(cleaned) > 28:
        cleaned = cleaned[:28].strip()
    return cleaned


def _get_today_termo_puzzle() -> tuple[str, int, dict[str, str]]:
    day_key = db.get_fortaleza_today()
    try:
        d = date.fromisoformat(day_key)
    except ValueError:
        d = TERMO_EPOCH
    puzzle_number = max(1, (d - TERMO_EPOCH).days + 1)
    idx = int(hmac.new(_game_secret(), f"termo:{day_key}".encode(), hashlib.sha256).hexdigest(), 16) % len(TERMO_WORDS)
    entry = TERMO_WORDS[idx]
    return day_key, puzzle_number, entry


class TermoGuessRequest(BaseModel):
    guess: str = Field(..., min_length=1, max_length=20)


class TermoFinishRequest(BaseModel):
    player_name: str = Field(..., min_length=1, max_length=60)
    guesses: list[str] = Field(default_factory=list)
    elapsed_ms: int = Field(default=0)


class ArcadeScoreRequest(BaseModel):
    player_name: str = Field(..., min_length=1, max_length=60)
    score: int
    bugs_squashed: int = Field(default=0)
    max_combo: int = Field(default=0)
    session_token: str = Field(default="", max_length=600)


class TermoHintRequest(BaseModel):
    guesses: list[str] = Field(default_factory=list, max_length=TERMO_MAX_ATTEMPTS)


@app.get("/api/games/termo/today")
def games_termo_today():
    day_key, puzzle_number, _entry = _get_today_termo_puzzle()
    lb = db.get_termo_leaderboard(day_key)
    return {
        "day_key": day_key,
        "puzzle_number": puzzle_number,
        "word_length": TERMO_WORD_LENGTH,
        "max_attempts": TERMO_MAX_ATTEMPTS,
        "hint_unlock_after": TERMO_HINT_UNLOCK_AFTER,
        "total_words": len(TERMO_WORDS),
        "daily_top": lb.get("daily_top", []),
        "alltime_top": lb.get("alltime_top", []),
    }


@app.post("/api/games/termo/hint")
def games_termo_hint(body: TermoHintRequest, request: Request):
    day_key, puzzle_number, entry = _get_today_termo_puzzle()
    target = entry["word"]
    wrong_attempts = 0
    won = False
    for raw in (body.guesses or [])[:TERMO_MAX_ATTEMPTS]:
        g = _normalize_termo_word(raw)
        if len(g) != TERMO_WORD_LENGTH:
            continue
        if g == target:
            won = True
            break
        wrong_attempts += 1

    seen = _GUESS_COUNT.get((_client_ip(request), day_key), 0)
    unlocked = (not won) and wrong_attempts >= TERMO_HINT_UNLOCK_AFTER and seen >= TERMO_HINT_UNLOCK_AFTER
    return {
        "ok": True,
        "day_key": day_key,
        "puzzle_number": puzzle_number,
        "unlocked": unlocked,
        "wrong_attempts": wrong_attempts,
        "unlock_after": TERMO_HINT_UNLOCK_AFTER,
        "remaining": max(0, TERMO_HINT_UNLOCK_AFTER - wrong_attempts),
        "hint": entry["hint"] if unlocked else None,
    }


@app.post("/api/games/termo/guess")
def games_termo_guess(body: TermoGuessRequest, request: Request):
    guess = _normalize_termo_word(body.guess)
    if len(guess) != TERMO_WORD_LENGTH:
        raise HTTPException(
            status_code=400,
            detail=f"Digite exatamente {TERMO_WORD_LENGTH} letras de A a Z.",
        )
    day_key, puzzle_number, entry = _get_today_termo_puzzle()
    target = entry["word"]
    k = (_client_ip(request), day_key)
    if len(_GUESS_COUNT) > 5000:
        _GUESS_COUNT.clear()
    _GUESS_COUNT[k] = _GUESS_COUNT.get(k, 0) + 1
    if _GUESS_COUNT[k] > 40:
        raise HTTPException(status_code=429, detail="Muitas tentativas hoje.")
    states = _evaluate_termo_guess(guess, target)
    return {
        "ok": True,
        "day_key": day_key,
        "puzzle_number": puzzle_number,
        "guess": guess,
        "states": states,
        "won": guess == target,
    }


@app.post("/api/games/termo/finish")
def games_termo_finish(body: TermoFinishRequest, request: Request):
    player_name = _sanitize_player_name(body.player_name)
    if len(player_name) < 2:
        raise HTTPException(
            status_code=400,
            detail="Informe um nome entre 2 e 28 caracteres.",
        )

    day_key, puzzle_number, entry = _get_today_termo_puzzle()
    target = entry["word"]

    won = False
    attempts = TERMO_MAX_ATTEMPTS + 1
    valid_guesses = 0
    for raw_guess in (body.guesses or [])[:TERMO_MAX_ATTEMPTS]:
        norm = _normalize_termo_word(raw_guess)
        if len(norm) != TERMO_WORD_LENGTH:
            continue
        valid_guesses += 1
        if norm == target:
            won = True
            attempts = valid_guesses
            break

    seen = _GUESS_COUNT.get((_client_ip(request), day_key), 0)
    if won and seen < 1:
        won = False
        attempts = TERMO_MAX_ATTEMPTS + 1
    if not won and seen < TERMO_MAX_ATTEMPTS:
        raise HTTPException(status_code=403, detail="Partida ainda não terminou.")
    elapsed_ms = max(3000, min(3_600_000, int(body.elapsed_ms or 0)))

    saved = db.submit_termo_score(
        day_key=day_key,
        puzzle_number=puzzle_number,
        player_name=player_name,
        won=won,
        attempts=attempts,
        elapsed_ms=elapsed_ms,
    )
    lb = (
        saved
        if ("daily_top" in saved and "alltime_top" in saved)
        else db.get_termo_leaderboard(day_key)
    )
    return {
        "ok": True,
        "already_played": bool(saved.get("already_played", False)),
        "entry": saved.get("entry"),
        "won": won,
        "attempts": attempts,
        "secret_word": target,
        "day_key": day_key,
        "puzzle_number": puzzle_number,
        "daily_top": lb.get("daily_top", []),
        "alltime_top": lb.get("alltime_top", []),
    }


@app.get("/api/games/termo/leaderboard")
def games_termo_leaderboard(day_key: str | None = None, week_key: str | None = None):
    return db.get_termo_leaderboard(day_key, week_key=week_key)


@app.get("/api/games/arcade/leaderboard")
def games_arcade_leaderboard(day_key: str | None = None, week_key: str | None = None):
    return db.get_arcade_leaderboard(day_key, week_key=week_key)


@app.post("/api/games/arcade/start")
def games_arcade_start(request: Request):
    _check_arcade_rate(request, "start", 15)
    import time as _t, secrets as _s
    return {"ok": True, "session_token": _gsign({"g": "arcade", "nid": _s.token_hex(8), "t0": _t.time()})}


@app.post("/api/games/arcade/score")
def games_arcade_score(body: ArcadeScoreRequest, request: Request):
    _check_arcade_rate(request, "score", 10)
    import time as _t
    tk = _gverify(body.session_token)
    if not tk or tk.get("g") != "arcade":
        raise HTTPException(status_code=403, detail="Sessão inválida.")
    dur = _t.time() - float(tk.get("t0", 0))
    if not (20 <= dur <= 600):
        raise HTTPException(status_code=403, detail="Sessão expirada ou rápida demais.")
    if body.bugs_squashed > 400 or body.score > 185 * max(1, body.bugs_squashed) or body.max_combo > body.bugs_squashed:
        raise HTTPException(status_code=400, detail="Pontuação implausível.")
    if not db.consume_game_nonce(str(tk.get("nid")), "arcade"):
        raise HTTPException(status_code=403, detail="Sessão já utilizada.")
    player_name = _sanitize_player_name(body.player_name)
    if len(player_name) < 2:
        raise HTTPException(
            status_code=400,
            detail="Informe um nome entre 2 e 28 caracteres.",
        )

    if not (0 <= body.score <= 15000):
        raise HTTPException(status_code=400, detail="Pontuação fora do limite permitido.")
    if not (0 <= body.bugs_squashed <= 400):
        raise HTTPException(status_code=400, detail="Quantidade de bugs inválida.")
    if not (0 <= body.max_combo <= 250):
        raise HTTPException(status_code=400, detail="Combo máximo inválido.")

    day_key = db.get_fortaleza_today()
    saved = db.submit_arcade_score(
        day_key=day_key,
        player_name=player_name,
        score=body.score,
        bugs_squashed=body.bugs_squashed,
        max_combo=body.max_combo,
    )
    lb = (
        saved
        if ("daily_top" in saved and "alltime_top" in saved)
        else db.get_arcade_leaderboard(day_key)
    )
    return {
        "ok": True,
        "entry": saved.get("entry"),
        "is_daily_best": bool(saved.get("is_daily_best", False)),
        "is_alltime_best": bool(saved.get("is_alltime_best", False)),
        "day_key": day_key,
        "daily_top": lb.get("daily_top", []),
        "alltime_top": lb.get("alltime_top", []),
    }


# --- Crônicas de Pythos (História) ---
VALID_STORY_ARTIFACTS = {
    "chave_lab01",
    "pincel_neon",
    "xicara_obsidiana",
    "fita_dourada",
    "prisma_logico",
    "xadrez_real",
    "regua_prata",
    "antena_turma",
    "escudo_empatico",
    "selo_acordo",
    "bussola_livre",
    "lente_futuro",
    "reliquia_pythos",
}

STORY_ENIGMAS: dict[str, dict] = {
    "ch0_porta27": {
        "answer": "INFO27",
        "kind": "code",
        "xp": 120,
        "success_msg": "Tranca óptica destravada. Bem-vindo ao Laboratório 01.",
        "hint1": "Combine a sigla do curso técnico com os dois últimos dígitos do ano da turma.",
        "hint2": "São 4 letras (curso de Informática) seguidas de 2 dígitos (2027).",
    },
    "ch1_painel_relogio": {
        "answer": "5213",
        "kind": "code",
        "xp": 150,
        "success_msg": "Painel de emergência do Rack B estabilizado.",
        "hint1": "Confira os registros do Dossiê sobre o horário e o código do painel no Laboratório 01.",
        "hint2": "O código possui exatamente 4 dígitos numéricos.",
    },
    "ch1_cifra_fita": {
        "answer": "ORACULO",
        "kind": "code",
        "xp": 160,
        "success_msg": "Fita Dourada decodificada! A assinatura oculta foi revelada.",
        "hint1": "Desloque cada letra da cifra 'RUDFXOR' em 3 posições para trás no alfabeto (César -3).",
        "hint2": "É o título dado à serpente-naja guardiã do IFJC (7 letras, sem acento).",
    },
    "ch1_reles_logicos": {
        "answer": "BETA",
        "kind": "code",
        "xp": 180,
        "success_msg": "Quadro blindado estabilizado pelo relé correto.",
        "hint1": "Releia os depoimentos dos logs eliminando contradições entre os relés.",
        "hint2": "Considere apenas o segundo canal do painel lógico (em letras gregas).",
    },
    "ch2_sequencia_arquivos": {
        "answer": "139",
        "kind": "code",
        "xp": 170,
        "success_msg": "Cofre de Partições desbloqueado! Cálculo cirúrgico.",
        "hint1": "Na progressão 03 → 07 → 15 → 31 → 63, cada termo dobra o anterior e soma 1 (2^n - 1).",
        "hint2": "Calcule (63 × 2 + 1) e some os 12 arquétipos humanos da turma.",
    },
    "ch2_matriz_subpixel": {
        "answer": "110010011",
        "kind": "matrix",
        "xp": 190,
        "success_msg": "Matriz óptica 3×3 em simetria absoluta! Zero dispersão.",
        "hint1": "Acenda os 3 nós da diagonal principal e mantenha o canto inferior-esquerdo (L3·C1) desligado.",
        "hint2": "Com a diagonal acesa, a linha 2 já atingiu meta 1 e a coluna 1 já atingiu meta 1 — preencha L1·C2 e L3·C2.",
    },
    "ch2_rota_fantasma": {
        "answer": "127.0.0.1",
        "kind": "ip",
        "xp": 180,
        "success_msg": "Origem confirmada: interface de loopback! O servidor está falando consigo mesmo.",
        "hint1": "TTL intacto, 0.00 ms e interface 'lo' indicam tráfego local na própria máquina.",
        "hint2": "Consulte na Tabela de Rotas do IFJC o endereço reservado ao loopback.",
    },
    "ch2_assinatura_espelho": {
        "answer": "ESPELHO",
        "kind": "code",
        "xp": 220,
        "success_msg": "Arquivo PROTOCOLO_ESPELHO.MEM montado na ROM profunda.",
        "hint1": "Converta os pares hexadecimais 45 53 50 45 4C 48 4F usando o Cartão Perfurado ASCII do Dossiê.",
        "hint2": "45=E, 53=S, 50=P... continue a conversão dos 4 bytes restantes para formar uma palavra de 7 letras.",
    },
}

_HINT_THRESHOLDS = {1: 3, 2: 5, 3: 7}


def _enigma_cooldown_sec(wrong_count: int) -> int:
    if wrong_count >= 6:
        return 8
    if wrong_count >= 4:
        return 5
    if wrong_count >= 2:
        return 3
    return 0


def _enigma_session_key(session_id: str, request: Request) -> str:
    clean_sid = re.sub(r"[^a-zA-Z0-9_\-:.]", "", str(session_id or "")).strip()[:96]
    if clean_sid:
        return "sid:" + db.sha256_hex(clean_sid)[:32]
    return "ip:" + db.sha256_hex(_client_ip(request))[:32]


def _normalize_enigma_answer(raw: str, kind: str) -> str:
    text = str(raw or "").strip()
    if kind == "matrix":
        return re.sub(r"[^01]", "", text)
    if kind == "ip":
        return re.sub(r"[^0-9.]", "", text)
    decomposed = unicodedata.normalize("NFKD", text)
    ascii_only = "".join(ch for ch in decomposed if not unicodedata.combining(ch))
    return re.sub(r"[^A-Z0-9]", "", ascii_only.upper())


class StoryEnigmaSolveRequest(BaseModel):
    enigma_id: str = Field(..., min_length=1, max_length=80)
    answer: str = Field(default="", max_length=200)
    session_id: str = Field(default="", max_length=128)


class StoryEnigmaHintRequest(BaseModel):
    enigma_id: str = Field(..., min_length=1, max_length=80)
    tier: int = Field(default=1, ge=1, le=3)
    session_id: str = Field(default="", max_length=128)


@app.post("/api/games/story/enigma/solve")
def games_story_enigma_solve(body: StoryEnigmaSolveRequest, request: Request):
    eid = str(body.enigma_id or "").strip()
    cfg = STORY_ENIGMAS.get(eid)
    if not cfg:
        raise HTTPException(status_code=404, detail="Enigma desconhecido.")
    if not _story_released() and not _story_preview_authorized(request) and os.getenv("CRONICAS_BETA_MODE", "0") != "1":
        raise HTTPException(status_code=403, detail="Crônicas do IFJC libera em 01/02/2027 às 08h00 (horário de Brasília).")

    sk = _enigma_session_key(body.session_id, request)
    now_ts = int(time.time())
    state = db.get_enigma_attempt_state(sk, eid)
    wc = int(state["wrong_count"])

    if not state["solved"] and wc >= 2:
        req_cd = _enigma_cooldown_sec(wc)
        elapsed = now_ts - int(state["last_attempt_ts"])
        if elapsed < req_cd:
            rem = req_cd - elapsed
            return {
                "ok": True,
                "correct": False,
                "enigma_id": eid,
                "wrong_attempts": wc,
                "cooldown_sec": rem,
                "hint1_unlocked": wc >= _HINT_THRESHOLDS[1],
                "hint2_unlocked": wc >= _HINT_THRESHOLDS[2],
                "override_unlocked": wc >= _HINT_THRESHOLDS[3],
                "xp_awarded": 0,
                "message": f"Bloqueio anti-chute ativo. Aguarde {rem}s antes de tentar novamente.",
            }

    submitted = _normalize_enigma_answer(body.answer, cfg["kind"])
    expected = _normalize_enigma_answer(cfg["answer"], cfg["kind"])
    is_correct = bool(submitted) and hmac.compare_digest(submitted, expected)

    if is_correct:
        db.record_enigma_attempt(sk, eid, True, now_ts)
        xp_awarded = int(cfg["xp"])
        proof_token = _gsign(
            {
                "g": "story_enigma",
                "eid": eid,
                "sid": sk,
                "xp": xp_awarded,
                "bypassed": False,
                "ts": now_ts,
            }
        )
        return {
            "ok": True,
            "correct": True,
            "enigma_id": eid,
            "wrong_attempts": wc,
            "cooldown_sec": 0,
            "hint1_unlocked": wc >= _HINT_THRESHOLDS[1],
            "hint2_unlocked": wc >= _HINT_THRESHOLDS[2],
            "override_unlocked": wc >= _HINT_THRESHOLDS[3],
            "xp_awarded": xp_awarded,
            "proof_token": proof_token,
            "message": cfg["success_msg"],
        }

    updated = db.record_enigma_attempt(sk, eid, False, now_ts)
    new_wc = int(updated["wrong_count"])
    cooldown = _enigma_cooldown_sec(new_wc)
    return {
        "ok": True,
        "correct": False,
        "enigma_id": eid,
        "wrong_attempts": new_wc,
        "cooldown_sec": cooldown,
        "hint1_unlocked": new_wc >= _HINT_THRESHOLDS[1],
        "hint2_unlocked": new_wc >= _HINT_THRESHOLDS[2],
        "override_unlocked": new_wc >= _HINT_THRESHOLDS[3],
        "xp_awarded": 0,
        "message": "Acesso negado. Cruze os dados com as pistas do Dossiê.",
    }


@app.post("/api/games/story/enigma/hint")
def games_story_enigma_hint(body: StoryEnigmaHintRequest, request: Request):
    from fastapi.responses import JSONResponse

    eid = str(body.enigma_id or "").strip()
    cfg = STORY_ENIGMAS.get(eid)
    if not cfg:
        raise HTTPException(status_code=404, detail="Enigma desconhecido.")

    tier = int(body.tier)
    needed = _HINT_THRESHOLDS.get(tier, 3)
    sk = _enigma_session_key(body.session_id, request)
    now_ts = int(time.time())
    state = db.get_enigma_attempt_state(sk, eid)
    wc = int(state["wrong_count"])

    flags = {
        "wrong_attempts": wc,
        "hint1_unlocked": wc >= _HINT_THRESHOLDS[1],
        "hint2_unlocked": wc >= _HINT_THRESHOLDS[2],
        "override_unlocked": wc >= _HINT_THRESHOLDS[3],
    }

    if wc < needed:
        return JSONResponse(
            status_code=403,
            content={
                "ok": False,
                "enigma_id": eid,
                "tier": tier,
                **flags,
                "message": f"Protocolo bloqueado. Exige pelo menos {needed} tentativas incorretas (atual: {wc}).",
            },
        )

    if tier == 3:
        db.record_enigma_attempt(sk, eid, True, now_ts)
        override_token = _gsign(
            {
                "g": "story_enigma",
                "eid": eid,
                "sid": sk,
                "xp": 0,
                "bypassed": True,
                "ts": now_ts,
            }
        )
        return {
            "ok": True,
            "enigma_id": eid,
            "tier": 3,
            "bypassed": True,
            "xp_awarded": 0,
            "override_token": override_token,
            "proof_token": override_token,
            **flags,
            "message": "Protocolo de Contorno ativado. Acesso liberado em modo de contingência (0 XP).",
        }

    hint_key = "hint1" if tier == 1 else "hint2"
    xp_penalty = 15 if tier == 1 else 25
    hint_text = cfg[hint_key]
    return {
        "ok": True,
        "enigma_id": eid,
        "tier": tier,
        "hint": hint_text,
        "xp_penalty": xp_penalty,
        **flags,
        "message": hint_text,
    }


def _sanitize_story_token(text: str, max_len: int = 48) -> str:
    cleaned = re.sub(r"<[^>]*>", "", str(text or ""))
    cleaned = re.sub(r"[\x00-\x1f\x7f<>\"'&`]", "", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    if len(cleaned) > max_len:
        cleaned = cleaned[:max_len].strip()
    return cleaned


def _sanitize_story_list(items: list[str] | None, max_items: int = 20, max_len: int = 48) -> list[str]:
    result: list[str] = []
    seen: set[str] = set()
    for raw in items or []:
        if len(result) >= max_items:
            break
        cleaned = _sanitize_story_token(raw, max_len=max_len)
        if cleaned and cleaned not in seen:
            seen.add(cleaned)
            result.append(cleaned)
    return result


def _parse_story_chapters(items: list[int | str] | None) -> list[int]:
    result: set[int] = set()
    for raw in items or []:
        if isinstance(raw, bool):
            continue
        if isinstance(raw, str):
            val = raw.strip().lower()
            if val.startswith("ch") and val[2:].isdigit():
                val = val[2:]
            if not val.isdigit():
                continue
            num = int(val)
        else:
            try:
                num = int(raw)
            except (TypeError, ValueError):
                continue
        if 0 <= num <= 5:
            result.add(num)
    return sorted(result)


class StoryProgressSaveRequest(BaseModel):
    player_name: str = Field(..., min_length=1, max_length=60)
    chapter_unlocked: int = 0
    tutorial_done: bool = False
    chapters_completed: list[int | str] = Field(default_factory=list)
    artifacts: list[str] = Field(default_factory=list)
    achievements: list[str] = Field(default_factory=list)
    enigmas_solved: list[str] = Field(default_factory=list)
    clues: list[str] = Field(default_factory=list)
    endings: list[str] = Field(default_factory=list)
    total_xp: int | None = None
    xp: int | None = None
    ending_key: str = ""


@app.get("/api/games/story/progress")
def games_story_progress(player_name: str = ""):
    name = _sanitize_player_name(player_name)
    if len(name) < 2:
        return {"ok": True, "progress": None}
    return {"ok": True, "progress": db.get_story_progress(name)}


@app.post("/api/games/story/save")
def games_story_save(body: StoryProgressSaveRequest):
    if not _story_released():
        return {
            "ok": True,
            "progress": None,
            "leaderboard": [],
            "ranking_locked": True,
            "release_at": STORY_RELEASE_AT.isoformat(),
        }

    player_name = _sanitize_player_name(body.player_name)
    if len(player_name) < 2:
        raise HTTPException(
            status_code=400,
            detail="Informe um nome entre 2 e 28 caracteres.",
        )

    if not (0 <= body.chapter_unlocked <= 5):
        raise HTTPException(
            status_code=400,
            detail="Capítulo desbloqueado deve estar entre 0 e 5.",
        )

    raw_xp = body.total_xp if body.total_xp is not None else (body.xp if body.xp is not None else 0)
    if not (0 <= raw_xp <= 50000):
        raise HTTPException(
            status_code=400,
            detail="XP total fora do limite permitido (0 a 50000).",
        )

    if len(body.artifacts or []) > 30:
        raise HTTPException(
            status_code=400,
            detail="Máximo de 30 artefatos permitidos.",
        )

    if len(body.achievements or []) > 30:
        raise HTTPException(
            status_code=400,
            detail="Máximo de 30 conquistas permitidas.",
        )

    chapters_completed = _parse_story_chapters(body.chapters_completed)
    raw_artifacts = _sanitize_story_list(body.artifacts, max_items=20, max_len=48)
    artifacts = [a for a in raw_artifacts if a in VALID_STORY_ARTIFACTS]
    achievements = _sanitize_story_list(body.achievements, max_items=20, max_len=48)
    enigmas_solved = _sanitize_story_list(body.enigmas_solved, max_items=30, max_len=64)
    clues = _sanitize_story_list(body.clues, max_items=60, max_len=64)
    endings = _sanitize_story_list(body.endings, max_items=20, max_len=48)
    ending_key = _sanitize_story_token(body.ending_key, max_len=48)
    if not ending_key and endings:
        ending_key = endings[-1]

    # Cap baseado nos totais reais da saga (ch0=640, ch1=1765, ch2=3145 -> 5550 XP total)
    xp_cap = min(
        50000,
        300
        + 800 * max(len(chapters_completed), 1)
        + 200 * len(artifacts)
        + 250 * len(enigmas_solved)
        + 120 * len(achievements),
    )
    safe_total_xp = min(int(raw_xp), xp_cap)

    saved = db.save_story_progress(
        player_name=player_name,
        chapter_unlocked=body.chapter_unlocked,
        chapters_completed=chapters_completed,
        artifacts=artifacts,
        achievements=achievements,
        total_xp=safe_total_xp,
        ending_key=ending_key,
        tutorial_done=bool(body.tutorial_done) or (0 in chapters_completed),
        enigmas_solved=enigmas_solved,
        clues=clues,
        endings=endings,
    )
    return {
        "ok": True,
        "progress": saved,
        "leaderboard": db.get_story_leaderboard(15, min_updated_at=STORY_RELEASE_AT),
    }


@app.get("/api/games/story/leaderboard")
def games_story_leaderboard():
    if not _story_released():
        return {
            "ok": True,
            "leaderboard": [],
            "ranking_locked": True,
            "release_at": STORY_RELEASE_AT.isoformat(),
        }
    return {
        "ok": True,
        "leaderboard": db.get_story_leaderboard(15, min_updated_at=STORY_RELEASE_AT),
    }


# --- Static & Page Routes ---
@app.get("/quiz")
def quiz_page():
    return FileResponse(PUBLIC_DIR / "quiz.html")


@app.get("/infotermo")
def infotermo_page():
    return FileResponse(PUBLIC_DIR / "infotermo.html")


@app.get("/termo")
def termo_page():
    return FileResponse(PUBLIC_DIR / "infotermo.html")


@app.get("/arcade")
def arcade_page():
    return FileResponse(PUBLIC_DIR / "arcade.html")


BRT = timezone(timedelta(hours=-3))
CRONICAS_RELEASE_AT = datetime(2027, 1, 2, 9, 0, 0, tzinfo=BRT)
STORY_RELEASE_AT = CRONICAS_RELEASE_AT
CRONICAS_FEEDBACK_LOG = (
    Path("/tmp/cronicas_beta_feedback.jsonl")
    if os.getenv("VERCEL")
    else BASE_DIR / "data" / "cronicas_beta_feedback.jsonl"
)


def get_cronicas_release_status() -> dict:
    now_brt = datetime.now(BRT)
    remaining = max(0, int((CRONICAS_RELEASE_AT - now_brt).total_seconds()))
    return {
        "unlocked": now_brt >= CRONICAS_RELEASE_AT,
        "server_time_brt": now_brt.isoformat(),
        "release_at_brt": CRONICAS_RELEASE_AT.isoformat(),
        "remaining_seconds": remaining,
    }


def require_cronicas_unlocked(request: Request | None = None) -> None:
    if os.getenv("CRONICAS_BETA_MODE", "0") == "1":
        return
    if _story_preview_authorized(request):
        return
    status = get_cronicas_release_status()
    if not status["unlocked"]:
        raise HTTPException(
            status_code=403,
            detail={
                "error": "CRONICAS_LOCKED",
                "message": "O Crônicas do IFJC será liberado automaticamente ao fim da contagem regressiva.",
                "remaining_seconds": status["remaining_seconds"],
                "release_at_brt": status["release_at_brt"],
            },
        )


@app.get("/api/cronicas/status")
def cronicas_status():
    return get_cronicas_release_status()


@app.get("/api/games/story/release")
def story_release(preview: str = ""):
    key = os.environ.get("STORY_PREVIEW_KEY", "")
    now = datetime.now(BRT)
    left = max(0, int((STORY_RELEASE_AT - now).total_seconds()))
    released = (
        left == 0
        or os.getenv("CRONICAS_BETA_MODE", "0") == "1"
        or bool(key and hmac.compare_digest(preview, key))
    )
    return {"release_at": STORY_RELEASE_AT.isoformat(), "released": released, "seconds_left": left}


@app.get("/cronicas")
def cronicas_page():
    return FileResponse(PUBLIC_DIR / "cronicas.html")


@app.get("/historia")
def historia_page():
    return FileResponse(PUBLIC_DIR / "cronicas.html")


@app.get("/admin")
def admin_page():
    return FileResponse(PUBLIC_DIR / "admin.html")



_STORY_ASSET_PREFIXES = ("/story-", "/cronicas.js", "/cronicas.css", "/cronicas-fx.css", "/cronicas/")
_STORY_PAGES = (
    "/cronicas",
    "/cronicas/",
    "/cronicas/index.html",
    "/cronicas.html",
    "/cronicas/tutorial",
    "/historia",
)


def _story_released() -> bool:
    return datetime.now(BRT) >= STORY_RELEASE_AT


def _story_preview_authorized(request: Request | None) -> bool:
    if request is None:
        return False
    key = os.environ.get("STORY_PREVIEW_KEY", "")
    if not key:
        return False
    cand = (
        request.query_params.get("preview")
        or request.headers.get("X-Story-Preview")
        or request.cookies.get("story_preview")
        or ""
    )
    return bool(cand) and hmac.compare_digest(cand, key)


def _cronicas_player_key(request: Request, player_id: str = "") -> str:
    key = (
        player_id
        or request.query_params.get("player_id")
        or request.headers.get("X-Player-Id")
        or request.cookies.get("cronicas_player_id")
        or request.cookies.get("player_id")
        or ""
    ).strip()
    if not key:
        raise HTTPException(status_code=400, detail="Identificador do jogador ausente.")
    return key[:128]


class CronicasProgressRequest(BaseModel):
    model_config = ConfigDict(extra="allow")

    capitulo: int = Field(default=0, ge=0, le=99)
    sala_atual: str = Field(default="", max_length=120)
    pos_x: float = 0.0
    pos_y: float = 0.0
    pistas: list = Field(default_factory=list)
    enigmas_resolvidos: list = Field(default_factory=list)
    player_id: str = Field(default="", max_length=128)


class CronicasFeedbackRequest(BaseModel):
    capitulo: int | str = Field(default=0)
    sala_atual: str = Field(default="", max_length=120)
    dispositivo: str = Field(default="", max_length=200)
    categoria: str = Field(default="geral", max_length=60)
    mensagem: str = Field(..., min_length=1, max_length=2000)


@app.get("/api/cronicas/progress")
def get_cronicas_progress_endpoint(request: Request, player_id: str = ""):
    require_cronicas_unlocked(request)
    _ensure_db()
    key = _cronicas_player_key(request, player_id)
    return {"ok": True, "progress": db.get_cronicas_progress(key)}


@app.post("/api/cronicas/progress")
def save_cronicas_progress_endpoint(body: CronicasProgressRequest, request: Request):
    require_cronicas_unlocked(request)
    _ensure_db()
    key = _cronicas_player_key(request, body.player_id)
    saved = db.save_cronicas_progress(key, body.model_dump())
    return {"ok": True, "progress": saved}


@app.post("/api/cronicas/feedback")
def post_cronicas_feedback(body: CronicasFeedbackRequest, request: Request):
    entry = {
        "timestamp_brt": datetime.now(BRT).isoformat(),
        "capitulo": body.capitulo,
        "sala_atual": str(body.sala_atual or "").strip()[:120],
        "dispositivo": str(body.dispositivo or "").strip()[:200],
        "categoria": str(body.categoria or "geral").strip()[:60],
        "mensagem": str(body.mensagem or "").strip()[:2000],
    }
    if not entry["mensagem"]:
        raise HTTPException(status_code=400, detail="Mensagem de feedback vazia.")
    try:
        CRONICAS_FEEDBACK_LOG.parent.mkdir(parents=True, exist_ok=True)
        with CRONICAS_FEEDBACK_LOG.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(entry, ensure_ascii=False) + "\n")
    except OSError:
        fallback_log = Path("/tmp/cronicas_beta_feedback.jsonl")
        with fallback_log.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(entry, ensure_ascii=False) + "\n")
    return {"ok": True}


# ───────────────────────── Feedback (Neon/Postgres + e-mail) ─────────────────────────
FEEDBACK_TO = os.getenv("FEEDBACK_TO", "fabricioguilherme445@gmail.com").strip() or "fabricioguilherme445@gmail.com"
FEEDBACK_TIPOS = ("Sugestão de Melhoria", "Reportar Bug", "Elogio / Ideia", "Dúvida")
_FEEDBACK_RATE: dict = {}
_DB_READY = False


def _ensure_db() -> None:
    """Idempotent lazy init (serverless cold starts may skip FastAPI lifespan)."""
    global _DB_READY
    if _DB_READY:
        return
    db.init_db()
    _DB_READY = True


class PortalFeedbackRequest(BaseModel):
    tipo: str = Field(default="Sugestão de Melhoria", max_length=60)
    autor: str = Field(default="", max_length=60)
    mensagem: str = Field(..., min_length=1, max_length=800)
    pagina_origem: str = Field(default="", max_length=200)
    capitulo_ou_sala: str = Field(default="", max_length=120)
    dispositivo: str = Field(default="", max_length=200)


def _send_feedback_email(subject: str, body: str) -> str:
    """Returns 'sent', 'skipped' (no provider configured) or 'failed'."""
    import smtplib
    import urllib.request
    from email.message import EmailMessage

    resend_key = os.getenv("RESEND_API_KEY", "").strip()
    if resend_key:
        try:
            payload = json.dumps(
                {
                    "from": os.getenv("RESEND_FROM", "INFOJC <onboarding@resend.dev>"),
                    "to": [FEEDBACK_TO],
                    "subject": subject,
                    "text": body,
                }
            ).encode("utf-8")
            req = urllib.request.Request(
                "https://api.resend.com/emails",
                data=payload,
                headers={"Authorization": f"Bearer {resend_key}", "Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=8) as r:
                return "sent" if 200 <= r.status < 300 else "failed"
        except Exception:
            return "failed"

    host = os.getenv("SMTP_HOST", "").strip()
    if host:
        try:
            port = int(os.getenv("SMTP_PORT", "587") or 587)
            user = os.getenv("SMTP_USER", "").strip()
            pwd = os.getenv("SMTP_PASS", "") or os.getenv("SMTP_PASSWORD", "")
            msg = EmailMessage()
            msg["Subject"] = subject
            msg["From"] = os.getenv("SMTP_FROM", user or FEEDBACK_TO)
            msg["To"] = FEEDBACK_TO
            msg.set_content(body)
            if port == 465:
                with smtplib.SMTP_SSL(host, port, timeout=8) as s:
                    if user:
                        s.login(user, pwd)
                    s.send_message(msg)
            else:
                with smtplib.SMTP(host, port, timeout=8) as s:
                    s.starttls()
                    if user:
                        s.login(user, pwd)
                    s.send_message(msg)
            return "sent"
        except Exception:
            return "failed"
    return "skipped"


def _clean_line(text: str, limit: int) -> str:
    return " ".join(str(text or "").split())[:limit]


@app.post("/api/feedback")
def post_portal_feedback(body: PortalFeedbackRequest, request: Request):
    ip = _client_ip(request)
    now = time.time()
    hits = [t for t in _FEEDBACK_RATE.get(ip, []) if now - t < 60]
    if len(hits) >= 5:
        raise HTTPException(status_code=429, detail="Muitos envios seguidos. Aguarde um minuto e tente de novo.")
    hits.append(now)
    _FEEDBACK_RATE[ip] = hits

    mensagem = str(body.mensagem or "").strip()[:800]
    if not mensagem:
        raise HTTPException(status_code=400, detail="Escreva uma mensagem antes de enviar.")
    tipo = body.tipo if body.tipo in FEEDBACK_TIPOS else FEEDBACK_TIPOS[0]
    autor = _clean_line(body.autor, 60)
    pagina = _clean_line(body.pagina_origem, 200) or "/"
    sala = _clean_line(body.capitulo_ou_sala, 120)
    disp = _clean_line(body.dispositivo, 200)

    try:
        _ensure_db()
        fid = db.save_portal_feedback(tipo, autor, mensagem, pagina, sala, disp)
    except Exception:
        raise HTTPException(status_code=503, detail="Não foi possível salvar agora. Use \"Abrir Rascunho no E-mail\".")

    subject = f"[INFOJC Feedback] {tipo} — {pagina}"
    email_body = (
        f"Tipo: {tipo}\nAutor: {autor or '(anônimo)'}\nPágina: {pagina}\n"
        f"Capítulo/Sala: {sala or '-'}\nDispositivo: {disp or '-'}\nID: {fid}\n\n{mensagem}\n"
    )
    email_status = _send_feedback_email(subject, email_body)
    return {"ok": True, "id": fid, "email": email_status}


@app.get("/api/admin/feedback")
def admin_list_feedback(_user: str = Depends(require_admin)):
    _ensure_db()
    return {"items": db.list_portal_feedback()}


# ───────────────────────── Missões semanais (sync por dispositivo) ─────────────────────────
_MISSION_ID_RE = re.compile(r"^[A-Za-z0-9_.-]{6,128}$")
_WEEK_KEY_RE = re.compile(r"^weekly_missions_\d{4}_W\d{2}$")


class WeeklyMissionsBody(BaseModel):
    device_id: str
    week_key: str
    state: dict


@app.get("/api/missions")
def get_weekly_missions_endpoint(device_id: str = "", week_key: str = ""):
    if not _MISSION_ID_RE.match(device_id) or not _WEEK_KEY_RE.match(week_key):
        raise HTTPException(status_code=400, detail="Parâmetros inválidos.")
    try:
        _ensure_db()
        return {"ok": True, "state": db.get_weekly_missions(device_id, week_key)}
    except Exception:
        return {"ok": False, "state": None}


@app.post("/api/missions")
def save_weekly_missions_endpoint(body: WeeklyMissionsBody):
    if not _MISSION_ID_RE.match(body.device_id) or not _WEEK_KEY_RE.match(body.week_key):
        raise HTTPException(status_code=400, detail="Parâmetros inválidos.")
    try:
        _ensure_db()
        db.save_weekly_missions(body.device_id, body.week_key, body.state)
    except ValueError:
        raise HTTPException(status_code=413, detail="Estado grande demais.")
    except Exception:
        return {"ok": False}
    return {"ok": True}


class SessionClearBody(BaseModel):
    scopes: list[str] = Field(default_factory=list)
    player_id: str = Field(default="", max_length=128)
    device_id: str = Field(default="", max_length=128)
    player_name: str = Field(default="", max_length=80)


@app.post("/api/session/clear")
def clear_user_session(body: SessionClearBody, response: Response):
    scopes = [str(s).strip().lower() for s in (body.scopes or []) if str(s).strip()]
    deleted = {"cronicas": 0, "termo": 0, "arcade": 0, "site": 0}
    try:
        _ensure_db()
        deleted = db.clear_player_data(
            scopes=scopes,
            player_id=body.player_id,
            device_id=body.device_id,
            player_name=body.player_name,
        )
    except Exception:
        pass
    if "cronicas" in scopes or "site" in scopes:
        response.delete_cookie("story_preview", path="/")
    return {"ok": True, "deleted": deleted}

@app.middleware("http")
async def _gate_and_headers(request: Request, call_next):
    path = request.url.path
    preview = os.getenv("STORY_PREVIEW_KEY", "")
    query_pv = request.query_params.get("preview", "")
    cookie_pv = request.cookies.get("story_preview", "")
    header_pv = request.headers.get("X-Story-Preview", "")
    bypass = (
        os.getenv("CRONICAS_BETA_MODE", "0") == "1"
        or (
            bool(preview)
            and (
                (bool(query_pv) and hmac.compare_digest(query_pv, preview))
                or (bool(cookie_pv) and hmac.compare_digest(cookie_pv, preview))
                or (bool(header_pv) and hmac.compare_digest(header_pv, preview))
            )
        )
    )
    set_pv = bool(preview) and bool(query_pv) and hmac.compare_digest(query_pv, preview)
    resp = None
    if not _story_released() and not bypass:
        if path in _STORY_PAGES:
            resp = FileResponse(PUBLIC_DIR / "cronicas-aguarde.html")
            resp.headers["Cache-Control"] = "no-store"
        elif path.startswith(_STORY_ASSET_PREFIXES):
            from fastapi.responses import JSONResponse
            resp = JSONResponse(
                {"detail": "Em breve — estreia em 02/01/2027 às 09h00 (horário de Brasília)."},
                status_code=403,
                headers={"Cache-Control": "no-store"},
            )
    if resp is None:
        resp = await call_next(request)
    if set_pv:
        resp.set_cookie(
            "story_preview",
            preview,
            httponly=True,
            samesite="lax",
            max_age=60 * 60 * 24,
            secure=(request.headers.get("x-forwarded-proto", request.url.scheme) == "https"),
            path="/",
        )
    if path.startswith("/assets/"):
        resp.headers.setdefault("Cache-Control", "public, max-age=604800, stale-while-revalidate=86400")
    resp.headers.setdefault("X-Content-Type-Options", "nosniff")
    resp.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    resp.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    resp.headers.setdefault(
        "Content-Security-Policy",
        "default-src 'self'; "
        "script-src 'self' 'unsafe-inline'; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        "font-src 'self' https://fonts.gstatic.com data:; "
        "img-src 'self' data: blob:; "
        "connect-src 'self'; "
        "frame-ancestors 'self'",
    )
    return resp


app.mount("/", StaticFiles(directory=str(PUBLIC_DIR), html=True), name="public")
