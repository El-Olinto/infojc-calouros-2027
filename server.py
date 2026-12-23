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

ADMIN_USER = os.getenv("ADMIN_USER", "admin")
ADMIN_PASS = os.getenv("ADMIN_PASS", "infojc2027")
SESSION_SECRET = os.getenv("SESSION_SECRET", secrets.token_hex(32))
COOKIE_NAME = "infojc_admin_session"
SESSION_TTL = 60 * 60 * 12  # 12h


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
    reacao_erro: str = Field(default="", max_length=40)
    combustivel: str = Field(default="", max_length=40)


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


class ProfileApproveRequest(BaseModel):
    approved: bool


# --- Public API ---
@app.get("/api/health")
def health():
    return {"ok": True, "db": "postgres" if db.USE_POSTGRES else "sqlite"}


@app.get("/api/site")
def get_site_data():
    approved = db.list_approved_names()
    return {
        "settings": db.get_settings(),
        "faq": db.list_faq(),
        "approvedNames": [s["nome"] for s in approved],
        "approvedCount": len(approved),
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


PERSONALIDADES_TI = {
    "darkmode": {
        "title": "Arquiteto(a) do Dark Mode",
        "code": "LAUDO TÉCNICO INFOJC-01",
        "study": "Estudos do Laboratório de Ergonomia Cromática do IFJC apontam que 94,7% dos estudantes que alinham botões às 23h desenvolvem senso estético avançado e intolerância imediata a tema claro.",
    },
    "pontovirgula": {
        "title": "Domador(a) de Ponto e Vírgula",
        "code": "NOTA TÉCNICA Nº 404/IFJC",
        "study": "Pesquisas empíricas em compiladores mostram que 87,3% dos bugs misteriosos desaparecem após três goles de café e um print('chegou aqui') posicionado com precisão cirúrgica.",
    },
    "caboazul": {
        "title": "Mago(a) do Cabo Azul",
        "code": "RELATÓRIO DE LATÊNCIA 2027.1",
        "study": "Dados da Comissão de Conectividade Acadêmica indicam que perfis como o seu detectam se a culpa é do roteador, do DNS ou do cabo mal encaixado antes mesmo do primeiro ping retornar.",
    },
    "gambiarra": {
        "title": "Cientista da Gambiarra Elegante",
        "code": "ESTUDO DE BANCADA VOL. III",
        "study": "Evidências de laboratório confirmam que, na presença de um Arduino, fita isolante e dois jumpers, seu cérebro atinge eficiência equivalente a um servidor refrigerado a ventilador.",
    },
    "oraculo": {
        "title": "Oráculo do Banco de Dados",
        "code": "PARECER ANALÍTICO SELECT-ALL",
        "study": "Análises estatísticas revelam que 99,2% dos indivíduos desse arquétipo já olham para planilhas pensando em JOIN e mantêm memória implacável para padrões bem indexados.",
    },
    "speedrunner": {
        "title": "Speedrunner de Frame Rate",
        "code": "DOSSIÊ DE RENDERIZAÇÃO 60FPS",
        "study": "Testes psicométricos apontam que seu córtex visual percebe quedas de 60 para 58 FPS instantaneamente e encara qualquer trabalho escolar como uma missão secundária de RPG.",
    },
}


def compute_personality(body: ProfileCreateRequest) -> dict[str, str]:
    scores = {k: 0 for k in PERSONALIDADES_TI}
    area_map = {
        "Web & Design": "darkmode",
        "Programação": "pontovirgula",
        "Redes & Infra": "caboazul",
        "Robótica & Hardware": "gambiarra",
        "IA & Dados": "oraculo",
        "Jogos Digitais": "speedrunner",
    }
    if body.area_interesse in area_map:
        scores[area_map[body.area_interesse]] += 3

    react_map = {
        "print": "pontovirgula",
        "inspecionar": "darkmode",
        "reiniciar": "caboazul",
        "desmontar": "gambiarra",
        "planilha": "oraculo",
        "fps": "speedrunner",
    }
    if body.reacao_erro in react_map:
        scores[react_map[body.reacao_erro]] += 2

    fuel_map = {
        "cafe": "pontovirgula",
        "lofi": "darkmode",
        "energetico": "speedrunner",
        "cabo": "caboazul",
        "solda": "gambiarra",
        "dados": "oraculo",
    }
    if body.combustivel in fuel_map:
        scores[fuel_map[body.combustivel]] += 2

    text = f"{body.expectativa} {body.recado}".lower()
    if any(w in text for w in ("site", "design", "css", "bonito", "tela", "ui")):
        scores["darkmode"] += 1
    if any(w in text for w in ("codigo", "program", "app", "python", "java", "bug")):
        scores["pontovirgula"] += 1
    if any(w in text for w in ("rede", "servidor", "wifi", "internet", "linux")):
        scores["caboazul"] += 1
    if any(w in text for w in ("robo", "arduino", "placa", "hardware", "pc")):
        scores["gambiarra"] += 1
    if any(w in text for w in ("dados", "ia", "inteligencia", "banco", "sql")):
        scores["oraculo"] += 1
    if any(w in text for w in ("jogo", "game", "fps", "unity", "godot")):
        scores["speedrunner"] += 1

    best_key = max(scores, key=lambda k: scores[k])
    info = PERSONALIDADES_TI[best_key]
    return {"key": best_key, **info}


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
        "students": db.list_approved_names(),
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
    student = db.add_approved_student(body.nome, body.inscricao)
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


# --- Static & Page Routes ---
@app.get("/admin")
def admin_page():
    return FileResponse(PUBLIC_DIR / "admin.html")


app.mount("/", StaticFiles(directory=str(PUBLIC_DIR), html=True), name="public")
