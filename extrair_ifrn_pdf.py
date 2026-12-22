"""
Extrai automaticamente os aprovados de Informática Vespertino (Tarde) - Campus João Câmara
diretamente do PDF oficial de Resultado Final do IFRN/FUNCERN.

Uso:
  python extrair_ifrn_pdf.py caminho/para/Resultado_Final.pdf
"""
import sys
import re
import json
import unicodedata
from pathlib import Path
from pypdf import PdfReader


def normalize_upper(text: str) -> str:
    nfd = unicodedata.normalize("NFD", text)
    return "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn").upper()

if len(sys.argv) < 2:
    print("Uso: python extrair_ifrn_pdf.py <arquivo.pdf>")
    sys.exit(1)

pdf_path = Path(sys.argv[1])
reader = PdfReader(str(pdf_path))

students = []
seen = set()

for page in reader.pages:
    txt = page.extract_text() or ""
    upper = normalize_upper(txt)
    if "JOAO CAMARA" not in upper or "INFORMATICA" not in upper or "VESPERTINO" not in upper:
        continue
    for line in txt.splitlines():
        m = re.match(r"^\s*(\d{5,9}-\d)\s+(.+?)\s+\d+º\s+(Aprovado|Em espera)\b", line, re.I)
        if m:
            insc, nome, sit = m.group(1), m.group(2).strip(), m.group(3).lower()
            if sit == "aprovado" and insc not in seen:
                seen.add(insc)
                students.append({"nome": nome, "inscricao": insc})

out = Path(__file__).parent / "aprovados-privado.json"
out.write_text(json.dumps(students, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Extraidos {len(students)} aprovados (Informatica Vespertino JC) para {out}")
