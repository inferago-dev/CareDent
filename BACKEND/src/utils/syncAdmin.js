import { env } from '../config/env.js';
import User from '../models/User.js';

/**
 * Ensures the primary admin account in MongoDB matches ADMIN_EMAIL, ADMIN_NAME,
 * and ADMIN_PASSWORD from the environment. Only re-hashes the password when it
 * actually differs so routine restarts do not invalidate active sessions.
 */
export async function syncAdminFromEnv() {
  let admin =
    (await User.findOne({ email: env.admin.email }).select('+password')) ||
    (await User.findOne({ role: 'admin' }).select('+password'));

  if (!admin) {
    admin = await User.create({
      name: env.admin.name,
      email: env.admin.email,
      password: env.admin.password,
      role: 'admin',
      phone: '+91 94441 53599',
    });
    console.log(`[admin:sync] Created admin -> ${admin.email}`);
    return admin;
  }

  let changed = false;
  if (admin.email !== env.admin.email) {
    admin.email = env.admin.email;
    changed = true;
  }
  if (admin.name !== env.admin.name) {
    admin.name = env.admin.name;
    changed = true;
  }
  if (admin.role !== 'admin') {
    admin.role = 'admin';
    changed = true;
  }
  if (!admin.isActive) {
    admin.isActive = true;
    changed = true;
  }
  const passwordMatches = await admin.comparePassword(env.admin.password);
  if (!passwordMatches) {
    admin.password = env.admin.password;
    changed = true;
  }

  if (changed) {
    await admin.save();
    console.log(`[admin:sync] Updated admin -> ${admin.email}`);
  }
  return admin;
}
