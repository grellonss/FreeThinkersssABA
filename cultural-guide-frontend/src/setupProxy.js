const { createProxyMiddleware } = require("http-proxy-middleware");

// Il dev server inoltra /api al backend: l'app funziona anche aprendo dal telefono l'IP del Mac sulla porta 3000,
// e il backend resta in ascolto solo su localhost. API_URL permette di puntare a un backend su un'altra porta.
module.exports = function (app) {
    app.use("/api", createProxyMiddleware({ target: process.env.API_URL || "http://localhost:5203", changeOrigin: true }));
};
