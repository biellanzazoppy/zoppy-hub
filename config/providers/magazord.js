module.exports = {
  name: 'Magazord',
  version: 'API v1',
  badge: 'REST API',
  wip: true,

  authFields: [
    // TODO: preencher campos de autenticação
  ],

  proxy: {
    buildUrl: ({ storeId, endpoint, accessToken }) => {
      // TODO: implementar buildUrl
      return '';
    },
    buildHeaders: ({ accessToken }) => ({
      // TODO: implementar headers de autenticação
    }),
  },

  routes: [
    // TODO: adicionar rotas
  ],
};
