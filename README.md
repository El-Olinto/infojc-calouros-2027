# Verificação de Calouros 2027 — INFOJC IFRN (GitHub Pages)

Site estático pronto para hospedar grátis no **GitHub Pages**, mantendo o link do WhatsApp e os nomes dos aprovados protegidos por criptografia **AES-256-GCM + PBKDF2** no navegador.

## Como atualizar com a lista oficial dia 22/12
1. Crie um arquivo `aprovados-privado.json` (ele já está no `.gitignore`, nunca vai para o GitHub) com a lista:
   ```json
   [
     { "nome": "João Pedro da Silva Araújo", "inscricao": "2027001045" },
     { "nome": "Maria Eduarda Conceição Mendonça", "inscricao": "" }
   ]
   ```
2. Gere o arquivo criptografado passando o link real do grupo:
   ```powershell
   node gerar-dados.js "https://chat.whatsapp.com/SEU_LINK_REAL"
   ```
3. Faça `git add aprovados-enc.json` e `git commit` + `git push`.

## Como publicar no GitHub Pages
1. Crie um repositório no GitHub (ex.: `infojc-calouros-2027`).
2. Conecte e envie os arquivos:
   ```powershell
   git remote add origin https://github.com/SEU_USUARIO/infojc-calouros-2027.git
   git push -u origin main
   ```
3. No GitHub, vá em **Settings → Pages → Build and deployment → Branch `main` / `/ (root)`** e salve.
4. Cole a URL gerada (`https://SEU_USUARIO.github.io/infojc-calouros-2027/`) na figurinha de Link do seu Story!
