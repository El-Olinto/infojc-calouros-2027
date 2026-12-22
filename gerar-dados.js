/**
 * Gera aprovados-enc.json com hashes SHA-256 e link do WhatsApp criptografado (AES-256-GCM).
 * Assim, nem o link do WhatsApp nem os nomes dos alunos ficam expostos no repositório público do GitHub.
 *
 * Uso:
 *   node gerar-dados.js "https://chat.whatsapp.com/SEU_LINK_REAL"
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const WHATSAPP_URL = process.argv[2] || process.env.WHATSAPP_GROUP_LINK || 'https://chat.whatsapp.com/EXEMPLO_LINK_TESTE';
const ITERATIONS = 100000;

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

function encryptForStudent(nome, inscricao, whatsappUrl) {
  const normName = normalizeName(nome);
  const normInsc = normalizeInscricao(inscricao);
  const secretStr = normInsc ? `${normName}|${normInsc}` : normName;

  const id = crypto.createHash('sha256').update(secretStr).digest('hex');
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const key = crypto.pbkdf2Sync(secretStr, salt, ITERATIONS, 32, 'sha256');

  const payload = JSON.stringify({ nome, whatsappUrl });
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(payload, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  // Web Crypto AES-GCM espera ciphertext || authTag concatenados
  const combined = Buffer.concat([encrypted, tag]);

  return {
    id,
    salt: salt.toString('base64'),
    iv: iv.toString('base64'),
    iterations: ITERATIONS,
    ciphertext: combined.toString('base64'),
  };
}

// Lê lista privada se existir; senão usa 3 registros fictícios para demonstração
const privatePath = path.join(__dirname, 'aprovados-privado.json');
let students = [
  { nome: 'João Pedro da Silva Araújo', inscricao: '2027001045' },
  { nome: 'Maria Eduarda Conceição Mendonça', inscricao: '2027002189' },
  { nome: 'Ágatha Vitória Oliveira Pontes', inscricao: '' },
];

if (fs.existsSync(privatePath)) {
  students = JSON.parse(fs.readFileSync(privatePath, 'utf8'));
  console.log(`Lendo ${students.length} registros de aprovados-privado.json...`);
} else {
  console.log('aprovados-privado.json não encontrado; usando 3 registros fictícios de teste.');
}

const publicNames = students.map((s) => s.nome);
const records = students.map((s) => encryptForStudent(s.nome, s.inscricao || '', WHATSAPP_URL));
const outPath = path.join(__dirname, 'aprovados-enc.json');
fs.writeFileSync(outPath, JSON.stringify({ version: 1, publicNames, records }, null, 2), 'utf8');
console.log(`Gerado ${outPath} com ${records.length} registros criptografados.`);
