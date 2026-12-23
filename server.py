"""FastAPI server for Portal dos Calouros INFOJC 2027 (Render-ready)."""
import base64
import hashlib
import hmac
import json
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


def compute_personality(body: ProfileCreateRequest) -> dict:
    scores = {k: 0 for k in PERSONALIDADES_CURSO}

    group_map = {
        "visual": "criativo_madrugada",
        "salvar": "resolvedor_bo",
        "organizar": "estrategista",
        "testar": "curioso_sem_freio",
        "analisar": "mente_analitica",
        "apresentar": "comunicador",
        "focar": "cafe_e_foco",
    }
    if body.estilo_grupo in group_map:
        scores[group_map[body.estilo_grupo]] += 4

    react_map = {
        "criativo": "criativo_madrugada",
        "desenrolar": "resolvedor_bo",
        "plano_b": "estrategista",
        "fuçar": "curioso_sem_freio",
        "observar": "mente_analitica",
        "acalmar": "comunicador",
        "insistir": "cafe_e_foco",
    }
    if body.reacao_imprevisto in react_map:
        scores[react_map[body.reacao_imprevisto]] += 3

    time_map = {
        "madrugada": "criativo_madrugada",
        "pressao": "resolvedor_bo",
        "planejado": "estrategista",
        "qualquer_hora": "curioso_sem_freio",
        "silencio": "mente_analitica",
        "com_gente": "comunicador",
        "cafe": "cafe_e_foco",
    }
    if body.horario_pico in time_map:
        scores[time_map[body.horario_pico]] += 2

    area_bonus = {
        "Web & Design": "criativo_madrugada",
        "Programação": "cafe_e_foco",
        "Redes & Infra": "resolvedor_bo",
        "Robótica & Hardware": "curioso_sem_freio",
        "IA & Dados": "mente_analitica",
        "Jogos Digitais": "criativo_madrugada",
        "Projetos & Gestão": "estrategista",
        "Comunicação & Eventos": "comunicador",
    }
    if body.area_interesse in area_bonus:
        scores[area_bonus[body.area_interesse]] += 2

    text = f"{body.expectativa} {body.recado}".lower()
    if any(w in text for w in ("design", "arte", "bonito", "criativ", "video", "foto")):
        scores["criativo_madrugada"] += 1
    if any(w in text for w in ("amizade", "conhecer", "galera", "turma", "conversar")):
        scores["comunicador"] += 1
    if any(w in text for w in ("desafio", "meta", "melhor", "foco", "passar")):
        scores["cafe_e_foco"] += 1
    if any(w in text for w in ("organiza", "projeto", "equipe", "planej")):
        scores["estrategista"] += 1
    if any(w in text for w in ("curios", "aprender", "novo", "testar", "robo")):
        scores["curioso_sem_freio"] += 1
    if any(w in text for w in ("lógica", "logica", "resolver", "pensar", "dados")):
        scores["mente_analitica"] += 1

    # Deterministic tiebreaker based on student name
    keys = list(PERSONALIDADES_CURSO.keys())
    max_score = max(scores.values())
    tied = [k for k in keys if scores[k] == max_score]
    if len(tied) == 1:
        best_key = tied[0]
    else:
        idx = int(hashlib.sha256(body.nome.lower().encode("utf-8")).hexdigest(), 16) % len(tied)
        best_key = tied[idx]

    return {"key": best_key, **PERSONALIDADES_CURSO[best_key]}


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
