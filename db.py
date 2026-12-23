"""Database layer supporting PostgreSQL (Render) with automatic SQLite fallback for local dev."""
import hashlib
import json
import os
import sqlite3
import unicodedata
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
SQLITE_PATH = DATA_DIR / "local.db"
DATABASE_URL = os.getenv("DATABASE_URL", "").strip()

if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

USE_POSTGRES = bool(DATABASE_URL)

if USE_POSTGRES:
    import psycopg2
    import psycopg2.extras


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

        # Safe migrations for existing DBs
        _ensure_column(cur, "approved_students", "cota", "TEXT NOT NULL DEFAULT 'AC'")
        _ensure_column(cur, "approved_students", "colocacao", "TEXT NOT NULL DEFAULT ''")
        _ensure_column(cur, "freshman_profiles", "personalidade", "TEXT NOT NULL DEFAULT ''")
        _ensure_column(cur, "freshman_profiles", "personalidade_key", "TEXT NOT NULL DEFAULT ''")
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
