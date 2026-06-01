const express = require('express');
const fetch = require('node-fetch');
const path = require('path');
const providers = require('./config/providers/index');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Envia apenas o que o frontend precisa — sem a chave proxy (tem funções)
app.get('/api/providers', (req, res) => {
  const payload = {};
  Object.entries(providers).forEach(([key, p]) => {
    const { proxy, ...rest } = p;
    payload[key] = rest;
  });
  res.json(payload);
});

// Proxy genérico — cada provider define sua própria URL e headers
app.post('/api/:provider/proxy', async (req, res) => {
  const { provider } = req.params;
  const config = providers[provider];

  if (!config?.proxy) {
    return res.status(404).json({ error: `Provider '${provider}' não encontrado.` });
  }

  const { storeId, accessToken, credentials = {}, method = 'GET', endpoint, params = {}, body } = req.body;

  if (!storeId || !accessToken || !endpoint) {
    return res.status(400).json({ error: 'storeId, accessToken e endpoint são obrigatórios.' });
  }

  const qs = Object.keys(params)
    .filter(k => params[k] !== '' && params[k] !== undefined)
    .map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
    .join('&');

  const baseUrl = config.proxy.buildUrl({ storeId, endpoint, accessToken });
  const url = qs ? `${baseUrl}?${qs}` : baseUrl;
  const headers = config.proxy.buildHeaders({ accessToken, ...credentials });

  const fetchOpts = { method, headers };
  if (body && method !== 'GET') fetchOpts.body = JSON.stringify(body);

  const start = Date.now();

  try {
    const response = await fetch(url, fetchOpts);
    const elapsed = Date.now() - start;

    const rateHeaders = config.proxy.parseRateHeaders
      ? config.proxy.parseRateHeaders(response.headers)
      : {
          'x-rate-limit-limit':     response.headers.get('x-rate-limit-limit'),
          'x-rate-limit-remaining': response.headers.get('x-rate-limit-remaining'),
          'x-rate-limit-reset':     response.headers.get('x-rate-limit-reset'),
          'x-total-count':          response.headers.get('x-total-count'),
        };

    const text = await response.text();
    let data;
    try { data = JSON.parse(text); } catch { data = text; }

    res.json({ status: response.status, statusText: response.statusText, url, method, elapsed, rateHeaders, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Geração e renovação de token Tray
app.post('/api/tray/auth', async (req, res) => {
  const { action, storeId, consumerKey, consumerSecret, code, refreshToken } = req.body;
  const base = (storeId || '').replace(/\/$/, '');

  if (!base) return res.status(400).json({ error: 'storeId (API Address) é obrigatório.' });

  try {
    let response;
    if (action === 'generate') {
      if (!consumerKey || !consumerSecret || !code)
        return res.status(400).json({ error: 'consumer_key, consumer_secret e code são obrigatórios.' });

      response = await fetch(`${base}/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ consumer_key: consumerKey, consumer_secret: consumerSecret, code }),
      });
    } else if (action === 'refresh') {
      if (!refreshToken)
        return res.status(400).json({ error: 'refresh_token é obrigatório.' });

      response = await fetch(`${base}/auth?refresh_token=${encodeURIComponent(refreshToken)}`);
    } else {
      return res.status(400).json({ error: 'action deve ser "generate" ou "refresh".' });
    }

    const text = await response.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { message: text }; }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3131;
app.listen(PORT, () => {
  console.log(`\n  Zoppy Integration Hub rodando em http://localhost:${PORT}\n`);
});
