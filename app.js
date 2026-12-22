const form = document.getElementById('verify-form');
const nomeInput = document.getElementById('nome');
const inscricaoInput = document.getElementById('inscricao');
const errorBox = document.getElementById('error-box');
const submitBtn = document.getElementById('submit-btn');
const btnLabel = submitBtn.querySelector('.btn-label');
const btnSpinner = submitBtn.querySelector('.btn-spinner');
const successCard = document.getElementById('success-card');
const approvedNameEl = document.getElementById('approved-name');
const whatsappLinkEl = document.getElementById('whatsapp-link');
const telaoTrack = document.getElementById('telao-track');
const telaoStatus = document.getElementById('telao-status');

let attempts = 0;
let lockUntil = 0;
let cachedRecords = null;

function normalizeName(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeInscricao(text) {
  return String(text || '').replace(/[^a-z0-9]/gi, '').toLowerCase();
}

function b64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function decryptRecord(record, secretKeyStr) {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(secretKeyStr),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  const aesKey = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: b64ToBytes(record.salt),
      iterations: record.iterations || 100000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  const plainBuf = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: b64ToBytes(record.iv) },
    aesKey,
    b64ToBytes(record.ciphertext)
  );

  return JSON.parse(new TextDecoder().decode(plainBuf));
}

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove('hidden');
}

function clearError() {
  errorBox.textContent = '';
  errorBox.classList.add('hidden');
}

function setLoading(loading) {
  submitBtn.disabled = loading;
  btnLabel.textContent = loading ? 'Verificando...' : 'VALIDAR APROVAÇÃO';
  btnSpinner.classList.toggle('hidden', !loading);
}

nomeInput.addEventListener('input', clearError);
inscricaoInput.addEventListener('input', clearError);

async function loadRecords() {
  if (cachedRecords) return cachedRecords;
  const res = await fetch('aprovados-enc.json', { cache: 'no-store' });
  if (!res.ok) throw new Error('Falha ao carregar lista criptografada.');
  cachedRecords = await res.json();
  return cachedRecords;
}

function renderTelao(names) {
  if (!telaoTrack) return;
  const hasNames = Array.isArray(names) && names.length > 0;
  const items = hasNames
    ? names.map((nome) => `PARABÉNS, ${String(nome).toUpperCase()}!`)
    : [
        'PARABÉNS AOS FUTUROS CALOUROS DE INFORMÁTICA VESPERTINO 2027!',
        'BEM-VINDOS AO IFRN CAMPUS JOÃO CÂMARA',
        'EM BREVE A LISTA OFICIAL DOS APROVADOS PASSANDO AQUI',
      ];

  if (telaoStatus) {
    telaoStatus.textContent = hasNames
      ? `${names.length} APROVADOS • PARABÉNS!`
      : 'INFORMÁTICA VESPERTINO • 2027';
  }

  // Duplica os itens para criar um loop contínuo suave no telão
  const loopItems = [...items, ...items];
  telaoTrack.replaceChildren(
    ...loopItems.map((text) => {
      const span = document.createElement('span');
      span.className = 'telao-item';

      const star = document.createElement('span');
      star.className = 'telao-star';
      star.setAttribute('aria-hidden', 'true');
      star.textContent = '★';

      const label = document.createElement('span');
      label.textContent = text;

      span.append(star, label);
      return span;
    })
  );

  const durationSecs = Math.max(22, items.length * 4);
  telaoTrack.style.setProperty('--telao-duration', `${durationSecs}s`);
}

async function initTelao() {
  try {
    const db = await loadRecords();
    renderTelao(db.publicNames);
  } catch {
    renderTelao([]);
  }
}

initTelao();

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearError();

  if (Date.now() < lockUntil) {
    const secs = Math.ceil((lockUntil - Date.now()) / 1000);
    showError(`Muitas tentativas seguidas. Aguarde ${secs}s para tentar novamente.`);
    return;
  }

  const nome = nomeInput.value.trim();
  const inscricao = inscricaoInput.value.trim();

  if (!nome || nome.length < 4) {
    showError('Informe seu nome completo igual ao da lista de aprovados.');
    nomeInput.focus();
    return;
  }

  attempts += 1;
  if (attempts > 12) {
    lockUntil = Date.now() + 60 * 1000;
    attempts = 0;
    showError('Muitas tentativas seguidas. Aguarde 1 minuto e tente novamente.');
    return;
  }

  setLoading(true);
  try {
    const db = await loadRecords();
    const normName = normalizeName(nome);
    const normInsc = normalizeInscricao(inscricao);

    // Tenta chave com inscrição (se informada) e também chave só com nome
    const candidateKeys = [];
    if (normInsc) candidateKeys.push(`${normName}|${normInsc}`);
    candidateKeys.push(normName);

    const records = Array.isArray(db?.records) ? db.records : [];
    let unlocked = null;
    for (const secretKey of candidateKeys) {
      const lookupId = await sha256Hex(secretKey);
      const record = records.find((r) => r.id === lookupId);
      if (record) {
        unlocked = await decryptRecord(record, secretKey);
        break;
      }
    }

    if (!unlocked || !unlocked.whatsappUrl) {
      showError(
        'Não encontramos seus dados na lista de aprovados de Informática JC 2027. Confira a grafia (ou o nº de inscrição) e tente novamente.'
      );
      return;
    }

    approvedNameEl.textContent = unlocked.nome || nome;
    whatsappLinkEl.href = unlocked.whatsappUrl;
    form.classList.add('hidden');
    successCard.classList.remove('hidden');
  } catch (err) {
    showError('Não foi possível validar agora. Recarregue a página e tente novamente.');
  } finally {
    setLoading(false);
  }
});
