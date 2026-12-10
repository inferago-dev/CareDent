/**
 * Removes all customer, transactional, and demo data while keeping Products,
 * Services, and Admin accounts intact.
 *
 *   npm run db:clean-keep-products
 */
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import Order from '../models/Order.js';
import Quotation from '../models/Quotation.js';
import ServiceTicket from '../models/ServiceTicket.js';
import Invoice from '../models/Invoice.js';
import ContactMessage from '../models/ContactMessage.js';
import Document from '../models/Document.js';
import AuthToken from '../models/AuthToken.js';
import Counter from '../models/Counter.js';

async function run() {
  await connectDB();

  const [users, orders, quotes, tickets, invoices, messages, docs, tokens, counters] =
    await Promise.all([
      User.deleteMany({ role: { $ne: 'admin' } }),
      Order.deleteMany({}),
      Quotation.deleteMany({}),
      ServiceTicket.deleteMany({}),
      Invoice.deleteMany({}),
      ContactMessage.deleteMany({}),
      Document.deleteMany({}),
      AuthToken.deleteMany({}),
      Counter.deleteMany({}),
    ]);

  console.log('[db:clean-keep-products] Removed non-product data:', {
    customers: users.deletedCount,
    orders: orders.deletedCount,
    quotations: quotes.deletedCount,
    tickets: tickets.deletedCount,
    invoices: invoices.deletedCount,
    messages: messages.deletedCount,
    documents: docs.deletedCount,
    tokens: tokens.deletedCount,
    counters: counters.deletedCount,
  });
}

run()
  .catch((err) => {
    console.error('[db:clean-keep-products] Failed:', err);
    process.exitCode = 1;
  })
  .finally(() => disconnectDB());
