import app from './app';
import { testConnection } from './config/database';
import { verifyEmailTransport } from './config/email';
import { syncModels } from './models';

const PORT = process.env.PORT || 3000;

async function start(): Promise<void> {
  try {
    await testConnection();
    await syncModels();
    await verifyEmailTransport();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
