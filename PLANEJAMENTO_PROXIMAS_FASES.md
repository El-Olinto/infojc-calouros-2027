# Planejamento das Próximas Fases — Portal dos Calouros INFOJC 2027.1

**Última atualização:** 26/12/2026 (HEAD base: `bb33cdc`)  
**Foco atual:** NÃO criar jogo novo agora — elevar o **Crônicas do IFJC: Protocolo Espelho** ao máximo de imersão e evoluir o portal e os jogos já existentes.  
**Estreia programada das Crônicas:** Segunda-feira, **28/12/2026 às 09h00 (Horário de Brasília / UTC-3)**.

---

## Fase 1 — Crônicas do IFJC: Imersão, Cenários & Linguagem (Prioridade Segunda-feira 28/12)

Equipes recomendadas: **Imersão** + **Integração** + **Design** + **SFX**.

### 1.1 Simplificação de linguagem para calouros (sem facilitar os enigmas!)
Usar `public/story-data-ch0.js` como referência de tom (frases curtas, objetos concretos do campus, clima de mistério divertido).

- **Capítulo 1 (`public/story-data-ch1.js`):**
  - Substituir termos pesados (`leitor biométrico`, `primeiro boot`, `pacote misterioso na porta oculta`, `scripts`, `compilador de contenção`, `análise psicométrica`, `descarga reversa`, `barramento físico`, `pacotes maliciosos`, `clock do leitor`, `aterramento`, `partição mestra`, `chave de raiz`, `manifesto descompactado`) por linguagem cotidiana de laboratório.
  - **Enigma 1 (`c1_leds` / `ch1_12` — PIN de 4 dígitos):** manter a lógica do relógio + LEDs `8•4•2•1`, mas explicar em 1 frase simples que basta somar os LEDs acesos.
  - **Enigma 2 (`ch1_16`–`ch1_17` — `RUDFXOR`):** chamar o rotor de “disco de letras secretas” / “código que volta 3 letras no alfabeto”.
  - **Enigma 3 (`ch1_19`–`ch1_21` — Relés ALFA/BETA/GAMA):** manter a lógica dedutiva (1 em curto, 1 frase verdadeira), trocando “inversão de tensão / sobretensão” por “chave queimada / mensagem enganosa / choque na porta”.

- **Capítulo 2 (`public/story-data-ch2.js`):**
  - **Ato I (`ch2_01`–`ch2_08`):** manter a sequência `03 → 07 → 15 → 31 → 63 → ?` + `12` colegas, simplificando `dumps`/`daemon`/`latência`/`barramento de 5 bits`.
  - **Ato II (`ch2_09`–`ch2_13`):** manter a matriz 3×3 (`[2,1,2]` / `[1,3,1]` + diagonal), chamando de “túnel de luzes” e “soma de luzes por linha e coluna”.
  - **Ato III (`ch2_14`–`ch2_22` — `127.0.0.1`):** manter o raciocínio real do enigma, traduzindo cada pista entre parênteses no Dossiê (*0 saltos = sem passar por roteador*, *0.00 ms = resposta instantânea*, *interface `lo` = caminho interno da própria máquina*).
  - **Ato IV (`ch2_23`–`ch2_37` — `ESPELHO` / `PYTH`):** manter a tradução byte a byte com cartão-colinha no Dossiê, explicando que “cada par de código representa uma letra”.
  - **Typo corrigir:** `ch2_35` (l. 820) → `"mentre a turma respira"` → `"enquanto a turma respira"`.

### 1.2 Novos cenários ilustrados (SVG/CSS em `public/cronicas.css`)
Hoje `rain`/`campus` e `corridor` têm arte própria, mas `lab01`/`server`/`network` repetem o mesmo SVG e `rooftop` não tem SVG.
1. **`rooftop` (PRIORIDADE ALTA):** usado em 8 cenas finais de `ch2` (`ch2_30`–`ch2_37`). Criar terraço/pátio noturno estrelado de João Câmara com parapeito, horizonte iluminado e projeção sutil de `2030`.
2. **`server` (PRIORIDADE ALTA):** usado em 34 cenas (`ch1` final + quase todo `ch2`). Criar corredor de racks denso com LEDs verdes/carmesim, cabos e escotilha blindada.
3. **`gallery` / `optical` (MÉDIO):** Ato II do `ch2` (matriz 3×3 com feixes dourados).
4. **`vault` (MÉDIO):** Ato IV do `ch2` (Abóbada Zero circular com monólito).

### 1.3 Áudio, SFX, Emoções e Transições
- Hoje `sfx:` só existe no `ch0`. Adicionar `sfx: 'clue'` em toda cena de pista e `sfx: 'glitch'` em toda cena com `glitch: true` em `ch1` e `ch2`.
- Adicionar/mapear 3 SFX leves: `artifact`, `door` (abertura de comportas/cofres em `ch1_13`, `ch1_23`, `ch2_09`, `ch2_23`) e `reveal` (viradas `2030`, `PYTH`, Slot #14).
- Estilizar `.story-portrait-frame[data-emotion="..."]` para dar vida sem novas imagens (`alert`, `dramatic`, `focused`, `happy`, `mysterious`, `proud`, `serious`) e adicionar `emotion:` também no `ch0`.
- Criar cartões rápidos de transição (`1.2s`) entre Atos e entre Capítulos (`ch0 → ch1 → ch2`).

---

## Fase 2 — Bugs Rápidos a Corrigir Imediatamente

1. **`db.py` (linha ~840):** `submit_termo_score()` faz `min(6, attempts)` quando `clean_won` é `True`, mas o InfoTermo agora permite **`TERMO_MAX_ATTEMPTS = 7`**. Ajustar para `min(7, attempts)` (ou receber `max_attempts`) para não gravar vitória na 7ª tentativa como `6`.
2. **`server.py` (linha ~1104 vs ~1117):** `/api/games/arcade/score` valida `bugs_squashed <= 400` no início e logo abaixo ainda tem a checagem antiga `<= 250`. Alinhar para `<= 400` para partidas longas com Boss.

---

## Fase 3 — Ranking Semanal & Engajamento para o Grupo dos Calouros

### 3.1 Ranking Geral → Ranking Semanal (sem perder histórico)
Como `termo_scores` e `arcade_scores` já gravam `day_key` (`YYYY-MM-DD`, fuso `America/Fortaleza`), não é preciso migrar o banco de forma destrutiva:
- Criar helper `get_iso_week_key(day_key)` e `get_fortaleza_week_key()` em `db.py` (`YYYY-Www`).
- Retornar `weekly_top` e `week_key` em `get_termo_leaderboard()` e `get_arcade_leaderboard()`, **mantendo `alltime_top`** como aba *Histórico*.
- Aceitar `?week_key=` opcional nas rotas de leaderboard para ver semanas anteriores.
- No frontend (`arcade.js`, `infotermo.js`): trocar a aba principal *Geral* por *Semana* (junto com *Hoje* e *Histórico* discreta) e celebrar **`👑 1º da semana!`** no fim de partida.

### 3.2 Recursos sociais de alto impacto
1. **Streaks reais (`🔥` dias seguidos):** calcular `current_streak` / `best_streak` usando os `day_key` distintos de cada jogador.
2. **Share turbinado no WhatsApp:** incluir posição semanal, streak e badge + `navigator.share()` no mobile com fallback de cópia.
3. **Badges automáticas (sem tabela nova):** `👑 Líder da Semana`, `🔥 Em Chamas` (streak ≥ 3), `🎯 Sniper` (InfoTermo ≤ 3 tentativas), `⚔️ Mata-Boss` (Arcade), `🧠 Invicto` (100% vitórias na semana).
4. **Desafio Semanal:** card compacto com 2–3 metas curtas por `week_key` (ex.: 3 palavras acertadas, 500 pts no Arcade, 2 dias seguidos).
5. **Strip “Pódio da Semana” na Home (`public/index.html`):** vitrine com o Top 3 semanal de InfoTermo e Arcade.

---

## Fase 4 — Segurança, Acessibilidade e UX Mobile

- **Segurança:**
  - Usar `hmac.compare_digest` na comparação de `STORY_PREVIEW_KEY` (`server.py` l. ~1599).
  - Adicionar rate limit por IP em `/api/games/arcade/start` e `/score`.
  - Migrar `_LOGIN_FAILS` / `_GUESS_COUNT` para tabela no banco caso o servidor rode com múltiplos workers/restarts frequentes.
  - Garantir `ADMIN_PASS` e `SESSION_SECRET` fixos via variáveis de ambiente no Render.
  - Adicionar `Content-Security-Policy` básica nos headers de resposta.
  - Decidir antes da divulgação ampla se o easter egg do Arcade (`ifjc7` / 5 toques canto sup. direito) permanece ativo ou se deve sinalizar/bloquear envio ao ranking quando acionado.
- **Acessibilidade:**
  - Atualizar `aria-label` de cada célula (`termo-tile`) em `infotermo.js` com letra + estado.
  - Respeitar `prefers-reduced-motion` nas animações de `infotermo.js`.
  - Adicionar `aria-live="polite"` em `saveStatusEl`, `copyFeedback` e `recordBadges` no Arcade.
  - Completar `role="tab"` + `aria-selected` em `course-tabs` e `quota-filters` no `index.html`, e fechar menu mobile com `Escape`.
- **UX Mobile:**
  - Levar `fallbackCopy()` do `infotermo.js` para `arcade.js` (compatibilidade com WebView do WhatsApp/Instagram).
  - Evitar `focus()` automático no input de nome ao fim da partida no InfoTermo em telas touch.
  - Garantir `touch-action: none` no canvas/D-pad do Arcade e feedback háptico leve (`navigator.vibrate?.(15)`).

---

## Fase 5 — Direção dos Futuros Capítulos 3, 4 e 5 das Crônicas

- **Capítulo 3 — *A Ponte da Matrícula*:** manhã nublada no campus (saída da madrugada). Novos cenários: `gate` (portão do campus), `secretaria`. Enigmas acessíveis de organização, prazos e segurança digital cotidiana (golpes/phishing/senhas).
- **Capítulo 4 — *O Pátio da Turma*:** cooperação entre os 12 arquétipos, refletindo a escolha `liberdade` vs `futuro` do Cap. 2. Novos cenários: `patio_dia`, `auditorio`.
- **Capítulo 5 — *O Primeiro Commit Eterno*:** encerramento em `18/12/2030`, revelação final de Pythos e do Slot #14 no nome do jogador, fechando o arco temporal como cápsula do tempo da turma 2027.1.
