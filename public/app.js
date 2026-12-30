const state = {
  approvedStudents: [],
  quotaCounts: {},
  quotaLabels: {},
  activeQuota: 'ALL',
  personalities: {},
  psychQuestions: [],
  psychAnswers: {},
  psychStep: 0,
  psychMood: 'asking',
  commission: [],
  commissionGridMode: false,
  profiles: [],
  faq: [],
  settings: {},
  lastResult: null, // { profile, personality }
};

const COURSE_YEARS = {
  1: {
    title: '1º Ano — Base da Computação & Lógica',
    desc: 'Você começa do zero! Aprende lógica de programação, fundamentos de computação e cria seus primeiros sites.',
    subjects: ['Algoritmos e Lógica', 'Fundamentos de Computação', 'Web Design (HTML/CSS)', 'Sistemas Operacionais', 'Ensino Médio Integrado'],
  },
  2: {
    title: '2º Ano — Programação & Banco de Dados',
    desc: 'Hora de dar vida aos sistemas: orientação a objetos, bancos de dados e desenvolvimento web interativo.',
    subjects: ['Programação Orientada a Objetos', 'Banco de Dados (SQL)', 'Desenvolvimento Web', 'Arquitetura de Computadores', 'Projetos Práticos'],
  },
  3: {
    title: '3º Ano — Redes, Sistemas & Projetos',
    desc: 'Você descobre como a internet funciona por dentro e constrói sistemas completos em equipe.',
    subjects: ['Redes de Computadores', 'Engenharia de Software', 'Desenvolvimento Mobile/Web', 'Segurança da Informação', 'Projeto Integrador'],
  },
  4: {
    title: '4º Ano — TCC, Estágio & Mercado',
    desc: 'Reta final! Você aplica tudo em projetos reais, estágio ou pesquisa e sai Técnico em Informática.',
    subjects: ['Trabalho de Conclusão (TCC)', 'Estágio / Prática Profissional', 'Empreendedorismo em TI', 'Preparação ENEM & Carreira'],
  },
};

const CHECKLIST_ITEMS = [
  'Conferir seu nome e sua cota na lista oficial de aprovados',
  'Separar RG, CPF, certidão e comprovante de residência',
  'Pegar histórico escolar ou declaração de conclusão do 9º ano',
  'Acompanhar prazos na Área do Candidato (FUNCERN) e Portal IFRN',
  'Verificar se há convocação para cota (renda / heteroidentificação)',
  'Acompanhar o @infojc para novidades da recepção 2027.1',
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
  setText('hero-script', s.hero_script || 'calouros!');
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

function renderTelao(students) {
  const track = document.getElementById('telao-track');
  const status = document.getElementById('telao-status');
  if (!track) return;

  const items = students.length
    ? students.map((s) => `PARABÉNS, ${s.nome.toUpperCase()} (${s.cota})!`)
    : ['BEM-VINDOS AO IFRN CAMPUS JOÃO CÂMARA • INFORMÁTICA 2027.1'];

  if (status) {
    status.textContent = `${students.length} APROVADOS • 6 MODALIDADES DE COTA`;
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

function renderQuotaFilters() {
  const box = document.getElementById('quota-filters');
  if (!box) return;

  const order = ['AC', 'AC_PCD', 'LI_EP', 'LI_PPI', 'LB_EP', 'LB_PPI'];
  const pills = [
    `<button type="button" class="quota-tab ${state.activeQuota === 'ALL' ? 'active' : ''}" role="tab" aria-selected="${state.activeQuota === 'ALL' ? 'true' : 'false'}" data-quota="ALL">TODOS (${state.approvedStudents.length})</button>`,
  ];
  for (const q of order) {
    if (state.quotaCounts[q]) {
      pills.push(
        `<button type="button" class="quota-tab ${state.activeQuota === q ? 'active' : ''}" role="tab" aria-selected="${state.activeQuota === q ? 'true' : 'false'}" data-quota="${q}" title="${escapeHtml(state.quotaLabels[q] || q)}">${q} (${state.quotaCounts[q]})</button>`
      );
    }
  }
  box.innerHTML = pills.join('');

  box.querySelectorAll('.quota-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeQuota = btn.dataset.quota;
      renderQuotaFilters();
      renderApprovedMural(document.getElementById('search-approved')?.value || '');
    });
  });
}

function renderApprovedMural(filter = '') {
  const grid = document.getElementById('approved-grid');
  const countEl = document.getElementById('mural-count');
  if (!grid) return;

  const q = filter.trim().toLowerCase();
  const filtered = state.approvedStudents.filter((s) => {
    const matchQuota = state.activeQuota === 'ALL' || s.cota === state.activeQuota;
    const matchText = !q || s.nome.toLowerCase().includes(q) || s.cota.toLowerCase().includes(q);
    return matchQuota && matchText;
  });

  if (countEl) countEl.textContent = String(filtered.length);

  if (!filtered.length) {
    grid.innerHTML = '<p class="muted-small">Nenhum aprovado encontrado para esse filtro.</p>';
    return;
  }

  grid.innerHTML = filtered
    .map(
      (s) => `
      <div class="approved-chip">
        <div class="chip-top">
          <span class="chip-num">${escapeHtml(s.colocacao || '★')}</span>
          <span class="quota-badge q-${escapeHtml(s.cota)}" title="${escapeHtml(s.cota_label || s.cota)}">${escapeHtml(s.cota)}</span>
        </div>
        <span>${escapeHtml(s.nome)}</span>
      </div>
    `
    )
    .join('');
}

function setPythosMood(mood, introText) {
  state.psychMood = mood;
  const wrap = document.getElementById('pythos-mascot-wrap');
  if (wrap && window.INFOJC_PYTHOS) {
    wrap.innerHTML = window.INFOJC_PYTHOS.getPythosSvg(mood);
  }
  const introEl = document.getElementById('pythos-intro');
  if (introEl && introText) {
    introEl.textContent = introText;
  }
}

function updatePsychProgress() {
  const total = state.psychQuestions.length || 12;
  const answered = Object.keys(state.psychAnswers).length;
  const pct = total ? Math.round((answered / total) * 100) : 0;
  const txt = document.getElementById('psych-progress-text');
  const fill = document.getElementById('psych-progress-fill');
  if (txt) txt.textContent = `${answered}/${total} respondidas`;
  if (fill) fill.style.width = `${pct}%`;

  const stepEl = document.getElementById('psych-step-indicator');
  if (stepEl && state.psychQuestions.length) {
    if (answered >= total && state.psychStep >= total) {
      stepEl.textContent = 'Exame completo!';
    } else {
      stepEl.textContent = `Pergunta ${Math.min(state.psychStep + 1, total)} de ${total}`;
    }
  }
  const prevBtn = document.getElementById('psych-prev-btn');
  const nextBtn = document.getElementById('psych-next-btn');
  if (prevBtn) prevBtn.disabled = state.psychStep <= 0;
  if (nextBtn) {
    const curQ = state.psychQuestions[state.psychStep];
    nextBtn.disabled = !curQ || !state.psychAnswers[curQ.id] || state.psychStep >= total - 1;
  }
}

function renderPsychQuiz(questions) {
  const container = document.getElementById('psych-quiz-container');
  if (!container) return;

  if (!questions.length) {
    container.innerHTML = '<p class="muted-small">Invocando Pythos, o Oráculo...</p>';
    return;
  }

  const total = questions.length;
  const answeredCount = Object.keys(state.psychAnswers).length;

  // Se completou todas e avançou além da última
  if (answeredCount === total && state.psychStep >= total) {
    setPythosMood(
      'reveal',
      'Enxerguei sua Luz e sua Sombra com clareza! Preencha seu nome acima e clique no botão abaixo para revelar seu arquétipo 8-bit!'
    );
    container.innerHTML = `
      <div class="psych-done-banner">
        <strong>✦ Todas as ${total} perguntas foram respondidas!</strong>
        <span>Quer revisar alguma resposta? Clique em "← Anterior" abaixo ou gere seu resultado agora.</span>
      </div>
    `;
    updatePsychProgress();
    return;
  }

  const idx = Math.max(0, Math.min(state.psychStep, total - 1));
  state.psychStep = idx;
  const q = questions[idx];

  setPythosMood('asking', q.oracle_intro || 'Responda com sinceridade diante da bola de cristal...');

  container.innerHTML = `
    <fieldset class="psych-q-card psych-q-active" data-qid="${escapeHtml(q.id)}">
      <legend class="psych-q-legend">
        <span class="psych-q-num">${idx + 1}/${total}</span>
        <span class="psych-q-facet">${escapeHtml(q.facet)}</span>
      </legend>
      <p class="psych-q-prompt">${escapeHtml(q.prompt)}</p>
      <div class="psych-options">
        ${q.options
          .map(
            (opt) => `
            <label class="psych-option ${state.psychAnswers[q.id] === opt.id ? 'selected' : ''}">
              <input type="radio" name="psych-${escapeHtml(q.id)}" value="${escapeHtml(opt.id)}" ${state.psychAnswers[q.id] === opt.id ? 'checked' : ''} />
              <span>${escapeHtml(opt.label)}</span>
            </label>
          `
          )
          .join('')}
      </div>
    </fieldset>
  `;

  container.querySelectorAll('input[type="radio"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      const qid = q.id;
      state.psychAnswers[qid] = e.target.value;
      container.querySelectorAll('.psych-option').forEach((lbl) => lbl.classList.remove('selected'));
      e.target.closest('.psych-option')?.classList.add('selected');
      updatePsychProgress();

      // Efeito Akinator: Pythos pensa rápido e avança para a próxima pergunta
      setPythosMood('thinking', 'Analisando sua resposta na bola de cristal...');
      setTimeout(() => {
        if (idx < total - 1) {
          state.psychStep = idx + 1;
        } else {
          state.psychStep = total;
        }
        renderPsychQuiz(state.psychQuestions);
      }, 280);
    });
  });

  updatePsychProgress();
}

document.getElementById('psych-prev-btn')?.addEventListener('click', () => {
  if (state.psychStep > 0) {
    state.psychStep -= 1;
    renderPsychQuiz(state.psychQuestions);
  }
});

document.getElementById('psych-next-btn')?.addEventListener('click', () => {
  const total = state.psychQuestions.length;
  if (state.psychStep < total - 1) {
    state.psychStep += 1;
    renderPsychQuiz(state.psychQuestions);
  }
});

function renderCharactersStrip() {
  const strip = document.getElementById('chars-strip');
  if (!strip) return;
  const entries = Object.entries(state.personalities);
  strip.innerHTML = entries
    .map(
      ([key, info]) => `
      <div class="char-mini" title="${escapeHtml(info.tagline)}">
        <div class="char-mini-svg">${window.INFOJC_CHARS.getCharacterSvg(key)}</div>
        <div class="char-mini-title">${escapeHtml(info.short || info.title)}</div>
      </div>
    `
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
      '<div class="profile-card"><div class="profile-body"><p class="profile-msg">Nenhum calouro se apresentou ainda. Seja o primeiro(a) a gerar sua personalidade e aparecer aqui!</p></div></div>';
    return;
  }

  list.innerHTML = profiles
    .map((p, idx) => {
      const pKey = p.personalidade_key || 'criativo_madrugada';
      const meta = [p.apelido, p.cidade].filter(Boolean).join(' • ');
      return `
        <article class="profile-card">
          <div class="profile-avatar">${window.INFOJC_CHARS.getCharacterSvg(pKey)}</div>
          <div class="profile-body">
            <div class="profile-top">
              <span class="profile-name">${escapeHtml(p.nome)}</span>
              ${p.personalidade ? `<span class="pixel-tag tag-gold" style="font-size:0.64rem;">${escapeHtml(p.personalidade)}</span>` : ''}
            </div>
            ${meta ? `<div class="profile-meta">${escapeHtml(meta)} • ${escapeHtml(p.area_interesse)}</div>` : `<div class="profile-meta">${escapeHtml(p.area_interesse)}</div>`}
            ${p.expectativa ? `<div class="profile-msg"><strong>Expectativa:</strong> ${escapeHtml(p.expectativa)}</div>` : ''}
            ${p.recado ? `<div class="profile-msg">“${escapeHtml(p.recado)}”</div>` : ''}
            <div class="profile-card-actions">
              <button type="button" class="mini-dl-btn" data-dl-png="${idx}">⬇ PNG</button>
              <button type="button" class="mini-dl-btn" data-dl-pdf="${idx}">⬇ PDF</button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  list.querySelectorAll('[data-dl-png]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = profiles[Number(btn.dataset.dlPng)];
      const pKey = p.personalidade_key || 'criativo_madrugada';
      const pers = { key: pKey, ...(state.personalities[pKey] || {}) };
      window.INFOJC_CHARS.downloadCardPng(p, pers);
    });
  });

  list.querySelectorAll('[data-dl-pdf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = profiles[Number(btn.dataset.dlPdf)];
      const pKey = p.personalidade_key || 'criativo_madrugada';
      const pers = { key: pKey, ...(state.personalities[pKey] || {}) };
      window.INFOJC_CHARS.downloadCardPdf(p, pers);
    });
  });
}

function getInitials(name) {
  const parts = String(name || '').replace(/\(.*?\)/g, '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'IF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function renderCommission(members) {
  const track = document.getElementById('commission-track');
  const viewport = document.getElementById('commission-viewport');
  if (!track || !viewport) return;

  if (!members.length) {
    track.innerHTML = '<p class="muted-small">Comissão ainda não cadastrada.</p>';
    return;
  }

  const list = state.commissionGridMode ? members : [...members, ...members];
  viewport.classList.toggle('grid-mode', state.commissionGridMode);

  track.innerHTML = list
    .map((m) => {
      const photoHtml = m.photo_url
        ? `<img src="${escapeHtml(m.photo_url)}" alt="${escapeHtml(m.nome)}" loading="lazy" />`
        : `<span class="commission-initials">${escapeHtml(getInitials(m.nome))}</span>`;
      return `
        <article class="commission-card">
          <div class="commission-photo">${photoHtml}</div>
          <div class="commission-info">
            <div class="commission-name">${escapeHtml(m.nome)}</div>
            <div class="commission-role">${escapeHtml(m.cargo)}</div>
          </div>
        </article>
      `;
    })
    .join('');

  track.style.setProperty('--commission-duration', `${Math.max(28, members.length * 3.8)}s`);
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
  state.approvedStudents = data.approvedStudents || [];
  state.quotaCounts = data.quotaCounts || {};
  state.quotaLabels = data.quotaLabels || {};
  state.personalities = data.personalities || {};
  state.psychQuestions = data.psychQuestions || [];
  state.commission = data.commission || [];
  state.profiles = data.profiles || [];
  state.faq = data.faq || [];

  const badge = document.getElementById('approved-badge');
  if (badge) badge.textContent = `${data.approvedCount || state.approvedStudents.length} APROVADOS`;

  renderSettings(state.settings);
  renderTelao(state.approvedStudents);
  renderQuotaFilters();
  renderApprovedMural();
  renderCharactersStrip();
  renderPsychQuiz(state.psychQuestions);
  const idxPythos = document.getElementById('index-pythos-preview');
  if (idxPythos && window.INFOJC_PYTHOS) {
    idxPythos.innerHTML = window.INFOJC_PYTHOS.getPythosSvg('asking');
  }
  renderProfiles(state.profiles);
  renderCommission(state.commission);
  renderFaq(state.faq);
}

// Eventos
document.getElementById('search-approved')?.addEventListener('input', (e) => {
  renderApprovedMural(e.target.value);
});

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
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
    if (!res.ok) throw new Error(data.detail || 'Não encontrado na lista.');

    const stu = data.student;
    document.getElementById('approved-name').textContent = stu.nome;
    const qb = document.getElementById('approved-quota-badge');
    if (qb) qb.textContent = `${stu.colocacao ? stu.colocacao + ' • ' : ''}${stu.cota}`;
    document.getElementById('approved-details').innerHTML =
      `Aprovação confirmada em <strong>Informática — Vespertino (IFRN João Câmara)</strong> na modalidade <strong>${escapeHtml(stu.cota_label || stu.cota)}</strong>${stu.colocacao ? ` (${escapeHtml(stu.colocacao)} lugar)` : ''}.`;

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

// Formulário de apresentação + Personalidade + Export PNG/PDF
const profileForm = document.getElementById('profile-form');
const profileFeedback = document.getElementById('profile-feedback');
const personalityBox = document.getElementById('personality-result');

profileForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  profileFeedback.className = 'hidden';

  const payload = {
    nome: document.getElementById('prof-nome').value.trim(),
    apelido: document.getElementById('prof-apelido').value.trim(),
    cidade: document.getElementById('prof-cidade').value.trim(),
    area_interesse: document.getElementById('prof-area').value,
    respostas: { ...state.psychAnswers },
    expectativa: document.getElementById('prof-expectativa').value.trim(),
    recado: document.getElementById('prof-recado').value.trim(),
  };

  if (payload.nome.length < 2) {
    profileFeedback.textContent = 'Informe seu nome para gerar seu card e publicar no mural.';
    profileFeedback.className = 'alert-error';
    return;
  }

  const missingIdx = state.psychQuestions.findIndex((q) => !state.psychAnswers[q.id]);
  if (missingIdx !== -1) {
    state.psychStep = missingIdx;
    renderPsychQuiz(state.psychQuestions);
    const missingCard = document.querySelector(`.psych-q-card[data-qid="${state.psychQuestions[missingIdx].id}"]`);
    missingCard?.classList.add('unanswered-highlight');
    missingCard?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    profileFeedback.textContent = `Responda a pergunta ${missingIdx + 1} de ${state.psychQuestions.length} para o Pythos revelar seu arquétipo completo.`;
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
      state.lastResult = { profile: data.profile, personality: data.personality };
      document.getElementById('pers-avatar').innerHTML = window.INFOJC_CHARS.getCharacterSvg(data.personality.key);
      document.getElementById('pers-code').textContent = data.personality.code;
      document.getElementById('pers-student-name').textContent = data.profile.apelido
        ? `${data.profile.nome} (${data.profile.apelido})`
        : data.profile.nome;
      document.getElementById('pers-title').textContent = data.personality.title;
      document.getElementById('pers-tagline').textContent = data.personality.tagline || '';

      const affEl = document.getElementById('pers-affinity');
      if (affEl) {
        if (data.personality.affinity) {
          affEl.textContent = `${data.personality.affinity}% DE AFINIDADE`;
          affEl.classList.remove('hidden');
        } else {
          affEl.classList.add('hidden');
        }
      }

      const secEl = document.getElementById('pers-secondary');
      if (secEl) {
        if (data.personality.secondary) {
          secEl.textContent = `Traço secundário: ${data.personality.secondary.short} (${data.personality.secondary.affinity}%)`;
          secEl.classList.remove('hidden');
        } else {
          secEl.classList.add('hidden');
        }
      }

      const dimsEl = document.getElementById('pers-dimensions');
      if (dimsEl) {
        const dims = data.personality.dimensions || [];
        if (dims.length) {
          dimsEl.innerHTML = `
            <div class="pers-dims-title">RAIO-X PSICOLÓGICO (6 DIMENSÕES)</div>
            <div class="pers-dims-grid">
              ${dims
                .map(
                  (d) => `
                  <div class="pers-dim-item">
                    <div class="pers-dim-top">
                      <span>${escapeHtml(d.label)}</span>
                      <span>${Number(d.score)}%</span>
                    </div>
                    <div class="pers-dim-bar"><div class="pers-dim-fill" style="width:${Math.min(100, Math.max(0, Number(d.score)))}%"></div></div>
                  </div>
                `
                )
                .join('')}
            </div>
          `;
          dimsEl.classList.remove('hidden');
        } else {
          dimsEl.classList.add('hidden');
        }
      }

      document.getElementById('pers-luz').textContent = data.personality.luz || data.personality.study || '';
      document.getElementById('pers-sombra').textContent = data.personality.sombra || '';
      document.getElementById('pers-conselho').textContent = data.personality.conselho || '';
      document.getElementById('pers-study').textContent = `“${data.personality.study}”`;
      document.getElementById('pers-traits').innerHTML = (data.personality.traits || [])
        .map((t) => `<span class="pixel-tag tag-gold-small">✦ ${escapeHtml(t)}</span>`)
        .join('');
      personalityBox.classList.remove('hidden');
      personalityBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    try { window.InfoJCMissions?.emit('quiz:pass_70', 1); } catch (_) {}

    profileForm.reset();
    state.psychAnswers = {};
    state.psychStep = 0;
    renderPsychQuiz(state.psychQuestions);
    profileFeedback.textContent = 'Card gerado e publicado! Baixe em PNG ou PDF para mandar no grupo.';
    profileFeedback.className = 'alert-ok';
  } catch (err) {
    profileFeedback.textContent = err.message;
    profileFeedback.className = 'alert-error';
  } finally {
    btn.disabled = false;
  }
});

document.getElementById('download-png-btn')?.addEventListener('click', () => {
  if (!state.lastResult) return;
  window.INFOJC_CHARS.downloadCardPng(state.lastResult.profile, state.lastResult.personality);
});

document.getElementById('download-pdf-btn')?.addEventListener('click', () => {
  if (!state.lastResult) return;
  window.INFOJC_CHARS.downloadCardPdf(state.lastResult.profile, state.lastResult.personality);
});

document.getElementById('copy-pers-btn')?.addEventListener('click', async () => {
  if (!state.lastResult) return;
  const { profile, personality } = state.lastResult;
  const who = profile.apelido ? `${profile.nome} (${profile.apelido})` : profile.nome;
  const text = `🎓 *INFOJC 2027.1 • Personalidade Oficial*\nSou *${who}* e meu resultado foi: *${personality.title}*!\n\n_${personality.study}_\n\nE a sua, qual deu? Faz lá no site da turma: https://infojc-calouros-2027.vercel.app`;
  try {
    await navigator.clipboard.writeText(text);
    const btn = document.getElementById('copy-pers-btn');
    btn.textContent = 'COPIADO PRO GRUPO!';
    setTimeout(() => { btn.textContent = 'COPIAR TEXTO PRO GRUPO'; }, 2400);
  } catch {
    profileFeedback.textContent = 'Não foi possível copiar automaticamente.';
    profileFeedback.className = 'alert-error';
  }
});

// Menu mobile recolhível
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.getElementById('nav-links');
navToggle?.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});
navLinks?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle?.setAttribute('aria-expanded', 'false');
  });
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navLinks?.classList.contains('open')) {
    navLinks.classList.remove('open');
    navToggle?.setAttribute('aria-expanded', 'false');
    navToggle?.focus();
  }
});

// Toggle carrossel / grade da Comissão
const toggleCommBtn = document.getElementById('toggle-commission-view');
toggleCommBtn?.addEventListener('click', () => {
  state.commissionGridMode = !state.commissionGridMode;
  toggleCommBtn.textContent = state.commissionGridMode ? 'VOLTAR A PASSAR NA TELA' : 'VER TODOS EM GRADE';
  renderCommission(state.commission);
});

// Navegação centralizada (Hub na Tela Inicial)
function openHubSection(sectionId) {
  const hubHome = document.getElementById('hub-home');
  const backBar = document.getElementById('hub-back-bar');
  const backLabel = document.getElementById('hub-active-label');
  const sections = document.querySelectorAll('[data-hub-section]');
  if (!hubHome || !sections.length) return;

  if (!sectionId || sectionId === 'home') {
    hubHome.classList.remove('hidden');
    backBar?.classList.add('hidden');
    sections.forEach((sec) => sec.classList.add('hidden'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const target = Array.from(sections).find((sec) => sec.dataset.hubSection === sectionId);
  if (!target) return;

  hubHome.classList.add('hidden');
  sections.forEach((sec) => sec.classList.toggle('hidden', sec !== target));
  if (backBar) backBar.classList.remove('hidden');
  if (backLabel) backLabel.textContent = (target.dataset.hubTitle || sectionId).toUpperCase();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('[data-hub-open]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.hubOpen;
    history.replaceState(null, '', `#${id}`);
    openHubSection(id);
  });
});

document.querySelectorAll('[data-hub-link]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const id = link.dataset.hubLink;
    if (document.getElementById('hub-home')) {
      e.preventDefault();
      history.replaceState(null, '', id === 'home' ? '/' : `#${id}`);
      openHubSection(id);
    }
  });
});

document.getElementById('hub-back-btn')?.addEventListener('click', () => {
  history.replaceState(null, '', '/');
  openHubSection('home');
});

window.addEventListener('hashchange', () => {
  const h = window.location.hash.replace('#', '');
  if (h) openHubSection(h);
});

// Init
renderCourseYear(1);
renderChecklist();
if (document.getElementById('hub-home') && window.location.hash) {
  openHubSection(window.location.hash.replace('#', ''));
}
loadSiteData().catch((err) => console.error(err));
