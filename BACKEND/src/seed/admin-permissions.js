import { parseArgs } from 'node:util';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db.js';
import { ADMIN_PERMISSIONS } from '../constants/domain.js';
import User from '../models/User.js';

// Run from a trusted operator shell. This is deliberately unavailable over HTTP.
const { values } = parseArgs({ options: {
  email: { type: 'string' }, permissions: { type: 'string' },
  'all-customers': { type: 'boolean' }, 'customer-ids': { type: 'string' },
  revoke: { type: 'boolean' },
} });

async function main() {
  const permissions = (values.permissions || '').split(',').map((p) => p.trim()).filter(Boolean);
  const ids = (values['customer-ids'] || '').split(',').map((id) => id.trim()).filter(Boolean);
  if (!values.email || (values.revoke && (permissions.length || values['all-customers'] || ids.length)) ||
      (!values.revoke && (!permissions.length || permissions.some((p) => !ADMIN_PERMISSIONS.includes(p)) ||
      Boolean(values['all-customers']) === Boolean(ids.length) || ids.some((id) => !/^[a-f\d]{24}$/i.test(id))))) {
    throw new Error(`Provide --email and either --revoke or --permissions ${ADMIN_PERMISSIONS.join(',')} with --all-customers or --customer-ids id,id`);
  }
  await connectDB();
  if (ids.length && await User.countDocuments({ role: 'customer', _id: { $in: ids } }) !== new Set(ids.map((id) => id.toLowerCase())).size) {
    throw new Error('One or more customer IDs do not exist');
  }
  const admin = await User.findOneAndUpdate(
    { email: values.email.trim().toLowerCase(), role: 'admin' },
    { adminPermissions: permissions, adminAllCustomers: Boolean(values['all-customers']), adminCustomerIds: ids },
    { new: true, runValidators: true }
  );
  if (!admin) throw new Error('Admin account not found');
  console.log(`Updated permissions for ${admin.email}`);
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
}).finally(async () => {
  if (mongoose.connection.readyState) await disconnectDB();
});
