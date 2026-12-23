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
  renderAdminCommission(data.commission || []);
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

function resizeImageToDataUrl(file, maxSize = 320) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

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

  box.querySelectorAll('[data-upload-comm]').forEach((input) => {
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) return;
      const photoUrl = await resizeImageToDataUrl(file, 320);
      await api(`/api/admin/commission/${input.dataset.uploadComm}`, {
        method: 'PUT',
        body: JSON.stringify({
          nome: input.dataset.nome,
          cargo: input.dataset.cargo,
          photo_url: photoUrl,
        }),
      });
      loadDashboard();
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
    await document.getElementById('commission-form')?.addEventListener('submit', async (e) => {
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
  } catch (err) {
    errEl.textContent = err.message;
    errEl.classList.remove('hidden');
  }
});

logoutBtn.addEventListener('click', async () => {
  await api('/api/admin/logout', { method: 'POST' });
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
