# Zoppy Integration Hub

Hub de integração para consultar APIs de múltiplos providers de e-commerce via interface web.

**Providers suportados:** Shopify, Nuvemshop, Bling, Tiny, Tray, Yampi, Magazord, UAPPI, VNDA

---

## Pré-requisitos

- [Node.js](https://nodejs.org/) v18 ou superior

---

## Como rodar localmente

**1. Clone o repositório**

```bash
git clone https://github.com/biellanzazoppy/zoppy-hub.git
cd zoppy-hub
```

**2. Instale as dependências**

```bash
npm install
```

**3. Inicie o servidor**

```bash
node server.js
```

**4. Acesse no navegador**

```
http://localhost:3131
```

---

## Estrutura do projeto

```
zoppy-hub/
├── config/
│   └── providers/       # Configuração de cada provider (URLs, headers, rate limits)
├── public/
│   ├── index.html
│   ├── css/style.css
│   └── js/app.js
├── server.js            # Servidor Express + proxy genérico
└── package.json
```

---

## Variáveis de ambiente

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `PORT`   | `3131` | Porta em que o servidor sobe |

Para usar uma porta diferente:

```bash
PORT=8080 node server.js
```
