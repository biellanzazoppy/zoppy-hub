module.exports = {
  name: 'Shopify',
  version: 'API 2026-01',
  badge: 'REST API',

  authFields: [
    { key: 'storeId',     label: 'Shop (subdomínio)', type: 'text',     placeholder: 'minha-loja' },
    { key: 'accessToken', label: 'Access token',      type: 'password', placeholder: 'shpat_...' },
  ],

  proxy: {
    buildUrl: ({ storeId, endpoint }) =>
      `https://${storeId}.myshopify.com/admin/api/2026-01${endpoint}`,

    buildHeaders: ({ accessToken }) => ({
      'X-Shopify-Access-Token': accessToken,
      'Content-Type':           'application/json',
    }),

    // Shopify usa X-Shopify-Shop-Api-Call-Limit: "38/40" (usado/total)
    parseRateHeaders: (headers) => {
      const callLimit = headers.get('x-shopify-shop-api-call-limit');
      let limit = null, remaining = null;
      if (callLimit) {
        const [used, total] = callLimit.split('/').map(Number);
        limit     = total;
        remaining = total - used;
      }
      return {
        'x-rate-limit-limit':     limit     !== null ? String(limit)     : null,
        'x-rate-limit-remaining': remaining !== null ? String(remaining) : null,
        'x-rate-limit-reset':     headers.get('retry-after'),
        'x-total-count':          null,
        'link':                   headers.get('link'),
      };
    },
  },

  routes: [
    // PEDIDOS
    {
      group: 'Pedidos',
      method: 'GET',
      path: '/orders.json',
      desc: 'Listar todos os pedidos',
      filters: [
        { key: 'status',             label: 'Status',            type: 'select', options: ['any', 'open', 'closed', 'cancelled'] },
        { key: 'financial_status',   label: 'Status financeiro', type: 'select', options: ['', 'any', 'pending', 'authorized', 'paid', 'partially_paid', 'partially_refunded', 'refunded', 'voided'] },
        { key: 'fulfillment_status', label: 'Status entrega',    type: 'select', options: ['', 'any', 'shipped', 'partial', 'unshipped', 'unfulfilled'] },
        { key: 'created_at_min',     label: 'Criado após',       type: 'datetime' },
        { key: 'created_at_max',     label: 'Criado antes de',   type: 'datetime' },
        { key: 'since_id',           label: 'Desde o ID',        type: 'text', placeholder: '' },
        { key: 'ids',                label: 'IDs específicos',   type: 'text', placeholder: 'ids separados por vírgula' },
        { key: 'limit',              label: 'Por página',        type: 'text', placeholder: '50 (máx 250)' },
        { key: 'fields',             label: 'Campos',            type: 'text', placeholder: 'id,name,total_price,...' },
      ],
    },
    {
      group: 'Pedidos',
      method: 'GET',
      path: '/orders/:id.json',
      desc: 'Buscar pedido por ID',
      filters: [
        { key: ':id',    label: 'ID do pedido *', type: 'text', placeholder: 'ID do pedido', required: true },
        { key: 'fields', label: 'Campos',         type: 'text', placeholder: 'id,name,total_price,...' },
      ],
    },
    {
      group: 'Pedidos',
      method: 'GET',
      path: '/orders/count.json',
      desc: 'Contar pedidos',
      filters: [
        { key: 'status',           label: 'Status',            type: 'select', options: ['any', 'open', 'closed', 'cancelled'] },
        { key: 'financial_status', label: 'Status financeiro', type: 'select', options: ['', 'any', 'paid', 'pending', 'refunded', 'voided'] },
        { key: 'created_at_min',   label: 'Criado após',       type: 'datetime' },
        { key: 'created_at_max',   label: 'Criado antes de',   type: 'datetime' },
      ],
    },

    // CLIENTES
    {
      group: 'Clientes',
      method: 'GET',
      path: '/customers.json',
      desc: 'Listar todos os clientes',
      filters: [
        { key: 'created_at_min', label: 'Criado após',       type: 'datetime' },
        { key: 'created_at_max', label: 'Criado antes de',   type: 'datetime' },
        { key: 'since_id',       label: 'Desde o ID',        type: 'text', placeholder: '' },
        { key: 'ids',            label: 'IDs específicos',   type: 'text', placeholder: 'ids separados por vírgula' },
        { key: 'limit',          label: 'Por página',        type: 'text', placeholder: '50 (máx 250)' },
        { key: 'fields',         label: 'Campos',            type: 'text', placeholder: 'id,email,first_name,...' },
      ],
    },
    {
      group: 'Clientes',
      method: 'GET',
      path: '/customers/:id.json',
      desc: 'Buscar cliente por ID',
      filters: [
        { key: ':id',    label: 'ID do cliente *', type: 'text', placeholder: 'ID do cliente', required: true },
        { key: 'fields', label: 'Campos',          type: 'text', placeholder: 'id,email,first_name,...' },
      ],
    },
    {
      group: 'Clientes',
      method: 'GET',
      path: '/customers/count.json',
      desc: 'Contar clientes',
      filters: [
        { key: 'created_at_min', label: 'Criado após',     type: 'datetime' },
        { key: 'created_at_max', label: 'Criado antes de', type: 'datetime' },
      ],
    },
    {
      group: 'Clientes',
      method: 'GET',
      path: '/customers/search.json',
      desc: 'Buscar clientes por termo',
      filters: [
        { key: 'query',  label: 'Busca *',    type: 'text', placeholder: 'email:x@x.com | tag:vip | nome', required: true },
        { key: 'order',  label: 'Ordenar por', type: 'text', placeholder: 'last_order_date DESC' },
        { key: 'limit',  label: 'Por página',  type: 'text', placeholder: '50 (máx 250)' },
        { key: 'fields', label: 'Campos',      type: 'text', placeholder: 'id,email,first_name,...' },
      ],
    },
    {
      group: 'Clientes',
      method: 'GET',
      path: '/customers/:id/orders.json',
      desc: 'Pedidos de um cliente',
      filters: [
        { key: ':id',    label: 'ID do cliente *', type: 'text', placeholder: 'ID do cliente', required: true },
        { key: 'status', label: 'Status',          type: 'select', options: ['any', 'open', 'closed', 'cancelled'] },
        { key: 'limit',  label: 'Por página',      type: 'text', placeholder: '50 (máx 250)' },
      ],
    },

    // CARRINHO ABANDONADO
    {
      group: 'Carrinho Abandonado',
      method: 'GET',
      path: '/checkouts.json',
      desc: 'Listar carrinhos abandonados',
      filters: [
        { key: 'status',         label: 'Status',          type: 'select', options: ['open', 'closed'] },
        { key: 'created_at_min', label: 'Criado após',     type: 'datetime' },
        { key: 'created_at_max', label: 'Criado antes de', type: 'datetime' },
        { key: 'updated_at_min', label: 'Atualizado após',     type: 'datetime' },
        { key: 'updated_at_max', label: 'Atualizado antes de', type: 'datetime' },
        { key: 'since_id',       label: 'Desde o ID',      type: 'text', placeholder: '' },
        { key: 'limit',          label: 'Por página',      type: 'text', placeholder: '50 (máx 250)' },
        { key: 'fields',         label: 'Campos',          type: 'text', placeholder: 'id,email,total_price,...' },
      ],
    },
    {
      group: 'Carrinho Abandonado',
      method: 'GET',
      path: '/checkouts/count.json',
      desc: 'Contar carrinhos abandonados',
      filters: [
        { key: 'status',         label: 'Status',          type: 'select', options: ['open', 'closed'] },
        { key: 'created_at_min', label: 'Criado após',     type: 'datetime' },
        { key: 'created_at_max', label: 'Criado antes de', type: 'datetime' },
        { key: 'updated_at_min', label: 'Atualizado após',     type: 'datetime' },
        { key: 'updated_at_max', label: 'Atualizado antes de', type: 'datetime' },
        { key: 'since_id',       label: 'Desde o ID',      type: 'text', placeholder: '' },
      ],
    },

    // CUPONS — PRICE RULES
    {
      group: 'Cupons',
      method: 'GET',
      path: '/price_rules.json',
      desc: 'Listar regras de desconto',
      filters: [
        { key: 'title',           label: 'Nome (title)',      type: 'text', placeholder: 'ex: SUMMER20' },
        { key: 'ids',             label: 'IDs específicos',   type: 'text', placeholder: 'ids separados por vírgula' },
        { key: 'created_at_min',  label: 'Criado após',       type: 'datetime' },
        { key: 'created_at_max',  label: 'Criado antes de',   type: 'datetime' },
        { key: 'updated_at_min',  label: 'Atualizado após',   type: 'datetime' },
        { key: 'updated_at_max',  label: 'Atualizado antes de', type: 'datetime' },
        { key: 'starts_at_min',   label: 'Início após',       type: 'datetime' },
        { key: 'starts_at_max',   label: 'Início antes de',   type: 'datetime' },
        { key: 'ends_at_min',     label: 'Expira após',       type: 'datetime' },
        { key: 'ends_at_max',     label: 'Expira antes de',   type: 'datetime' },
        { key: 'since_id',        label: 'Desde o ID',        type: 'text', placeholder: '' },
        { key: 'limit',           label: 'Por página',        type: 'text', placeholder: '50 (máx 250)' },
        { key: 'fields',          label: 'Campos',            type: 'text', placeholder: 'id,title,value_type,value,...' },
      ],
    },
    {
      group: 'Cupons',
      method: 'GET',
      path: '/price_rules/:id.json',
      desc: 'Buscar regra de desconto por ID',
      filters: [
        { key: ':id',    label: 'ID da regra *', type: 'text', placeholder: 'ID da price rule', required: true },
        { key: 'fields', label: 'Campos',        type: 'text', placeholder: 'id,title,value_type,value,...' },
      ],
    },
    {
      group: 'Cupons',
      method: 'GET',
      path: '/price_rules/count.json',
      desc: 'Contar regras de desconto',
      filters: [],
    },

    // CUPONS — DISCOUNT CODES
    {
      group: 'Cupons',
      method: 'GET',
      path: '/price_rules/:price_rule_id/discount_codes.json',
      desc: 'Listar códigos de desconto de uma regra',
      filters: [
        { key: ':price_rule_id', label: 'ID da regra *', type: 'text', placeholder: 'ID da price rule', required: true },
        { key: 'created_at_min', label: 'Criado após',     type: 'datetime' },
        { key: 'created_at_max', label: 'Criado antes de', type: 'datetime' },
        { key: 'updated_at_min', label: 'Atualizado após',     type: 'datetime' },
        { key: 'updated_at_max', label: 'Atualizado antes de', type: 'datetime' },
        { key: 'since_id',       label: 'Desde o ID',      type: 'text', placeholder: '' },
        { key: 'limit',          label: 'Por página',      type: 'text', placeholder: '50 (máx 250)' },
        { key: 'fields',         label: 'Campos',          type: 'text', placeholder: 'id,code,usage_count,...' },
      ],
    },
    {
      group: 'Cupons',
      method: 'GET',
      path: '/price_rules/:price_rule_id/discount_codes/:id.json',
      desc: 'Buscar código de desconto por ID',
      filters: [
        { key: ':price_rule_id', label: 'ID da regra *',  type: 'text', placeholder: 'ID da price rule', required: true },
        { key: ':id',            label: 'ID do código *', type: 'text', placeholder: 'ID do discount code', required: true },
        { key: 'fields',         label: 'Campos',         type: 'text', placeholder: 'id,code,usage_count,...' },
      ],
    },
    {
      group: 'Cupons',
      method: 'GET',
      path: '/price_rules/:price_rule_id/discount_codes/count.json',
      desc: 'Contar códigos de desconto de uma regra',
      filters: [
        { key: ':price_rule_id', label: 'ID da regra *', type: 'text', placeholder: 'ID da price rule', required: true },
      ],
    },

    // CUPONS — LOOKUP POR CÓDIGO
    {
      group: 'Cupons',
      method: 'GET',
      path: '/discount_codes/lookup.json',
      desc: 'Conferir cupom pelo código (lookup)',
      filters: [
        { key: 'code', label: 'Código do cupom *', type: 'text', placeholder: 'ex: SUMMER20', required: true },
      ],
    },
  ],
};
