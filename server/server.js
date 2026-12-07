import app from './app.js';
import { initDatabase } from './config/db.js';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || 5000;

// Initialize Database & Start Server
const startServer = async () => {
  try {
    await initDatabase();

    app.listen(PORT, () => {
      console.log('====================================================');
      console.log(`  FOODBRIDGE REST API SERVER`);
      console.log(`  Good Food. Shared Hope. Less Waste.`);
      console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`  Server running at: http://localhost:${PORT}`);
      console.log(`  Health Check: http://localhost:${PORT}/api/health`);
      console.log('====================================================');
    });
  } catch (err) {
    console.error('Fatal error starting FoodBridge server:', err);
    process.exit(1);
  }
};

startServer();
