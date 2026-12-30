# Guia de Deploy Alternativo — INFOJC Calouros 2027

O projeto já está **100% pronto para deploy em 1 clique** fora do Google Cloud Run (que bloqueia deploy via CLI no Starter Tier). Todos os arquivos de configuração já estão no repositório:

- **`vercel.json` + `api/index.py`** → Vercel (Recomendado nº 1)
- **`Dockerfile` + `.dockerignore` + `Procfile`** → Leapcell, Hugging Face Spaces, Railway, Fly.io e Cloud Run
- **`render.yaml`** → Render (fallback clássico)

---

## Comparativo Rápido (Grátis, sem cartão)

| Plataforma | Cartão? | Auto-deploy GitHub | Sono / Cold Start | Banco Recomendado |
| :--- | :---: | :---: | :---: | :--- |
| **Vercel** (Recomendado) | Não | Sim (a cada push) | Sem sono (Fluid Compute) | **Neon PostgreSQL** (`DATABASE_URL`) |
| **Leapcell** | Não | Sim | Rápido (serverless) | **Neon PostgreSQL** (`DATABASE_URL`) |
| **HF Spaces (Docker)** | Não | Via Action / Git | Dorme após 48h (2 vCPU / 16 GB) | **Neon PostgreSQL** (`DATABASE_URL`) |
| **Render** | Não | Sim | Dorme após 15 min (~50s wake) | **Neon PostgreSQL** (`DATABASE_URL`) |

---

## Opção 1 — Vercel (Recomendado)

1. Acesse [vercel.com/new](https://vercel.com/new) e entre com sua conta do GitHub (**El-Olinto**).
2. Importe o repositório **`El-Olinto/infojc-calouros-2027`**.
3. O `vercel.json` já cuida de tudo:
   - Rotas dinâmicas (`/`, `/quiz`, `/infotermo`, `/termo`, `/arcade`, `/cronicas`, `/historia`, `/admin`, `/api/*`) e assets protegidos de `/cronicas` passam pelo FastAPI (mantendo a trava UTC-3 e cabeçalhos de segurança CSP).
   - Os demais arquivos estáticos de `public/` saem direto pela CDN global da Vercel.
4. Em **Environment Variables**, adicione:
   - `DATABASE_URL` — sua string do **Neon PostgreSQL** (mesma já usada no Cloud Run!)
   - `ADMIN_USER` — `comissao2027`
   - `ADMIN_PASS` — senha forte do painel `/admin`
   - `SESSION_SECRET` — string aleatória longa
   - `STORY_PREVIEW_KEY` — chave secreta do Beta Test das *Crônicas*
5. Clique em **Deploy**. A cada `git push` na `main`, o site atualiza sozinho.

> **Observação:** Em ambiente serverless (Vercel), o log `cronicas_beta_feedback.jsonl` grava automaticamente em `/tmp` caso `data/` seja somente leitura. O progresso das Crônicas, ranking e mural ficam salvos no PostgreSQL (Neon).

---

## Opção 2 — Leapcell / Railway / Hugging Face Spaces (Docker)

1. Conecte o repositório **`El-Olinto/infojc-calouros-2027`** na plataforma escolhida.
2. O **`Dockerfile`** e o **`Procfile`** na raiz já configuram Python `3.12-slim` + `uvicorn server:app --host 0.0.0.0 --port ${PORT:-8000}`.
3. Configure as mesmas 5 variáveis de ambiente acima (`DATABASE_URL`, `ADMIN_USER`, `ADMIN_PASS`, `SESSION_SECRET`, `STORY_PREVIEW_KEY`).
   - No **Hugging Face Spaces**, defina também `PORT=7860`.
