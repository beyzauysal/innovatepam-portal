const app = require('./app');
const env = require('./config/env');
const { connectDatabase, disconnectDatabase } = require('./config/database');

const startServer = async () => {
  await connectDatabase(env.mongoUri);

  const server = app.listen(env.port, () => {
    console.log(`Backend running on port ${env.port}`);
  });

  const shutdown = async () => {
    console.log('Shutting down backend...');
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

startServer().catch((error) => {
  console.error('Failed to start backend:', error.message);
  process.exit(1);
});
