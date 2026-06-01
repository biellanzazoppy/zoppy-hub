module.exports = {
  name: 'Yampi',
  version: 'API v2',
  badge: 'REST API',

  authFields: [
    { key: 'storeId',       label: 'Merchant Alias',  type: 'text',     placeholder: 'minha-loja' },
    { key: 'accessToken',   label: 'User Token',       type: 'password', placeholder: 'user-token do painel' },
    { key: 'userSecretKey', label: 'User Secret Key',  type: 'password', placeholder: 'user-secret-key do painel' },
  ],

  proxy: {
    buildUrl: ({ storeId, endpoint }) =>
      `https://api.dooki.com.br/v2/${storeId}${endpoint}`,

    buildHeaders: ({ accessToken, userSecretKey }) => ({
      'Content-Type':    'application/json',
      'User-Token':      accessToken,
      'User-Secret-Key': userSecretKey,
    }),
  },

  routes: [
    // PEDIDOS
    {
      group: 'Pedidos',
      method: 'GET',
      path: '/orders',
      desc: 'Listar pedidos',
      filters: [
        { key: 'date',              label: 'Filtro de data',      type: 'text',   placeholder: 'created_at:2025-01-01|2025-12-31' },
        { key: 'payment_method[]',  label: 'Forma de pagamento',  type: 'select', options: ['', 'pix', 'billet', 'credit_card', 'deposit'] },
        { key: 'number',            label: 'Número do pedido',    type: 'text',   placeholder: '' },
        { key: 'customer_document', label: 'CPF / CNPJ',          type: 'text',   placeholder: '' },
        { key: 'channel',           label: 'Canal',               type: 'select', options: ['', 'store', 'payment_retry'] },
        { key: 'include',           label: 'Includes',            type: 'text',   placeholder: 'customer,items,status,transactions' },
        { key: 'limit',             label: 'Por página',          type: 'text',   placeholder: '10 (máx 100)' },
        { key: 'page',              label: 'Página',              type: 'text',   placeholder: '1' },
        { key: 'skipCache',         label: 'Ignorar cache',       type: 'select', options: ['', 'true'] },
      ],
    },
    {
      group: 'Pedidos',
      method: 'GET',
      path: '/orders/:id',
      desc: 'Visualizar pedido por ID',
      filters: [
        { key: ':id',     label: 'ID do pedido *', type: 'text', placeholder: 'ID do pedido', required: true },
        { key: 'include', label: 'Includes',       type: 'text', placeholder: 'customer,items,status,shipping_address,transactions' },
      ],
    },
    {
      group: 'Pedidos',
      method: 'GET',
      path: '/orders/:id/items',
      desc: 'Produtos do pedido',
      filters: [
        { key: ':id', label: 'ID do pedido *', type: 'text', placeholder: 'ID do pedido', required: true },
      ],
    },
    {
      group: 'Pedidos',
      method: 'GET',
      path: '/orders/:id/statuses',
      desc: 'Histórico de status',
      filters: [
        { key: ':id', label: 'ID do pedido *', type: 'text', placeholder: 'ID do pedido', required: true },
      ],
    },
    {
      group: 'Pedidos',
      method: 'GET',
      path: '/orders/:id/transactions',
      desc: 'Transações do pedido',
      filters: [
        { key: ':id', label: 'ID do pedido *', type: 'text', placeholder: 'ID do pedido', required: true },
      ],
    },

    // CUPONS
    {
      group: 'Cupons',
      method: 'GET',
      path: '/pricing/promocodes',
      desc: 'Listar cupons',
      filters: [
        { key: 'status',  label: 'Status',          type: 'select', options: ['', 'true', 'false'] },
        { key: 'expired', label: 'Expirados',        type: 'select', options: ['', 'true', 'false'] },
        { key: 'q',       label: 'Busca',            type: 'text',   placeholder: 'código ou descrição' },
        { key: 'code',    label: 'Código exato',     type: 'text',   placeholder: '' },
        { key: 'rules[]', label: 'Regra',            type: 'select', options: ['', 'abandoned_cart', 'once_per_customer', 'newsletter', 'cart_default', 'accumulate'] },
        { key: 'include', label: 'Includes',         type: 'text',   placeholder: 'customer,products,payments' },
        { key: 'limit',   label: 'Por página',       type: 'text',   placeholder: '10' },
        { key: 'page',    label: 'Página',           type: 'text',   placeholder: '1' },
      ],
    },
    {
      group: 'Cupons',
      method: 'GET',
      path: '/pricing/promocodes/:id',
      desc: 'Visualizar cupom por ID',
      filters: [
        { key: ':id',     label: 'ID do cupom *', type: 'text', placeholder: 'ID do cupom', required: true },
        { key: 'include', label: 'Includes',      type: 'text', placeholder: 'customer,products,payments' },
      ],
    },
    {
      group: 'Cupons',
      method: 'GET',
      path: '/pricing/promocodes/:id/customers',
      desc: 'Clientes que usaram o cupom',
      filters: [
        { key: ':id', label: 'ID do cupom *', type: 'text', placeholder: 'ID do cupom', required: true },
      ],
    },

    // CARRINHO ABANDONADO
    {
      group: 'Carrinho Abandonado',
      method: 'GET',
      path: '/checkout/carts',
      desc: 'Listar carrinhos abandonados',
      filters: [
        { key: 'date',             label: 'Filtro de data',      type: 'text',   placeholder: 'created_at:2026-01-01|2026-01-31' },
        { key: 'q',                label: 'Busca',               type: 'text',   placeholder: 'nome, e-mail ou telefone' },
        { key: 'status',           label: 'Status',              type: 'select', options: ['', 'payment_refused', 'no_transaction'] },
        { key: 'has_transactions', label: 'Tem transações',      type: 'select', options: ['', 'true', 'false'] },
        { key: 'customersData',    label: 'Com cliente id.',     type: 'select', options: ['', 'true'] },
        { key: 'include',          label: 'Includes',            type: 'text',   placeholder: 'customer,items,spreadsheet,whatsapp' },
        { key: 'limit',            label: 'Por página',          type: 'text',   placeholder: '10' },
        { key: 'scroll_id',        label: 'Cursor (scroll_id)',  type: 'text',   placeholder: 'para paginação de grandes volumes' },
      ],
    },
    {
      group: 'Carrinho Abandonado',
      method: 'GET',
      path: '/checkout/carts/:id',
      desc: 'Visualizar carrinho por ID',
      filters: [
        { key: ':id',     label: 'ID do carrinho *', type: 'text', placeholder: 'ID do carrinho', required: true },
        { key: 'include', label: 'Includes',         type: 'text', placeholder: 'customer,items,payment,spreadsheet' },
      ],
    },
    {
      group: 'Carrinho Abandonado',
      method: 'GET',
      path: '/checkout/carts/:id/transactions',
      desc: 'Transações do carrinho',
      filters: [
        { key: ':id', label: 'ID do carrinho *', type: 'text', placeholder: 'ID do carrinho', required: true },
      ],
    },

    // CLIENTES
    {
      group: 'Clientes',
      method: 'GET',
      path: '/customers',
      desc: 'Listar clientes',
      filters: [
        { key: 'active',       label: 'Ativo',             type: 'select', options: ['', '1', '0'] },
        { key: 'total_orders', label: 'Nº de pedidos',     type: 'text',   placeholder: '' },
        { key: 'bought_at',    label: 'Período de compra', type: 'text',   placeholder: 'bought_at:2025-01-01|2025-12-31' },
        { key: 'include',      label: 'Includes',          type: 'text',   placeholder: 'stats,addresses,cluster,spreadsheet' },
        { key: 'limit',        label: 'Por página',        type: 'text',   placeholder: '10' },
        { key: 'scroll_id',    label: 'Cursor (scroll_id)',type: 'text',   placeholder: 'para paginação de grandes volumes' },
      ],
    },
    {
      group: 'Clientes',
      method: 'GET',
      path: '/customers/:id',
      desc: 'Visualizar cliente',
      filters: [
        { key: ':id',     label: 'ID do cliente *', type: 'text', placeholder: 'ID do cliente', required: true },
        { key: 'include', label: 'Includes',        type: 'text', placeholder: 'stats,addresses,cluster' },
      ],
    },
    {
      group: 'Clientes',
      method: 'GET',
      path: '/customers/:id/addresses',
      desc: 'Endereços do cliente',
      filters: [
        { key: ':id', label: 'ID do cliente *', type: 'text', placeholder: 'ID do cliente', required: true },
      ],
    },
    {
      group: 'Clientes',
      method: 'GET',
      path: '/customers/:id/carts',
      desc: 'Carrinhos abandonados do cliente',
      filters: [
        { key: ':id',     label: 'ID do cliente *', type: 'text', placeholder: 'ID do cliente', required: true },
        { key: 'include', label: 'Includes',        type: 'text', placeholder: 'items,payment,spreadsheet' },
      ],
    },
  ],
};
