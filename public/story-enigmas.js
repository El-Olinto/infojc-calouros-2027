/**
 * INFOJC 2027.1 — Crônicas do IFJC: O Despertar do Código
 * Motor Hardcore de Enigmas Forenses (Client-Side UI + Validação Server-Side)
 *
 * SEGURANÇA ANTI-SPOILER:
 * Nenhuma resposta em texto claro existe neste módulo ou no objeto `config`.
 * Toda verificação ocorre exclusivamente via `POST /api/games/story/enigma/solve`,
 * com bloqueio anti-chute (cooldown) e dicas escalonadas bloqueadas no servidor.
 *
 * Exporta: window.StoryEnigmas = { mount }
 */
(function (root) {
  'use strict';

  var STYLE_ID = 'story-enigmas-base-css';
  var ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  function injectBaseStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) {
      return;
    }
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '@keyframes enigmaCardShake {',
      '  0%, 100% { transform: translateX(0); }',
      '  18% { transform: translateX(-7px); }',
      '  36% { transform: translateX(7px); }',
      '  54% { transform: translateX(-5px); }',
      '  72% { transform: translateX(5px); }',
      '  88% { transform: translateX(-2px); }',
      '}',
      '@keyframes enigmaSuccessPulse {',
      '  0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.55), 0 16px 40px rgba(2, 8, 24, 0.65); }',
      '  70% { box-shadow: 0 0 0 12px rgba(34, 197, 94, 0), 0 16px 40px rgba(2, 8, 24, 0.65); }',
      '  100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0), 0 16px 40px rgba(2, 8, 24, 0.65); }',
      '}',
      '.enigma-card {',
      '  position: relative;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 14px;',
      '  width: 100%;',
      '  max-width: 640px;',
      '  margin: 0 auto;',
      '  padding: 18px 16px;',
      '  border-radius: 16px;',
      '  background: var(--cr-surface, linear-gradient(160deg, rgba(11, 32, 74, 0.96), rgba(5, 16, 40, 0.99)));',
      '  border: 1.5px solid var(--cr-border-strong, rgba(248, 216, 114, 0.68));',
      '  box-shadow: var(--cr-shadow-lg, 0 18px 44px rgba(2, 8, 24, 0.65));',
      '  color: var(--cr-ink, #f8faff);',
      '  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;',
      '  box-sizing: border-box;',
      '  overflow: hidden;',
      '}',
      '.enigma-card *, .enigma-card *::before, .enigma-card *::after {',
      '  box-sizing: border-box;',
      '}',
      '.enigma-card.is-shaking {',
      '  animation: enigmaCardShake 0.42s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;',
      '  border-color: var(--cr-red, #f43f5e);',
      '}',
      '.enigma-card.is-solved {',
      '  border-color: var(--cr-green, #22c55e);',
      '  animation: enigmaSuccessPulse 1.1s ease-out 1;',
      '}',
      '.enigma-header {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 10px;',
      '  padding-bottom: 10px;',
      '  border-bottom: 1px solid var(--cr-border-subtle, rgba(200, 220, 255, 0.16));',
      '}',
      '.enigma-toolbar {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '}',
      '.enigma-badge {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  padding: 5px 10px;',
      '  border-radius: 999px;',
      '  background: var(--cr-cyan-soft, rgba(56, 189, 248, 0.16));',
      '  border: 1px solid rgba(56, 189, 248, 0.42);',
      '  color: var(--cr-cyan, #38bdf8);',
      '  font-size: 0.74rem;',
      '  font-weight: 800;',
      '  letter-spacing: 0.08em;',
      '  text-transform: uppercase;',
      '}',
      '.enigma-dossier-btn {',
      '  appearance: none;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 6px;',
      '  min-height: 44px;',
      '  padding: 8px 14px;',
      '  border-radius: 10px;',
      '  background: rgba(248, 216, 114, 0.12);',
      '  border: 1px solid var(--cr-border-strong, rgba(248, 216, 114, 0.65));',
      '  color: var(--cr-accent, #f8d872);',
      '  font: inherit;',
      '  font-size: 0.84rem;',
      '  font-weight: 800;',
      '  cursor: pointer;',
      '  transition: background 0.15s ease, transform 0.1s ease, box-shadow 0.15s ease;',
      '  touch-action: manipulation;',
      '}',
      '.enigma-dossier-btn:hover:not(:disabled) {',
      '  background: rgba(248, 216, 114, 0.22);',
      '  box-shadow: 0 0 14px rgba(248, 216, 114, 0.22);',
      '}',
      '.enigma-dossier-btn:active:not(:disabled) {',
      '  transform: translateY(1px);',
      '}',
      '.enigma-title {',
      '  margin: 0;',
      '  font-size: 1.14rem;',
      '  font-weight: 800;',
      '  line-height: 1.28;',
      '  color: var(--cr-accent, #f8d872);',
      '  letter-spacing: 0.02em;',
      '}',
      '.enigma-prompt {',
      '  margin: 0;',
      '  font-size: 0.94rem;',
      '  line-height: 1.52;',
      '  color: var(--cr-ink, #f8faff);',
      '  white-space: pre-line;',
      '}',
      '.enigma-terminal {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 6px;',
      '  width: 100%;',
      '  padding: 12px 14px;',
      '  border-radius: 10px;',
      '  background: rgba(3, 10, 26, 0.92);',
      '  border: 1px solid rgba(56, 189, 248, 0.32);',
      '  box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.55);',
      '  color: #7dd3fc;',
      '  font-family: "JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;',
      '  font-size: 0.84rem;',
      '  line-height: 1.48;',
      '  overflow-x: auto;',
      '  word-break: break-word;',
      '}',
      '.enigma-terminal-line {',
      '  margin: 0;',
      '  white-space: pre-wrap;',
      '}',
      '.enigma-terminal-tag {',
      '  color: var(--cr-accent, #f8d872);',
      '  font-weight: 700;',
      '  margin-right: 6px;',
      '}',
      '.enigma-inline-dossier {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 8px;',
      '  padding: 12px;',
      '  border-radius: 10px;',
      '  background: rgba(6, 18, 46, 0.92);',
      '  border: 1px dashed var(--cr-border-strong, rgba(248, 216, 114, 0.6));',
      '  font-size: 0.84rem;',
      '}',
      '.enigma-inline-clue {',
      '  padding: 8px 10px;',
      '  border-radius: 8px;',
      '  background: rgba(255, 255, 255, 0.04);',
      '  border: 1px solid rgba(200, 220, 255, 0.14);',
      '}',
      '.enigma-inline-clue strong {',
      '  display: block;',
      '  color: var(--cr-accent, #f8d872);',
      '  margin-bottom: 3px;',
      '}',
      '.enigma-field-group {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 6px;',
      '  width: 100%;',
      '}',
      '.enigma-field-label {',
      '  font-size: 0.76rem;',
      '  font-weight: 800;',
      '  text-transform: uppercase;',
      '  letter-spacing: 0.08em;',
      '  color: var(--cr-muted, #c8dcff);',
      '}',
      '.enigma-input {',
      '  appearance: none;',
      '  width: 100%;',
      '  min-height: 48px;',
      '  padding: 10px 14px;',
      '  border-radius: 10px;',
      '  background: rgba(3, 9, 24, 0.94);',
      '  border: 1.5px solid rgba(56, 189, 248, 0.45);',
      '  color: #f8fafc;',
      '  font-family: "JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;',
      '  font-size: 1.05rem;',
      '  font-weight: 800;',
      '  letter-spacing: 0.14em;',
      '  text-transform: uppercase;',
      '  outline: none;',
      '  transition: border-color 0.15s ease, box-shadow 0.15s ease;',
      '}',
      '.enigma-input::placeholder {',
      '  color: rgba(200, 220, 255, 0.38);',
      '  letter-spacing: 0.06em;',
      '  font-weight: 600;',
      '  font-size: 0.86rem;',
      '}',
      '.enigma-input:focus {',
      '  border-color: var(--cr-accent, #f8d872);',
      '  box-shadow: 0 0 0 3px rgba(248, 216, 114, 0.22);',
      '}',
      '.enigma-input:disabled {',
      '  opacity: 0.65;',
      '  cursor: not-allowed;',
      '}',
      '/* Cipher Wheel */',
      '.enigma-wheel {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 12px;',
      '  width: 100%;',
      '  padding: 12px;',
      '  border-radius: 12px;',
      '  background: rgba(4, 13, 34, 0.82);',
      '  border: 1px solid var(--cr-border-subtle, rgba(200, 220, 255, 0.18));',
      '}',
      '.enigma-cipher-banner {',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  gap: 4px;',
      '  padding: 10px;',
      '  border-radius: 10px;',
      '  background: rgba(2, 8, 22, 0.9);',
      '  border: 1px solid rgba(248, 216, 114, 0.35);',
      '  text-align: center;',
      '}',
      '.enigma-cipher-caption {',
      '  font-size: 0.72rem;',
      '  font-weight: 800;',
      '  letter-spacing: 0.1em;',
      '  text-transform: uppercase;',
      '  color: var(--cr-dim, rgba(200, 220, 255, 0.7));',
      '}',
      '.enigma-cipher-text {',
      '  font-family: "JetBrains Mono", "Fira Code", ui-monospace, monospace;',
      '  font-size: 1.25rem;',
      '  font-weight: 900;',
      '  letter-spacing: 0.22em;',
      '  color: var(--cr-accent, #f8d872);',
      '  word-break: break-all;',
      '}',
      '.enigma-wheel-controls {',
      '  display: grid;',
      '  grid-template-columns: auto 1fr auto;',
      '  align-items: center;',
      '  gap: 8px;',
      '}',
      '.enigma-shift-btn {',
      '  appearance: none;',
      '  min-height: 44px;',
      '  min-width: 64px;',
      '  padding: 8px 12px;',
      '  border-radius: 10px;',
      '  background: rgba(16, 44, 98, 0.92);',
      '  border: 1px solid rgba(56, 189, 248, 0.45);',
      '  color: #f8fafc;',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.9rem;',
      '  font-weight: 800;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  transition: background 0.14s ease, transform 0.08s ease;',
      '}',
      '.enigma-shift-btn:hover:not(:disabled) {',
      '  background: rgba(29, 78, 216, 0.85);',
      '}',
      '.enigma-shift-btn:active:not(:disabled) {',
      '  transform: scale(0.96);',
      '}',
      '.enigma-shift-badge {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  min-height: 44px;',
      '  padding: 6px 10px;',
      '  border-radius: 10px;',
      '  background: rgba(2, 8, 23, 0.88);',
      '  border: 1px solid var(--cr-border, rgba(230, 182, 65, 0.4));',
      '  color: var(--cr-cyan, #38bdf8);',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.86rem;',
      '  font-weight: 800;',
      '  letter-spacing: 0.06em;',
      '  text-align: center;',
      '}',
      '.enigma-shift-slider {',
      '  width: 100%;',
      '  height: 32px;',
      '  accent-color: #f8d872;',
      '  cursor: pointer;',
      '}',
      '.enigma-rotor-scroll {',
      '  width: 100%;',
      '  overflow-x: auto;',
      '  padding-bottom: 4px;',
      '  -webkit-overflow-scrolling: touch;',
      '}',
      '.enigma-rotor-table {',
      '  border-collapse: separate;',
      '  border-spacing: 2px;',
      '  width: 100%;',
      '  min-width: 520px;',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.76rem;',
      '  text-align: center;',
      '}',
      '.enigma-rotor-table th {',
      '  padding: 4px 6px;',
      '  text-align: left;',
      '  font-size: 0.68rem;',
      '  letter-spacing: 0.06em;',
      '  color: var(--cr-muted, #c8dcff);',
      '  white-space: nowrap;',
      '}',
      '.enigma-rotor-cell {',
      '  padding: 5px 2px;',
      '  min-width: 18px;',
      '  border-radius: 4px;',
      '  background: rgba(255, 255, 255, 0.045);',
      '  color: rgba(248, 250, 255, 0.82);',
      '  font-weight: 700;',
      '}',
      '.enigma-rotor-cell.is-cipher-hit {',
      '  background: rgba(248, 216, 114, 0.2);',
      '  border: 1px solid rgba(248, 216, 114, 0.6);',
      '  color: var(--cr-accent, #f8d872);',
      '  font-weight: 900;',
      '}',
      '.enigma-rotor-cell.is-plain-hit {',
      '  background: rgba(56, 189, 248, 0.22);',
      '  border: 1px solid rgba(56, 189, 248, 0.65);',
      '  color: #7dd3fc;',
      '  font-weight: 900;',
      '}',
      '.enigma-wheel-note {',
      '  margin: 0;',
      '  font-size: 0.78rem;',
      '  line-height: 1.38;',
      '  color: var(--cr-dim, rgba(200, 220, 255, 0.72));',
      '}',
      '/* Logic Deduction Options */',
      '.enigma-options {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 10px;',
      '  width: 100%;',
      '}',
      '.enigma-option-card {',
      '  appearance: none;',
      '  display: flex;',
      '  align-items: flex-start;',
      '  gap: 12px;',
      '  width: 100%;',
      '  min-height: 54px;',
      '  padding: 12px 14px;',
      '  border-radius: 12px;',
      '  background: rgba(9, 24, 56, 0.86);',
      '  border: 1.5px solid rgba(200, 220, 255, 0.18);',
      '  color: var(--cr-ink, #f8faff);',
      '  font: inherit;',
      '  text-align: left;',
      '  cursor: pointer;',
      '  transition: background 0.15s ease, border-color 0.15s ease, transform 0.08s ease, box-shadow 0.15s ease;',
      '  touch-action: manipulation;',
      '}',
      '.enigma-option-card:hover:not(:disabled) {',
      '  background: rgba(16, 44, 98, 0.92);',
      '  border-color: rgba(56, 189, 248, 0.5);',
      '}',
      '.enigma-option-card.is-selected {',
      '  background: rgba(20, 56, 118, 0.95);',
      '  border-color: var(--cr-accent, #f8d872);',
      '  box-shadow: 0 0 0 2px rgba(248, 216, 114, 0.24), 0 8px 20px rgba(0, 0, 0, 0.35);',
      '}',
      '.enigma-option-card:disabled {',
      '  opacity: 0.68;',
      '  cursor: not-allowed;',
      '}',
      '.enigma-option-marker {',
      '  flex: 0 0 auto;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  width: 28px;',
      '  height: 28px;',
      '  margin-top: 1px;',
      '  border-radius: 8px;',
      '  background: rgba(2, 8, 23, 0.8);',
      '  border: 1px solid rgba(200, 220, 255, 0.28);',
      '  color: var(--cr-muted, #c8dcff);',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.8rem;',
      '  font-weight: 800;',
      '}',
      '.enigma-option-card.is-selected .enigma-option-marker {',
      '  background: var(--cr-accent, #f8d872);',
      '  border-color: var(--cr-accent, #f8d872);',
      '  color: #091a3d;',
      '}',
      '.enigma-option-body {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 3px;',
      '  min-width: 0;',
      '}',
      '.enigma-option-label {',
      '  font-size: 0.95rem;',
      '  font-weight: 800;',
      '  color: #f8fafc;',
      '  line-height: 1.3;',
      '}',
      '.enigma-option-detail {',
      '  font-size: 0.83rem;',
      '  line-height: 1.42;',
      '  color: var(--cr-muted, #c8dcff);',
      '}',
      '/* Matrix Grid (3x3 Subpixel Parity Circuit) */',
      '.enigma-matrix {',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  gap: 10px;',
      '  width: 100%;',
      '  padding: 14px 10px;',
      '  border-radius: 12px;',
      '  background: rgba(4, 13, 34, 0.84);',
      '  border: 1px solid var(--cr-border-subtle, rgba(200, 220, 255, 0.18));',
      '}',
      '.enigma-matrix-board {',
      '  display: grid;',
      '  gap: 8px;',
      '  align-items: center;',
      '  justify-content: center;',
      '  width: 100%;',
      '  max-width: 340px;',
      '}',
      '.enigma-matrix-cell {',
      '  appearance: none;',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 2px;',
      '  min-height: 58px;',
      '  min-width: 58px;',
      '  padding: 6px;',
      '  border-radius: 12px;',
      '  background: rgba(8, 20, 48, 0.95);',
      '  border: 1.5px solid rgba(148, 163, 184, 0.28);',
      '  color: rgba(200, 220, 255, 0.65);',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  cursor: pointer;',
      '  transition: background 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease, transform 0.08s ease;',
      '  touch-action: manipulation;',
      '}',
      '.enigma-matrix-cell:active:not(:disabled) {',
      '  transform: scale(0.95);',
      '}',
      '.enigma-matrix-cell.is-active {',
      '  background: radial-gradient(circle at 50% 35%, rgba(56, 189, 248, 0.34), rgba(14, 64, 128, 0.95));',
      '  border-color: var(--cr-cyan, #38bdf8);',
      '  color: #f8fafc;',
      '  box-shadow: 0 0 16px rgba(56, 189, 248, 0.38), inset 0 0 8px rgba(56, 189, 248, 0.25);',
      '}',
      '.enigma-matrix-bit {',
      '  font-size: 1.15rem;',
      '  font-weight: 900;',
      '  line-height: 1;',
      '}',
      '.enigma-matrix-coord {',
      '  font-size: 0.64rem;',
      '  letter-spacing: 0.04em;',
      '  opacity: 0.72;',
      '}',
      '.enigma-matrix-target {',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  justify-content: center;',
      '  min-height: 46px;',
      '  min-width: 54px;',
      '  padding: 4px 6px;',
      '  border-radius: 10px;',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.78rem;',
      '  font-weight: 800;',
      '  text-align: center;',
      '  transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease;',
      '}',
      '.enigma-matrix-target.is-pending {',
      '  background: rgba(245, 158, 11, 0.14);',
      '  border: 1px solid rgba(248, 216, 114, 0.55);',
      '  color: var(--cr-accent, #f8d872);',
      '}',
      '.enigma-matrix-target.is-match {',
      '  background: rgba(34, 197, 94, 0.18);',
      '  border: 1px solid rgba(34, 197, 94, 0.68);',
      '  color: #4ade80;',
      '}',
      '.enigma-matrix-target-tag {',
      '  font-size: 0.6rem;',
      '  text-transform: uppercase;',
      '  letter-spacing: 0.06em;',
      '  opacity: 0.8;',
      '}',
      '.enigma-matrix-corner {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  font-family: "JetBrains Mono", ui-monospace, monospace;',
      '  font-size: 0.76rem;',
      '  font-weight: 800;',
      '  color: var(--cr-dim, rgba(200, 220, 255, 0.55));',
      '}',
      '/* Actions */',
      '.enigma-actions {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 10px;',
      '  width: 100%;',
      '}',
      '.enigma-submit-btn {',
      '  appearance: none;',
      '  flex: 1 1 200px;',
      '  min-height: 48px;',
      '  padding: 12px 18px;',
      '  border-radius: 12px;',
      '  background: linear-gradient(180deg, var(--cr-accent, #f8d872), var(--cr-accent-strong, #e6b641));',
      '  border: 1px solid rgba(255, 245, 200, 0.8);',
      '  box-shadow: 0 4px 0 var(--cr-accent-shadow, #9b6f12);',
      '  color: var(--cr-ink-dark, #091a3d);',
      '  font-family: "JetBrains Mono", system-ui, sans-serif;',
      '  font-size: 0.94rem;',
      '  font-weight: 900;',
      '  letter-spacing: 0.06em;',
      '  text-transform: uppercase;',
      '  cursor: pointer;',
      '  transition: transform 0.08s ease, filter 0.15s ease, opacity 0.15s ease;',
      '  touch-action: manipulation;',
      '}',
      '.enigma-submit-btn:hover:not(:disabled) {',
      '  filter: brightness(1.06);',
      '}',
      '.enigma-submit-btn:active:not(:disabled) {',
      '  transform: translateY(2px);',
      '  box-shadow: 0 2px 0 var(--cr-accent-shadow, #9b6f12);',
      '}',
      '.enigma-submit-btn:disabled {',
      '  opacity: 0.58;',
      '  cursor: not-allowed;',
      '  filter: grayscale(0.25);',
      '}',
      '.enigma-secondary-btn {',
      '  appearance: none;',
      '  min-height: 48px;',
      '  padding: 10px 14px;',
      '  border-radius: 12px;',
      '  background: rgba(15, 34, 74, 0.85);',
      '  border: 1px solid rgba(200, 220, 255, 0.25);',
      '  color: var(--cr-muted, #c8dcff);',
      '  font: inherit;',
      '  font-size: 0.84rem;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '}',
      '.enigma-secondary-btn:hover:not(:disabled) {',
      '  border-color: rgba(200, 220, 255, 0.5);',
      '  color: #ffffff;',
      '}',
      '/* Feedback Banner */',
      '.enigma-feedback {',
      '  display: none;',
      '  flex-direction: column;',
      '  gap: 4px;',
      '  padding: 11px 14px;',
      '  border-radius: 10px;',
      '  font-size: 0.88rem;',
      '  line-height: 1.42;',
      '}',
      '.enigma-feedback.is-visible {',
      '  display: flex;',
      '}',
      '.enigma-feedback.is-error {',
      '  background: var(--cr-red-soft, rgba(244, 63, 94, 0.18));',
      '  border: 1px solid rgba(244, 63, 94, 0.58);',
      '  color: #fecdd3;',
      '}',
      '.enigma-feedback.is-success {',
      '  background: var(--cr-green-soft, rgba(34, 197, 94, 0.2));',
      '  border: 1.5px solid rgba(34, 197, 94, 0.8);',
      '  box-shadow: 0 0 22px rgba(34, 197, 94, 0.25);',
      '  color: #bbf7d0;',
      '  text-align: center;',
      '}',
      '.enigma-feedback-headline {',
      '  font-weight: 900;',
      '  letter-spacing: 0.05em;',
      '}',
      '.enigma-feedback-meta {',
      '  font-size: 0.8rem;',
      '  opacity: 0.92;',
      '}',
      '/* Tiered Hints */',
      '.enigma-hints {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 8px;',
      '  padding-top: 10px;',
      '  border-top: 1px solid var(--cr-border-subtle, rgba(200, 220, 255, 0.14));',
      '}',
      '.enigma-hint-locked {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  padding: 9px 12px;',
      '  border-radius: 10px;',
      '  background: rgba(2, 8, 22, 0.6);',
      '  border: 1px dashed rgba(200, 220, 255, 0.22);',
      '  color: var(--cr-dim, rgba(200, 220, 255, 0.68));',
      '  font-size: 0.81rem;',
      '  font-weight: 600;',
      '}',
      '.enigma-hint-btn {',
      '  appearance: none;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 8px;',
      '  width: 100%;',
      '  min-height: 44px;',
      '  padding: 10px 14px;',
      '  border-radius: 10px;',
      '  background: rgba(56, 189, 248, 0.13);',
      '  border: 1px solid rgba(56, 189, 248, 0.48);',
      '  color: #bae6fd;',
      '  font: inherit;',
      '  font-size: 0.85rem;',
      '  font-weight: 800;',
      '  cursor: pointer;',
      '  transition: background 0.15s ease;',
      '  touch-action: manipulation;',
      '}',
      '.enigma-hint-btn:hover:not(:disabled) {',
      '  background: rgba(56, 189, 248, 0.23);',
      '}',
      '.enigma-hint-btn--tier2 {',
      '  background: rgba(167, 139, 250, 0.15);',
      '  border-color: rgba(167, 139, 250, 0.52);',
      '  color: #ddd6fe;',
      '}',
      '.enigma-hint-btn--tier2:hover:not(:disabled) {',
      '  background: rgba(167, 139, 250, 0.26);',
      '}',
      '.enigma-hint-btn--override {',
      '  background: rgba(244, 63, 94, 0.15);',
      '  border-color: rgba(244, 63, 94, 0.58);',
      '  color: #fecdd3;',
      '}',
      '.enigma-hint-btn--override:hover:not(:disabled) {',
      '  background: rgba(244, 63, 94, 0.26);',
      '}',
      '.enigma-hint-btn:disabled {',
      '  opacity: 0.55;',
      '  cursor: not-allowed;',
      '}',
      '.enigma-hint-box {',
      '  padding: 10px 12px;',
      '  border-radius: 10px;',
      '  background: rgba(12, 31, 70, 0.9);',
      '  border-left: 3px solid var(--cr-accent, #f8d872);',
      '  color: var(--cr-ink, #f8faff);',
      '  font-size: 0.85rem;',
      '  line-height: 1.46;',
      '}',
      '.enigma-hint-box-title {',
      '  display: block;',
      '  font-size: 0.74rem;',
      '  font-weight: 800;',
      '  text-transform: uppercase;',
      '  letter-spacing: 0.07em;',
      '  color: var(--cr-accent, #f8d872);',
      '  margin-bottom: 3px;',
      '}',
      '@media (max-width: 420px) {',
      '  .enigma-card { padding: 14px 12px; gap: 12px; }',
      '  .enigma-matrix-cell { min-height: 50px; min-width: 50px; }',
      '  .enigma-matrix-target { min-width: 46px; font-size: 0.72rem; }',
      '  .enigma-cipher-text { font-size: 1.08rem; letter-spacing: 0.16em; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  /* ==========================================================================
     AUDIO SAFE WRAPPERS
     ========================================================================== */

  function playKeyClick() {
    var sa = root.StoryAudio;
    if (!sa) return;
    try {
      if (typeof sa.playKeyClick === 'function') {
        sa.playKeyClick();
      } else if (typeof sa.playClick === 'function') {
        sa.playClick();
      }
    } catch (_) {}
  }

  function playUiClick() {
    var sa = root.StoryAudio;
    if (!sa) return;
    try {
      if (typeof sa.playClick === 'function') {
        sa.playClick();
      }
    } catch (_) {}
  }

  function playChoiceClick() {
    var sa = root.StoryAudio;
    if (!sa) return;
    try {
      if (typeof sa.playChoice === 'function') {
        sa.playChoice();
      } else if (typeof sa.playClick === 'function') {
        sa.playClick();
      }
    } catch (_) {}
  }

  function playEnigmaSolved() {
    var sa = root.StoryAudio;
    if (!sa) return;
    try {
      if (typeof sa.playEnigmaSolved === 'function') {
        sa.playEnigmaSolved();
      } else if (typeof sa.playSuccess === 'function') {
        sa.playSuccess();
      }
    } catch (_) {}
  }

  function playErrorSfx() {
    var sa = root.StoryAudio;
    if (!sa) return;
    try {
      if (typeof sa.playError === 'function') {
        sa.playError();
      }
    } catch (_) {}
  }

  /* ==========================================================================
     DOM & CIPHER HELPERS
     ========================================================================== */

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function shiftChar(ch, shift) {
    var upper = ch.toUpperCase();
    var idx = ALPHABET.indexOf(upper);
    if (idx === -1) return ch;
    var shifted = ((idx + shift) % 26 + 26) % 26;
    return ALPHABET.charAt(shifted);
  }

  function applyCaesar(text, shift) {
    var src = String(text || '');
    var out = '';
    for (var i = 0; i < src.length; i++) {
      out += shiftChar(src.charAt(i), shift);
    }
    return out;
  }

  function formatShift(shift) {
    if (shift > 0) return '+' + shift;
    return String(shift);
  }

  function getTypeBadgeLabel(type) {
    switch (type) {
      case 'cipher_wheel':
        return '🔐 ROTOR CRIPTOGRÁFICO';
      case 'logic_deduction':
        return '🕵️ DEDUÇÃO FORENSE';
      case 'matrix_grid':
        return '⚡ CIRCUITO DE PARIDADE';
      case 'code_input':
      default:
        return '⌨️ TERMINAL CRIPTOGRÁFICO';
    }
  }

  function postJson(url, payload) {
    return fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload)
    }).then(function (resp) {
      return resp
        .json()
        .catch(function () {
          return { ok: false, message: 'Resposta inválida do servidor (HTTP ' + resp.status + ').' };
        })
        .then(function (data) {
          if (!data || typeof data !== 'object') {
            return { ok: false, message: 'Falha na comunicação com o servidor.' };
          }
          data._httpStatus = resp.status;
          return data;
        });
    });
  }

  /* ==========================================================================
     MAIN MOUNT
     ========================================================================== */

  function mount(container, config, context, onSolve) {
    injectBaseStyles();

    var host =
      typeof container === 'string' ? document.querySelector(container) : container;
    if (!host) {
      return { unmount: function () {} };
    }

    if (typeof host.__storyEnigmaCleanup === 'function') {
      try {
        host.__storyEnigmaCleanup();
      } catch (_) {}
    }

    var cfg = config && typeof config === 'object' ? config : {};
    var ctx = context && typeof context === 'object' ? context : {};
    var solveCb = typeof onSolve === 'function' ? onSolve : function () {};

    var enigmaId = String(cfg.id || '');
    var enigmaType = String(cfg.type || 'code_input');
    var clues = Array.isArray(ctx.clues) ? ctx.clues : [];
    var sessionId = ctx.sessionId ? String(ctx.sessionId) : '';

    var state = {
      unmounted: false,
      solved: false,
      submitting: false,
      hintLoadingTier: 0,
      wrongAttempts: typeof ctx.wrongAttempts === 'number' ? ctx.wrongAttempts : 0,
      cooldownRemaining: 0,
      hint1Unlocked: false,
      hint2Unlocked: false,
      overrideUnlocked: false,
      revealedHints: { 1: null, 2: null },
      usedHintTier: 0,
      inlineDossierOpen: false
    };

    if (state.wrongAttempts >= 3) state.hint1Unlocked = true;
    if (state.wrongAttempts >= 5) state.hint2Unlocked = true;
    if (state.wrongAttempts >= 7) state.overrideUnlocked = true;

    var cooldownTimer = null;
    var solveTransitionTimer = null;

    function clearTimers() {
      if (cooldownTimer !== null) {
        clearInterval(cooldownTimer);
        cooldownTimer = null;
      }
      if (solveTransitionTimer !== null) {
        clearTimeout(solveTransitionTimer);
        solveTransitionTimer = null;
      }
    }

    function cleanup() {
      state.unmounted = true;
      clearTimers();
    }

    host.__storyEnigmaCleanup = cleanup;
    host.innerHTML = '';

    /* ---- Card Root & Header ---- */
    var card = el('section', 'enigma-card');
    card.setAttribute('data-enigma-id', enigmaId);
    card.setAttribute('data-enigma-type', enigmaType);

    var header = el('header', 'enigma-header');
    var toolbar = el('div', 'enigma-toolbar');

    var badge = el('span', 'enigma-badge', getTypeBadgeLabel(enigmaType));
    toolbar.appendChild(badge);

    var dossierBtn = el(
      'button',
      'enigma-dossier-btn',
      '📓 Consultar Dossiê (' + clues.length + ')'
    );
    dossierBtn.type = 'button';
    toolbar.appendChild(dossierBtn);

    header.appendChild(toolbar);

    if (cfg.title) {
      var titleEl = el('h3', 'enigma-title', cfg.title);
      header.appendChild(titleEl);
    }

    card.appendChild(header);

    /* ---- Optional Inline Fallback Dossier (only if host lacks onOpenDossier) ---- */
    var inlineDossierEl = el('div', 'enigma-inline-dossier');
    inlineDossierEl.hidden = true;
    card.appendChild(inlineDossierEl);

    function renderInlineDossier() {
      inlineDossierEl.innerHTML = '';
      if (!clues.length) {
        inlineDossierEl.appendChild(
          el('div', 'enigma-inline-clue', 'Nenhuma pista registrada no Dossiê até o momento.')
        );
        return;
      }
      for (var i = 0; i < clues.length; i++) {
        var c = clues[i] || {};
        var item = el('div', 'enigma-inline-clue');
        item.appendChild(el('strong', '', c.title || c.id || 'Pista #' + (i + 1)));
        item.appendChild(el('span', '', c.text || ''));
        inlineDossierEl.appendChild(item);
      }
    }

    dossierBtn.addEventListener('click', function () {
      playUiClick();
      if (typeof ctx.onOpenDossier === 'function') {
        ctx.onOpenDossier();
      } else {
        state.inlineDossierOpen = !state.inlineDossierOpen;
        if (state.inlineDossierOpen) renderInlineDossier();
        inlineDossierEl.hidden = !state.inlineDossierOpen;
      }
    });

    /* ---- Prompt ---- */
    var promptText = cfg.prompt || cfg.description || cfg.question || '';
    if (promptText) {
      card.appendChild(el('p', 'enigma-prompt', promptText));
    }

    /* ---- Optional Terminal Hint / Statements ---- */
    var terminalText = cfg.terminalHint || cfg.terminal || '';
    var statements = Array.isArray(cfg.statements) ? cfg.statements : [];
    if (terminalText || statements.length > 0) {
      var termBox = el('div', 'enigma-terminal');
      if (terminalText) {
        termBox.appendChild(el('p', 'enigma-terminal-line', terminalText));
      }
      for (var sIdx = 0; sIdx < statements.length; sIdx++) {
        var entry = statements[sIdx];
        var line = el('p', 'enigma-terminal-line');
        var tagLabel = '[LOG ' + String(sIdx + 1).padStart(2, '0') + ']';
        var bodyText = '';
        if (entry && typeof entry === 'object') {
          tagLabel = entry.tag || entry.label || tagLabel;
          bodyText = entry.text || entry.detail || '';
        } else {
          bodyText = String(entry || '');
        }
        line.appendChild(el('span', 'enigma-terminal-tag', tagLabel));
        line.appendChild(document.createTextNode(bodyText));
        termBox.appendChild(line);
      }
      card.appendChild(termBox);
    }

    /* ---- Type-Specific Body & Answer Getter ---- */
    var getSubmittedAnswer = function () {
      return '';
    };
    var canSubmitNow = function () {
      return true;
    };
    var setInteractiveDisabled = function () {};
    var defaultSubmitLabel = cfg.submitLabel || '[ DECODIFICAR ]';
    var secondaryActionBtn = null;

    if (enigmaType === 'code_input') {
      defaultSubmitLabel = cfg.submitLabel || '[ DECODIFICAR ]';
      var maxLen = Number(cfg.maxLength) > 0 ? Number(cfg.maxLength) : 16;

      var fieldGroup = el('div', 'enigma-field-group');
      var inputId = 'enigma-code-' + (enigmaId || Math.random().toString(36).slice(2, 8));
      var label = el('label', 'enigma-field-label', cfg.inputLabel || 'Chave de Decodificação');
      label.setAttribute('for', inputId);

      var codeInput = el('input', 'enigma-input');
      codeInput.id = inputId;
      codeInput.type = 'text';
      codeInput.maxLength = maxLen;
      codeInput.autocomplete = 'off';
      codeInput.autocapitalize = 'characters';
      codeInput.spellcheck = false;
      codeInput.placeholder = cfg.placeholder || 'DIGITE O CÓDIGO...';

      codeInput.addEventListener('input', function () {
        var start = codeInput.selectionStart;
        var end = codeInput.selectionEnd;
        var upper = codeInput.value.toUpperCase();
        if (codeInput.value !== upper) {
          codeInput.value = upper;
          try {
            codeInput.setSelectionRange(start, end);
          } catch (_) {}
        }
        playKeyClick();
        syncSubmitButton();
      });

      codeInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          handleSubmit();
        }
      });

      fieldGroup.appendChild(label);
      fieldGroup.appendChild(codeInput);
      card.appendChild(fieldGroup);

      getSubmittedAnswer = function () {
        return codeInput.value.trim().toUpperCase();
      };
      canSubmitNow = function () {
        return codeInput.value.trim().length > 0;
      };
      setInteractiveDisabled = function (disabled) {
        codeInput.disabled = disabled;
      };
    } else if (enigmaType === 'cipher_wheel') {
      defaultSubmitLabel = cfg.submitLabel || '[ VALIDAR DECODIFICAÇÃO ]';
      var cipherText = String(cfg.cipherText || cfg.ciphertext || '').toUpperCase();
      var currentShift = Number(cfg.initialShift) || 0;
      if (currentShift < -13) currentShift = -13;
      if (currentShift > 13) currentShift = 13;

      var cipherCharMap = {};
      for (var ci = 0; ci < cipherText.length; ci++) {
        var ch = cipherText.charAt(ci);
        if (ALPHABET.indexOf(ch) !== -1) {
          cipherCharMap[ch] = true;
        }
      }

      var wheelWrap = el('div', 'enigma-wheel');

      var banner = el('div', 'enigma-cipher-banner');
      banner.appendChild(el('span', 'enigma-cipher-caption', 'Cifra Interceptada'));
      banner.appendChild(el('div', 'enigma-cipher-text', cipherText || '---'));
      wheelWrap.appendChild(banner);

      var controls = el('div', 'enigma-wheel-controls');
      var minusBtn = el('button', 'enigma-shift-btn', '◀ -1');
      minusBtn.type = 'button';
      minusBtn.setAttribute('aria-label', 'Diminuir deslocamento em 1');

      var shiftBadge = el('div', 'enigma-shift-badge', 'DESLOCAMENTO: ' + formatShift(currentShift));

      var plusBtn = el('button', 'enigma-shift-btn', '+1 ▶');
      plusBtn.type = 'button';
      plusBtn.setAttribute('aria-label', 'Aumentar deslocamento em 1');

      controls.appendChild(minusBtn);
      controls.appendChild(shiftBadge);
      controls.appendChild(plusBtn);
      wheelWrap.appendChild(controls);

      var slider = el('input', 'enigma-shift-slider');
      slider.type = 'range';
      slider.min = '-13';
      slider.max = '13';
      slider.step = '1';
      slider.value = String(currentShift);
      slider.setAttribute('aria-label', 'Deslocamento do rotor César (-13 a +13)');
      wheelWrap.appendChild(slider);

      var rotorScroll = el('div', 'enigma-rotor-scroll');
      var table = el('table', 'enigma-rotor-table');
      var tbody = document.createElement('tbody');

      var rowCipher = document.createElement('tr');
      rowCipher.appendChild(el('th', '', 'CIFRADO'));
      var cipherCells = [];
      for (var a = 0; a < 26; a++) {
        var letter = ALPHABET.charAt(a);
        var cTd = el(
          'td',
          'enigma-rotor-cell' + (cipherCharMap[letter] ? ' is-cipher-hit' : ''),
          letter
        );
        cipherCells.push(cTd);
        rowCipher.appendChild(cTd);
      }

      var rowPlain = document.createElement('tr');
      rowPlain.appendChild(el('th', '', 'CLARO'));
      var plainCells = [];
      for (var b = 0; b < 26; b++) {
        var srcLetter = ALPHABET.charAt(b);
        var pTd = el(
          'td',
          'enigma-rotor-cell' + (cipherCharMap[srcLetter] ? ' is-plain-hit' : ''),
          shiftChar(srcLetter, currentShift)
        );
        plainCells.push(pTd);
        rowPlain.appendChild(pTd);
      }

      tbody.appendChild(rowCipher);
      tbody.appendChild(rowPlain);
      table.appendChild(tbody);
      rotorScroll.appendChild(table);
      wheelWrap.appendChild(rotorScroll);

      var wheelInputGroup = el('div', 'enigma-field-group');
      var wheelInputId = 'enigma-wheel-input-' + (enigmaId || Math.random().toString(36).slice(2, 8));
      var wheelLabel = el('label', 'enigma-field-label', 'Texto Decodificado');
      wheelLabel.setAttribute('for', wheelInputId);

      var wheelInput = el('input', 'enigma-input');
      wheelInput.id = wheelInputId;
      wheelInput.type = 'text';
      wheelInput.maxLength = Number(cfg.maxLength) > 0 ? Number(cfg.maxLength) : Math.max(24, cipherText.length + 4);
      wheelInput.autocomplete = 'off';
      wheelInput.autocapitalize = 'characters';
      wheelInput.spellcheck = false;
      wheelInput.placeholder =
        cfg.placeholder || 'TRANSCREVA PELO ANEL OU VALIDE O DESLOCAMENTO...';

      if (cfg.autoPreview === true && cipherText) {
        wheelInput.value = applyCaesar(cipherText, currentShift);
      }

      function updateRotor(nextShift) {
        if (nextShift < -13) nextShift = 12;
        if (nextShift > 13) nextShift = -12;
        currentShift = nextShift;
        slider.value = String(currentShift);
        shiftBadge.textContent = 'DESLOCAMENTO: ' + formatShift(currentShift);
        for (var k = 0; k < 26; k++) {
          plainCells[k].textContent = shiftChar(ALPHABET.charAt(k), currentShift);
        }
        if (cfg.autoPreview === true && cipherText) {
          wheelInput.value = applyCaesar(cipherText, currentShift);
        }
        syncSubmitButton();
      }

      minusBtn.addEventListener('click', function () {
        playKeyClick();
        updateRotor(currentShift - 1);
      });

      plusBtn.addEventListener('click', function () {
        playKeyClick();
        updateRotor(currentShift + 1);
      });

      slider.addEventListener('input', function () {
        playKeyClick();
        updateRotor(parseInt(slider.value, 10) || 0);
      });

      wheelInput.addEventListener('input', function () {
        var start = wheelInput.selectionStart;
        var end = wheelInput.selectionEnd;
        var upper = wheelInput.value.toUpperCase();
        if (wheelInput.value !== upper) {
          wheelInput.value = upper;
          try {
            wheelInput.setSelectionRange(start, end);
          } catch (_) {}
        }
        playKeyClick();
        syncSubmitButton();
      });

      wheelInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          handleSubmit();
        }
      });

      wheelInputGroup.appendChild(wheelLabel);
      wheelInputGroup.appendChild(wheelInput);
      wheelWrap.appendChild(wheelInputGroup);

      wheelWrap.appendChild(
        el(
          'p',
          'enigma-wheel-note',
          'Ajuste o deslocamento segundo as pistas do Dossiê, confira a correspondência CIFRADO ↔ CLARO e confirme a decodificação.'
        )
      );

      card.appendChild(wheelWrap);

      getSubmittedAnswer = function () {
        var typed = wheelInput.value.trim().toUpperCase();
        if (typed.length > 0) {
          return typed;
        }
        return applyCaesar(cipherText, currentShift).trim().toUpperCase();
      };
      canSubmitNow = function () {
        return wheelInput.value.trim().length > 0 || cipherText.length > 0;
      };
      setInteractiveDisabled = function (disabled) {
        minusBtn.disabled = disabled;
        plusBtn.disabled = disabled;
        slider.disabled = disabled;
        wheelInput.disabled = disabled;
      };
    } else if (enigmaType === 'logic_deduction') {
      defaultSubmitLabel = cfg.submitLabel || '[ CONFIRMAR DEDUÇÃO ]';
      var options = Array.isArray(cfg.options) ? cfg.options : [];
      var selectedOptionId = '';
      var optionButtons = [];

      var optionsWrap = el('div', 'enigma-options');
      optionsWrap.setAttribute('role', 'radiogroup');
      optionsWrap.setAttribute('aria-label', cfg.title || 'Opções de dedução');

      for (var oIdx = 0; oIdx < options.length; oIdx++) {
        (function (opt, idx) {
          var optId = String(opt && opt.id !== undefined ? opt.id : 'opt_' + idx);
          var optLabel = String((opt && (opt.label || opt.title)) || optId);
          var optDetail = String((opt && (opt.detail || opt.description || opt.text)) || '');
          var markerChar = ALPHABET.charAt(idx % 26);

          var btn = el('button', 'enigma-option-card');
          btn.type = 'button';
          btn.setAttribute('data-option-id', optId);
          btn.setAttribute('aria-pressed', 'false');

          var marker = el('span', 'enigma-option-marker', markerChar);
          var body = el('div', 'enigma-option-body');
          body.appendChild(el('span', 'enigma-option-label', optLabel));
          if (optDetail) {
            body.appendChild(el('span', 'enigma-option-detail', optDetail));
          }

          btn.appendChild(marker);
          btn.appendChild(body);

          btn.addEventListener('click', function () {
            if (state.solved || state.submitting) return;
            playChoiceClick();
            selectedOptionId = optId;
            for (var j = 0; j < optionButtons.length; j++) {
              var isSel = optionButtons[j] === btn;
              optionButtons[j].classList.toggle('is-selected', isSel);
              optionButtons[j].setAttribute('aria-pressed', isSel ? 'true' : 'false');
            }
            syncSubmitButton();
          });

          optionButtons.push(btn);
          optionsWrap.appendChild(btn);
        })(options[oIdx], oIdx);
      }

      card.appendChild(optionsWrap);

      getSubmittedAnswer = function () {
        return selectedOptionId;
      };
      canSubmitNow = function () {
        return selectedOptionId.length > 0;
      };
      setInteractiveDisabled = function (disabled) {
        for (var j = 0; j < optionButtons.length; j++) {
          optionButtons[j].disabled = disabled;
        }
      };
    } else if (enigmaType === 'matrix_grid') {
      defaultSubmitLabel = cfg.submitLabel || '[ VALIDAR CIRCUITO ]';
      var rowTargets = Array.isArray(cfg.rowTargets) ? cfg.rowTargets : [2, 1, 2];
      var colTargets = Array.isArray(cfg.colTargets) ? cfg.colTargets : [2, 1, 2];
      var rows = Number(cfg.rows) > 0 ? Number(cfg.rows) : rowTargets.length || 3;
      var cols = Number(cfg.cols) > 0 ? Number(cfg.cols) : colTargets.length || 3;
      var totalCells = rows * cols;

      var cellsState = [];
      var initStr = typeof cfg.initialGrid === 'string' ? cfg.initialGrid : '';
      for (var m = 0; m < totalCells; m++) {
        cellsState.push(initStr.charAt(m) === '1' ? 1 : 0);
      }

      var matrixWrap = el('div', 'enigma-matrix');
      var board = el('div', 'enigma-matrix-board');
      board.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0, 1fr)) auto';

      var cellButtons = [];
      var rowBadges = [];
      var colBadges = [];

      function updateMatrixStatus() {
        for (var r = 0; r < rows; r++) {
          var rSum = 0;
          for (var c = 0; c < cols; c++) {
            var idx = r * cols + c;
            var val = cellsState[idx];
            rSum += val;
            var cBtn = cellButtons[idx];
            if (cBtn) {
              cBtn.classList.toggle('is-active', val === 1);
              cBtn.setAttribute('aria-pressed', val === 1 ? 'true' : 'false');
              cBtn.__bitNode.textContent = String(val);
            }
          }
          var rTarget = rowTargets[r];
          var rBadge = rowBadges[r];
          if (rBadge && rTarget !== undefined) {
            var rMatch = rSum === Number(rTarget);
            rBadge.className =
              'enigma-matrix-target ' + (rMatch ? 'is-match' : 'is-pending');
            rBadge.__valNode.textContent = rSum + ' / ' + rTarget;
          }
        }

        for (var col = 0; col < cols; col++) {
          var cSum = 0;
          for (var row = 0; row < rows; row++) {
            cSum += cellsState[row * cols + col];
          }
          var cTarget = colTargets[col];
          var cBadge = colBadges[col];
          if (cBadge && cTarget !== undefined) {
            var cMatch = cSum === Number(cTarget);
            cBadge.className =
              'enigma-matrix-target ' + (cMatch ? 'is-match' : 'is-pending');
            cBadge.__valNode.textContent = cSum + ' / ' + cTarget;
          }
        }
      }

      for (var rIdx = 0; rIdx < rows; rIdx++) {
        for (var cIdx = 0; cIdx < cols; cIdx++) {
          (function (r, c) {
            var flatIdx = r * cols + c;
            var cellBtn = el('button', 'enigma-matrix-cell');
            cellBtn.type = 'button';
            cellBtn.setAttribute(
              'aria-label',
              'Nó Linha ' + (r + 1) + ' Coluna ' + (c + 1)
            );
            var bitNode = el('span', 'enigma-matrix-bit', String(cellsState[flatIdx]));
            var coordNode = el('span', 'enigma-matrix-coord', 'L' + (r + 1) + '·C' + (c + 1));
            cellBtn.__bitNode = bitNode;
            cellBtn.appendChild(bitNode);
            cellBtn.appendChild(coordNode);

            cellBtn.addEventListener('click', function () {
              if (state.solved || state.submitting) return;
              playKeyClick();
              cellsState[flatIdx] = cellsState[flatIdx] === 1 ? 0 : 1;
              updateMatrixStatus();
            });

            cellButtons.push(cellBtn);
            board.appendChild(cellBtn);
          })(rIdx, cIdx);
        }

        var rowBadge = el('div', 'enigma-matrix-target is-pending');
        var rowTag = el('span', 'enigma-matrix-target-tag', 'LIN ' + (rIdx + 1));
        var rowVal = el('span', '', '0 / ' + (rowTargets[rIdx] !== undefined ? rowTargets[rIdx] : '?'));
        rowBadge.__valNode = rowVal;
        rowBadge.appendChild(rowTag);
        rowBadge.appendChild(rowVal);
        rowBadges.push(rowBadge);
        board.appendChild(rowBadge);
      }

      for (var colIdx = 0; colIdx < cols; colIdx++) {
        var colBadge = el('div', 'enigma-matrix-target is-pending');
        var colTag = el('span', 'enigma-matrix-target-tag', 'COL ' + (colIdx + 1));
        var colVal = el(
          'span',
          '',
          '0 / ' + (colTargets[colIdx] !== undefined ? colTargets[colIdx] : '?')
        );
        colBadge.__valNode = colVal;
        colBadge.appendChild(colTag);
        colBadge.appendChild(colVal);
        colBadges.push(colBadge);
        board.appendChild(colBadge);
      }

      board.appendChild(el('div', 'enigma-matrix-corner', 'Σ'));
      matrixWrap.appendChild(board);
      card.appendChild(matrixWrap);

      secondaryActionBtn = el('button', 'enigma-secondary-btn', '↺ Limpar');
      secondaryActionBtn.type = 'button';
      secondaryActionBtn.addEventListener('click', function () {
        if (state.solved || state.submitting) return;
        playUiClick();
        for (var i = 0; i < cellsState.length; i++) {
          cellsState[i] = 0;
        }
        updateMatrixStatus();
      });

      updateMatrixStatus();

      getSubmittedAnswer = function () {
        return cellsState.join('');
      };
      canSubmitNow = function () {
        return true;
      };
      setInteractiveDisabled = function (disabled) {
        for (var i = 0; i < cellButtons.length; i++) {
          cellButtons[i].disabled = disabled;
        }
        if (secondaryActionBtn) secondaryActionBtn.disabled = disabled;
      };
    }

    /* ---- Actions Row ---- */
    var actionsRow = el('div', 'enigma-actions');
    if (secondaryActionBtn) {
      actionsRow.appendChild(secondaryActionBtn);
    }

    var submitBtn = el('button', 'enigma-submit-btn', defaultSubmitLabel);
    submitBtn.type = 'button';
    actionsRow.appendChild(submitBtn);
    card.appendChild(actionsRow);

    /* ---- Feedback Banner ---- */
    var feedbackEl = el('div', 'enigma-feedback');
    feedbackEl.setAttribute('role', 'status');
    feedbackEl.setAttribute('aria-live', 'polite');
    card.appendChild(feedbackEl);

    /* ---- Locked Tiered Hints Section ---- */
    var hintsEl = el('div', 'enigma-hints');
    card.appendChild(hintsEl);

    /* ---- UI State Helpers ---- */
    function syncSubmitButton() {
      if (state.solved) {
        submitBtn.disabled = true;
        submitBtn.textContent = '✓ DECODIFICADO';
        return;
      }
      if (state.cooldownRemaining > 0) {
        submitBtn.disabled = true;
        submitBtn.textContent =
          'Bloqueio anti-chute: ' + state.cooldownRemaining + 's...';
        return;
      }
      if (state.submitting) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'VERIFICANDO...';
        return;
      }
      submitBtn.textContent = defaultSubmitLabel;
      submitBtn.disabled = !canSubmitNow();
    }

    function showFeedback(kind, headline, metaText) {
      feedbackEl.innerHTML = '';
      feedbackEl.className = 'enigma-feedback is-visible is-' + kind;
      if (headline) {
        feedbackEl.appendChild(el('div', 'enigma-feedback-headline', headline));
      }
      if (metaText) {
        feedbackEl.appendChild(el('div', 'enigma-feedback-meta', metaText));
      }
    }

    function triggerShake() {
      card.classList.remove('is-shaking');
      void card.offsetWidth;
      card.classList.add('is-shaking');
    }

    function startCooldown(seconds) {
      var sec = Math.ceil(Number(seconds) || 0);
      if (sec <= 0) return;
      if (cooldownTimer !== null) {
        clearInterval(cooldownTimer);
        cooldownTimer = null;
      }
      state.cooldownRemaining = sec;
      syncSubmitButton();

      cooldownTimer = setInterval(function () {
        if (state.unmounted || state.solved) {
          clearInterval(cooldownTimer);
          cooldownTimer = null;
          return;
        }
        state.cooldownRemaining -= 1;
        if (state.cooldownRemaining <= 0) {
          state.cooldownRemaining = 0;
          clearInterval(cooldownTimer);
          cooldownTimer = null;
        }
        syncSubmitButton();
      }, 1000);
    }

    function requestHint(tier) {
      if (state.solved || state.hintLoadingTier !== 0) return;
      playUiClick();
      state.hintLoadingTier = tier;
      renderHints();

      postJson('/api/games/story/enigma/hint', {
        enigma_id: enigmaId,
        tier: tier,
        session_id: sessionId
      })
        .then(function (data) {
          if (state.unmounted) return;
          state.hintLoadingTier = 0;

          if (!data || data.ok === false) {
            showFeedback(
              'error',
              (data && data.message) || 'Não foi possível liberar este protocolo agora.',
              state.wrongAttempts > 0
                ? 'Tentativas incorretas: ' + state.wrongAttempts
                : ''
            );
            renderHints();
            return;
          }

          if (tier === 3 && (data.override_token || data.proof_token)) {
            var overrideToken = String(data.override_token || data.proof_token);
            state.solved = true;
            state.usedHintTier = 3;
            clearTimers();
            setInteractiveDisabled(true);
            card.classList.add('is-solved');
            syncSubmitButton();
            renderHints();
            showFeedback(
              'success',
              'PROTOCOLO DE CONTORNO ATIVADO • 0 XP',
              data.message || 'Acesso liberado em modo de contingência.'
            );
            solveTransitionTimer = setTimeout(function () {
              if (state.unmounted) return;
              solveCb({
                enigmaId: enigmaId,
                xpAwarded: 0,
                usedHintTier: 3,
                bypassed: true,
                proofToken: overrideToken,
                next: cfg.next || null
              });
            }, 450);
            return;
          }

          var hintText = data.hint || data.message || 'Analise cuidadosamente os registros do Dossiê.';
          state.revealedHints[tier] = hintText;
          if (tier > state.usedHintTier) {
            state.usedHintTier = tier;
          }
          renderHints();
        })
        .catch(function () {
          if (state.unmounted) return;
          state.hintLoadingTier = 0;
          showFeedback(
            'error',
            'Erro de conexão ao consultar central de pistas.',
            ''
          );
          renderHints();
        });
    }

    function renderHints() {
      hintsEl.innerHTML = '';

      var tier1Available = state.hint1Unlocked || state.wrongAttempts >= 3;
      var tier2Available = state.hint2Unlocked || state.wrongAttempts >= 5;
      var overrideAvailable = state.overrideUnlocked || state.wrongAttempts >= 7;

      if (!tier1Available && !tier2Available && !overrideAvailable) {
        hintsEl.appendChild(
          el('div', 'enigma-hint-locked', '🔒 Dica bloqueada — exige 3 erros reais')
        );
        return;
      }

      /* Tier 1 */
      if (tier1Available) {
        if (state.revealedHints[1]) {
          var box1 = el('div', 'enigma-hint-box');
          box1.appendChild(el('span', 'enigma-hint-box-title', '💡 Pista Forense Nível 1'));
          box1.appendChild(el('span', '', state.revealedHints[1]));
          hintsEl.appendChild(box1);
        } else {
          var btn1 = el(
            'button',
            'enigma-hint-btn',
            state.hintLoadingTier === 1
              ? 'Liberando Pista Nível 1...'
              : '💡 Liberar Pista Nível 1 (-15 XP)'
          );
          btn1.type = 'button';
          btn1.disabled = state.solved || state.hintLoadingTier !== 0;
          btn1.addEventListener('click', function () {
            requestHint(1);
          });
          hintsEl.appendChild(btn1);
        }
      }

      /* Tier 2 */
      if (tier2Available) {
        if (state.revealedHints[2]) {
          var box2 = el('div', 'enigma-hint-box');
          box2.appendChild(el('span', 'enigma-hint-box-title', '🔦 Pista Forense Nível 2'));
          box2.appendChild(el('span', '', state.revealedHints[2]));
          hintsEl.appendChild(box2);
        } else {
          var btn2 = el(
            'button',
            'enigma-hint-btn enigma-hint-btn--tier2',
            state.hintLoadingTier === 2
              ? 'Liberando Pista Nível 2...'
              : '🔦 Liberar Pista Nível 2 (-25 XP)'
          );
          btn2.type = 'button';
          btn2.disabled = state.solved || state.hintLoadingTier !== 0;
          btn2.addEventListener('click', function () {
            requestHint(2);
          });
          hintsEl.appendChild(btn2);
        }
      }

      /* Tier 3 Emergency Override */
      if (overrideAvailable) {
        var btn3 = el(
          'button',
          'enigma-hint-btn enigma-hint-btn--override',
          state.hintLoadingTier === 3
            ? 'Ativando Protocolo de Contorno...'
            : '⚠️ Protocolo de Contorno (0 XP)'
        );
        btn3.type = 'button';
        btn3.disabled = state.solved || state.hintLoadingTier !== 0;
        btn3.addEventListener('click', function () {
          requestHint(3);
        });
        hintsEl.appendChild(btn3);
      }
    }

    function handleSubmit() {
      if (
        state.solved ||
        state.submitting ||
        state.cooldownRemaining > 0 ||
        !canSubmitNow()
      ) {
        return;
      }

      var answer = getSubmittedAnswer();
      if (!answer) return;

      state.submitting = true;
      setInteractiveDisabled(true);
      syncSubmitButton();

      postJson('/api/games/story/enigma/solve', {
        enigma_id: enigmaId,
        answer: answer,
        session_id: sessionId
      })
        .then(function (res) {
          if (state.unmounted) return;
          state.submitting = false;

          if (res && res.correct === true) {
            state.solved = true;
            clearTimers();
            playEnigmaSolved();
            card.classList.remove('is-shaking');
            card.classList.add('is-solved');
            setInteractiveDisabled(true);
            syncSubmitButton();
            renderHints();

            var xp = typeof res.xp_awarded === 'number' ? res.xp_awarded : 0;
            showFeedback(
              'success',
              'ACESSO CONCEDIDO • +' + xp + ' XP',
              res.message || ''
            );

            solveTransitionTimer = setTimeout(function () {
              if (state.unmounted) return;
              solveCb({
                enigmaId: enigmaId,
                xpAwarded: xp,
                usedHintTier: state.usedHintTier,
                bypassed: false,
                proofToken: res.proof_token || '',
                next: cfg.next || null
              });
            }, 650);
            return;
          }

          /* Wrong answer OR cooldown rejection */
          setInteractiveDisabled(false);
          playErrorSfx();
          triggerShake();

          if (res && typeof res.wrong_attempts === 'number') {
            state.wrongAttempts = res.wrong_attempts;
          } else if (res && res.correct === false) {
            state.wrongAttempts += 1;
          }

          if (res && res.hint1_unlocked) state.hint1Unlocked = true;
          if (res && res.hint2_unlocked) state.hint2Unlocked = true;
          if (res && res.override_unlocked) state.overrideUnlocked = true;

          if (state.wrongAttempts >= 3) state.hint1Unlocked = true;
          if (state.wrongAttempts >= 5) state.hint2Unlocked = true;
          if (state.wrongAttempts >= 7) state.overrideUnlocked = true;

          var errMsg =
            (res && res.message) ||
            'Acesso negado. Cruze os dados com as pistas do Dossiê.';
          var attemptsLabel =
            'Tentativas incorretas: ' + state.wrongAttempts;

          showFeedback('error', errMsg, attemptsLabel);
          renderHints();

          if (res && Number(res.cooldown_sec) > 0) {
            startCooldown(Number(res.cooldown_sec));
          } else {
            syncSubmitButton();
          }
        })
        .catch(function () {
          if (state.unmounted) return;
          state.submitting = false;
          setInteractiveDisabled(false);
          syncSubmitButton();
          showFeedback(
            'error',
            'Falha de conexão com o servidor de validação. Tente novamente.',
            ''
          );
        });
    }

    submitBtn.addEventListener('click', handleSubmit);

    renderHints();
    syncSubmitButton();
    host.appendChild(card);

    return {
      unmount: cleanup
    };
  }

  root.StoryEnigmas = {
    mount: mount
  };
})(typeof window !== 'undefined' ? window : globalThis);
