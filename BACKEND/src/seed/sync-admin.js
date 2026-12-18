/**
 * Syncs the primary admin account in MongoDB with ADMIN_EMAIL, ADMIN_NAME,
 * and ADMIN_PASSWORD from the environment.
 *
 *   npm run admin:sync
 */
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import User from '../models/User.js';

async function run() {
  await connectDB();

  let admin =
    (await User.findOne({ email: env.admin.email })) ||
    (await User.findOne({ role: 'admin' }));

  if (!admin) {
    admin = await User.create({
      name: env.admin.name,
      email: env.admin.email,
      password: env.admin.password,
      role: 'admin',
      phone: '+91 94441 53599',
    });
    console.log(`[admin:sync] Created admin -> ${admin.email}`);
  } else {
    admin.email = env.admin.email;
    admin.name = env.admin.name;
    admin.password = env.admin.password;
    admin.role = 'admin';
    admin.isActive = true;
    await admin.save();
    console.log(`[admin:sync] Updated admin -> ${admin.email}`);
  }
}

run()
  .catch((err) => {
    console.error('[admin:sync] Failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState === 1) await disconnectDB();
  });
