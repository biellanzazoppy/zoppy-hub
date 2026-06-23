// ── Estado ────────────────────────────────────────────────────────────────────
let PROVIDERS      = {};
let currentProvider = null;
let currentRoute    = null;

// ── Init ──────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const res = await fetch('/api/providers');
    PROVIDERS = await res.json();
    renderProviderList();
    const firstProvider = Object.keys(PROVIDERS)[0];
    if (firstProvider) {
      const btn = document.querySelector(`[data-provider="${firstProvider}"]`);
      selectProvider(btn);
    }
  } catch (err) {
    showError(`Falha ao carregar configuração: ${err.message}`);
  }
});

function renderProviderList() {
  const list = document.getElementById('provider-list');
  list.innerHTML = '';

  Object.entries(PROVIDERS).forEach(([key, provider]) => {
    const initials = provider.name.replace(/[^A-Z]/g, '').slice(0, 2) ||
                     provider.name.slice(0, 2).toUpperCase();
    const btn = document.createElement('button');
    btn.className = 'provider-btn';
    btn.dataset.provider = key;
    btn.onclick = () => selectProvider(btn);
    btn.innerHTML = `<span class="provider-icon">${initials}</span>${provider.name}${provider.wip ? '<span class="provider-wip-badge">em breve</span>' : ''}`;
    list.appendChild(btn);
  });
}

function selectProvider(btn) {
  if (!btn) return;
  const provider = btn.dataset.provider;
  if (!PROVIDERS[provider]) return;
  document.querySelectorAll('.provider-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentProvider = provider;
  currentRoute = null;
  document.getElementById('topbar-title').textContent = PROVIDERS[provider].name;
  document.getElementById('topbar-badge').textContent = PROVIDERS[provider].badge;
  const subEl = document.getElementById('topbar-sub');
  if (subEl) subEl.textContent = PROVIDERS[provider].version || '';
  renderAuthFields(PROVIDERS[provider].authFields || [], PROVIDERS[provider].authActions);
  renderRoutes();
  clearResponse();
}

function renderAuthFields(fields, actions) {
  const container = document.getElementById('auth-fields');
  container.innerHTML = '';

  fields.forEach(f => {
    const wrap = document.createElement('div');
    wrap.className = 'field';
    const label = document.createElement('label');
    label.textContent = f.label + (f.optional ? '' : '');
    const input = document.createElement('input');
    input.id = `auth-${f.key}`;
    input.type = f.type === 'password' ? 'password' : 'text';
    input.placeholder = f.placeholder || '';
    if (f.optional) input.dataset.optional = '1';
    wrap.appendChild(label);
    wrap.appendChild(input);
    container.appendChild(wrap);
  });

  if (actions && actions.length) {
    const actionsWrap = document.createElement('div');
    actionsWrap.style.cssText = 'display:flex; gap:6px; margin-top:6px;';
    actions.forEach(action => {
      const btn = document.createElement('button');
      btn.dataset.authAction = action.key;
      btn.textContent = action.label;
      btn.style.cssText = 'flex:1; padding:6px 0; font-size:11px; font-family:var(--mono); background:var(--surface2); border:1px solid var(--border); border-radius:6px; color:var(--sub); cursor:pointer; transition:border-color .15s;';
      btn.onmouseenter = () => btn.style.borderColor = 'var(--accent)';
      btn.onmouseleave = () => btn.style.borderColor = 'var(--border)';
      btn.onclick = () => executeAuthAction(action);
      actionsWrap.appendChild(btn);
    });
    container.appendChild(actionsWrap);
  }
}

// ── Renderiza lista de rotas com grupos ───────────────────────────────────────
function renderRoutes() {
  const list = document.getElementById('route-list');
  list.innerHTML = '';

  const p = PROVIDERS[currentProvider];
  if (!p) return;

  const groups = {};
  p.routes.forEach((r, i) => {
    if (!groups[r.group]) groups[r.group] = [];
    groups[r.group].push({ ...r, index: i });
  });

  Object.keys(groups).forEach(group => {
    const label = document.createElement('div');
    label.style.cssText = 'font-size:9px; text-transform:uppercase; color:var(--muted); font-family:var(--mono); padding:8px 2px 4px; font-weight:500;';
    label.textContent = group;
    list.appendChild(label);

    groups[group].forEach(route => {
      const item = document.createElement('div');
      item.className = 'route-item';
      item.dataset.index = route.index;
      item.onclick = () => selectRoute(route.index, item);
      item.innerHTML = `
        <span class="method-tag method-${route.method.toLowerCase()}">${route.method}</span>
        <div style="display:flex; flex-direction:column; gap:1px; overflow:hidden;">
          <span class="route-desc">${route.desc}</span>
          <span class="route-path">${route.path.replace(/\.json$/, '')}</span>
        </div>`;
      list.appendChild(item);
    });
  });

  selectRoute(0, list.querySelector('.route-item'));
}

// ── Seleciona rota ────────────────────────────────────────────────────────────
function selectRoute(index, el) {
  document.querySelectorAll('.route-item').forEach(r => r.classList.remove('active'));
  if (el) el.classList.add('active');
  currentRoute = PROVIDERS[currentProvider].routes[index];
  renderFilters(currentRoute.filters || []);
  clearResponse();
}

// ── Renderiza filtros dinâmicos ────────────────────────────────────────────────
function renderFilters(filters) {
  const card = document.getElementById('filters-card');
  const grid = document.getElementById('filters-grid');
  grid.innerHTML = '';

  if (!filters.length) { card.style.display = 'none'; return; }
  card.style.display = 'block';

  filters.forEach(f => {
    const wrap = document.createElement('div');
    wrap.className = 'filter-chip';
    wrap.innerHTML = `<label>${f.label}</label>`;

    let input;
    if (f.type === 'select') {
      input = document.createElement('select');
      input.dataset.key = f.key;
      f.options.forEach(opt => {
        const o = document.createElement('option');
        o.value = opt; o.textContent = opt || '— qualquer —';
        input.appendChild(o);
      });
    } else if (f.type === 'datetime') {
      input = document.createElement('input');
      input.type = 'datetime-local';
      input.dataset.key = f.key;
      input.dataset.fieldtype = 'datetime';
    } else if (f.type === 'date') {
      input = document.createElement('input');
      input.type = 'date';
      input.dataset.key = f.key;
    } else {
      input = document.createElement('input');
      input.type = 'text';
      input.dataset.key = f.key;
      input.placeholder = f.placeholder || '';
    }

    wrap.appendChild(input);
    grid.appendChild(wrap);
  });
}

// ── Executa requisição ────────────────────────────────────────────────────────
async function runRequest() {
  const provider = PROVIDERS[currentProvider];
  const credentials = {};
  let missingAuth = false;

  (provider.authFields || []).forEach(f => {
    const val = document.getElementById(`auth-${f.key}`)?.value.trim();
    if (!val && !f.optional) missingAuth = true;
    else if (val) credentials[f.key] = val;
  });

  if (missingAuth) {
    showError('Preencha todos os campos de autenticação antes de executar.');
    return;
  }
  if (!currentRoute) { showError('Selecione uma rota.'); return; }

  const storeId     = credentials.storeId;
  const accessToken = credentials.accessToken;

  const params = {};
  let endpoint = currentRoute.path;
  let missingRequired = false;

  document.querySelectorAll('#filters-grid [data-key]').forEach(input => {
    const key = input.dataset.key;
    let val = input.value.trim();

    if (input.dataset.fieldtype === 'datetime' && val) {
      val = val.length === 16 ? val + ':00-03:00' : val + '-03:00';
    }

    if (key.startsWith(':')) {
      if (!val) { missingRequired = true; input.style.borderColor = 'var(--red)'; }
      else { input.style.borderColor = ''; endpoint = endpoint.replace(key, val); }
    } else if (val) {
      params[key] = val;
    }
  });

  if (missingRequired) { showError('Preencha os campos obrigatórios (marcados em vermelho).'); return; }

  const btn = document.getElementById('btn-run');
  btn.disabled = true;
  btn.textContent = '';
  const spinner = document.createElement('span');
  spinner.className = 'spinner';
  btn.appendChild(spinner);

  setResponseLoading();

  try {
    const res = await fetch(`/api/${currentProvider}/proxy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ storeId, accessToken, credentials, method: currentRoute.method, endpoint, params }),
    });

    const data = await res.json();
    renderResponse(data, currentRoute.method, endpoint);
  } catch (err) {
    showError(`Erro de rede: ${err.message}`);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Executar requisição ↗';
  }
}

// ── Renderiza resposta ────────────────────────────────────────────────────────
function renderResponse(result, method, endpoint) {
  const panel = document.getElementById('panel-right');

  const statusClass = result.status < 300 ? 'status-ok' : result.status < 500 ? 'status-warn' : 'status-err';
  const count     = result.rateHeaders?.['x-total-count'];
  const remaining = result.rateHeaders?.['x-rate-limit-remaining'];
  const limit     = result.rateHeaders?.['x-rate-limit-limit'];

  let rateBarHtml = '';
  if (remaining !== null && limit !== null) {
    const pct = Math.round((remaining / limit) * 100);
    const barColor = pct > 50 ? 'var(--green)' : pct > 20 ? 'var(--amber)' : 'var(--red)';
    rateBarHtml = `
      <div class="card">
        <div class="rate-bar-wrap">
          <div class="rate-bar-label">
            <span>rate limit bucket</span>
            <span>${remaining} / ${limit} restantes</span>
          </div>
          <div class="rate-bar-bg"><div class="rate-bar-fill" style="width:${pct}%; background:${barColor};"></div></div>
        </div>
      </div>`;
  }

  panel.innerHTML = `
    <div class="card">
      <div class="card-label">Resposta</div>
      <div class="response-meta">
        <span class="status-pill ${statusClass}">${result.status} ${result.statusText}</span>
        <span class="meta-tag">${result.elapsed}ms</span>
        <span class="meta-tag method-tag method-${method.toLowerCase()}">${method}</span>
        ${count ? `<span class="meta-tag">total: ${count}</span>` : ''}
      </div>
      <div class="url-display">${result.url}</div>
    </div>

    ${rateBarHtml}

    <div class="card" style="flex:1;">
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
        <div class="card-label" style="margin:0;">Response body</div>
        <button onclick="copyJson()" style="background:none; border:1px solid var(--border); border-radius:5px; color:var(--sub); font-family:var(--mono); font-size:10px; padding:3px 8px; cursor:pointer;">
          copiar JSON
        </button>
      </div>
      <div class="json-viewer" id="json-output">${syntaxHighlight(result.data)}</div>
    </div>`;
}

// ── Estados de UI ─────────────────────────────────────────────────────────────
function clearResponse() {
  document.getElementById('panel-right').innerHTML = `
    <div class="empty-state">
      <div class="empty-icon">◎</div>
      <div class="empty-text">Selecione uma rota e execute</div>
    </div>`;
}

function setResponseLoading() {
  document.getElementById('panel-right').innerHTML = `
    <div class="empty-state">
      <div class="spinner" style="width:28px; height:28px; border-width:3px;"></div>
      <div class="empty-text" style="margin-top:8px;">Executando requisição...</div>
    </div>`;
}

function showError(msg) {
  document.getElementById('panel-right').innerHTML = `
    <div class="card" style="border-color:rgba(239,68,68,.3); background:rgba(239,68,68,.04);">
      <div class="card-label" style="color:var(--red);">Erro</div>
      <div style="font-family:var(--mono); font-size:12px; color:var(--red);">${msg}</div>
    </div>`;
}

// ── Auth actions (ex: Tray token generation/refresh) ─────────────────────────
async function executeAuthAction(action) {
  const btn = document.querySelector(`[data-auth-action="${action.key}"]`);
  const originalText = btn.textContent;
  btn.disabled = true;
  btn.textContent = '';
  const spinner = document.createElement('span');
  spinner.className = 'spinner';
  btn.appendChild(spinner);

  const payload = { action: action.key };
  const missing = [];
  action.requires.forEach(key => {
    const val = document.getElementById(`auth-${key}`)?.value.trim() || '';
    payload[key] = val;
    if (!val) missing.push(key);
  });

  if (missing.length) {
    btn.disabled = false;
    btn.textContent = originalText;
    showError(`Preencha os campos: ${missing.join(', ')}`);
    return;
  }

  try {
    const res = await fetch('/api/tray/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (data.access_token) {
      const atEl = document.getElementById('auth-accessToken');
      if (atEl) atEl.value = data.access_token;
      const rtEl = document.getElementById('auth-refreshToken');
      if (rtEl && data.refresh_token) rtEl.value = data.refresh_token;
      btn.textContent = originalText + ' ✓';
      setTimeout(() => { btn.textContent = originalText; }, 2500);
    } else {
      const msg = data.message || data.error || JSON.stringify(data);
      showError(`Tray auth: ${msg}`);
      btn.textContent = originalText;
    }
  } catch (err) {
    showError(`Erro: ${err.message}`);
    btn.textContent = originalText;
  } finally {
    btn.disabled = false;
  }
}

// ── Syntax highlight JSON ─────────────────────────────────────────────────────
function syntaxHighlight(json) {
  if (typeof json !== 'string') json = JSON.stringify(json, null, 2);
  return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, match => {
    let cls = 'json-number';
    if (/^"/.test(match)) {
      cls = /:$/.test(match) ? 'json-key' : 'json-string';
    } else if (/true|false/.test(match)) {
      cls = 'json-bool';
    } else if (/null/.test(match)) {
      cls = 'json-null';
    }
    return `<span class="${cls}">${match}</span>`;
  });
}

// ── Copiar JSON ───────────────────────────────────────────────────────────────
function copyJson() {
  const el = document.getElementById('json-output');
  if (!el) return;
  navigator.clipboard.writeText(el.innerText).then(() => {
    const btn = event.target;
    btn.textContent = 'copiado ✓';
    setTimeout(() => btn.textContent = 'copiar JSON', 1500);
  });
}
