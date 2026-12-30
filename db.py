"""Database layer supporting PostgreSQL (Render) with automatic SQLite fallback for local dev."""
import hashlib
import json
import os
import secrets
import time
import unicodedata
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

FORTALEZA_TZ = timezone(timedelta(hours=-3))


def get_fortaleza_today() -> str:
    """Returns today's date as YYYY-MM-DD in America/Fortaleza (UTC-3)."""
    return datetime.now(FORTALEZA_TZ).strftime("%Y-%m-%d")


def get_iso_week_key(day_key: str) -> str:
    """Returns ISO week key YYYY-Www for a YYYY-MM-DD day_key."""
    raw = str(day_key or "").strip()
    try:
        dt = datetime.strptime(raw, "%Y-%m-%d")
    except ValueError:
        dt = datetime.now(FORTALEZA_TZ)
    iso = dt.isocalendar()
    return f"{iso[0]}-W{iso[1]:02d}"


def get_fortaleza_week_key() -> str:
    """Returns current ISO week key YYYY-Www in America/Fortaleza (UTC-3)."""
    return get_iso_week_key(get_fortaleza_today())


def _compute_streaks(day_keys: set[str] | list[str], today_key: str | None = None) -> tuple[int, int]:
    """Computes (current_streak, best_streak) from distinct YYYY-MM-DD day_keys."""
    parsed = []
    for dk in set(day_keys):
        try:
            parsed.append(datetime.strptime(str(dk).strip(), "%Y-%m-%d").date())
        except ValueError:
            continue
    if not parsed:
        return 0, 0
    parsed.sort()

    best_streak = 1
    run = 1
    for i in range(1, len(parsed)):
        if parsed[i] - parsed[i - 1] == timedelta(days=1):
            run += 1
            if run > best_streak:
                best_streak = run
        else:
            run = 1

    ref_str = str(today_key or "").strip() or get_fortaleza_today()
    try:
        ref_date = datetime.strptime(ref_str, "%Y-%m-%d").date()
    except ValueError:
        ref_date = datetime.now(FORTALEZA_TZ).date()

    latest = parsed[-1]
    if (ref_date - latest).days > 1:
        current_streak = 0
    else:
        current_streak = 1
        for i in range(len(parsed) - 1, 0, -1):
            if parsed[i] - parsed[i - 1] == timedelta(days=1):
                current_streak += 1
            else:
                break

    return current_streak, best_streak

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = Path("/tmp/infojc_data") if os.getenv("VERCEL") else BASE_DIR / "data"
SQLITE_PATH = DATA_DIR / "local.db"
DATABASE_URL = os.getenv("DATABASE_URL", "").strip()

if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

USE_POSTGRES = bool(DATABASE_URL)

if USE_POSTGRES:
    import psycopg2
    import psycopg2.extras
else:
    import sqlite3


COTA_LABELS = {
    "AC": "Ampla Concorrência",
    "AC_PCD": "Ampla Concorrência (PcD)",
    "LI_EP": "Escola Pública (Indep. Renda)",
    "LI_PPI": "Escola Pública • PPI (Indep. Renda)",
    "LB_EP": "Escola Pública (Baixa Renda)",
    "LB_PPI": "Escola Pública • PPI (Baixa Renda)",
}


def normalize_name(text: str) -> str:
    nfd = unicodedata.normalize("NFD", str(text or ""))
    no_accents = "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn")
    return " ".join(no_accents.lower().split()).strip()


def normalize_inscricao(text: str) -> str:
    return "".join(ch for ch in str(text or "").lower() if ch.isalnum())


def sha256_hex(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def get_conn():
    if USE_POSTGRES:
        return psycopg2.connect(DATABASE_URL)
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(SQLITE_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def _ph(n: int = 1) -> str:
    token = "%s" if USE_POSTGRES else "?"
    return ", ".join([token] * n)


def _fetch_all(cur) -> list[dict[str, Any]]:
    if USE_POSTGRES:
        cols = [d[0] for d in cur.description]
        return [dict(zip(cols, row)) for row in cur.fetchall()]
    return [dict(row) for row in cur.fetchall()]


def _fetch_one(cur) -> dict[str, Any] | None:
    if USE_POSTGRES:
        row = cur.fetchone()
        if not row:
            return None
        cols = [d[0] for d in cur.description]
        return dict(zip(cols, row))
    row = cur.fetchone()
    return dict(row) if row else None


DEFAULT_SETTINGS = {
    "hero_badge": "TURMA 2027.1 • TURNO VESPERTINO",
    "hero_title": "BEM-VINDOS!",
    "hero_script": "calouros!",
    "hero_subtitle": "O curso de Informática do IFRN Campus João Câmara parabeniza os 37 novos aprovados no Exame de Seleção 2027. Descubra sua personalidade na turma, exporte seu card e conheça tudo sobre o IFJC!",
    "welcome_video_title": "Recado Oficial • 2027.1",
    "welcome_video_caption": "Aperte o play e sinta o clima da sua nova turma!",
    "notice_banner": "Matrículas e prazos oficiais: acompanhe sempre pelo portal.ifrn.edu.br e pela Área do Candidato na FUNCERN.",
    "instagram_url": "https://instagram.com/infojc",
    "ifrn_portal_url": "https://portal.ifrn.edu.br",
    "funcern_url": "https://inscricoes.funcern.org",
}

DEFAULT_FAQ = [
    {
        "question": "Qual o horário das aulas do turno Vespertino?",
        "answer": "As aulas do turno vespertino no IFRN Campus João Câmara acontecem normalmente das 13h às 18h10 (podendo variar conforme a grade do semestre). Chegar uns minutinhos antes ajuda bastante nas primeiras semanas!",
        "sort_order": 1,
    },
    {
        "question": "Preciso comprar fardamento logo no primeiro dia?",
        "answer": "Não precisa se preocupar em ter a farda completa no primeiro dia. Nos primeiros dias o campus orienta sobre o fardamento padrão do IFRN e onde adquirir.",
        "sort_order": 2,
    },
    {
        "question": "Como funciona a alimentação e os auxílios estudantis?",
        "answer": "O campus oferece programas de Assistência Estudantil (auxílio alimentação, transporte e apoio didático) por meio de editais abertos logo no início do ano letivo. Fique ligado nos avisos oficiais!",
        "sort_order": 3,
    },
    {
        "question": "O que é o SUAP e quando terei acesso?",
        "answer": "O SUAP (Sistema Unificado de Administração Pública) é onde você acompanha notas, faltas, horários, boletim e solicita declarações. Seu acesso é liberado após a confirmação da matrícula.",
        "sort_order": 4,
    },
    {
        "question": "Preciso já saber programar para cursar Informática?",
        "answer": "De jeito nenhum! O curso começa do zero no 1º ano com Lógica de Programação e fundamentos de computação. Basta curiosidade e vontade de aprender.",
        "sort_order": 5,
    },
    {
        "question": "Onde acompanho documentos, cotas e datas da matrícula?",
        "answer": "Sempre pelos canais oficiais: portal.ifrn.edu.br (notícias e editais do Campus João Câmara) e inscricoes.funcern.org (Área do Candidato). Quem passou por cota também deve conferir as convocações de heteroidentificação/renda.",
        "sort_order": 6,
    },
]


DEFAULT_COMMISSION = [
    {"nome": "Rafael Barbosa (Rafão)", "cargo": "Representação Geral • Financeiro/Logística", "photo_url": "", "sort_order": 1},
    {"nome": "Guilherme Olinto", "cargo": "Representação Geral", "photo_url": "", "sort_order": 2},
    {"nome": "Carine Ruane", "cargo": "Representação Geral", "photo_url": "", "sort_order": 3},
    {"nome": "Nycolle Pryscilla", "cargo": "Representação Geral", "photo_url": "", "sort_order": 4},
    {"nome": "D'Lucca", "cargo": "Líder de Turma • Acadêmico e Apoio Técnico", "photo_url": "", "sort_order": 5},
    {"nome": "Maryna", "cargo": "Líder de Turma • Comunicação & Design", "photo_url": "", "sort_order": 6},
    {"nome": "Baixinha", "cargo": "Comunicação & Design", "photo_url": "", "sort_order": 7},
    {"nome": "Samuel", "cargo": "Comunicação & Design", "photo_url": "", "sort_order": 8},
    {"nome": "João Frango", "cargo": "Eventos & Esportes", "photo_url": "", "sort_order": 9},
    {"nome": "Mariana Kelly", "cargo": "Eventos & Esportes", "photo_url": "", "sort_order": 10},
    {"nome": "Mariane Eloise", "cargo": "Eventos & Esportes", "photo_url": "", "sort_order": 11},
    {"nome": "Rebeca", "cargo": "Acadêmico e Apoio Técnico", "photo_url": "", "sort_order": 12},
    {"nome": "Naycha", "cargo": "Acadêmico e Apoio Técnico", "photo_url": "", "sort_order": 13},
    {"nome": "Endryws Bernardo (Maguila)", "cargo": "Financeiro/Logística", "photo_url": "", "sort_order": 14},
]


def _ensure_column(cur, table: str, col: str, col_def: str) -> None:
    if USE_POSTGRES:
        cur.execute(f"ALTER TABLE {table} ADD COLUMN IF NOT EXISTS {col} {col_def}")
    else:
        cur.execute(f"PRAGMA table_info({table})")
        cols = {r[1] for r in cur.fetchall()}
        if col not in cols:
            cur.execute(f"ALTER TABLE {table} ADD COLUMN {col} {col_def}")


def init_db() -> None:
    conn = get_conn()
    try:
        cur = conn.cursor()
        pk_type = "SERIAL PRIMARY KEY" if USE_POSTGRES else "INTEGER PRIMARY KEY AUTOINCREMENT"
        bool_true = "TRUE" if USE_POSTGRES else "1"
        bool_false = "FALSE" if USE_POSTGRES else "0"

        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS site_settings (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            )
            """
        )
        cur.execute(
            f"""
            CREATE TABLE IF NOT EXISTS faq_items (
                id {pk_type},
                question TEXT NOT NULL,
                answer TEXT NOT NULL,
                sort_order INTEGER NOT NULL DEFAULT 0
            )
            """
        )
        cur.execute(
            f"""
            CREATE TABLE IF NOT EXISTS approved_students (
                id {pk_type},
                nome TEXT NOT NULL,
                norm_name TEXT NOT NULL,
                hash_name TEXT NOT NULL,
                hash_full TEXT,
                cota TEXT NOT NULL DEFAULT 'AC',
                colocacao TEXT NOT NULL DEFAULT ''
            )
            """
        )
        cur.execute(
            f"""
            CREATE TABLE IF NOT EXISTS freshman_profiles (
                id {pk_type},
                nome TEXT NOT NULL,
                apelido TEXT NOT NULL DEFAULT '',
                cidade TEXT NOT NULL DEFAULT '',
                area_interesse TEXT NOT NULL DEFAULT 'Programação',
                expectativa TEXT NOT NULL DEFAULT '',
                recado TEXT NOT NULL DEFAULT '',
                personalidade TEXT NOT NULL DEFAULT '',
                personalidade_key TEXT NOT NULL DEFAULT '',
                approved BOOLEAN NOT NULL DEFAULT {bool_true},
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        cur.execute(
            f"""
            CREATE TABLE IF NOT EXISTS commission_members (
                id {pk_type},
                nome TEXT NOT NULL,
                cargo TEXT NOT NULL,
                photo_url TEXT NOT NULL DEFAULT '',
                sort_order INTEGER NOT NULL DEFAULT 0
            )
            """
        )

        cur.execute(
            f"""
            CREATE TABLE IF NOT EXISTS termo_scores (
                id {pk_type},
                day_key TEXT NOT NULL,
                puzzle_number INTEGER NOT NULL,
                player_name TEXT NOT NULL,
                player_key TEXT NOT NULL,
                won BOOLEAN NOT NULL DEFAULT {bool_false},
                attempts INTEGER NOT NULL,
                elapsed_ms INTEGER NOT NULL DEFAULT 0,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        cur.execute(
            f"""
            CREATE TABLE IF NOT EXISTS arcade_scores (
                id {pk_type},
                day_key TEXT NOT NULL,
                player_name TEXT NOT NULL,
                player_key TEXT NOT NULL,
                score INTEGER NOT NULL,
                bugs_squashed INTEGER NOT NULL DEFAULT 0,
                max_combo INTEGER NOT NULL DEFAULT 0,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        tutorial_col_def = (
            "BOOLEAN NOT NULL DEFAULT FALSE" if USE_POSTGRES else "INTEGER NOT NULL DEFAULT 0"
        )

        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS security_kv (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL,
                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS used_game_nonces (
                nonce TEXT PRIMARY KEY,
                game TEXT NOT NULL,
                created_ts INTEGER NOT NULL DEFAULT 0,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        cur.execute(
            f"""
            CREATE TABLE IF NOT EXISTS enigma_attempts (
                session_key TEXT NOT NULL,
                enigma_id TEXT NOT NULL,
                wrong_count INTEGER NOT NULL DEFAULT 0,
                solved BOOLEAN NOT NULL DEFAULT {bool_false},
                last_attempt_ts INTEGER NOT NULL DEFAULT 0,
                PRIMARY KEY (session_key, enigma_id)
            )
            """
        )

        cur.execute(
            f"""
            CREATE TABLE IF NOT EXISTS story_progress (
                id {pk_type},
                player_key TEXT NOT NULL,
                player_name TEXT NOT NULL,
                chapter_unlocked INTEGER NOT NULL DEFAULT 1,
                tutorial_done {tutorial_col_def},
                chapters_completed_json TEXT NOT NULL DEFAULT '[]',
                artifacts_json TEXT NOT NULL DEFAULT '[]',
                achievements_json TEXT NOT NULL DEFAULT '[]',
                enigmas_solved_json TEXT NOT NULL DEFAULT '[]',
                clues_json TEXT NOT NULL DEFAULT '[]',
                total_xp INTEGER NOT NULL DEFAULT 0,
                ending_key TEXT NOT NULL DEFAULT '',
                endings_json TEXT NOT NULL DEFAULT '[]',
                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        cur.execute(
            "CREATE INDEX IF NOT EXISTS idx_termo_day ON termo_scores (day_key, won, attempts, elapsed_ms)"
        )
        cur.execute(
            "CREATE INDEX IF NOT EXISTS idx_termo_player ON termo_scores (player_key)"
        )
        cur.execute(
            "CREATE INDEX IF NOT EXISTS idx_arcade_day ON arcade_scores (day_key, score)"
        )
        cur.execute(
            "CREATE INDEX IF NOT EXISTS idx_arcade_score ON arcade_scores (score)"
        )
        cur.execute(
            "CREATE UNIQUE INDEX IF NOT EXISTS idx_story_player ON story_progress (player_key)"
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS cronicas_progress (
                player_key TEXT PRIMARY KEY,
                capitulo INTEGER NOT NULL DEFAULT 1,
                sala_atual TEXT NOT NULL DEFAULT '',
                pos_x REAL NOT NULL DEFAULT 0,
                pos_y REAL NOT NULL DEFAULT 0,
                pistas TEXT NOT NULL DEFAULT '[]',
                enigmas_resolvidos TEXT NOT NULL DEFAULT '[]',
                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        cur.execute(
            f"""
            CREATE TABLE IF NOT EXISTS portal_feedback (
                id {pk_type},
                tipo TEXT NOT NULL DEFAULT '',
                autor TEXT NOT NULL DEFAULT '',
                mensagem TEXT NOT NULL,
                pagina_origem TEXT NOT NULL DEFAULT '',
                capitulo_ou_sala TEXT NOT NULL DEFAULT '',
                dispositivo TEXT NOT NULL DEFAULT '',
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS weekly_missions (
                device_id TEXT NOT NULL,
                week_key TEXT NOT NULL,
                state_json TEXT NOT NULL DEFAULT '{}',
                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (device_id, week_key)
            )
            """
        )
        _ensure_column(cur, "cronicas_progress", "extra_json", "TEXT NOT NULL DEFAULT '{}'")
        cur.execute(
            "CREATE INDEX IF NOT EXISTS idx_used_game_nonces_ts ON used_game_nonces (created_ts)"
        )

        # Safe migrations for existing DBs
        _ensure_column(cur, "approved_students", "cota", "TEXT NOT NULL DEFAULT 'AC'")
        _ensure_column(cur, "approved_students", "colocacao", "TEXT NOT NULL DEFAULT ''")
        _ensure_column(cur, "freshman_profiles", "personalidade", "TEXT NOT NULL DEFAULT ''")
        _ensure_column(cur, "freshman_profiles", "personalidade_key", "TEXT NOT NULL DEFAULT ''")
        _ensure_column(cur, "used_game_nonces", "created_ts", "INTEGER NOT NULL DEFAULT 0")
        _ensure_column(cur, "story_progress", "tutorial_done", tutorial_col_def)
        _ensure_column(cur, "story_progress", "enigmas_solved_json", "TEXT NOT NULL DEFAULT '[]'")
        _ensure_column(cur, "story_progress", "clues_json", "TEXT NOT NULL DEFAULT '[]'")
        _ensure_column(cur, "story_progress", "endings_json", "TEXT NOT NULL DEFAULT '[]'")
        conn.commit()

        for k, v in DEFAULT_SETTINGS.items():
            if USE_POSTGRES:
                cur.execute(
                    "INSERT INTO site_settings (key, value) VALUES (%s, %s) ON CONFLICT (key) DO NOTHING",
                    (k, v),
                )
            else:
                cur.execute(
                    "INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)",
                    (k, v),
                )

        cur.execute("SELECT COUNT(*) FROM faq_items")
        if cur.fetchone()[0] == 0:
            for item in DEFAULT_FAQ:
                cur.execute(
                    f"INSERT INTO faq_items (question, answer, sort_order) VALUES ({_ph(3)})",
                    (item["question"], item["answer"], item["sort_order"]),
                )

        cur.execute("SELECT COUNT(*) FROM approved_students")
        stu_count = cur.fetchone()[0]
        if stu_count == 0:
            seed_students(cur)
        else:
            backfill_student_quotas(cur)

        cur.execute("SELECT COUNT(*) FROM commission_members")
        if cur.fetchone()[0] == 0:
            for m in DEFAULT_COMMISSION:
                cur.execute(
                    f"INSERT INTO commission_members (nome, cargo, photo_url, sort_order) VALUES ({_ph(4)})",
                    (m["nome"], m["cargo"], m["photo_url"], m["sort_order"]),
                )

        conn.commit()
    finally:
        conn.close()


def _load_seed_records() -> list[dict[str, Any]]:
    pub_path = BASE_DIR / "aprovados-publico.json"
    priv_path = BASE_DIR / "aprovados-privado.json"
    if pub_path.exists():
        return json.loads(pub_path.read_text(encoding="utf-8"))
    if priv_path.exists():
        rows = json.loads(priv_path.read_text(encoding="utf-8"))
        out = []
        for r in rows:
            nome = str(r.get("nome", "")).strip()
            insc = str(r.get("inscricao", "")).strip()
            nn = normalize_name(nome)
            ni = normalize_inscricao(insc)
            out.append({
                "nome": nome,
                "cota": r.get("cota", "AC"),
                "colocacao": r.get("colocacao", ""),
                "hash_name": sha256_hex(nn),
                "hash_full": sha256_hex(f"{nn}|{ni}") if ni else None,
            })
        return out
    return []


def seed_students(cur) -> None:
    for r in _load_seed_records():
        nome = str(r.get("nome", "")).strip()
        if not nome:
            continue
        nn = normalize_name(nome)
        cur.execute(
            f"INSERT INTO approved_students (nome, norm_name, hash_name, hash_full, cota, colocacao) VALUES ({_ph(6)})",
            (
                nome,
                nn,
                r.get("hash_name") or sha256_hex(nn),
                r.get("hash_full"),
                r.get("cota", "AC"),
                r.get("colocacao", ""),
            ),
        )


def backfill_student_quotas(cur) -> None:
    """Backfills cota & colocacao if an existing DB was seeded before quotas were added."""
    records = _load_seed_records()
    if not records:
        return
    by_norm = {normalize_name(r["nome"]): r for r in records if r.get("nome")}
    cur.execute("SELECT id, norm_name, colocacao FROM approved_students")
    rows = _fetch_all(cur)
    for row in rows:
        if not row.get("colocacao") and row["norm_name"] in by_norm:
            src = by_norm[row["norm_name"]]
            cur.execute(
                f"UPDATE approved_students SET cota = {_ph(1)}, colocacao = {_ph(1)} WHERE id = {_ph(1)}",
                (src.get("cota", "AC"), src.get("colocacao", ""), row["id"]),
            )


def get_settings() -> dict[str, str]:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute("SELECT key, value FROM site_settings")
        rows = _fetch_all(cur)
        result = dict(DEFAULT_SETTINGS)
        for row in rows:
            result[row["key"]] = row["value"]
        return result
    finally:
        conn.close()


def update_settings(updates: dict[str, str]) -> dict[str, str]:
    conn = get_conn()
    try:
        cur = conn.cursor()
        for k, v in updates.items():
            if k not in DEFAULT_SETTINGS:
                continue
            val = str(v).strip()
            if USE_POSTGRES:
                cur.execute(
                    "INSERT INTO site_settings (key, value) VALUES (%s, %s) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
                    (k, val),
                )
            else:
                cur.execute("INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)", (k, val))
        conn.commit()
        return get_settings()
    finally:
        conn.close()


def list_faq() -> list[dict[str, Any]]:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute("SELECT id, question, answer, sort_order FROM faq_items ORDER BY sort_order ASC, id ASC")
        return _fetch_all(cur)
    finally:
        conn.close()


def create_faq(question: str, answer: str, sort_order: int = 0) -> dict[str, Any]:
    conn = get_conn()
    try:
        cur = conn.cursor()
        if USE_POSTGRES:
            cur.execute(
                "INSERT INTO faq_items (question, answer, sort_order) VALUES (%s, %s, %s) RETURNING id, question, answer, sort_order",
                (question.strip(), answer.strip(), int(sort_order)),
            )
            row = _fetch_one(cur)
        else:
            cur.execute(
                "INSERT INTO faq_items (question, answer, sort_order) VALUES (?, ?, ?)",
                (question.strip(), answer.strip(), int(sort_order)),
            )
            cur.execute("SELECT id, question, answer, sort_order FROM faq_items WHERE id = ?", (cur.lastrowid,))
            row = _fetch_one(cur)
        conn.commit()
        return row or {}
    finally:
        conn.close()


def update_faq(faq_id: int, question: str, answer: str, sort_order: int = 0) -> bool:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"UPDATE faq_items SET question = {_ph(1)}, answer = {_ph(1)}, sort_order = {_ph(1)} WHERE id = {_ph(1)}",
            (question.strip(), answer.strip(), int(sort_order), int(faq_id)),
        )
        conn.commit()
        return cur.rowcount > 0
    finally:
        conn.close()


def delete_faq(faq_id: int) -> bool:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(f"DELETE FROM faq_items WHERE id = {_ph(1)}", (int(faq_id),))
        conn.commit()
        return cur.rowcount > 0
    finally:
        conn.close()


def list_approved_students() -> list[dict[str, Any]]:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute("SELECT id, nome, cota, colocacao FROM approved_students ORDER BY id ASC")
        rows = _fetch_all(cur)
        for r in rows:
            r["cota_label"] = COTA_LABELS.get(r["cota"], r["cota"])
        return rows
    finally:
        conn.close()


def verify_approved_student(nome: str, inscricao: str = "") -> dict[str, Any] | None:
    nn = normalize_name(nome)
    ni = normalize_inscricao(inscricao)
    if not nn:
        return None
    h_name = sha256_hex(nn)
    h_full = sha256_hex(f"{nn}|{ni}") if ni else None

    conn = get_conn()
    try:
        cur = conn.cursor()
        if h_full:
            cur.execute(
                f"SELECT id, nome, cota, colocacao FROM approved_students WHERE hash_full = {_ph(1)} OR (hash_name = {_ph(1)} AND hash_full IS NULL)",
                (h_full, h_name),
            )
            row = _fetch_one(cur)
            if row:
                row["cota_label"] = COTA_LABELS.get(row["cota"], row["cota"])
                row["verified_by"] = "nome_e_inscricao"
                return row
        cur.execute(f"SELECT id, nome, cota, colocacao FROM approved_students WHERE hash_name = {_ph(1)}", (h_name,))
        row = _fetch_one(cur)
        if row and not ni:
            row["cota_label"] = COTA_LABELS.get(row["cota"], row["cota"])
            row["verified_by"] = "nome"
            return row
        return None
    finally:
        conn.close()


def add_approved_student(nome: str, inscricao: str = "", cota: str = "AC", colocacao: str = "") -> dict[str, Any]:
    nome = nome.strip()
    nn = normalize_name(nome)
    ni = normalize_inscricao(inscricao)
    h_name = sha256_hex(nn)
    h_full = sha256_hex(f"{nn}|{ni}") if ni else None
    cota = (cota or "AC").strip().upper()
    conn = get_conn()
    try:
        cur = conn.cursor()
        if USE_POSTGRES:
            cur.execute(
                "INSERT INTO approved_students (nome, norm_name, hash_name, hash_full, cota, colocacao) VALUES (%s, %s, %s, %s, %s, %s) RETURNING id, nome, cota, colocacao",
                (nome, nn, h_name, h_full, cota, colocacao.strip()),
            )
            row = _fetch_one(cur)
        else:
            cur.execute(
                "INSERT INTO approved_students (nome, norm_name, hash_name, hash_full, cota, colocacao) VALUES (?, ?, ?, ?, ?, ?)",
                (nome, nn, h_name, h_full, cota, colocacao.strip()),
            )
            cur.execute("SELECT id, nome, cota, colocacao FROM approved_students WHERE id = ?", (cur.lastrowid,))
            row = _fetch_one(cur)
        conn.commit()
        return row or {}
    finally:
        conn.close()


def delete_approved_student(student_id: int) -> bool:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(f"DELETE FROM approved_students WHERE id = {_ph(1)}", (int(student_id),))
        conn.commit()
        return cur.rowcount > 0
    finally:
        conn.close()


def create_profile(
    nome: str,
    apelido: str,
    cidade: str,
    area_interesse: str,
    expectativa: str,
    recado: str,
    personalidade: str = "",
    personalidade_key: str = "",
) -> dict[str, Any]:
    conn = get_conn()
    try:
        cur = conn.cursor()
        vals = (
            nome.strip()[:80],
            apelido.strip()[:40],
            cidade.strip()[:60],
            area_interesse.strip()[:40] or "Programação",
            expectativa.strip()[:160],
            recado.strip()[:240],
            personalidade.strip()[:80],
            personalidade_key.strip()[:40],
        )
        if USE_POSTGRES:
            cur.execute(
                """
                INSERT INTO freshman_profiles (nome, apelido, cidade, area_interesse, expectativa, recado, personalidade, personalidade_key)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING id, nome, apelido, cidade, area_interesse, expectativa, recado, personalidade, personalidade_key, approved, created_at
                """,
                vals,
            )
            row = _fetch_one(cur)
        else:
            cur.execute(
                """
                INSERT INTO freshman_profiles (nome, apelido, cidade, area_interesse, expectativa, recado, personalidade, personalidade_key)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                vals,
            )
            cur.execute(
                "SELECT id, nome, apelido, cidade, area_interesse, expectativa, recado, personalidade, personalidade_key, approved, created_at FROM freshman_profiles WHERE id = ?",
                (cur.lastrowid,),
            )
            row = _fetch_one(cur)
        conn.commit()
        if row and "created_at" in row:
            row["created_at"] = str(row["created_at"])
        return row or {}
    finally:
        conn.close()


def list_profiles(include_unapproved: bool = False) -> list[dict[str, Any]]:
    conn = get_conn()
    try:
        cur = conn.cursor()
        if include_unapproved:
            cur.execute(
                "SELECT id, nome, apelido, cidade, area_interesse, expectativa, recado, personalidade, personalidade_key, approved, created_at FROM freshman_profiles ORDER BY id DESC"
            )
        else:
            cond = "approved = TRUE" if USE_POSTGRES else "approved = 1"
            cur.execute(
                f"SELECT id, nome, apelido, cidade, area_interesse, expectativa, recado, personalidade, personalidade_key, approved, created_at FROM freshman_profiles WHERE {cond} ORDER BY id DESC"
            )
        rows = _fetch_all(cur)
        for r in rows:
            r["approved"] = bool(r["approved"])
            r["created_at"] = str(r["created_at"])
        return rows
    finally:
        conn.close()


def set_profile_approved(profile_id: int, approved: bool) -> bool:
    conn = get_conn()
    try:
        cur = conn.cursor()
        val = approved if USE_POSTGRES else (1 if approved else 0)
        cur.execute(
            f"UPDATE freshman_profiles SET approved = {_ph(1)} WHERE id = {_ph(1)}",
            (val, int(profile_id)),
        )
        conn.commit()
        return cur.rowcount > 0
    finally:
        conn.close()


def delete_profile(profile_id: int) -> bool:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(f"DELETE FROM freshman_profiles WHERE id = {_ph(1)}", (int(profile_id),))
        conn.commit()
        return cur.rowcount > 0
    finally:
        conn.close()


def list_commission() -> list[dict[str, Any]]:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute("SELECT id, nome, cargo, photo_url, sort_order FROM commission_members ORDER BY sort_order ASC, id ASC")
        return _fetch_all(cur)
    finally:
        conn.close()


def create_commission_member(nome: str, cargo: str, photo_url: str = "", sort_order: int = 99) -> dict[str, Any]:
    conn = get_conn()
    try:
        cur = conn.cursor()
        vals = (nome.strip()[:80], cargo.strip()[:120], photo_url.strip(), int(sort_order))
        if USE_POSTGRES:
            cur.execute(
                "INSERT INTO commission_members (nome, cargo, photo_url, sort_order) VALUES (%s, %s, %s, %s) RETURNING id, nome, cargo, photo_url, sort_order",
                vals,
            )
            row = _fetch_one(cur)
        else:
            cur.execute(
                "INSERT INTO commission_members (nome, cargo, photo_url, sort_order) VALUES (?, ?, ?, ?)",
                vals,
            )
            cur.execute("SELECT id, nome, cargo, photo_url, sort_order FROM commission_members WHERE id = ?", (cur.lastrowid,))
            row = _fetch_one(cur)
        conn.commit()
        return row or {}
    finally:
        conn.close()


def update_commission_member(member_id: int, nome: str, cargo: str, photo_url: str) -> bool:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"UPDATE commission_members SET nome = {_ph(1)}, cargo = {_ph(1)}, photo_url = {_ph(1)} WHERE id = {_ph(1)}",
            (nome.strip()[:80], cargo.strip()[:120], photo_url.strip(), int(member_id)),
        )
        conn.commit()
        return cur.rowcount > 0
    finally:
        conn.close()


def delete_commission_member(member_id: int) -> bool:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(f"DELETE FROM commission_members WHERE id = {_ph(1)}", (int(member_id),))
        conn.commit()
        return cur.rowcount > 0
    finally:
        conn.close()


def _format_termo_entry(row: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": int(row["id"]),
        "day_key": str(row["day_key"]),
        "puzzle_number": int(row["puzzle_number"]),
        "player_name": str(row["player_name"]),
        "player_key": str(row["player_key"]),
        "won": bool(row["won"]),
        "attempts": int(row["attempts"]),
        "elapsed_ms": int(row["elapsed_ms"]),
        "created_at": str(row["created_at"]),
    }


def _is_termo_better(
    new_won: bool,
    new_attempts: int,
    new_elapsed_ms: int,
    old_won: bool,
    old_attempts: int,
    old_elapsed_ms: int,
) -> bool:
    if new_won != old_won:
        return new_won
    if new_attempts != old_attempts:
        return new_attempts < old_attempts
    return new_elapsed_ms < old_elapsed_ms


def submit_termo_score(
    day_key: str,
    puzzle_number: int,
    player_name: str,
    won: bool,
    attempts: int,
    elapsed_ms: int,
) -> dict[str, Any]:
    clean_day = str(day_key or "").strip() or get_fortaleza_today()
    clean_name = str(player_name or "").strip()[:60]
    player_key = normalize_name(clean_name)
    if not player_key:
        raise ValueError("player_name is required")

    clean_puzzle = int(puzzle_number)
    clean_won = bool(won)
    clean_attempts = max(1, min(7, int(attempts))) if clean_won else 7
    clean_elapsed = max(0, int(elapsed_ms))
    db_won = clean_won if USE_POSTGRES else (1 if clean_won else 0)

    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"""
            SELECT id, day_key, puzzle_number, player_name, player_key, won, attempts, elapsed_ms, created_at
            FROM termo_scores
            WHERE day_key = {_ph(1)} AND player_key = {_ph(1)}
            ORDER BY id ASC
            LIMIT 1
            """,
            (clean_day, player_key),
        )
        existing = _fetch_one(cur)

        if existing:
            old_entry = _format_termo_entry(existing)
            if _is_termo_better(
                clean_won,
                clean_attempts,
                clean_elapsed,
                old_entry["won"],
                old_entry["attempts"],
                old_entry["elapsed_ms"],
            ):
                cur.execute(
                    f"""
                    UPDATE termo_scores
                    SET puzzle_number = {_ph(1)}, player_name = {_ph(1)}, won = {_ph(1)},
                        attempts = {_ph(1)}, elapsed_ms = {_ph(1)}
                    WHERE id = {_ph(1)}
                    """,
                    (clean_puzzle, clean_name, db_won, clean_attempts, clean_elapsed, old_entry["id"]),
                )
                cur.execute(
                    f"""
                    SELECT id, day_key, puzzle_number, player_name, player_key, won, attempts, elapsed_ms, created_at
                    FROM termo_scores
                    WHERE id = {_ph(1)}
                    """,
                    (old_entry["id"],),
                )
                updated = _fetch_one(cur)
                conn.commit()
                return {
                    "entry": _format_termo_entry(updated) if updated else old_entry,
                    "already_played": True,
                }
            return {"entry": old_entry, "already_played": True}

        if USE_POSTGRES:
            cur.execute(
                """
                INSERT INTO termo_scores (day_key, puzzle_number, player_name, player_key, won, attempts, elapsed_ms)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                RETURNING id, day_key, puzzle_number, player_name, player_key, won, attempts, elapsed_ms, created_at
                """,
                (clean_day, clean_puzzle, clean_name, player_key, db_won, clean_attempts, clean_elapsed),
            )
            row = _fetch_one(cur)
        else:
            cur.execute(
                """
                INSERT INTO termo_scores (day_key, puzzle_number, player_name, player_key, won, attempts, elapsed_ms)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (clean_day, clean_puzzle, clean_name, player_key, db_won, clean_attempts, clean_elapsed),
            )
            cur.execute(
                """
                SELECT id, day_key, puzzle_number, player_name, player_key, won, attempts, elapsed_ms, created_at
                FROM termo_scores
                WHERE id = ?
                """,
                (cur.lastrowid,),
            )
            row = _fetch_one(cur)
        conn.commit()
        return {"entry": _format_termo_entry(row) if row else {}, "already_played": False}
    finally:
        conn.close()


def get_termo_leaderboard(
    day_key: str | None = None,
    limit: int = 15,
    week_key: str | None = None,
) -> dict[str, Any]:
    target_day = str(day_key or "").strip() or get_fortaleza_today()
    target_week = str(week_key or "").strip() or get_fortaleza_week_key()
    max_rows = max(1, min(100, int(limit)))

    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"""
            SELECT id, day_key, puzzle_number, player_name, player_key, won, attempts, elapsed_ms, created_at
            FROM termo_scores
            WHERE day_key = {_ph(1)}
            ORDER BY won DESC, attempts ASC, elapsed_ms ASC, created_at ASC
            LIMIT {_ph(1)}
            """,
            (target_day, max_rows),
        )
        daily_top = [_format_termo_entry(r) for r in _fetch_all(cur)]

        cur.execute(
            """
            SELECT id, day_key, puzzle_number, player_name, player_key, won, attempts, elapsed_ms, created_at
            FROM termo_scores
            ORDER BY created_at ASC, id ASC
            """
        )
        all_rows = [_format_termo_entry(r) for r in _fetch_all(cur)]
    finally:
        conn.close()

    by_player: dict[str, dict[str, Any]] = {}
    weekly_by_player: dict[str, dict[str, Any]] = {}
    days_by_player: dict[str, set[str]] = {}

    for row in all_rows:
        pk = row["player_key"]
        days_by_player.setdefault(pk, set()).add(row["day_key"])

        for bucket, active in ((by_player, True), (weekly_by_player, get_iso_week_key(row["day_key"]) == target_week)):
            if not active:
                continue
            stats = bucket.get(pk)
            if stats is None:
                stats = {
                    "player_key": pk,
                    "player_name": row["player_name"],
                    "wins": 0,
                    "games_played": 0,
                    "win_attempts_sum": 0,
                    "all_attempts_sum": 0,
                    "best_attempts": None,
                    "best_time_ms": None,
                }
                bucket[pk] = stats
            stats["player_name"] = row["player_name"]
            stats["games_played"] += 1
            stats["all_attempts_sum"] += row["attempts"]
            if row["won"]:
                stats["wins"] += 1
                stats["win_attempts_sum"] += row["attempts"]
                if stats["best_attempts"] is None or row["attempts"] < stats["best_attempts"]:
                    stats["best_attempts"] = row["attempts"]
                if stats["best_time_ms"] is None or row["elapsed_ms"] < stats["best_time_ms"]:
                    stats["best_time_ms"] = row["elapsed_ms"]

    streaks_by_player = {
        pk: _compute_streaks(days, target_day)
        for pk, days in days_by_player.items()
    }

    def _build_termo_list(bucket: dict[str, dict[str, Any]], is_weekly: bool) -> list[dict[str, Any]]:
        items: list[dict[str, Any]] = []
        for stats in bucket.values():
            pk = stats["player_key"]
            wins = int(stats["wins"])
            games = int(stats["games_played"])
            avg_attempts = (
                round(float(stats["win_attempts_sum"]) / wins, 2)
                if wins > 0
                else round(float(stats["all_attempts_sum"]) / games, 2)
            )
            cur_streak, best_streak = streaks_by_player.get(pk, (0, 0))
            best_att = int(stats["best_attempts"]) if stats["best_attempts"] is not None else None
            badges: list[str] = []
            if cur_streak >= 3:
                badges.append("🔥 Em Chamas")
            if best_att is not None and best_att <= 3:
                badges.append("🎯 Sniper")
            w_stats = weekly_by_player.get(pk)
            if w_stats and w_stats["games_played"] > 0 and w_stats["wins"] == w_stats["games_played"]:
                badges.append("🧠 Invicto")

            items.append(
                {
                    "player_key": pk,
                    "player_name": stats["player_name"],
                    "wins": wins,
                    "games_played": games,
                    "best_attempts": best_att,
                    "avg_attempts": float(avg_attempts),
                    "best_time_ms": int(stats["best_time_ms"]) if stats["best_time_ms"] is not None else None,
                    "current_streak": cur_streak,
                    "best_streak": best_streak,
                    "badges": badges,
                }
            )
        items.sort(
            key=lambda r: (
                -r["wins"],
                r["best_attempts"] if r["best_attempts"] is not None else 999,
                r["avg_attempts"],
                r["best_time_ms"] if r["best_time_ms"] is not None else 10**12,
                r["player_name"].lower(),
            )
        )
        return items[:max_rows]

    weekly_top = _build_termo_list(weekly_by_player, is_weekly=True)
    alltime_top = _build_termo_list(by_player, is_weekly=False)
    if weekly_top:
        leader_pk = weekly_top[0]["player_key"]
        weekly_top[0]["badges"].insert(0, "👑 Líder da Semana")
        for entry in alltime_top:
            if entry["player_key"] == leader_pk and "👑 Líder da Semana" not in entry["badges"]:
                entry["badges"].insert(0, "👑 Líder da Semana")

    return {
        "day_key": target_day,
        "week_key": target_week,
        "daily_top": daily_top,
        "weekly_top": weekly_top,
        "alltime_top": alltime_top,
    }


def _format_arcade_entry(row: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": int(row["id"]),
        "day_key": str(row["day_key"]),
        "player_name": str(row["player_name"]),
        "player_key": str(row["player_key"]),
        "score": int(row["score"]),
        "bugs_squashed": int(row["bugs_squashed"]),
        "max_combo": int(row["max_combo"]),
        "created_at": str(row["created_at"]),
    }


def submit_arcade_score(
    day_key: str,
    player_name: str,
    score: int,
    bugs_squashed: int,
    max_combo: int,
) -> dict[str, Any]:
    clean_day = str(day_key or "").strip() or get_fortaleza_today()
    clean_name = str(player_name or "").strip()[:60]
    player_key = normalize_name(clean_name)
    if not player_key:
        raise ValueError("player_name is required")

    clean_score = max(0, int(score))
    clean_bugs = max(0, int(bugs_squashed))
    clean_combo = max(0, int(max_combo))

    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"SELECT MAX(score) AS best_score FROM arcade_scores WHERE day_key = {_ph(1)} AND player_key = {_ph(1)}",
            (clean_day, player_key),
        )
        prev_daily_row = _fetch_one(cur)
        prev_daily_best = (
            int(prev_daily_row["best_score"])
            if prev_daily_row and prev_daily_row.get("best_score") is not None
            else None
        )

        cur.execute(
            f"SELECT MAX(score) AS best_score FROM arcade_scores WHERE player_key = {_ph(1)}",
            (player_key,),
        )
        prev_alltime_row = _fetch_one(cur)
        prev_alltime_best = (
            int(prev_alltime_row["best_score"])
            if prev_alltime_row and prev_alltime_row.get("best_score") is not None
            else None
        )

        if USE_POSTGRES:
            cur.execute(
                """
                INSERT INTO arcade_scores (day_key, player_name, player_key, score, bugs_squashed, max_combo)
                VALUES (%s, %s, %s, %s, %s, %s)
                RETURNING id, day_key, player_name, player_key, score, bugs_squashed, max_combo, created_at
                """,
                (clean_day, clean_name, player_key, clean_score, clean_bugs, clean_combo),
            )
            row = _fetch_one(cur)
        else:
            cur.execute(
                """
                INSERT INTO arcade_scores (day_key, player_name, player_key, score, bugs_squashed, max_combo)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (clean_day, clean_name, player_key, clean_score, clean_bugs, clean_combo),
            )
            cur.execute(
                """
                SELECT id, day_key, player_name, player_key, score, bugs_squashed, max_combo, created_at
                FROM arcade_scores
                WHERE id = ?
                """,
                (cur.lastrowid,),
            )
            row = _fetch_one(cur)

        conn.commit()
        is_daily_best = prev_daily_best is None or clean_score > prev_daily_best
        is_alltime_best = prev_alltime_best is None or clean_score > prev_alltime_best
        return {
            "entry": _format_arcade_entry(row) if row else {},
            "is_daily_best": bool(is_daily_best),
            "is_alltime_best": bool(is_alltime_best),
        }
    finally:
        conn.close()


def get_arcade_leaderboard(
    day_key: str | None = None,
    limit: int = 15,
    week_key: str | None = None,
) -> dict[str, Any]:
    target_day = str(day_key or "").strip() or get_fortaleza_today()
    target_week = str(week_key or "").strip() or get_fortaleza_week_key()
    max_rows = max(1, min(100, int(limit)))

    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            """
            SELECT id, day_key, player_name, player_key, score, bugs_squashed, max_combo, created_at
            FROM arcade_scores
            ORDER BY created_at ASC, id ASC
            """
        )
        all_rows = [_format_arcade_entry(r) for r in _fetch_all(cur)]
    finally:
        conn.close()

    daily_best_by_player: dict[str, dict[str, Any]] = {}
    weekly_by_player: dict[str, dict[str, Any]] = {}
    alltime_by_player: dict[str, dict[str, Any]] = {}
    days_by_player: dict[str, set[str]] = {}

    for row in all_rows:
        pk = row["player_key"]
        days_by_player.setdefault(pk, set()).add(row["day_key"])

        # Track daily best per player for target_day
        if row["day_key"] == target_day:
            cur_daily = daily_best_by_player.get(pk)
            if cur_daily is None or (
                row["score"],
                row["bugs_squashed"],
                row["max_combo"],
            ) > (
                cur_daily["score"],
                cur_daily["bugs_squashed"],
                cur_daily["max_combo"],
            ):
                daily_best_by_player[pk] = row

        # Track weekly and all-time stats per player
        for bucket, active in (
            (alltime_by_player, True),
            (weekly_by_player, get_iso_week_key(row["day_key"]) == target_week),
        ):
            if not active:
                continue
            stats = bucket.get(pk)
            if stats is None:
                bucket[pk] = {
                    "player_key": pk,
                    "player_name": row["player_name"],
                    "best_score": row["score"],
                    "games_played": 1,
                    "best_combo": row["max_combo"],
                    "best_bugs": row["bugs_squashed"],
                    "last_day_key": row["day_key"],
                }
            else:
                stats["games_played"] += 1
                stats["player_name"] = row["player_name"]
                if row["day_key"] >= stats["last_day_key"]:
                    stats["last_day_key"] = row["day_key"]
                if row["score"] > stats["best_score"]:
                    stats["best_score"] = row["score"]
                if row["max_combo"] > stats["best_combo"]:
                    stats["best_combo"] = row["max_combo"]
                if row["bugs_squashed"] > stats["best_bugs"]:
                    stats["best_bugs"] = row["bugs_squashed"]

    streaks_by_player = {
        pk: _compute_streaks(days, target_day)
        for pk, days in days_by_player.items()
    }

    def _enrich_arcade_list(bucket: dict[str, dict[str, Any]]) -> list[dict[str, Any]]:
        items: list[dict[str, Any]] = []
        for stats in bucket.values():
            pk = stats["player_key"]
            cur_streak, best_streak = streaks_by_player.get(pk, (0, 0))
            badges: list[str] = []
            if cur_streak >= 3:
                badges.append("🔥 Em Chamas")
            if stats["best_score"] >= 500 or stats["best_bugs"] >= 20:
                badges.append("⚔️ Mata-Boss")
            items.append(
                {
                    **stats,
                    "current_streak": cur_streak,
                    "best_streak": best_streak,
                    "badges": badges,
                }
            )
        items.sort(
            key=lambda r: (-r["best_score"], -r["best_combo"], -r["best_bugs"], r["player_name"].lower())
        )
        return items[:max_rows]

    daily_top = sorted(
        daily_best_by_player.values(),
        key=lambda r: (-r["score"], -r["bugs_squashed"], -r["max_combo"], r["created_at"], r["id"]),
    )[:max_rows]

    weekly_top = _enrich_arcade_list(weekly_by_player)
    alltime_top = _enrich_arcade_list(alltime_by_player)
    if weekly_top:
        leader_pk = weekly_top[0]["player_key"]
        weekly_top[0]["badges"].insert(0, "👑 Líder da Semana")
        for entry in alltime_top:
            if entry["player_key"] == leader_pk and "👑 Líder da Semana" not in entry["badges"]:
                entry["badges"].insert(0, "👑 Líder da Semana")

    return {
        "day_key": target_day,
        "week_key": target_week,
        "daily_top": daily_top,
        "weekly_top": weekly_top,
        "alltime_top": alltime_top,
    }


def _parse_json_list(raw: Any) -> list[Any]:
    if isinstance(raw, list):
        return raw
    if not raw:
        return []
    try:
        parsed = json.loads(str(raw))
        return parsed if isinstance(parsed, list) else []
    except (TypeError, ValueError, json.JSONDecodeError):
        return []


def _unique_int_list(items: list[Any]) -> list[int]:
    seen: set[int] = set()
    for item in items:
        if isinstance(item, bool):
            continue
        if isinstance(item, str):
            raw = item.strip().lower()
            if raw.startswith("ch") and raw[2:].isdigit():
                raw = raw[2:]
            if not raw.isdigit():
                continue
            val = int(raw)
        else:
            try:
                val = int(item)
            except (TypeError, ValueError):
                continue
        if 0 <= val <= 5:
            seen.add(val)
    return sorted(seen)


def _unique_str_list(items: list[Any]) -> list[str]:
    result: list[str] = []
    seen: set[str] = set()
    for item in items:
        val = str(item or "").strip()
        if not val or val in seen:
            continue
        seen.add(val)
        result.append(val)
    return result


_STORY_PROGRESS_COLS = (
    "id, player_key, player_name, chapter_unlocked, tutorial_done, "
    "chapters_completed_json, artifacts_json, achievements_json, "
    "enigmas_solved_json, clues_json, total_xp, ending_key, endings_json, updated_at"
)


def _format_story_progress(row: dict[str, Any]) -> dict[str, Any]:
    chapters = _unique_int_list(_parse_json_list(row.get("chapters_completed_json")))
    artifacts = _unique_str_list(_parse_json_list(row.get("artifacts_json")))
    achievements = _unique_str_list(_parse_json_list(row.get("achievements_json")))
    enigmas = _unique_str_list(_parse_json_list(row.get("enigmas_solved_json")))
    clues = _unique_str_list(_parse_json_list(row.get("clues_json")))
    endings = _unique_str_list(_parse_json_list(row.get("endings_json")))
    ending_key = str(row.get("ending_key") or "")
    if ending_key and ending_key not in endings:
        endings.append(ending_key)
    total_xp = int(row["total_xp"])
    return {
        "id": int(row["id"]),
        "player_key": str(row["player_key"]),
        "player_name": str(row["player_name"]),
        "chapter_unlocked": int(row["chapter_unlocked"]),
        "tutorial_done": bool(row.get("tutorial_done")) or (0 in chapters),
        "chapters_completed": chapters,
        "artifacts": artifacts,
        "achievements": achievements,
        "enigmas_solved": enigmas,
        "enigmas_count": len(enigmas),
        "clues": clues,
        "clues_count": len(clues),
        "chapters_count": len(chapters),
        "artifacts_count": len(artifacts),
        "total_xp": total_xp,
        "xp": total_xp,
        "ending_key": ending_key,
        "endings": endings,
        "updated_at": str(row["updated_at"]),
    }


def save_story_progress(
    player_name: str,
    chapter_unlocked: int,
    chapters_completed: list[Any],
    artifacts: list[str],
    achievements: list[str],
    total_xp: int,
    ending_key: str = "",
    tutorial_done: bool = False,
    enigmas_solved: list[str] | None = None,
    clues: list[str] | None = None,
    endings: list[str] | None = None,
) -> dict[str, Any]:
    clean_name = str(player_name or "").strip()[:60]
    player_key = normalize_name(clean_name)
    if not player_key:
        raise ValueError("player_name is required")

    new_chapter_unlocked = max(0, min(5, int(chapter_unlocked)))
    new_chapters = _unique_int_list(list(chapters_completed or []))
    new_tutorial_done = bool(tutorial_done) or (0 in new_chapters)
    new_artifacts = _unique_str_list(list(artifacts or []))
    new_achievements = _unique_str_list(list(achievements or []))
    new_enigmas = _unique_str_list(list(enigmas_solved or []))
    new_clues = _unique_str_list(list(clues or []))
    new_endings = _unique_str_list(list(endings or []))
    new_total_xp = max(0, int(total_xp))
    new_ending_key = str(ending_key or "").strip()[:60]
    if new_ending_key and new_ending_key not in new_endings:
        new_endings.append(new_ending_key)
    elif not new_ending_key and new_endings:
        new_ending_key = new_endings[-1]

    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"""
            SELECT {_STORY_PROGRESS_COLS}
            FROM story_progress
            WHERE player_key = {_ph(1)}
            LIMIT 1
            """,
            (player_key,),
        )
        existing = _fetch_one(cur)

        if existing:
            old = _format_story_progress(existing)
            merged_unlocked = max(0, min(5, max(old["chapter_unlocked"], new_chapter_unlocked)))
            merged_chapters = _unique_int_list(old["chapters_completed"] + new_chapters)
            merged_tutorial = bool(old["tutorial_done"] or new_tutorial_done or (0 in merged_chapters))
            merged_artifacts = _unique_str_list(old["artifacts"] + new_artifacts)
            merged_achievements = _unique_str_list(old["achievements"] + new_achievements)
            merged_enigmas = _unique_str_list(old["enigmas_solved"] + new_enigmas)
            merged_clues = _unique_str_list(old["clues"] + new_clues)
            merged_endings = _unique_str_list(old["endings"] + new_endings)
            merged_xp = max(old["total_xp"], new_total_xp)
            merged_ending = new_ending_key or old["ending_key"]
            if merged_ending and merged_ending not in merged_endings:
                merged_endings.append(merged_ending)

            db_tutorial = merged_tutorial if USE_POSTGRES else (1 if merged_tutorial else 0)
            chapters_json = json.dumps(merged_chapters, ensure_ascii=False)
            artifacts_json = json.dumps(merged_artifacts, ensure_ascii=False)
            achievements_json = json.dumps(merged_achievements, ensure_ascii=False)
            enigmas_json = json.dumps(merged_enigmas, ensure_ascii=False)
            clues_json = json.dumps(merged_clues, ensure_ascii=False)
            endings_json = json.dumps(merged_endings, ensure_ascii=False)

            cur.execute(
                f"""
                UPDATE story_progress
                SET player_name = {_ph(1)},
                    chapter_unlocked = {_ph(1)},
                    tutorial_done = {_ph(1)},
                    chapters_completed_json = {_ph(1)},
                    artifacts_json = {_ph(1)},
                    achievements_json = {_ph(1)},
                    enigmas_solved_json = {_ph(1)},
                    clues_json = {_ph(1)},
                    total_xp = {_ph(1)},
                    ending_key = {_ph(1)},
                    endings_json = {_ph(1)},
                    updated_at = CURRENT_TIMESTAMP
                WHERE player_key = {_ph(1)}
                """,
                (
                    clean_name,
                    merged_unlocked,
                    db_tutorial,
                    chapters_json,
                    artifacts_json,
                    achievements_json,
                    enigmas_json,
                    clues_json,
                    merged_xp,
                    merged_ending,
                    endings_json,
                    player_key,
                ),
            )
            cur.execute(
                f"""
                SELECT {_STORY_PROGRESS_COLS}
                FROM story_progress
                WHERE player_key = {_ph(1)}
                LIMIT 1
                """,
                (player_key,),
            )
            row = _fetch_one(cur)
        else:
            db_tutorial = new_tutorial_done if USE_POSTGRES else (1 if new_tutorial_done else 0)
            chapters_json = json.dumps(new_chapters, ensure_ascii=False)
            artifacts_json = json.dumps(new_artifacts, ensure_ascii=False)
            achievements_json = json.dumps(new_achievements, ensure_ascii=False)
            enigmas_json = json.dumps(new_enigmas, ensure_ascii=False)
            clues_json = json.dumps(new_clues, ensure_ascii=False)
            endings_json = json.dumps(new_endings, ensure_ascii=False)

            insert_vals = (
                player_key,
                clean_name,
                new_chapter_unlocked,
                db_tutorial,
                chapters_json,
                artifacts_json,
                achievements_json,
                enigmas_json,
                clues_json,
                new_total_xp,
                new_ending_key,
                endings_json,
            )

            if USE_POSTGRES:
                cur.execute(
                    f"""
                    INSERT INTO story_progress (
                        player_key, player_name, chapter_unlocked, tutorial_done,
                        chapters_completed_json, artifacts_json, achievements_json,
                        enigmas_solved_json, clues_json, total_xp, ending_key, endings_json
                    )
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    RETURNING {_STORY_PROGRESS_COLS}
                    """,
                    insert_vals,
                )
                row = _fetch_one(cur)
            else:
                cur.execute(
                    """
                    INSERT INTO story_progress (
                        player_key, player_name, chapter_unlocked, tutorial_done,
                        chapters_completed_json, artifacts_json, achievements_json,
                        enigmas_solved_json, clues_json, total_xp, ending_key, endings_json
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    insert_vals,
                )
                cur.execute(
                    f"""
                    SELECT {_STORY_PROGRESS_COLS}
                    FROM story_progress
                    WHERE id = ?
                    """,
                    (cur.lastrowid,),
                )
                row = _fetch_one(cur)

        conn.commit()
        return _format_story_progress(row) if row else {}
    finally:
        conn.close()


def get_story_progress(player_name: str) -> dict[str, Any] | None:
    player_key = normalize_name(player_name)
    if not player_key:
        return None

    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"""
            SELECT {_STORY_PROGRESS_COLS}
            FROM story_progress
            WHERE player_key = {_ph(1)}
            LIMIT 1
            """,
            (player_key,),
        )
        row = _fetch_one(cur)
        return _format_story_progress(row) if row else None
    finally:
        conn.close()


def _parse_row_ts_utc(raw: Any):
    from datetime import datetime, timezone
    text = str(raw or "").strip()
    if not text:
        return None
    try:
        dt = datetime.fromisoformat(text.replace("Z", "+00:00").replace(" ", "T", 1))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc)
    except Exception:
        return None


def get_story_leaderboard(limit: int = 15, min_updated_at=None) -> list[dict[str, Any]]:
    max_rows = max(1, min(100, int(limit)))

    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"""
            SELECT {_STORY_PROGRESS_COLS}
            FROM story_progress
            """
        )
        rows = [_format_story_progress(r) for r in _fetch_all(cur)]
    finally:
        conn.close()

    if min_updated_at is not None:
        from datetime import timezone
        cutoff = min_updated_at.astimezone(timezone.utc)
        filtered = []
        for r in rows:
            ts = _parse_row_ts_utc(r.get("updated_at"))
            if ts is not None and ts >= cutoff:
                filtered.append(r)
        rows = filtered

    rows.sort(
        key=lambda r: (
            -r["artifacts_count"],
            -r["enigmas_count"],
            -r["total_xp"],
            r["updated_at"],
        )
    )
    return rows[:max_rows]


def get_or_create_secret(key: str, nbytes: int = 32) -> str:
    clean_key = str(key or "").strip()
    if not clean_key:
        raise ValueError("key is required")

    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(f"SELECT value FROM security_kv WHERE key = {_ph(1)}", (clean_key,))
        row = _fetch_one(cur)
        if row and row.get("value"):
            return str(row["value"])

        candidate = secrets.token_hex(max(16, int(nbytes)))
        if USE_POSTGRES:
            cur.execute(
                "INSERT INTO security_kv (key, value, updated_at) VALUES (%s, %s, CURRENT_TIMESTAMP) ON CONFLICT (key) DO NOTHING",
                (clean_key, candidate),
            )
        else:
            cur.execute(
                "INSERT OR IGNORE INTO security_kv (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)",
                (clean_key, candidate),
            )
        conn.commit()

        cur.execute(f"SELECT value FROM security_kv WHERE key = {_ph(1)}", (clean_key,))
        row = _fetch_one(cur)
        return str(row["value"]) if row and row.get("value") else candidate
    finally:
        conn.close()


def get_admin_password_hash() -> str | None:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(f"SELECT value FROM security_kv WHERE key = {_ph(1)}", ("admin_password_hash",))
        row = _fetch_one(cur)
        val = str(row["value"]).strip() if row and row.get("value") else ""
        return val or None
    finally:
        conn.close()


def set_admin_password_hash(pw_hash: str) -> None:
    clean_hash = str(pw_hash or "").strip()
    if not clean_hash:
        raise ValueError("pw_hash is required")

    conn = get_conn()
    try:
        cur = conn.cursor()
        if USE_POSTGRES:
            cur.execute(
                """
                INSERT INTO security_kv (key, value, updated_at)
                VALUES (%s, %s, CURRENT_TIMESTAMP)
                ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = CURRENT_TIMESTAMP
                """,
                ("admin_password_hash", clean_hash),
            )
        else:
            cur.execute(
                "INSERT OR REPLACE INTO security_kv (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)",
                ("admin_password_hash", clean_hash),
            )
        conn.commit()
    finally:
        conn.close()


def consume_game_nonce(nonce: str, game: str) -> bool:
    clean_nonce = str(nonce or "").strip()[:128]
    if not clean_nonce:
        return False
    clean_game = str(game or "").strip()[:40] or "unknown"
    now_ts = int(time.time())
    cutoff_ts = now_ts - 604800

    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"DELETE FROM used_game_nonces WHERE created_ts < {_ph(1)}",
            (cutoff_ts,),
        )
        if USE_POSTGRES:
            cur.execute(
                """
                INSERT INTO used_game_nonces (nonce, game, created_ts)
                VALUES (%s, %s, %s)
                ON CONFLICT (nonce) DO NOTHING
                RETURNING nonce
                """,
                (clean_nonce, clean_game, now_ts),
            )
            inserted = _fetch_one(cur) is not None
        else:
            cur.execute(
                "INSERT OR IGNORE INTO used_game_nonces (nonce, game, created_ts) VALUES (?, ?, ?)",
                (clean_nonce, clean_game, now_ts),
            )
            inserted = cur.rowcount == 1
        conn.commit()
        return bool(inserted)
    finally:
        conn.close()


def get_enigma_attempt_state(session_key: str, enigma_id: str) -> dict[str, Any]:
    sk = str(session_key or "").strip()[:128]
    eid = str(enigma_id or "").strip()[:80]
    if not sk or not eid:
        return {"wrong_count": 0, "solved": False, "last_attempt_ts": 0}

    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"""
            SELECT wrong_count, solved, last_attempt_ts
            FROM enigma_attempts
            WHERE session_key = {_ph(1)} AND enigma_id = {_ph(1)}
            """,
            (sk, eid),
        )
        row = _fetch_one(cur)
        if not row:
            return {"wrong_count": 0, "solved": False, "last_attempt_ts": 0}
        return {
            "wrong_count": int(row["wrong_count"]),
            "solved": bool(row["solved"]),
            "last_attempt_ts": int(row["last_attempt_ts"]),
        }
    finally:
        conn.close()


def record_enigma_attempt(session_key: str, enigma_id: str, correct: bool, now_ts: int) -> dict[str, Any]:
    sk = str(session_key or "").strip()[:128]
    eid = str(enigma_id or "").strip()[:80]
    if not sk or not eid:
        raise ValueError("session_key and enigma_id are required")

    ts = int(now_ts)
    is_correct = bool(correct)
    db_true = True if USE_POSTGRES else 1
    db_false = False if USE_POSTGRES else 0

    conn = get_conn()
    try:
        cur = conn.cursor()
        if is_correct:
            cur.execute(
                f"""
                INSERT INTO enigma_attempts (session_key, enigma_id, wrong_count, solved, last_attempt_ts)
                VALUES ({_ph(5)})
                ON CONFLICT (session_key, enigma_id)
                DO UPDATE SET solved = {_ph(1)}, last_attempt_ts = {_ph(1)}
                """,
                (sk, eid, 0, db_true, ts, db_true, ts),
            )
        else:
            cur.execute(
                f"""
                INSERT INTO enigma_attempts (session_key, enigma_id, wrong_count, solved, last_attempt_ts)
                VALUES ({_ph(5)})
                ON CONFLICT (session_key, enigma_id)
                DO UPDATE SET wrong_count = enigma_attempts.wrong_count + 1, last_attempt_ts = {_ph(1)}
                """,
                (sk, eid, 1, db_false, ts, ts),
            )

        cur.execute(
            f"""
            SELECT wrong_count, solved, last_attempt_ts
            FROM enigma_attempts
            WHERE session_key = {_ph(1)} AND enigma_id = {_ph(1)}
            """,
            (sk, eid),
        )
        row = _fetch_one(cur)
        conn.commit()
        if not row:
            return {
                "wrong_count": 0 if is_correct else 1,
                "solved": is_correct,
                "last_attempt_ts": ts,
            }
        return {
            "wrong_count": int(row["wrong_count"]),
            "solved": bool(row["solved"]),
            "last_attempt_ts": int(row["last_attempt_ts"]),
        }
    finally:
        conn.close()




# --- Segurança: segredos persistentes e nonces de uso único ---
def _ensure_sec_tables(cur) -> None:
    cur.execute("CREATE TABLE IF NOT EXISTS security_kv (key TEXT PRIMARY KEY, value TEXT NOT NULL)")
    cur.execute("CREATE TABLE IF NOT EXISTS used_nonces (nonce TEXT PRIMARY KEY, created_ts INTEGER NOT NULL)")


def get_or_create_secret(key: str, nbytes: int = 32) -> str:
    import secrets as _s
    conn = get_conn()
    try:
        cur = conn.cursor()
        _ensure_sec_tables(cur)
        cur.execute(f"SELECT value FROM security_kv WHERE key = {_ph(1)}", (key,))
        row = cur.fetchone()
        if not row:
            cur.execute(
                f"INSERT INTO security_kv (key, value) VALUES ({_ph(2)}) ON CONFLICT (key) DO NOTHING",
                (key, _s.token_hex(nbytes)),
            )
            conn.commit()
            cur.execute(f"SELECT value FROM security_kv WHERE key = {_ph(1)}", (key,))
            row = cur.fetchone()
        return row[0]
    finally:
        conn.close()


def consume_game_nonce(nonce: str, game: str = "") -> bool:
    """True só na primeira vez que o nonce é usado (anti-replay)."""
    import time as _t
    now = int(_t.time())
    conn = get_conn()
    try:
        cur = conn.cursor()
        _ensure_sec_tables(cur)
        cur.execute(f"DELETE FROM used_nonces WHERE created_ts < {_ph(1)}", (now - 7 * 86400,))
        cur.execute(
            f"INSERT INTO used_nonces (nonce, created_ts) VALUES ({_ph(2)}) ON CONFLICT (nonce) DO NOTHING",
            (f"{game}:{nonce}", now),
        )
        ok = cur.rowcount == 1
        conn.commit()
        return ok
    finally:
        conn.close()


def _parse_cronicas_json_list(raw: Any) -> list[Any]:
    if isinstance(raw, list):
        return raw
    try:
        val = json.loads(raw or "[]")
        return val if isinstance(val, list) else []
    except Exception:
        return []


def get_cronicas_progress(player_key: str) -> dict[str, Any] | None:
    key = (player_key or "").strip()
    if not key:
        return None
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"""
            SELECT player_key, capitulo, sala_atual, pos_x, pos_y, pistas, enigmas_resolvidos,
                   extra_json, updated_at
            FROM cronicas_progress
            WHERE player_key = {_ph(1)}
            LIMIT 1
            """,
            (key,),
        )
        row = _fetch_one(cur)
        if not row:
            return None
        try:
            extra = json.loads(row.get("extra_json") or "{}")
            if not isinstance(extra, dict):
                extra = {}
        except Exception:
            extra = {}
        out: dict[str, Any] = dict(extra)
        out.update(
            {
                "player_key": row["player_key"],
                "capitulo": int(row["capitulo"] or 0),
                "sala_atual": str(row["sala_atual"] or ""),
                "pos_x": float(row["pos_x"] or 0),
                "pos_y": float(row["pos_y"] or 0),
                "pistas": _parse_cronicas_json_list(row.get("pistas")),
                "enigmas_resolvidos": _parse_cronicas_json_list(row.get("enigmas_resolvidos")),
                "updated_at": str(row["updated_at"]) if row.get("updated_at") is not None else "",
            }
        )
        return out
    finally:
        conn.close()


_CRONICAS_EXTRA_MAX_BYTES = 64 * 1024


def save_cronicas_progress(player_key: str, data: dict[str, Any]) -> dict[str, Any]:
    key = (player_key or "").strip()
    if not key:
        raise ValueError("player_key is required")
    try:
        capitulo = int(data.get("capitulo") or 0)
    except (TypeError, ValueError):
        capitulo = 0
    sala_atual = str(data.get("sala_atual") or "")
    pos_x = float(data.get("pos_x") or 0)
    pos_y = float(data.get("pos_y") or 0)
    pistas_json = json.dumps(data.get("pistas") if isinstance(data.get("pistas"), list) else [], ensure_ascii=False)
    enigmas_json = json.dumps(
        data.get("enigmas_resolvidos") if isinstance(data.get("enigmas_resolvidos"), list) else [],
        ensure_ascii=False,
    )
    base_fields = {"capitulo", "sala_atual", "pos_x", "pos_y", "pistas", "enigmas_resolvidos", "player_id", "player_key"}
    extra = {k: v for k, v in data.items() if k not in base_fields}
    extra_json = json.dumps(extra, ensure_ascii=False)
    if len(extra_json.encode("utf-8")) > _CRONICAS_EXTRA_MAX_BYTES:
        extra_json = "{}"

    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"""
            INSERT INTO cronicas_progress (
                player_key, capitulo, sala_atual, pos_x, pos_y, pistas, enigmas_resolvidos,
                extra_json, updated_at
            )
            VALUES ({_ph(8)}, CURRENT_TIMESTAMP)
            ON CONFLICT (player_key) DO UPDATE SET
                capitulo = EXCLUDED.capitulo,
                sala_atual = EXCLUDED.sala_atual,
                pos_x = EXCLUDED.pos_x,
                pos_y = EXCLUDED.pos_y,
                pistas = EXCLUDED.pistas,
                enigmas_resolvidos = EXCLUDED.enigmas_resolvidos,
                extra_json = EXCLUDED.extra_json,
                updated_at = CURRENT_TIMESTAMP
            """,
            (key, capitulo, sala_atual, pos_x, pos_y, pistas_json, enigmas_json, extra_json),
        )
        conn.commit()
    finally:
        conn.close()


def clear_player_data(
    scopes: list[str],
    player_id: str = "",
    device_id: str = "",
    player_name: str = "",
) -> dict[str, int]:
    """Remove seletivamente registros do jogador no banco para os escopos escolhidos."""
    clean_scopes = {str(s).strip().lower() for s in (scopes or [])}
    pid = str(player_id or "").strip()[:128]
    did = str(device_id or "").strip()[:128]
    name_key = normalize_name(str(player_name or "").strip()[:60]) if player_name else ""
    deleted = {"cronicas": 0, "termo": 0, "arcade": 0, "site": 0}
    if not clean_scopes:
        return deleted

    conn = get_conn()
    try:
        cur = conn.cursor()
        if "cronicas" in clean_scopes:
            if pid:
                cur.execute(f"DELETE FROM cronicas_progress WHERE player_key = {_ph(1)}", (pid,))
                deleted["cronicas"] += cur.rowcount or 0
                cur.execute(f"DELETE FROM story_progress WHERE player_key = {_ph(1)}", (pid,))
                deleted["cronicas"] += cur.rowcount or 0
                cur.execute(f"DELETE FROM enigma_attempts WHERE session_key = {_ph(1)}", (pid,))
                deleted["cronicas"] += cur.rowcount or 0
            if name_key and name_key != pid:
                cur.execute(f"DELETE FROM story_progress WHERE player_key = {_ph(1)}", (name_key,))
                deleted["cronicas"] += cur.rowcount or 0

        if "termo" in clean_scopes and name_key:
            cur.execute(f"DELETE FROM termo_scores WHERE player_key = {_ph(1)}", (name_key,))
            deleted["termo"] += cur.rowcount or 0

        if "arcade" in clean_scopes and name_key:
            cur.execute(f"DELETE FROM arcade_scores WHERE player_key = {_ph(1)}", (name_key,))
            deleted["arcade"] += cur.rowcount or 0

        if "site" in clean_scopes and did:
            cur.execute(f"DELETE FROM weekly_missions WHERE device_id = {_ph(1)}", (did,))
            deleted["site"] += cur.rowcount or 0

        conn.commit()
    finally:
        conn.close()
    return deleted


def admin_list_termo_scores(limit: int = 120) -> list[dict[str, Any]]:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"""
            SELECT id, day_key, puzzle_number, player_name, player_key, won, attempts, elapsed_ms, created_at
            FROM termo_scores
            ORDER BY id DESC
            LIMIT {_ph(1)}
            """,
            (max(1, min(500, int(limit))),),
        )
        rows = _fetch_all(cur)
        for r in rows:
            if r.get("created_at") is not None:
                r["created_at"] = str(r["created_at"])
        return rows
    finally:
        conn.close()


def admin_delete_termo_score(score_id: int) -> bool:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(f"DELETE FROM termo_scores WHERE id = {_ph(1)}", (int(score_id),))
        conn.commit()
        return (cur.rowcount or 0) > 0
    finally:
        conn.close()


def admin_list_arcade_scores(limit: int = 120) -> list[dict[str, Any]]:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"""
            SELECT id, day_key, player_name, player_key, score, bugs_squashed, max_combo, created_at
            FROM arcade_scores
            ORDER BY id DESC
            LIMIT {_ph(1)}
            """,
            (max(1, min(500, int(limit))),),
        )
        rows = _fetch_all(cur)
        for r in rows:
            if r.get("created_at") is not None:
                r["created_at"] = str(r["created_at"])
        return rows
    finally:
        conn.close()


def admin_delete_arcade_score(score_id: int) -> bool:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(f"DELETE FROM arcade_scores WHERE id = {_ph(1)}", (int(score_id),))
        conn.commit()
        return (cur.rowcount or 0) > 0
    finally:
        conn.close()


def admin_list_story_players(limit: int = 120) -> list[dict[str, Any]]:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"""
            SELECT id, player_key, player_name, chapter_unlocked, total_xp, ending_key, updated_at
            FROM story_progress
            ORDER BY total_xp DESC, updated_at DESC
            LIMIT {_ph(1)}
            """,
            (max(1, min(500, int(limit))),),
        )
        rows = _fetch_all(cur)
        for r in rows:
            if r.get("updated_at") is not None:
                r["updated_at"] = str(r["updated_at"])
        return rows
    finally:
        conn.close()


def admin_delete_story_player(player_key: str) -> bool:
    key = str(player_key or "").strip()
    if not key:
        return False
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(f"DELETE FROM story_progress WHERE player_key = {_ph(1)}", (key,))
        cnt = cur.rowcount or 0
        cur.execute(f"DELETE FROM cronicas_progress WHERE player_key = {_ph(1)}", (key,))
        cnt += cur.rowcount or 0
        conn.commit()
        return cnt > 0
    finally:
        conn.close()


def admin_approve_all_profiles() -> int:
    conn = get_conn()
    try:
        cur = conn.cursor()
        true_val = "TRUE" if USE_POSTGRES else "1"
        false_val = "FALSE" if USE_POSTGRES else "0"
        cur.execute(f"UPDATE freshman_profiles SET approved = {true_val} WHERE approved = {false_val}")
        conn.commit()
        return cur.rowcount or 0
    finally:
        conn.close()


def export_admin_backup() -> dict[str, Any]:
    return {
        "schemaVersion": 1,
        "exportedAt": datetime.now(timezone.utc).isoformat(),
        "settings": get_settings(),
        "faq": list_faq(),
        "students": list_approved_students(),
        "commission": list_commission(),
        "profiles": list_profiles(include_unapproved=True),
    }
    return get_cronicas_progress(key) or {}


def save_portal_feedback(
    tipo: str,
    autor: str,
    mensagem: str,
    pagina_origem: str,
    capitulo_ou_sala: str,
    dispositivo: str,
) -> int:
    conn = get_conn()
    try:
        cur = conn.cursor()
        sql = (
            "INSERT INTO portal_feedback "
            "(tipo, autor, mensagem, pagina_origem, capitulo_ou_sala, dispositivo) "
            f"VALUES ({_ph(6)})"
        )
        if USE_POSTGRES:
            cur.execute(sql + " RETURNING id", (tipo, autor, mensagem, pagina_origem, capitulo_ou_sala, dispositivo))
            new_id = int(cur.fetchone()[0])
        else:
            cur.execute(sql, (tipo, autor, mensagem, pagina_origem, capitulo_ou_sala, dispositivo))
            new_id = int(cur.lastrowid or 0)
        conn.commit()
        return new_id
    finally:
        conn.close()


def list_portal_feedback(limit: int = 200) -> list[dict[str, Any]]:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            "SELECT id, tipo, autor, mensagem, pagina_origem, capitulo_ou_sala, dispositivo, created_at "
            f"FROM portal_feedback ORDER BY id DESC LIMIT {int(limit)}"
        )
        rows = _fetch_all(cur)
        for r in rows:
            r["created_at"] = str(r.get("created_at") or "")
        return rows
    finally:
        conn.close()


def get_weekly_missions(device_id: str, week_key: str) -> dict[str, Any] | None:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"SELECT state_json FROM weekly_missions WHERE device_id = {_ph(1)} AND week_key = {_ph(1)}",
            (device_id, week_key),
        )
        row = _fetch_one(cur)
        if not row:
            return None
        try:
            val = json.loads(row["state_json"] or "{}")
            return val if isinstance(val, dict) else None
        except Exception:
            return None
    finally:
        conn.close()


def save_weekly_missions(device_id: str, week_key: str, state: dict[str, Any]) -> None:
    payload = json.dumps(state, ensure_ascii=False)
    if len(payload.encode("utf-8")) > 16 * 1024:
        raise ValueError("state too large")
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"""
            INSERT INTO weekly_missions (device_id, week_key, state_json, updated_at)
            VALUES ({_ph(3)}, CURRENT_TIMESTAMP)
            ON CONFLICT (device_id, week_key) DO UPDATE SET
                state_json = EXCLUDED.state_json,
                updated_at = CURRENT_TIMESTAMP
            """,
            (device_id, week_key, payload),
        )
        conn.commit()
    finally:
        conn.close()


def clear_player_data(
    scopes: list[str],
    player_id: str = "",
    device_id: str = "",
    player_name: str = "",
) -> dict[str, int]:
    """Remove seletivamente registros do jogador no banco para os escopos escolhidos."""
    clean_scopes = {str(s).strip().lower() for s in (scopes or [])}
    pid = str(player_id or "").strip()[:128]
    did = str(device_id or "").strip()[:128]
    name_key = normalize_name(str(player_name or "").strip()[:60]) if player_name else ""
    deleted = {"cronicas": 0, "termo": 0, "arcade": 0, "site": 0}
    if not clean_scopes:
        return deleted

    conn = get_conn()
    try:
        cur = conn.cursor()
        if "cronicas" in clean_scopes:
            if pid:
                cur.execute(f"DELETE FROM cronicas_progress WHERE player_key = {_ph(1)}", (pid,))
                deleted["cronicas"] += cur.rowcount or 0
                cur.execute(f"DELETE FROM story_progress WHERE player_key = {_ph(1)}", (pid,))
                deleted["cronicas"] += cur.rowcount or 0
                cur.execute(f"DELETE FROM enigma_attempts WHERE session_key = {_ph(1)}", (pid,))
                deleted["cronicas"] += cur.rowcount or 0
            if name_key and name_key != pid:
                cur.execute(f"DELETE FROM story_progress WHERE player_key = {_ph(1)}", (name_key,))
                deleted["cronicas"] += cur.rowcount or 0

        if "termo" in clean_scopes and name_key:
            cur.execute(f"DELETE FROM termo_scores WHERE player_key = {_ph(1)}", (name_key,))
            deleted["termo"] += cur.rowcount or 0

        if "arcade" in clean_scopes and name_key:
            cur.execute(f"DELETE FROM arcade_scores WHERE player_key = {_ph(1)}", (name_key,))
            deleted["arcade"] += cur.rowcount or 0

        if "site" in clean_scopes and did:
            cur.execute(f"DELETE FROM weekly_missions WHERE device_id = {_ph(1)}", (did,))
            deleted["site"] += cur.rowcount or 0

        conn.commit()
    finally:
        conn.close()
    return deleted


def admin_list_termo_scores(limit: int = 120) -> list[dict[str, Any]]:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"""
            SELECT id, day_key, puzzle_number, player_name, player_key, won, attempts, elapsed_ms, created_at
            FROM termo_scores
            ORDER BY id DESC
            LIMIT {_ph(1)}
            """,
            (max(1, min(500, int(limit))),),
        )
        rows = _fetch_all(cur)
        for r in rows:
            if r.get("created_at") is not None:
                r["created_at"] = str(r["created_at"])
        return rows
    finally:
        conn.close()


def admin_delete_termo_score(score_id: int) -> bool:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(f"DELETE FROM termo_scores WHERE id = {_ph(1)}", (int(score_id),))
        conn.commit()
        return (cur.rowcount or 0) > 0
    finally:
        conn.close()


def admin_list_arcade_scores(limit: int = 120) -> list[dict[str, Any]]:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"""
            SELECT id, day_key, player_name, player_key, score, bugs_squashed, max_combo, created_at
            FROM arcade_scores
            ORDER BY id DESC
            LIMIT {_ph(1)}
            """,
            (max(1, min(500, int(limit))),),
        )
        rows = _fetch_all(cur)
        for r in rows:
            if r.get("created_at") is not None:
                r["created_at"] = str(r["created_at"])
        return rows
    finally:
        conn.close()


def admin_delete_arcade_score(score_id: int) -> bool:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(f"DELETE FROM arcade_scores WHERE id = {_ph(1)}", (int(score_id),))
        conn.commit()
        return (cur.rowcount or 0) > 0
    finally:
        conn.close()


def admin_list_story_players(limit: int = 120) -> list[dict[str, Any]]:
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            f"""
            SELECT id, player_key, player_name, chapter_unlocked, total_xp, ending_key, updated_at
            FROM story_progress
            ORDER BY total_xp DESC, updated_at DESC
            LIMIT {_ph(1)}
            """,
            (max(1, min(500, int(limit))),),
        )
        rows = _fetch_all(cur)
        for r in rows:
            if r.get("updated_at") is not None:
                r["updated_at"] = str(r["updated_at"])
        return rows
    finally:
        conn.close()


def admin_delete_story_player(player_key: str) -> bool:
    key = str(player_key or "").strip()
    if not key:
        return False
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(f"DELETE FROM story_progress WHERE player_key = {_ph(1)}", (key,))
        cnt = cur.rowcount or 0
        cur.execute(f"DELETE FROM cronicas_progress WHERE player_key = {_ph(1)}", (key,))
        cnt += cur.rowcount or 0
        conn.commit()
        return cnt > 0
    finally:
        conn.close()


def admin_approve_all_profiles() -> int:
    conn = get_conn()
    try:
        cur = conn.cursor()
        true_val = "TRUE" if USE_POSTGRES else "1"
        false_val = "FALSE" if USE_POSTGRES else "0"
        cur.execute(f"UPDATE freshman_profiles SET approved = {true_val} WHERE approved = {false_val}")
        conn.commit()
        return cur.rowcount or 0
    finally:
        conn.close()


def export_admin_backup() -> dict[str, Any]:
    return {
        "schemaVersion": 1,
        "exportedAt": datetime.now(timezone.utc).isoformat(),
        "settings": get_settings(),
        "faq": list_faq(),
        "students": list_approved_students(),
        "commission": list_commission(),
        "profiles": list_profiles(include_unapproved=True),
    }