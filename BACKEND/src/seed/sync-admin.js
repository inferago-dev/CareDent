/**
 * Syncs the primary admin account in MongoDB with ADMIN_EMAIL, ADMIN_NAME,
 * and ADMIN_PASSWORD from the environment.
 *
 *   npm run admin:sync
 */
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db.js';
import { syncAdminFromEnv } from '../utils/syncAdmin.js';

syncAdminFromEnv && connectDB()
  .then(() => syncAdminFromEnv())
  .catch((err) => {
    console.error('[admin:sync] Failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState === 1) await disconnectDB();
  });
