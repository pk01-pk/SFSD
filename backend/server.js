require('dotenv').config();
const app = require('./src/app');
const { initDatabase } = require('./src/config/database');
const { seedDatabase }  = require('./src/config/seeder');

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await initDatabase();
    await seedDatabase();

    app.listen(PORT, () => {
      console.log(`\n🚀  SFSD Backend  →  http://localhost:${PORT}`);
      console.log(`💡  Health check  →  http://localhost:${PORT}/api/health`);
      console.log(`🗄️   Database      →  MySQL @ ${process.env.DB_HOST}:${process.env.DB_PORT || 3306}/${process.env.DB_NAME}`);
      console.log(`🌍  Environment   →  ${process.env.NODE_ENV || 'development'}\n`);
    });
  } catch (err) {
    console.error('[FATAL] Could not start server:', err.message);
    process.exit(1);
  }
}

start();