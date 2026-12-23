"""FastAPI server for Portal dos Calouros INFOJC 2027 (Render-ready)."""
import base64
import hashlib
import hmac
import json
import math
import os
import secrets
import time
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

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
ADMIN_PASS = os.getenv("ADMIN_PASS", "infojc2027")
SESSION_SECRET = os.getenv("SESSION_SECRET", secrets.token_hex(32))
COOKIE_NAME = "infojc_admin_session"
SESSION_TTL = 60 * 60 * 12  # 12h


PERSONALIDADES_CURSO = {
    "criativo_madrugada": {
        "title": "O(a) Criativo(a) da Madrugada",
        "short": "Criativo da Madrugada",
        "code": "ESTUDO DE CRIATIVIDADE NOTURNA • IFJC-01",
        "tagline": "47 abas abertas e uma estética impecável.",
        "study": "Levantamentos do Observatório de Produtividade Estudantil indicam que 93,8% das pessoas com esse perfil têm as melhores ideias depois das 22h e transformam qualquer trabalho simples da escola em capa de revista.",
        "traits": ["Olho clínico pro visual", "Ideias fora da caixa", "Rende melhor com fone"],
        "accent": "#F8D872",
    },
    "resolvedor_bo": {
        "title": "O(a) Resolvedor(a) de B.O.",
        "short": "Resolvedor de B.O.",
        "code": "RELATÓRIO DE CRISE ACADÊMICA • IFJC-02",
        "tagline": "Calma sob pressão quando tudo resolve travar.",
        "study": "Dados de campo no campus comprovam que, quando o computador trava 2 minutos antes da apresentação ou o projeto decide falhar, toda a sala olha automaticamente para você — e, por algum milagre estatístico, você dá um jeito.",
        "traits": ["Sangue frio", "Desenrolado(a)", "Salva apresentações"],
        "accent": "#60A5FA",
    },
    "estrategista": {
        "title": "O(a) Estrategista do Grupo",
        "short": "Estrategista do Grupo",
        "code": "PARECER DE GESTÃO DE TURMA • IFJC-03",
        "tagline": "Já chegou sabendo a data de todas as provas.",
        "study": "Pesquisas longitudinais mostram que 96,4% dos grupos escolares só entregam no prazo graças a alguém com o seu perfil: você divide as tarefas, cobra os sumidos com educação e salva a nota da equipe inteira.",
        "traits": ["Organização nível pro", "Liderança natural", "Zero atraso"],
        "accent": "#34D399",
    },
    "curioso_sem_freio": {
        "title": "O(a) Curioso(a) Sem Freio",
        "short": "Curioso Sem Freio",
        "code": "DOSSIÊ DE EXPLORAÇÃO PRÁTICA • IFJC-04",
        "tagline": "Clica em tudo pra ver o que acontece.",
        "study": "Evidências comportamentais revelam que você não consegue ver uma ferramenta nova, um site diferente ou um equipamento de laboratório sem testar tudo — sempre com um 'e se a gente fizesse assim?' na ponta da língua.",
        "traits": ["Mão na massa", "Descobre novidades antes", "Aprende testando"],
        "accent": "#FB923C",
    },
    "mente_analitica": {
        "title": "O(a) Mente Analítica",
        "short": "Mente Analítica",
        "code": "NOTA OBSERVACIONAL • IFJC-05",
        "tagline": "Fala pouco, mas quando fala resolve tudo.",
        "study": "Estudos cognitivos apontam que você observa a situação em silêncio enquanto todo mundo debate, percebe o único detalhe que passou despercebido e solta a frase exata que fecha a questão.",
        "traits": ["Observador(a)", "Lógica afiada", "Precisão cirúrgica"],
        "accent": "#A78BFA",
    },
    "comunicador": {
        "title": "O(a) Comunicador(a) da Turma",
        "short": "Comunicador da Turma",
        "code": "ÍNDICE DE CARISMA ESCOLAR • IFJC-06",
        "tagline": "Faz amizade já na fila do intervalo.",
        "study": "Análises sociais no campus confirmam que pessoas desse arquétipo enturmam todo mundo na primeira semana, dominam a fala na frente da sala e mantêm o grupo do WhatsApp vivo o semestre inteiro.",
        "traits": ["Carisma instantâneo", "Boa oratória", "Une a turma"],
        "accent": "#F472B6",
    },
    "cafe_e_foco": {
        "title": "O(a) Competitivo(a) do Café & Foco",
        "short": "Café & Foco",
        "code": "PROTOCOLO DE ALTA PERFORMANCE • IFJC-07",
        "tagline": "Encara cada desafio como uma fase pra zerar.",
        "study": "Relatórios de desempenho acadêmico demonstram que você transforma cada matéria difícil em meta pessoal: se travou, respira fundo, toma um café (ou água gelada) e só sai quando fecha a missão.",
        "traits": ["Determinação total", "Adora um desafio", "Modo foco ativado"],
        "accent": "#FBBF24",
    },
}

PSYCH_DIMENSIONS = [
    {"key": "abertura", "label": "Abertura & Criatividade"},
    {"key": "conscienciosidade", "label": "Organização & Método"},
    {"key": "extroversao", "label": "Comunicação & Socialização"},
    {"key": "resiliencia", "label": "Regulação Emocional"},
    {"key": "analise", "label": "Pensamento Analítico"},
    {"key": "foco", "label": "Imersão & Persistência"},
]

ARCHETYPE_VECTORS = {
    "criativo_madrugada": {"abertura": 95, "conscienciosidade": 45, "extroversao": 50, "resiliencia": 60, "analise": 55, "foco": 82},
    "resolvedor_bo": {"abertura": 62, "conscienciosidade": 58, "extroversao": 64, "resiliencia": 96, "analise": 78, "foco": 74},
    "estrategista": {"abertura": 55, "conscienciosidade": 96, "extroversao": 70, "resiliencia": 76, "analise": 72, "foco": 68},
    "curioso_sem_freio": {"abertura": 92, "conscienciosidade": 42, "extroversao": 68, "resiliencia": 64, "analise": 68, "foco": 60},
    "mente_analitica": {"abertura": 68, "conscienciosidade": 76, "extroversao": 28, "resiliencia": 74, "analise": 97, "foco": 84},
    "comunicador": {"abertura": 72, "conscienciosidade": 60, "extroversao": 97, "resiliencia": 78, "analise": 48, "foco": 54},
    "cafe_e_foco": {"abertura": 58, "conscienciosidade": 82, "extroversao": 42, "resiliencia": 70, "analise": 80, "foco": 97},
}

PSYCH_QUESTIONS = [
    {
        "id": "q1",
        "facet": "Tomada de Decisão & Ambiguidade",
        "prompt": "Você recebe um desafio novo sem um passo a passo pronto. Qual é o seu primeiro impulso mental?",
        "options": [
            {"id": "a", "label": "Imagino possibilidades diferentes e começo rascunhando uma visão própria de como aquilo poderia ficar.", "weights": {"abertura": 20, "foco": 8, "conscienciosidade": -4}},
            {"id": "b", "label": "Divido o problema em etapas pequenas, listo o que falta saber e monto um cronograma mental.", "weights": {"conscienciosidade": 22, "analise": 10, "abertura": -4}},
            {"id": "c", "label": "Saio testando na prática, mexendo nas opções e aprendendo com os erros até fazer sentido.", "weights": {"abertura": 16, "resiliencia": 10, "conscienciosidade": -8}},
            {"id": "d", "label": "Paro em silêncio para entender a lógica por trás do problema antes de dar o primeiro passo.", "weights": {"analise": 22, "foco": 10, "extroversao": -6}},
            {"id": "e", "label": "Chamo alguém para trocar uma ideia rápida — pensar em voz alta clareia meu raciocínio.", "weights": {"extroversao": 20, "abertura": 6, "resiliencia": 6}},
        ],
    },
    {
        "id": "q2",
        "facet": "Regulação Emocional sob Pressão",
        "prompt": "Faltam 10 minutos para uma entrega importante e algo inesperado quebra tudo. O que acontece com você por dentro?",
        "options": [
            {"id": "a", "label": "Meu cérebro entra em modo frio: ignoro o pânico ao redor e vou direto isolar a causa do erro.", "weights": {"resiliencia": 24, "analise": 14, "extroversao": -4}},
            {"id": "b", "label": "Fico tenso(a) no primeiro segundo, mas transformo a adrenalina em foco absoluto para não desistir.", "weights": {"foco": 20, "resiliencia": 10, "conscienciosidade": 6}},
            {"id": "c", "label": "Respiro, reorganizo as prioridades e aciono meu plano B ou redistribuo o que ainda dá tempo.", "weights": {"conscienciosidade": 18, "resiliencia": 14, "extroversao": 6}},
            {"id": "d", "label": "Uso o improviso a meu favor: adapto a ideia original para algo diferente que ainda funcione.", "weights": {"abertura": 20, "resiliencia": 12, "conscienciosidade": -6}},
            {"id": "e", "label": "Tento manter o clima leve e acalmar quem está desesperado para o grupo não travar.", "weights": {"extroversao": 20, "resiliencia": 14, "analise": -4}},
        ],
    },
    {
        "id": "q3",
        "facet": "Bateria Social & Posicionamento",
        "prompt": "Em um ambiente cheio de pessoas que você acabou de conhecer (como a primeira semana no campus), como você se sente e age?",
        "options": [
            {"id": "a", "label": "Puxo assunto naturalmente, apresento pessoas umas às outras e logo já sei o nome de metade da sala.", "weights": {"extroversao": 26, "resiliencia": 6, "analise": -4}},
            {"id": "b", "label": "Observo mais do que falo no começo; prefiro conversas profundas com 1 ou 2 pessoas do que roda grande.", "weights": {"analise": 16, "foco": 10, "extroversao": -16}},
            {"id": "c", "label": "Fico atento(a) ao que precisa ser combinado no grupo e acabo tomando a frente na organização.", "weights": {"conscienciosidade": 18, "extroversao": 12, "resiliencia": 6}},
            {"id": "d", "label": "Procuro gente que curta trocar referências, curiosidades ou ideias diferentes das comuns.", "weights": {"abertura": 18, "extroversao": 6, "foco": 4}},
            {"id": "e", "label": "Interajo bem na hora, mas depois preciso de um tempo só meu, com fone ou silêncio, para recarregar.", "weights": {"foco": 14, "abertura": 10, "extroversao": -8}},
        ],
    },
    {
        "id": "q4",
        "facet": "Atenção & Estilo Cognitivo",
        "prompt": "Quando você analisa o projeto ou a apresentação de outra pessoa, o que seu olhar nota primeiro?",
        "options": [
            {"id": "a", "label": "A estética, a harmonia, os detalhes visuais e se aquilo passa uma sensação autêntica.", "weights": {"abertura": 22, "foco": 6, "analise": -2}},
            {"id": "b", "label": "A falha de lógica, a inconsistência escondida ou o detalhe técnico que ninguém percebeu.", "weights": {"analise": 24, "conscienciosidade": 8, "extroversao": -4}},
            {"id": "c", "label": "Como aquilo funciona nos bastidores e o que aconteceria se alguém testasse fora do padrão.", "weights": {"abertura": 14, "analise": 14, "resiliencia": 6}},
            {"id": "d", "label": "Se o objetivo está claro, se os prazos fazem sentido e o que precisa ser ajustado na execução.", "weights": {"conscienciosidade": 22, "resiliencia": 8}},
            {"id": "e", "label": "Como o público vai reagir e de que jeito aquilo poderia ser comunicado de forma mais envolvente.", "weights": {"extroversao": 20, "abertura": 10}},
        ],
    },
    {
        "id": "q5",
        "facet": "Motivação Intrínseca",
        "prompt": "O que te traz mais satisfação genuína ao concluir um trabalho difícil?",
        "options": [
            {"id": "a", "label": "Olhar para o resultado e sentir que ficou único, bonito e com a minha assinatura.", "weights": {"abertura": 22, "foco": 10}},
            {"id": "b", "label": "A sensação de dever cumprido: meta batida, tudo no prazo e sem pendências.", "weights": {"conscienciosidade": 20, "foco": 14}},
            {"id": "c", "label": "Ver o problema que parecia impossível finalmente destravado e funcionando.", "weights": {"resiliencia": 16, "analise": 14, "foco": 8}},
            {"id": "d", "label": "Ter descoberto um caminho ou ferramenta nova que eu nem sabia que existia antes.", "weights": {"abertura": 18, "analise": 8, "conscienciosidade": -4}},
            {"id": "e", "label": "O reconhecimento da equipe e saber que todo mundo cresceu junto no processo.", "weights": {"extroversao": 22, "resiliencia": 8}},
        ],
    },
    {
        "id": "q6",
        "facet": "Relação com Regras vs. Experimentação",
        "prompt": "Sobre seguir roteiros, normas e padrões prontos:",
        "options": [
            {"id": "a", "label": "Gosto de regras claras e checklists — eles me dão segurança para entregar com qualidade.", "weights": {"conscienciosidade": 24, "analise": 6, "abertura": -6}},
            {"id": "b", "label": "Uso o roteiro como ponto de partida, mas quase sempre mudo algo para testar se fica melhor.", "weights": {"abertura": 18, "foco": 6, "conscienciosidade": -4}},
            {"id": "c", "label": "Sigo o essencial, mas na prática confio mais na minha leitura do momento do que no papel.", "weights": {"resiliencia": 18, "extroversao": 8, "conscienciosidade": -8}},
            {"id": "d", "label": "Questiono o porquê da regra: se a lógica dela fizer sentido, sigo à risca; se não, busco otimizar.", "weights": {"analise": 22, "foco": 8}},
        ],
    },
    {
        "id": "q7",
        "facet": "Ritmo de Fluxo & Energia Mental",
        "prompt": "Em qual cenário você entra no seu melhor estado de concentração (estado de fluxo)?",
        "options": [
            {"id": "a", "label": "De noite ou madrugada, com fone de ouvido e o mundo desligado ao redor.", "weights": {"foco": 20, "abertura": 14, "extroversao": -10}},
            {"id": "b", "label": "Em blocos bem definidos durante o dia, riscando tarefa por tarefa da lista.", "weights": {"conscienciosidade": 22, "foco": 10, "resiliencia": 6}},
            {"id": "c", "label": "Quando tenho um desafio competitivo ou um prazo apertado que exige superação.", "weights": {"foco": 18, "resiliencia": 16, "analise": 6}},
            {"id": "d", "label": "No silêncio absoluto, sem interrupções, podendo pensar com profundidade.", "weights": {"analise": 18, "foco": 16, "extroversao": -12}},
            {"id": "e", "label": "Em movimento, trocando ideia com pessoas ou alternando entre várias curiosidades.", "weights": {"extroversao": 18, "abertura": 12, "foco": -4}},
        ],
    },
    {
        "id": "q8",
        "facet": "Reação ao Erro & Aprendizagem",
        "prompt": "Quando você erra feio em algo que tentou fazer sozinho(a), qual é a sua reação mais honesta?",
        "options": [
            {"id": "a", "label": "Fico incomodado(a) até entender exatamente onde a lógica falhou e corrigir pela raiz.", "weights": {"analise": 20, "foco": 14}},
            {"id": "b", "label": "Dou uma respirada, aceito que faz parte e já parto para tentar de outro jeito.", "weights": {"resiliencia": 22, "abertura": 8}},
            {"id": "c", "label": "Anoto o que deu errado para não repetir o mesmo erro no próximo planejamento.", "weights": {"conscienciosidade": 20, "resiliencia": 8}},
            {"id": "d", "label": "Peço feedback para alguém de confiança ou debato o erro para enxergar de fora.", "weights": {"extroversao": 18, "resiliencia": 10}},
            {"id": "e", "label": "Encaro como um experimento que mostrou um caminho curioso e testo uma alternativa diferente.", "weights": {"abertura": 20, "resiliencia": 10, "conscienciosidade": -4}},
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
            "visual": {"abertura": 25, "foco": 10},
            "salvar": {"resiliencia": 25, "analise": 10},
            "organizar": {"conscienciosidade": 25, "extroversao": 8},
            "testar": {"abertura": 22, "extroversao": 8, "conscienciosidade": -8},
            "analisar": {"analise": 25, "foco": 10, "extroversao": -10},
            "apresentar": {"extroversao": 25, "resiliencia": 8},
            "focar": {"foco": 25, "conscienciosidade": 12},
            "criativo": {"abertura": 18, "resiliencia": 8},
            "desenrolar": {"resiliencia": 22, "analise": 8},
            "plano_b": {"conscienciosidade": 20, "resiliencia": 10},
            "fuçar": {"abertura": 16, "resiliencia": 10},
            "observar": {"analise": 20, "resiliencia": 10},
            "acalmar": {"extroversao": 18, "resiliencia": 12},
            "insistir": {"foco": 22, "resiliencia": 10},
            "madrugada": {"foco": 16, "abertura": 12},
            "pressao": {"resiliencia": 16, "foco": 10},
            "planejado": {"conscienciosidade": 18},
            "qualquer_hora": {"abertura": 14, "extroversao": 6},
            "silencio": {"analise": 16, "foco": 12, "extroversao": -10},
            "com_gente": {"extroversao": 18},
            "cafe": {"foco": 18, "conscienciosidade": 10},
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
        "Web & Design": ("criativo_madrugada", 3.0),
        "Jogos Digitais": ("criativo_madrugada", 2.5),
        "Programação": ("cafe_e_foco", 2.5),
        "Redes & Infra": ("resolvedor_bo", 3.0),
        "Robótica & Hardware": ("curioso_sem_freio", 3.0),
        "IA & Dados": ("mente_analitica", 3.0),
        "Projetos & Gestão": ("estrategista", 3.0),
        "Comunicação & Eventos": ("comunicador", 3.0),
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
    ]
    for arch_key, words in keyword_nudges:
        if any(w in text for w in words):
            affinities[arch_key] += 1.5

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
def admin_login(body: LoginRequest, response: Response):
    u_ok = hmac.compare_digest(body.username.strip(), ADMIN_USER)
    p_ok = hmac.compare_digest(body.password, ADMIN_PASS)
    if not (u_ok and p_ok):
        raise HTTPException(status_code=401, detail="Usuário ou senha inválidos.")
    token = _sign_token(ADMIN_USER)
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        max_age=SESSION_TTL,
    )
    return {"ok": True, "username": ADMIN_USER}


@app.post("/api/admin/logout")
def admin_logout(response: Response):
    response.delete_cookie(COOKIE_NAME)
    return {"ok": True}


@app.get("/api/admin/dashboard")
def admin_dashboard(_user: str = Depends(require_admin)):
    return {
        "settings": db.get_settings(),
        "faq": db.list_faq(),
        "students": db.list_approved_students(),
        "commission": db.list_commission(),
        "profiles": db.list_profiles(include_unapproved=True),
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


# --- Static & Page Routes ---
@app.get("/admin")
def admin_page():
    return FileResponse(PUBLIC_DIR / "admin.html")


app.mount("/", StaticFiles(directory=str(PUBLIC_DIR), html=True), name="public")
