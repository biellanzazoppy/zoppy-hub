module.exports = {
  name: 'Tray',
  version: 'API v1',
  badge: 'REST API',

  authFields: [
    { key: 'storeId',        label: 'API Address',      type: 'text',     placeholder: 'https://loja.commercesuite.com.br/web_api' },
    { key: 'accessToken',    label: 'Access Token',      type: 'password', placeholder: 'preenchido automaticamente ou cole aqui' },
    { key: 'refreshToken',   label: 'Refresh Token',     type: 'text',     placeholder: 'salvo após gerar o token', optional: true },
    { key: 'consumerKey',    label: 'Consumer Key',      type: 'text',     placeholder: 'chave do app Tray', optional: true },
    { key: 'consumerSecret', label: 'Consumer Secret',   type: 'password', placeholder: 'secret do app Tray', optional: true },
    { key: 'code',           label: 'Code (uso único)',  type: 'text',     placeholder: 'obtido no painel da loja', optional: true },
  ],

  authActions: [
    {
      label: 'Gerar token',
      key: 'generate',
      requires: ['storeId', 'consumerKey', 'consumerSecret', 'code'],
    },
    {
      label: 'Renovar token',
      key: 'refresh',
      requires: ['storeId', 'refreshToken'],
    },
  ],

  proxy: {
    // Na Tray o access_token vai na query string, não no header
    buildUrl: ({ storeId, endpoint, accessToken }) =>
      `${storeId.replace(/\/$/, '')}${endpoint}?access_token=${accessToken}`,

    buildHeaders: () => ({
      'Content-Type': 'application/json',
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
        { key: 'status_id',        label: 'Status ID',          type: 'text', placeholder: '4=aguardando, 6=aprovado, 9=entregue, 13=cancelado' },
        { key: 'customer_id',      label: 'ID do cliente',      type: 'text', placeholder: '' },
        { key: 'payment_method_id',label: 'ID pagamento',       type: 'text', placeholder: '' },
        { key: 'date_from',        label: 'Criado após',        type: 'date' },
        { key: 'date_to',          label: 'Criado antes de',    type: 'date' },
        { key: 'updated_from',     label: 'Atualizado após',    type: 'date' },
        { key: 'updated_to',       label: 'Atualizado antes de',type: 'date' },
        { key: 'sort',             label: 'Ordenar por',        type: 'text', placeholder: 'id ou date' },
        { key: 'limit',            label: 'Por página',         type: 'text', placeholder: '30 (máx 50)' },
        { key: 'page',             label: 'Página',             type: 'text', placeholder: '1' },
      ],
    },
    {
      group: 'Pedidos',
      method: 'GET',
      path: '/orders/:id',
      desc: 'Dados básicos do pedido',
      filters: [
        { key: ':id', label: 'ID do pedido *', type: 'text', placeholder: 'ID do pedido', required: true },
      ],
    },
    {
      group: 'Pedidos',
      method: 'GET',
      path: '/orders/:id/complete',
      desc: 'Dados completos do pedido',
      filters: [
        { key: ':id', label: 'ID do pedido *', type: 'text', placeholder: 'ID do pedido', required: true },
      ],
    },

    // CUPONS
    {
      group: 'Cupons',
      method: 'GET',
      path: '/coupons',
      desc: 'Listar cupons',
      filters: [
        { key: 'status', label: 'Status',     type: 'select', options: ['', '1', '0'] },
        { key: 'type',   label: 'Tipo',       type: 'select', options: ['', 'value', 'percent', 'free_shipping'] },
        { key: 'code',   label: 'Código',     type: 'text', placeholder: 'busca exata pelo código' },
        { key: 'limit',  label: 'Por página', type: 'text', placeholder: '30 (máx 50)' },
        { key: 'page',   label: 'Página',     type: 'text', placeholder: '1' },
      ],
    },
    {
      group: 'Cupons',
      method: 'GET',
      path: '/coupons/:id',
      desc: 'Dados do cupom',
      filters: [
        { key: ':id', label: 'ID do cupom *', type: 'text', placeholder: 'ID do cupom', required: true },
      ],
    },
    {
      group: 'Cupons',
      method: 'GET',
      path: '/coupons/:id/customers',
      desc: 'Clientes do cupom',
      filters: [
        { key: ':id', label: 'ID do cupom *', type: 'text', placeholder: 'ID do cupom', required: true },
      ],
    },
    {
      group: 'Cupons',
      method: 'GET',
      path: '/coupons/:id/products',
      desc: 'Produtos do cupom',
      filters: [
        { key: ':id', label: 'ID do cupom *', type: 'text', placeholder: 'ID do cupom', required: true },
      ],
    },
    {
      group: 'Cupons',
      method: 'GET',
      path: '/coupons/:id/categories',
      desc: 'Categorias do cupom',
      filters: [
        { key: ':id', label: 'ID do cupom *', type: 'text', placeholder: 'ID do cupom', required: true },
      ],
    },
    {
      group: 'Cupons',
      method: 'GET',
      path: '/coupons/:id/brands',
      desc: 'Marcas do cupom',
      filters: [
        { key: ':id', label: 'ID do cupom *', type: 'text', placeholder: 'ID do cupom', required: true },
      ],
    },

    // CARRINHO ABANDONADO
    {
      group: 'Carrinho Abandonado',
      method: 'GET',
      path: '/carts',
      desc: 'Listar carrinhos abandonados',
      filters: [
        { key: 'customer_id',  label: 'ID do cliente',       type: 'text', placeholder: 'null = visitantes anônimos' },
        { key: 'date_from',    label: 'Criado após',         type: 'date' },
        { key: 'date_to',      label: 'Criado antes de',     type: 'date' },
        { key: 'modified_from',label: 'Atualizado após',     type: 'date' },
        { key: 'modified_to',  label: 'Atualizado antes de', type: 'date' },
        { key: 'sort',         label: 'Ordenar por',         type: 'select', options: ['', 'id', 'date', 'modified'] },
        { key: 'limit',        label: 'Por página',          type: 'text', placeholder: '30 (máx 50)' },
        { key: 'page',         label: 'Página',              type: 'text', placeholder: '1' },
      ],
    },
    {
      group: 'Carrinho Abandonado',
      method: 'GET',
      path: '/carts/:id',
      desc: 'Consultar carrinho por ID',
      filters: [
        { key: ':id', label: 'ID do carrinho *', type: 'text', placeholder: 'ID do carrinho', required: true },
      ],
    },
    {
      group: 'Carrinho Abandonado',
      method: 'GET',
      path: '/carts/:id/complete',
      desc: 'Carrinho completo (produtos + cliente)',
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
        { key: 'name',         label: 'Nome',                type: 'text', placeholder: 'busca parcial' },
        { key: 'email',        label: 'E-mail',              type: 'text', placeholder: '' },
        { key: 'cpf',          label: 'CPF',                 type: 'text', placeholder: '' },
        { key: 'phone',        label: 'Telefone',            type: 'text', placeholder: '' },
        { key: 'date_from',    label: 'Criado após',         type: 'date' },
        { key: 'date_to',      label: 'Criado antes de',     type: 'date' },
        { key: 'modified_from',label: 'Atualizado após',     type: 'date' },
        { key: 'modified_to',  label: 'Atualizado antes de', type: 'date' },
        { key: 'sort',         label: 'Ordenar por',         type: 'select', options: ['', 'id', 'name', 'date', 'modified'] },
        { key: 'limit',        label: 'Por página',          type: 'text', placeholder: '30 (máx 50)' },
        { key: 'page',         label: 'Página',              type: 'text', placeholder: '1' },
      ],
    },
    {
      group: 'Clientes',
      method: 'GET',
      path: '/customers/:id',
      desc: 'Dados do cliente',
      filters: [
        { key: ':id', label: 'ID do cliente *', type: 'text', placeholder: 'ID do cliente', required: true },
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

    // PRODUTOS
    {
      group: 'Produtos',
      method: 'GET',
      path: '/products',
      desc: 'Listar produtos',
      filters: [
        { key: 'name',  label: 'Nome',       type: 'text', placeholder: 'nome do produto' },
        { key: 'limit', label: 'Por página', type: 'text', placeholder: '30 (máx 50)' },
        { key: 'page',  label: 'Página',     type: 'text', placeholder: '1' },
      ],
    },
  ],
};
