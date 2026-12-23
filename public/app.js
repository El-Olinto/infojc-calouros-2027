const state = {
  approvedNames: [],
  profiles: [],
  faq: [],
  settings: {},
  quizStep: 0,
  quizScores: { frontend: 0, backend: 0, redes: 0, hardware: 0 },
};

const COURSE_YEARS = {
  1: {
    title: '1º Ano — Base da Computação & Lógica',
    desc: 'Você começa do zero! Aprende como o computador funciona, lógica de programação e os primeiros sites.',
    subjects: ['Algoritmos e Lógica', 'Fundamentos de Computação', 'Web Design (HTML/CSS)', 'Sistemas Operacionais', 'Disciplinas do Ensino Médio'],
  },
  2: {
    title: '2º Ano — Programação & Banco de Dados',
    desc: 'Hora de dar vida aos sistemas: programação orientada a objetos, bancos de dados e interatividade na web.',
    subjects: ['Programação Orientada a Objetos', 'Banco de Dados (SQL)', 'Desenvolvimento Web', 'Arquitetura de Computadores', 'Projeto Prático'],
  },
  3: {
    title: '3º Ano — Redes, Sistemas & Projetos',
    desc: 'Você aprende como a internet funciona por baixo dos panos e constrói sistemas completos em equipe.',
    subjects: ['Redes de Computadores', 'Engenharia de Software', 'Desenvolvimento Mobile/Web', 'Segurança da Informação', 'Projeto Integrador'],
  },
  4: {
    title: '4º Ano — TCC, Estágio & Mercado',
    desc: 'Reta final! Você aplica tudo em projetos reais, estágio ou pesquisa e sai técnico em Informática.',
    subjects: ['Trabalho de Conclusão (TCC)', 'Estágio / Prática Profissional', 'Empreendedorismo em TI', 'Preparação para ENEM e Mercado'],
  },
};

const QUIZ_QUESTIONS = [
  {
    q: 'Quando você vê um app ou site novo, o que chama mais atenção?',
    opts: [
      { label: 'O visual, animações e cores da tela', type: 'frontend' },
      { label: 'Como os dados e contas funcionam por trás', type: 'backend' },
      { label: 'Como ele conecta rápido pela internet', type: 'redes' },
      { label: 'Rodar em dispositivos, sensores ou placas', type: 'hardware' },
    ],
  },
  {
    q: 'Em um trabalho em grupo, qual papel você prefere?',
    opts: [
      { label: 'Montar a apresentação e deixar tudo bonito', type: 'frontend' },
      { label: 'Organizar a lógica e resolver os problemas difíceis', type: 'backend' },
      { label: 'Configurar os equipamentos e garantir que nada caia', type: 'redes' },
      { label: 'Testar na prática, montar cabos e peças', type: 'hardware' },
    ],
  },
  {
    q: 'Qual projeto você gostaria de criar no IFRN?',
    opts: [
      { label: 'Um portal ou jogo interativo no navegador', type: 'frontend' },
      { label: 'Um sistema inteligente com banco de dados e IA', type: 'backend' },
      { label: 'Um servidor próprio ou laboratório conectado', type: 'redes' },
      { label: 'Um robô ou automação com Arduino', type: 'hardware' },
    ],
  },
];

const QUIZ_RESULTS = {
  frontend: {
    title: 'Web, UI/UX & Front-end',
    desc: 'Você tem olho para design, experiência do usuário e interfaces interativas!',
  },
  backend: {
    title: 'Programação, Back-end & Dados',
    desc: 'Você curte lógica, resolver desafios, APIs, bancos de dados e inteligência artificial!',
  },
  redes: {
    title: 'Redes, Cloud & Infraestrutura',
    desc: 'Você gosta de entender como servidores, redes e segurança mantêm tudo no ar!',
  },
  hardware: {
    title: 'Hardware, Robótica & IoT',
    desc: 'Você curte colocar a mão na massa com eletrônica, placas, sensores e automação!',
  },
};

const CHECKLIST_ITEMS = [
  'Conferir seu nome na lista oficial e ler o edital de matrícula',
  'Separar RG, CPF, certidão e comprovante de residência',
  'Pegar histórico escolar / declaração de conclusão do 9º ano',
  'Acompanhar prazos na Área do Candidato (FUNCERN) e Portal IFRN',
  'Verificar se há convocação para cota (renda / heteroidentificação)',
  'Acompanhar o @infojc para novidades da recepção de calouros',
];

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderSettings(s) {
  if (!s) return;
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined) el.textContent = val;
  };
  setText('hero-badge', s.hero_badge);
  setText('hero-title', s.hero_title);
  setText('hero-subtitle', s.hero_subtitle);
  setText('notice-banner', s.notice_banner);
  setText('video-title', s.welcome_video_title);
  setText('video-caption', s.welcome_video_caption);

  const ifrn = document.getElementById('link-ifrn');
  const funcern = document.getElementById('link-funcern');
  const insta = document.getElementById('link-insta');
  if (ifrn && s.ifrn_portal_url) ifrn.href = s.ifrn_portal_url;
  if (funcern && s.funcern_url) funcern.href = s.funcern_url;
  if (insta && s.instagram_url) insta.href = s.instagram_url;
}

function renderTelao(names) {
  const track = document.getElementById('telao-track');
  const status = document.getElementById('telao-status');
  if (!track) return;

  const items = names.length
    ? names.map((n) => `PARABÉNS, ${n.toUpperCase()}!`)
    : ['BEM-VINDOS AO IFRN CAMPUS JOÃO CÂMARA • INFORMÁTICA 2027'];

  if (status) {
    status.textContent = `${names.length} APROVADOS • PARABÉNS!`;
  }

  const loop = [...items, ...items];
  track.replaceChildren(
    ...loop.map((text) => {
      const span = document.createElement('span');
      span.className = 'telao-item';
      span.innerHTML = `<span class="telao-star" aria-hidden="true">★</span><span>${escapeHtml(text)}</span>`;
      return span;
    })
  );
  track.style.setProperty('--telao-duration', `${Math.max(24, items.length * 4)}s`);
}

function renderApprovedMural(filter = '') {
  const grid = document.getElementById('approved-grid');
  const countEl = document.getElementById('mural-count');
  if (!grid) return;

  const q = filter.trim().toLowerCase();
  const indexed = state.approvedNames.map((nome, i) => ({ nome, num: i + 1 }));
  const filtered = q
    ? indexed.filter((item) => item.nome.toLowerCase().includes(q))
    : indexed;

  if (countEl) countEl.textContent = String(filtered.length);

  if (!filtered.length) {
    grid.innerHTML = '<p class="muted-small">Nenhum nome encontrado para esse filtro.</p>';
    return;
  }

  grid.innerHTML = filtered
    .map(
      (item) =>
        `<div class="approved-chip"><span class="chip-num">#${String(item.num).padStart(2, '0')}</span><span>${escapeHtml(item.nome)}</span></div>`
    )
    .join('');
}

function renderProfiles(profiles) {
  const list = document.getElementById('profiles-list');
  const count = document.getElementById('profiles-count');
  if (!list) return;

  if (count) count.textContent = `${profiles.length} ${profiles.length === 1 ? 'calouro' : 'calouros'}`;

  if (!profiles.length) {
    list.innerHTML =
      '<div class="profile-card"><p class="profile-msg">Nenhum calouro se apresentou ainda. Seja o primeiro(a) usando o formulário ao lado!</p></div>';
    return;
  }

  list.innerHTML = profiles
    .map((p) => {
      const meta = [p.apelido, p.cidade].filter(Boolean).join(' • ');
      return `
        <article class="profile-card">
          <div class="profile-top">
            <span class="profile-name">${escapeHtml(p.nome)}</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${p.personalidade ? `<span class="pixel-tag tag-gold" style="font-size:0.65rem;">${escapeHtml(p.personalidade)}</span>` : ''}
              <span class="pixel-tag tag-gold-small">${escapeHtml(p.area_interesse)}</span>
            </div>
          </div>
          ${meta ? `<div class="profile-meta">${escapeHtml(meta)}</div>` : ''}
          ${p.expectativa ? `<div class="profile-msg"><strong>Expectativa:</strong> ${escapeHtml(p.expectativa)}</div>` : ''}
          ${p.recado ? `<div class="profile-msg">“${escapeHtml(p.recado)}”</div>` : ''}
        </article>
      `;
    })
    .join('');
}

function renderFaq(items) {
  const list = document.getElementById('faq-list');
  if (!list) return;
  if (!items.length) {
    list.innerHTML = '<p class="muted-small">Nenhuma dúvida cadastrada no momento.</p>';
    return;
  }
  list.innerHTML = items
    .map(
      (item, idx) => `
      <details class="faq-item" ${idx === 0 ? 'open' : ''}>
        <summary>${escapeHtml(item.question)}</summary>
        <div class="faq-answer">${escapeHtml(item.answer)}</div>
      </details>
    `
    )
    .join('');
}

function renderCourseYear(year) {
  const box = document.getElementById('course-tab-content');
  const data = COURSE_YEARS[year];
  if (!box || !data) return;

  box.innerHTML = `
    <h3>${escapeHtml(data.title)}</h3>
    <p class="muted-small">${escapeHtml(data.desc)}</p>
    <div class="subject-pills">
      ${data.subjects.map((sub) => `<span class="subject-pill">${escapeHtml(sub)}</span>`).join('')}
    </div>
  `;
}

function renderQuiz() {
  const box = document.getElementById('quiz-box');
  if (!box) return;

  if (state.quizStep >= QUIZ_QUESTIONS.length) {
    const best = Object.entries(state.quizScores).sort((a, b) => b[1] - a[1])[0][0];
    const res = QUIZ_RESULTS[best];
    box.innerHTML = `
      <div class="profile-card">
        <span class="pixel-tag tag-gold-small">SEU PERFIL</span>
        <h4>${escapeHtml(res.title)}</h4>
        <p class="muted-small">${escapeHtml(res.desc)}</p>
        <button type="button" id="quiz-restart" class="btn btn-gold" style="margin-top:8px;">REFAZER QUIZ</button>
      </div>
    `;
    document.getElementById('quiz-restart').addEventListener('click', () => {
      state.quizStep = 0;
      state.quizScores = { frontend: 0, backend: 0, redes: 0, hardware: 0 };
      renderQuiz();
    });
    return;
  }

  const q = QUIZ_QUESTIONS[state.quizStep];
  box.innerHTML = `
    <p class="mono-mini">Pergunta ${state.quizStep + 1} de ${QUIZ_QUESTIONS.length}</p>
    <p style="font-size:0.92rem;font-weight:600;margin-top:4px;">${escapeHtml(q.q)}</p>
    <div class="quiz-options">
      ${q.opts
        .map(
          (o) => `<button type="button" class="quiz-opt-btn" data-type="${o.type}">${escapeHtml(o.label)}</button>`
        )
        .join('')}
    </div>
  `;

  box.querySelectorAll('.quiz-opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.getAttribute('data-type');
      state.quizScores[t] = (state.quizScores[t] || 0) + 1;
      state.quizStep += 1;
      renderQuiz();
    });
  });
}

function renderChecklist() {
  const ul = document.getElementById('matricula-checklist');
  const prog = document.getElementById('checklist-progress');
  if (!ul) return;

  let saved = [];
  try {
    saved = JSON.parse(localStorage.getItem('infojc_checklist_2027') || '[]');
  } catch {
    saved = [];
  }

  const updateProg = () => {
    const doneCount = saved.filter(Boolean).length;
    if (prog) prog.textContent = `${doneCount}/${CHECKLIST_ITEMS.length}`;
  };

  ul.innerHTML = CHECKLIST_ITEMS.map(
    (label, idx) => `
    <li>
      <label>
        <input type="checkbox" data-idx="${idx}" ${saved[idx] ? 'checked' : ''} />
        <span>${escapeHtml(label)}</span>
      </label>
    </li>
  `
  ).join('');

  updateProg();

  ul.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const idx = Number(cb.getAttribute('data-idx'));
      saved[idx] = cb.checked;
      localStorage.setItem('infojc_checklist_2027', JSON.stringify(saved));
      updateProg();
    });
  });
}

async function loadSiteData() {
  const res = await fetch('/api/site', { cache: 'no-store' });
  if (!res.ok) throw new Error('Falha ao carregar dados do portal.');
  const data = await res.json();

  state.settings = data.settings || {};
  state.approvedNames = data.approvedNames || [];
  state.profiles = data.profiles || [];
  state.faq = data.faq || [];

  const badge = document.getElementById('approved-badge');
  if (badge) badge.textContent = `${data.approvedCount || state.approvedNames.length} APROVADOS`;

  renderSettings(state.settings);
  renderTelao(state.approvedNames);
  renderApprovedMural();
  renderProfiles(state.profiles);
  renderFaq(state.faq);
}

// Eventos
document.getElementById('search-approved')?.addEventListener('input', (e) => {
  renderApprovedMural(e.target.value);
});

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderCourseYear(Number(btn.getAttribute('data-year')));
  });
});

// Consulta de aprovação
const verifyForm = document.getElementById('verify-form');
const errorBox = document.getElementById('error-box');
const submitBtn = document.getElementById('submit-btn');
const successCard = document.getElementById('success-card');

verifyForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorBox.classList.add('hidden');

  const nome = document.getElementById('nome').value.trim();
  const inscricao = document.getElementById('inscricao').value.trim();
  if (nome.length < 3) {
    errorBox.textContent = 'Informe seu nome completo igual ao PDF do IFRN.';
    errorBox.classList.remove('hidden');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.querySelector('.btn-spinner').classList.remove('hidden');
  try {
    const res = await fetch('/api/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, inscricao }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || 'Não encontrado na lista.');
    }
    document.getElementById('approved-name').textContent = data.student.nome;
    verifyForm.classList.add('hidden');
    successCard.classList.remove('hidden');
  } catch (err) {
    errorBox.textContent = err.message;
    errorBox.classList.remove('hidden');
  } finally {
    submitBtn.disabled = false;
    submitBtn.querySelector('.btn-spinner').classList.add('hidden');
  }
});

document.getElementById('reset-verify-btn')?.addEventListener('click', () => {
  successCard.classList.add('hidden');
  verifyForm.classList.remove('hidden');
  verifyForm.reset();
});

// Formulário de apresentação dos calouros + personalidade TI
const profileForm = document.getElementById('profile-form');
const profileFeedback = document.getElementById('profile-feedback');
const personalityBox = document.getElementById('personality-result');
let lastShareText = '';

profileForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  profileFeedback.className = 'hidden';

  const payload = {
    nome: document.getElementById('prof-nome').value.trim(),
    apelido: document.getElementById('prof-apelido').value.trim(),
    cidade: document.getElementById('prof-cidade').value.trim(),
    area_interesse: document.getElementById('prof-area').value,
    reacao_erro: document.getElementById('prof-reacao').value,
    combustivel: document.getElementById('prof-combustivel').value,
    expectativa: document.getElementById('prof-expectativa').value.trim(),
    recado: document.getElementById('prof-recado').value.trim(),
  };

  if (payload.nome.length < 2) {
    profileFeedback.textContent = 'Informe seu nome para publicar no mural.';
    profileFeedback.className = 'alert-error';
    return;
  }

  const btn = document.getElementById('profile-submit-btn');
  btn.disabled = true;
  try {
    const res = await fetch('/api/profiles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || 'Erro ao publicar.');

    state.profiles.unshift(data.profile);
    renderProfiles(state.profiles);

    if (data.personality && personalityBox) {
      document.getElementById('pers-code').textContent = data.personality.code;
      document.getElementById('pers-title').textContent = data.personality.title;
      document.getElementById('pers-study').textContent = data.personality.study;
      personalityBox.classList.remove('hidden');
      lastShareText = `🎓 *Laudo Oficial INFOJC 2027*\nSou *${payload.nome}* e minha personalidade no curso é: *${data.personality.title}*!\n\n_${data.personality.study}_\n\nE a sua, qual deu? Confere lá no site!`;
    }

    profileForm.reset();
    profileFeedback.textContent = 'Publicado! Confira seu laudo abaixo e mande no grupo!';
    profileFeedback.className = 'alert-ok';
  } catch (err) {
    profileFeedback.textContent = err.message;
    profileFeedback.className = 'alert-error';
  } finally {
    btn.disabled = false;
  }
});

document.getElementById('copy-pers-btn')?.addEventListener('click', async () => {
  if (!lastShareText) return;
  try {
    await navigator.clipboard.writeText(lastShareText);
    const btn = document.getElementById('copy-pers-btn');
    btn.textContent = 'COPIADO! COLE NO GRUPO';
    setTimeout(() => {
      btn.textContent = 'COPIAR RESULTADO PRO GRUPO';
    }, 2500);
  } catch {
    profileFeedback.textContent = 'Não foi possível copiar automaticamente.';
    profileFeedback.className = 'alert-error';
  }
});

// Inicialização
renderCourseYear(1);
renderQuiz();
renderChecklist();
loadSiteData().catch((err) => {
  console.error(err);
});
