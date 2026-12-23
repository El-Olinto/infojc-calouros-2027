const loginSection = document.getElementById('login-section');
const dashSection = document.getElementById('dash-section');
const logoutBtn = document.getElementById('logout-btn');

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

async function api(url, opts = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || 'Erro na requisição.');
  return data;
}

async function loadDashboard() {
  const data = await api('/api/admin/dashboard');

  SETTING_KEYS.forEach((k) => {
    const el = document.getElementById(`set-${k}`);
    if (el) el.value = data.settings[k] || '';
  });

  renderAdminFaq(data.faq || []);
  renderAdminProfiles(data.profiles || []);
  renderAdminStudents(data.students || []);
}

function renderAdminFaq(items) {
  const box = document.getElementById('admin-faq-list');
  box.innerHTML = items
    .map(
      (item) => `
      <div class="admin-row">
        <div style="flex:1;">
          <strong>${esc(item.question)}</strong>
          <p class="muted-small" style="margin-top:4px;">${esc(item.answer)}</p>
        </div>
        <button type="button" class="btn btn-sm btn-danger" data-del-faq="${item.id}">Excluir</button>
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
  const box = document.getElementById('admin-profiles-list');
  if (!items.length) {
    box.innerHTML = '<p class="muted-small">Nenhuma apresentação enviada pelos calouros ainda.</p>';
    return;
  }
  box.innerHTML = items
    .map(
      (p) => `
      <div class="admin-row">
        <div style="flex:1;">
          <strong>${esc(p.nome)}</strong> <span class="mono-mini">(${esc(p.personalidade || p.area_interesse)})</span>
          <p class="muted-small">${esc(p.cidade)} ${p.apelido ? '• ' + esc(p.apelido) : ''}</p>
          ${p.recado ? `<p class="muted-small" style="color:#fff;">“${esc(p.recado)}”</p>` : ''}
        </div>
        <div style="display:flex;gap:8px;">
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
  const count = document.getElementById('admin-students-count');
  const box = document.getElementById('admin-students-list');
  count.textContent = String(items.length);
  box.innerHTML = items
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

async function checkSession() {
  try {
    await api('/api/admin/me');
    loginSection.classList.add('hidden');
    dashSection.classList.remove('hidden');
    logoutBtn.classList.remove('hidden');
    await loadDashboard();
  } catch {
    loginSection.classList.remove('hidden');
    dashSection.classList.add('hidden');
    logoutBtn.classList.add('hidden');
  }
}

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
    await checkSession();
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

checkSession();
