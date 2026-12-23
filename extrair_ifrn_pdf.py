"""
Extrai os aprovados de Informática Vespertino (Campus João Câmara) do PDF oficial do IFRN/FUNCERN,
incluindo cota e colocação, gerando:
  - aprovados-privado.json (com inscrição, ignorado pelo Git)
  - aprovados-publico.json (com nome, cota, colocação e hashes SHA-256, seguro para Git/Render)
"""
import hashlib
import json
import re
import sys
import unicodedata
from pathlib import Path
from pypdf import PdfReader


def normalize_upper(text: str) -> str:
    nfd = unicodedata.normalize("NFD", text)
    return "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn").upper()


def normalize_name(text: str) -> str:
    nfd = unicodedata.normalize("NFD", str(text or ""))
    no_acc = "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn")
    return " ".join(no_acc.lower().split()).strip()


def normalize_insc(text: str) -> str:
    return "".join(ch for ch in str(text or "").lower() if ch.isalnum())


def sha256_hex(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


if len(sys.argv) < 2:
    print("Uso: python extrair_ifrn_pdf.py <arquivo.pdf>")
    sys.exit(1)

pdf_path = Path(sys.argv[1])
reader = PdfReader(str(pdf_path))

students_priv = []
students_pub = []
seen = set()
in_target_course = False
current_cota = "AC"

for page in reader.pages[299:]:
    txt = page.extract_text() or ""
    for line in txt.splitlines():
        upper_line = normalize_upper(line)
        if re.match(r"^Nº\s+\d+\s+", upper_line):
            in_target_course = (
                "JOAO CAMARA" in upper_line
                and "INFORMATICA" in upper_line
                and "VESPERTINO" in upper_line
            )
            continue
        if not in_target_course:
            continue

        mc = re.match(r"^Lista\s+([A-Z0-9_]+)\s*\(", line.strip(), re.I)
        if mc:
            current_cota = mc.group(1).upper()
            continue

        m = re.match(r"^\s*(\d{5,9}-\d)\s+(.+?)\s+(\d+º)\s+(Aprovado|Em espera)\b", line, re.I)
        if m:
            insc, nome, pos, sit = m.group(1), m.group(2).strip(), m.group(3), m.group(4).lower()
            if sit == "aprovado" and insc not in seen:
                seen.add(insc)
                nn = normalize_name(nome)
                ni = normalize_insc(insc)
                students_priv.append({
                    "nome": nome,
                    "inscricao": insc,
                    "cota": current_cota,
                    "colocacao": pos,
                })
                students_pub.append({
                    "nome": nome,
                    "cota": current_cota,
                    "colocacao": pos,
                    "hash_name": sha256_hex(nn),
                    "hash_full": sha256_hex(f"{nn}|{ni}"),
                })

base = Path(__file__).parent
(base / "aprovados-privado.json").write_text(
    json.dumps(students_priv, ensure_ascii=False, indent=2), encoding="utf-8"
)
(base / "aprovados-publico.json").write_text(
    json.dumps(students_pub, ensure_ascii=False, indent=2), encoding="utf-8"
)
print(f"Extraidos {len(students_priv)} aprovados com cotas para aprovados-privado.json e aprovados-publico.json")
