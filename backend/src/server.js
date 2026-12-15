const app = require('./app');
const env = require('./config/env');
const { testConnection } = require('./config/db');

async function startServer() {
  console.log('🐾 Iniciando servidor de Panas Pet Calendar...');
  
  // Probar conexión a la base de datos PostgreSQL
  await testConnection();

  const port = Number(env.PORT) || 8080;
  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`🚀 Servidor ejecutándose en http://0.0.0.0:${port}`);
    console.log(`📡 API Endpoints disponibles en http://0.0.0.0:${port}/api`);
  });

  const shutdown = () => {
    console.log('🛑 Apagando servidor...');
    server.close(() => {
      console.log('💤 Servidor cerrado.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer };
