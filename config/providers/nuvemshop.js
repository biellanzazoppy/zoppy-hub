module.exports = {
  name: 'Nuvemshop',
  version: 'API v2025-03',
  badge: 'REST API',

  authFields: [
    { key: 'storeId',     label: 'store_id',     type: 'text',     placeholder: 'ex: 2093261' },
    { key: 'accessToken', label: 'access_token',  type: 'password', placeholder: '88a2fdd17e10...' },
  ],

  proxy: {
    buildUrl: ({ storeId, endpoint }) =>
      `https://api.nuvemshop.com.br/2025-03/${storeId}${endpoint}`,

    buildHeaders: ({ accessToken }) => ({
      'Authentication': `bearer ${accessToken}`,
      'User-Agent':     'Zoppy Integration Hub (gabriel.lanza@zoppy.com.br)',
      'Content-Type':   'application/json',
    }),

    parseRateHeaders: (headers) => ({
      'x-rate-limit-limit':     headers.get('x-rate-limit-limit'),
      'x-rate-limit-remaining': headers.get('x-rate-limit-remaining'),
      'x-rate-limit-reset':     headers.get('x-rate-limit-reset'),
      'x-total-count':          headers.get('x-total-count'),
    }),
  },

  routes: [
    // PEDIDOS
    {
      group: 'Pedidos',
      method: 'GET',
      path: '/orders',
      desc: 'Listar todos os pedidos',
      filters: [
        { key: 'created_at_min', label: 'Data início',      type: 'datetime' },
        { key: 'created_at_max', label: 'Data fim',         type: 'datetime' },
        { key: 'customer_ids',   label: 'IDs dos clientes', type: 'text', placeholder: 'ids separados por vírgula' },
        { key: 'q',              label: 'Busca',            type: 'text', placeholder: 'nº pedido, nome ou email' },
        { key: 'page',           label: 'Página',           type: 'text', placeholder: '1' },
        { key: 'per_page',       label: 'Por página',       type: 'text', placeholder: '30 (máx 200)' },
        { key: 'fields',         label: 'Campos',           type: 'text', placeholder: 'id,number,total,...' },
      ],
    },
    {
      group: 'Pedidos',
      method: 'GET',
      path: '/orders/:id',
      desc: 'Buscar pedido por ID',
      filters: [
        { key: ':id',        label: 'ID do pedido *', type: 'text', placeholder: 'ID do pedido', required: true },
        { key: 'fields',     label: 'Campos',         type: 'text', placeholder: 'id,number,total,...' },
        { key: 'aggregates', label: 'Agregados',      type: 'select', options: ['', 'fulfillment_orders'] },
      ],
    },
    {
      group: 'Pedidos',
      method: 'GET',
      path: '/orders/:id/history/values',
      desc: 'Histórico de valores do pedido',
      filters: [
        { key: ':id', label: 'ID do pedido *', type: 'text', placeholder: 'ID do pedido', required: true },
      ],
    },

    // CUPONS
    {
      group: 'Cupons',
      method: 'GET',
      path: '/coupons',
      desc: 'Listar todos os cupons',
      filters: [
        { key: 'valid',             label: 'Válido',           type: 'select', options: ['', 'true', 'false'] },
        { key: 'status',            label: 'Status',           type: 'select', options: ['', 'activated', 'deactivated'] },
        { key: 'discount_type',     label: 'Tipo de desconto', type: 'select', options: ['', 'percentage', 'absolute', 'shipping'] },
        { key: 'includes_shipping', label: 'Inclui frete',     type: 'select', options: ['', 'true', 'false'] },
        { key: 'q',                 label: 'Busca',            type: 'text', placeholder: 'código do cupom' },
        { key: 'min_start_date',    label: 'Data início',      type: 'date' },
        { key: 'max_end_date',      label: 'Data fim',         type: 'date' },
        { key: 'page',              label: 'Página',           type: 'text', placeholder: '1' },
        { key: 'per_page',          label: 'Por página',       type: 'text', placeholder: '30' },
        { key: 'fields',            label: 'Campos',           type: 'text', placeholder: 'id,code,type,...' },
      ],
    },
    {
      group: 'Cupons',
      method: 'GET',
      path: '/coupons/:id',
      desc: 'Buscar cupom por ID',
      filters: [
        { key: ':id', label: 'ID do cupom *', type: 'text', placeholder: 'ID do cupom', required: true },
      ],
    },

    // CARRINHO ABANDONADO
    {
      group: 'Carrinho Abandonado',
      method: 'GET',
      path: '/checkouts',
      desc: 'Listar carrinhos abandonados',
      filters: [
        { key: 'since_id',       label: 'Desde o ID',      type: 'text', placeholder: '' },
        { key: 'created_at_max', label: 'Criado antes de', type: 'datetime' },
        { key: 'page',           label: 'Página',          type: 'text', placeholder: '1' },
        { key: 'per_page',       label: 'Por página',      type: 'text', placeholder: '30' },
        { key: 'fields',         label: 'Campos',          type: 'text', placeholder: 'id,contact_email,...' },
      ],
    },
    {
      group: 'Carrinho Abandonado',
      method: 'GET',
      path: '/checkouts/:id',
      desc: 'Buscar carrinho por ID',
      filters: [
        { key: ':id', label: 'ID do carrinho *', type: 'text', placeholder: 'ID do checkout', required: true },
      ],
    },

    // CLIENTES
    {
      group: 'Clientes',
      method: 'GET',
      path: '/customers',
      desc: 'Listar todos os clientes',
      filters: [
        { key: 'since_id',       label: 'Desde o ID',  type: 'text', placeholder: '' },
        { key: 'q',              label: 'Busca',       type: 'text', placeholder: 'nome, email ou CPF' },
        { key: 'email',          label: 'Email exato', type: 'text', placeholder: 'cliente@email.com' },
        { key: 'created_at_min', label: 'Data início', type: 'datetime' },
        { key: 'created_at_max', label: 'Data fim',    type: 'datetime' },
        { key: 'page',           label: 'Página',      type: 'text', placeholder: '1' },
        { key: 'per_page',       label: 'Por página',  type: 'text', placeholder: '30' },
        { key: 'fields',         label: 'Campos',      type: 'text', placeholder: 'id,name,email,...' },
      ],
    },
    {
      group: 'Clientes',
      method: 'GET',
      path: '/customers/:id',
      desc: 'Buscar cliente por ID',
      filters: [
        { key: ':id',    label: 'ID do cliente *', type: 'text', placeholder: 'ID do cliente', required: true },
        { key: 'fields', label: 'Campos',          type: 'text', placeholder: 'id,name,email,...' },
      ],
    },
  ],
};
