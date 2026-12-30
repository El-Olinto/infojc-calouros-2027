const loginSection = document.getElementById('login-section');
const dashSection = document.getElementById('dash-section');
const logoutBtn = document.getElementById('logout-btn');
const refreshBtn = document.getElementById('refresh-dashboard-btn');

const adminCache = {
  faq: [],
  profiles: [],
  students: [],
  commission: [],
  termo_scores: [],
  arcade_scores: [],
  story_players: [],
  feedback: [],
  cronicas_status: null,
  profileFilter: 'all',
};

const SETTING_KEYS = [
  'hero_badge',
  'hero_title',
  'hero_script',
  'hero_subtitle',
  'notice_banner',
  'welcome_video_title',
  'welcome_video_caption',
  'ifrn_portal_url',
  'funcern_url',
  'instagram_url',
];

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function switchAdminTab(tabName) {
  document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.adminTab === tabName);
  });
  document.querySelectorAll('.admin-tab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `tab-${tabName}`);
  });
}

async function api(url, opts = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || 'Erro na requisição.');
  return data;
}

function renderOverviewKpis() {
  const grid = document.getElementById('admin-kpi-grid');
  if (!grid) return;
  const pendingProfiles = adminCache.profiles.filter((p) => !p.approved).length;
  const st = adminCache.cronicas_status;
  const banner = document.getElementById('admin-release-banner');
  if (banner && st) {
    banner.textContent = st.unlocked
      ? 'Crônicas do IFJC: LIBERADO • Portal ativo'
      : 'Crônicas do IFJC: TRAVADO até 02/01/2027 às 09h00 (BRT)';
  }
  const cards = [
    { label: 'Aprovados', val: adminCache.students.length, sub: 'Lista oficial' },
    { label: 'Mural da Turma', val: adminCache.profiles.length, sub: `${pendingProfiles} pendente(s)` },
    { label: 'InfoTermo', val: adminCache.termo_scores.length, sub: 'Registros no ranking' },
    { label: 'InfoArcade', val: adminCache.arcade_scores.length, sub: 'Recordes salvos' },
    { label: 'Crônicas', val: adminCache.story_players.length, sub: 'Jogadores no banco' },
    { label: 'FAQ', val: adminCache.faq.length, sub: 'Perguntas ativas' },
    { label: 'Comissão', val: adminCache.commission.length, sub: 'Integrantes' },
    { label: 'Feedbacks', val: adminCache.feedback.length, sub: 'Mensagens recebidas' },
  ];
  grid.innerHTML = cards
    .map(
      (c) => `
      <div class="admin-kpi">
        <span class="admin-kpi-label">${esc(c.label)}</span>
        <strong class="admin-kpi-val">${c.val}</strong>
        <span class="admin-kpi-sub">${esc(c.sub)}</span>
      </div>
    `
    )
    .join('');
}

function renderGameModeration() {
  const termoQ = (document.getElementById('termo-search')?.value || '').trim().toLowerCase();
  const termoItems = adminCache.termo_scores.filter(
    (r) => !termoQ || String(r.player_name).toLowerCase().includes(termoQ) || String(r.day_key).includes(termoQ)
  );
  const termoCount = document.getElementById('termo-count');
  if (termoCount) termoCount.textContent = String(termoItems.length);
  const termoBox = document.getElementById('admin-termo-list');
  if (termoBox) {
    termoBox.innerHTML = termoItems.length
      ? termoItems
          .map(
            (r) => `
          <div class="admin-row">
            <div class="admin-row-info">
              <strong>${esc(r.player_name)}</strong>
              <span class="mono-mini">• ${esc(r.day_key)} • ${r.won ? `${r.attempts} tent.` : 'X/7'} • ${Math.round((r.elapsed_ms || 0) / 1000)}s</span>
            </div>
            <div class="admin-row-actions">
              <button type="button" class="btn btn-sm btn-danger" data-del-termo="${r.id}">Excluir</button>
            </div>
          </div>
        `
          )
          .join('')
      : '<p class="muted-small">Nenhum registro encontrado.</p>';
    termoBox.querySelectorAll('[data-del-termo]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await api(`/api/admin/games/termo/${btn.dataset.delTermo}`, { method: 'DELETE' });
        loadDashboard();
      });
    });
  }

  const arcadeQ = (document.getElementById('arcade-search')?.value || '').trim().toLowerCase();
  const arcadeItems = adminCache.arcade_scores.filter(
    (r) => !arcadeQ || String(r.player_name).toLowerCase().includes(arcadeQ) || String(r.day_key).includes(arcadeQ)
  );
  const arcadeCount = document.getElementById('arcade-count');
  if (arcadeCount) arcadeCount.textContent = String(arcadeItems.length);
  const arcadeBox = document.getElementById('admin-arcade-list');
  if (arcadeBox) {
    arcadeBox.innerHTML = arcadeItems.length
      ? arcadeItems
          .map(
            (r) => `
          <div class="admin-row">
            <div class="admin-row-info">
              <strong>${esc(r.player_name)}</strong>
              <span class="mono-mini">• ${r.score} pts • ${r.bugs_squashed} bugs • combo ${r.max_combo} • ${esc(r.day_key)}</span>
            </div>
            <div class="admin-row-actions">
              <button type="button" class="btn btn-sm btn-danger" data-del-arcade="${r.id}">Excluir</button>
            </div>
          </div>
        `
          )
          .join('')
      : '<p class="muted-small">Nenhum recorde encontrado.</p>';
    arcadeBox.querySelectorAll('[data-del-arcade]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await api(`/api/admin/games/arcade/${btn.dataset.delArcade}`, { method: 'DELETE' });
        loadDashboard();
      });
    });
  }

  const storyQ = (document.getElementById('story-search')?.value || '').trim().toLowerCase();
  const storyItems = adminCache.story_players.filter(
    (r) =>
      !storyQ ||
      String(r.player_name).toLowerCase().includes(storyQ) ||
      String(r.player_key).toLowerCase().includes(storyQ)
  );
  const storyCount = document.getElementById('story-count');
  if (storyCount) storyCount.textContent = String(storyItems.length);
  const storyBox = document.getElementById('admin-story-list');
  if (storyBox) {
    storyBox.innerHTML = storyItems.length
      ? storyItems
          .map(
            (r) => `
          <div class="admin-row">
            <div class="admin-row-info">
              <strong>${esc(r.player_name || '(Sem nome)')}</strong>
              <span class="mono-mini">• Cap. ${r.chapter_unlocked} • ${r.total_xp} XP • id: ${esc(r.player_key)}</span>
            </div>
            <div class="admin-row-actions">
              <button type="button" class="btn btn-sm btn-danger" data-del-story="${esc(r.player_key)}">Remover</button>
            </div>
          </div>
        `
          )
          .join('')
      : '<p class="muted-small">Nenhum jogador encontrado.</p>';
    storyBox.querySelectorAll('[data-del-story]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await api(`/api/admin/games/story/${encodeURIComponent(btn.dataset.delStory)}`, { method: 'DELETE' });
        loadDashboard();
      });
    });
  }
}

function renderFeedbackList() {
  const count = document.getElementById('feedback-count');
  const box = document.getElementById('admin-feedback-list');
  if (count) count.textContent = String(adminCache.feedback.length);
  if (!box) return;
  box.innerHTML = adminCache.feedback.length
    ? adminCache.feedback
        .map(
          (f) => `
        <div class="admin-row">
          <div class="admin-row-info">
            <strong>${esc(f.autor || 'Anônimo')}</strong>
            <span class="admin-badge-warn">${esc(f.tipo || 'geral')}</span>
            <span class="mono-mini">${esc(f.pagina_origem || '')}</span>
            <p class="muted-small" style="margin-top:4px;color:#fff;">${esc(f.mensagem)}</p>
          </div>
        </div>
      `
        )
        .join('')
    : '<p class="muted-small">Nenhum feedback recebido ainda.</p>';
}

async function loadDashboard() {
  const data = await api('/api/admin/dashboard');

  SETTING_KEYS.forEach((k) => {
    const el = document.getElementById(`set-${k}`);
    if (el) el.value = data.settings[k] || '';
  });

  adminCache.faq = data.faq || [];
  adminCache.profiles = data.profiles || [];
  adminCache.students = data.students || [];
  adminCache.commission = data.commission || [];
  adminCache.termo_scores = data.termo_scores || [];
  adminCache.arcade_scores = data.arcade_scores || [];
  adminCache.story_players = data.story_players || [];
  adminCache.feedback = data.feedback || [];
  adminCache.cronicas_status = data.cronicas_status || null;

  renderOverviewKpis();
  renderAdminFaq(adminCache.faq);
  renderAdminProfiles(adminCache.profiles);
  renderAdminStudents(adminCache.students);
  renderAdminCommission(adminCache.commission);
  renderGameModeration();
  renderFeedbackList();
}

function renderAdminFaq(items) {
  const count = document.getElementById('faq-count');
  if (count) count.textContent = String(items.length);
  const box = document.getElementById('admin-faq-list');
  box.innerHTML = items
    .map(
      (item) => `
      <div class="admin-row">
        <div class="admin-row-info">
          <strong>${esc(item.question)}</strong>
          <p class="muted-small" style="margin-top:4px;">${esc(item.answer)}</p>
        </div>
        <div class="admin-row-actions">
          <button type="button" class="btn btn-sm btn-danger" data-del-faq="${item.id}">Excluir</button>
        </div>
      </div>
    `
    )
    .join('');

  box.querySelectorAll('[data-del-faq]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await api(`/api/admin/faq/${btn.dataset.delFaq}`, { method: 'DELETE' });
      loadDashboard();
    });
  });
}

function renderAdminProfiles(items) {
  const q = (document.getElementById('profiles-search')?.value || '').trim().toLowerCase();
  const filtered = items.filter((p) => {
    if (adminCache.profileFilter === 'pending' && p.approved) return false;
    if (adminCache.profileFilter === 'approved' && !p.approved) return false;
    if (!q) return true;
    return (
      String(p.nome || '').toLowerCase().includes(q) ||
      String(p.cidade || '').toLowerCase().includes(q) ||
      String(p.apelido || '').toLowerCase().includes(q)
    );
  });
  const count = document.getElementById('profiles-count');
  if (count) count.textContent = String(filtered.length);
  const box = document.getElementById('admin-profiles-list');
  if (!filtered.length) {
    box.innerHTML = '<p class="muted-small">Nenhuma apresentação encontrada neste filtro.</p>';
    return;
  }
  box.innerHTML = filtered
    .map(
      (p) => `
      <div class="admin-row">
        <div class="admin-row-info">
          <strong>${esc(p.nome)}</strong>
          <span class="${p.approved ? 'admin-badge-ok' : 'admin-badge-warn'}">${p.approved ? 'Aprovado' : 'Pendente'}</span>
          <span class="mono-mini">(${esc(p.personalidade || p.area_interesse)})</span>
          <p class="muted-small">${esc(p.cidade)} ${p.apelido ? '• ' + esc(p.apelido) : ''}</p>
          ${p.recado ? `<p class="muted-small" style="color:#fff;">“${esc(p.recado)}”</p>` : ''}
        </div>
        <div class="admin-row-actions">
          <button type="button" class="btn btn-sm ${p.approved ? 'btn-muted' : 'btn-gold'}" data-toggle-prof="${p.id}" data-next="${!p.approved}">
            ${p.approved ? 'Ocultar' : 'Aprovar'}
          </button>
          <button type="button" class="btn btn-sm btn-danger" data-del-prof="${p.id}">Excluir</button>
        </div>
      </div>
    `
    )
    .join('');

  box.querySelectorAll('[data-toggle-prof]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await api(`/api/admin/profiles/${btn.dataset.toggleProf}`, {
        method: 'PATCH',
        body: JSON.stringify({ approved: btn.dataset.next === 'true' }),
      });
      loadDashboard();
    });
  });

  box.querySelectorAll('[data-del-prof]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await api(`/api/admin/profiles/${btn.dataset.delProf}`, { method: 'DELETE' });
      loadDashboard();
    });
  });
}

function renderAdminStudents(items) {
  const q = (document.getElementById('students-search')?.value || '').trim().toLowerCase();
  const filtered = items.filter((s) => !q || String(s.nome || '').toLowerCase().includes(q));
  const count = document.getElementById('admin-students-count');
  const box = document.getElementById('admin-students-list');
  count.textContent = String(filtered.length);
  box.innerHTML = filtered
    .map(
      (s) => `
      <div class="admin-row">
        <span><strong>${esc(s.colocacao || '')}</strong> ${esc(s.nome)} <span class="quota-badge q-${esc(s.cota)}">${esc(s.cota)}</span></span>
        <button type="button" class="btn btn-sm btn-danger" data-del-stu="${s.id}">Remover</button>
      </div>
    `
    )
    .join('');

  box.querySelectorAll('[data-del-stu]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await api(`/api/admin/students/${btn.dataset.delStu}`, { method: 'DELETE' });
      loadDashboard();
    });
  });
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const cropState = {
  memberId: null,
  nome: '',
  cargo: '',
  img: null,
  zoom: 1,
  baseCoverScale: 1,
  baseContainScale: 1,
  offsetX: 0,
  offsetY: 0,
  dragging: false,
  lastX: 0,
  lastY: 0,
};

const cropModal = document.getElementById('photo-crop-modal');
const cropCanvas = document.getElementById('crop-canvas');
const cropStage = document.getElementById('crop-stage');
const cropZoomRange = document.getElementById('crop-zoom-range');
const cropZoomValue = document.getElementById('crop-zoom-value');

function drawCropCanvas() {
  if (!cropCanvas || !cropState.img) return;
  const ctx = cropCanvas.getContext('2d');
  const size = cropCanvas.width; // 400x400

  // Fundo padrão da moldura caso dê zoom out
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#1b4ea3');
  grad.addColorStop(1, '#0a1f4a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const scale = cropState.baseCoverScale * cropState.zoom;
  const drawW = cropState.img.width * scale;
  const drawH = cropState.img.height * scale;
  const x = (size - drawW) / 2 + cropState.offsetX;
  const y = (size - drawH) / 2 + cropState.offsetY;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(cropState.img, x, y, drawW, drawH);

  if (cropZoomValue) {
    cropZoomValue.textContent = `${Math.round(cropState.zoom * 100)}%`;
  }
  if (cropZoomRange) {
    cropZoomRange.value = String(cropState.zoom);
  }
}

function setCropZoom(newZoom) {
  cropState.zoom = Math.max(0.4, Math.min(3.0, Number(newZoom) || 1));
  drawCropCanvas();
}

function openPhotoCropper({ memberId, nome, cargo, src }) {
  if (!cropModal || !cropCanvas) return;
  const img = new Image();
  img.onload = () => {
    const size = cropCanvas.width;
    cropState.memberId = memberId;
    cropState.nome = nome;
    cropState.cargo = cargo;
    cropState.img = img;
    cropState.baseCoverScale = Math.max(size / img.width, size / img.height);
    cropState.baseContainScale = Math.min(size / img.width, size / img.height);
    cropState.zoom = 1;
    cropState.offsetX = 0;
    cropState.offsetY = 0;

    const nameEl = document.getElementById('crop-member-name');
    if (nameEl) nameEl.textContent = nome || 'Integrante';
    cropModal.classList.remove('hidden');
    drawCropCanvas();
  };
  img.src = src;
}

function closePhotoCropper() {
  cropModal?.classList.add('hidden');
  cropState.img = null;
}

cropStage?.addEventListener('pointerdown', (e) => {
  if (!cropState.img) return;
  cropState.dragging = true;
  cropState.lastX = e.clientX;
  cropState.lastY = e.clientY;
  cropStage.setPointerCapture?.(e.pointerId);
});

cropStage?.addEventListener('pointermove', (e) => {
  if (!cropState.dragging || !cropCanvas || !cropStage) return;
  const rect = cropStage.getBoundingClientRect();
  const ratio = cropCanvas.width / (rect.width || 280);
  cropState.offsetX += (e.clientX - cropState.lastX) * ratio;
  cropState.offsetY += (e.clientY - cropState.lastY) * ratio;
  cropState.lastX = e.clientX;
  cropState.lastY = e.clientY;
  drawCropCanvas();
});

const stopCropDrag = () => {
  cropState.dragging = false;
};
cropStage?.addEventListener('pointerup', stopCropDrag);
cropStage?.addEventListener('pointercancel', stopCropDrag);

cropStage?.addEventListener(
  'wheel',
  (e) => {
    if (!cropState.img) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    setCropZoom(cropState.zoom + delta);
  },
  { passive: false }
);

cropZoomRange?.addEventListener('input', (e) => {
  setCropZoom(parseFloat(e.target.value));
});
document.getElementById('crop-zoom-in')?.addEventListener('click', () => setCropZoom(cropState.zoom + 0.1));
document.getElementById('crop-zoom-out')?.addEventListener('click', () => setCropZoom(cropState.zoom - 0.1));
document.getElementById('crop-fit-cover')?.addEventListener('click', () => {
  cropState.offsetX = 0;
  cropState.offsetY = 0;
  setCropZoom(1);
});
document.getElementById('crop-fit-contain')?.addEventListener('click', () => {
  cropState.offsetX = 0;
  cropState.offsetY = 0;
  const containZoom = cropState.baseContainScale / (cropState.baseCoverScale || 1);
  setCropZoom(containZoom);
});
document.getElementById('crop-center-btn')?.addEventListener('click', () => {
  cropState.offsetX = 0;
  cropState.offsetY = 0;
  drawCropCanvas();
});
document.getElementById('crop-close-btn')?.addEventListener('click', closePhotoCropper);
document.getElementById('crop-cancel-btn')?.addEventListener('click', closePhotoCropper);

document.getElementById('crop-save-btn')?.addEventListener('click', async () => {
  if (!cropCanvas || !cropState.memberId) return;
  const btn = document.getElementById('crop-save-btn');
  btn.disabled = true;
  try {
    const photoUrl = cropCanvas.toDataURL('image/jpeg', 0.88);
    await api(`/api/admin/commission/${cropState.memberId}`, {
      method: 'PUT',
      body: JSON.stringify({
        nome: cropState.nome,
        cargo: cropState.cargo,
        photo_url: photoUrl,
      }),
    });
    closePhotoCropper();
    loadDashboard();
  } finally {
    btn.disabled = false;
  }
});

function renderAdminCommission(items) {
  const count = document.getElementById('admin-commission-count');
  const box = document.getElementById('admin-commission-list');
  if (!box) return;
  if (count) count.textContent = String(items.length);

  box.innerHTML = items
    .map(
      (m) => `
      <div class="admin-row" style="align-items:center;">
        <div style="display:flex;align-items:center;gap:12px;flex:1;min-width:200px;">
          ${
            m.photo_url
              ? `<img src="${esc(m.photo_url)}" alt="${esc(m.nome)}" style="width:44px;height:44px;border-radius:10px;object-fit:cover;border:1.5px solid var(--gold);" />`
              : `<div style="width:44px;height:44px;border-radius:10px;background:#17448e;display:grid;place-items:center;font-weight:700;color:var(--gold-light);border:1.5px solid var(--gold);">FOTO</div>`
          }
          <div>
            <strong>${esc(m.nome)}</strong>
            <div class="muted-small">${esc(m.cargo)}</div>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          ${
            m.photo_url
              ? `<button type="button" class="btn btn-sm btn-ghost-sm" data-adjust-comm="${m.id}">Ajustar Foto</button>`
              : ''
          }
          <label class="btn btn-sm btn-gold" style="cursor:pointer;">
            ${m.photo_url ? 'Trocar Foto' : 'Enviar Foto'}
            <input type="file" accept="image/*" style="display:none;" data-upload-comm="${m.id}" data-nome="${esc(m.nome)}" data-cargo="${esc(m.cargo)}" />
          </label>
          <button type="button" class="btn btn-sm btn-danger" data-del-comm="${m.id}">Remover</button>
        </div>
      </div>
    `
    )
    .join('');

  box.querySelectorAll('[data-adjust-comm]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const member = items.find((x) => String(x.id) === String(btn.dataset.adjustComm));
      if (!member || !member.photo_url) return;
      openPhotoCropper({
        memberId: member.id,
        nome: member.nome,
        cargo: member.cargo,
        src: member.photo_url,
      });
    });
  });

  box.querySelectorAll('[data-upload-comm]').forEach((input) => {
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) return;
      const src = await readFileAsDataUrl(file);
      input.value = '';
      openPhotoCropper({
        memberId: input.dataset.uploadComm,
        nome: input.dataset.nome,
        cargo: input.dataset.cargo,
        src,
      });
    });
  });

  box.querySelectorAll('[data-del-comm]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await api(`/api/admin/commission/${btn.dataset.delComm}`, { method: 'DELETE' });
      loadDashboard();
    });
  });
}

async function checkSession() {
  try {
    await api('/api/admin/me');
    loginSection.classList.add('hidden');
    dashSection.classList.remove('hidden');
    logoutBtn.classList.remove('hidden');
    refreshBtn?.classList.remove('hidden');
    await loadDashboard();
  } catch {
    loginSection.classList.remove('hidden');
    dashSection.classList.add('hidden');
    logoutBtn.classList.add('hidden');
    refreshBtn?.classList.add('hidden');
  }
}

document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
  btn.addEventListener('click', () => switchAdminTab(btn.dataset.adminTab));
});

document.querySelectorAll('[data-jump-tab]').forEach((btn) => {
  btn.addEventListener('click', () => switchAdminTab(btn.dataset.jumpTab));
});

refreshBtn?.addEventListener('click', () => loadDashboard());

document.getElementById('termo-search')?.addEventListener('input', renderGameModeration);
document.getElementById('arcade-search')?.addEventListener('input', renderGameModeration);
document.getElementById('story-search')?.addEventListener('input', renderGameModeration);
document.getElementById('profiles-search')?.addEventListener('input', () => renderAdminProfiles(adminCache.profiles));
document.getElementById('students-search')?.addEventListener('input', () => renderAdminStudents(adminCache.students));

document.querySelectorAll('[data-prof-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    adminCache.profileFilter = btn.dataset.profFilter;
    document.querySelectorAll('[data-prof-filter]').forEach((b) => b.classList.toggle('active', b === btn));
    renderAdminProfiles(adminCache.profiles);
  });
});

document.getElementById('approve-all-profiles-btn')?.addEventListener('click', async () => {
  await api('/api/admin/profiles/approve-all', { method: 'POST' });
  loadDashboard();
});

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errEl = document.getElementById('login-error');
  errEl.classList.add('hidden');
  try {
    await api('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({
        username: document.getElementById('login-user').value,
        password: document.getElementById('login-pass').value,
      }),
    });
    checkSession();
  } catch (err) {
    errEl.textContent = err.message;
    errEl.classList.remove('hidden');
  }
});

logoutBtn.addEventListener('click', async () => {
  await api('/api/admin/logout', { method: 'POST' });
  checkSession();
});

document.getElementById('settings-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = document.getElementById('settings-msg');
  msg.className = 'hidden';
  const settings = {};
  SETTING_KEYS.forEach((k) => {
    settings[k] = document.getElementById(`set-${k}`).value;
  });
  await api('/api/admin/settings', {
    method: 'PUT',
    body: JSON.stringify({ settings }),
  });
  msg.textContent = 'Textos e links salvos com sucesso!';
  msg.className = 'alert-ok';
});

document.getElementById('faq-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  await api('/api/admin/faq', {
    method: 'POST',
    body: JSON.stringify({
      question: document.getElementById('faq-q').value,
      answer: document.getElementById('faq-a').value,
      sort_order: 99,
    }),
  });
  e.target.reset();
  loadDashboard();
});

document.getElementById('student-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  await api('/api/admin/students', {
    method: 'POST',
    body: JSON.stringify({
      nome: document.getElementById('stu-nome').value,
      inscricao: document.getElementById('stu-insc').value,
      cota: document.getElementById('stu-cota').value,
      colocacao: document.getElementById('stu-pos').value,
    }),
  });
  e.target.reset();
  loadDashboard();
});

document.getElementById('commission-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  await api('/api/admin/commission', {
    method: 'POST',
    body: JSON.stringify({
      nome: document.getElementById('comm-nome').value,
      cargo: document.getElementById('comm-cargo').value,
      photo_url: '',
      sort_order: 99,
    }),
  });
  e.target.reset();
  loadDashboard();
});

checkSession();
