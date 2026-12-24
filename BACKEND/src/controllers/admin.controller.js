import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Quotation from '../models/Quotation.js';
import ServiceTicket from '../models/ServiceTicket.js';
import Invoice from '../models/Invoice.js';
import ContactMessage from '../models/ContactMessage.js';
import Document from '../models/Document.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { parsePaging, pageMeta } from '../utils/pagination.js';
import { containsRegex } from '../utils/escapeRegex.js';
import { OPEN_ORDER_STATUSES, OPEN_TICKET_STATUSES } from '../constants/domain.js';
import { customerScope, messageScope } from '../utils/adminScope.js';

export const dashboard = asyncHandler(async (_req, res) => {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    customers, activeProducts, ordersTotal, ordersOpen,
    quotesNew, ticketsOpen, messagesNew,
    revenueAgg, recentOrders, recentQuotes, recentTickets, monthlyAgg,
  ] = await Promise.all([
    User.countDocuments({ role: 'customer', isActive: true, ...customerScope(_req.user) }),
    Product.find({ isActive: true })
      .sort({ stock: 1 })
      .select('name slug stock lowStockThreshold reorderQuantity')
      .lean(),
    Order.countDocuments(),
    Order.countDocuments({ status: { $in: OPEN_ORDER_STATUSES } }),
    Quotation.countDocuments({ status: 'New' }),
    ServiceTicket.countDocuments({ status: { $in: OPEN_TICKET_STATUSES } }),
    ContactMessage.countDocuments({ ...messageScope(_req.user), status: 'New' }),
    Invoice.aggregate([
      { $match: { status: { $in: ['Paid', 'Partially Paid'] } } },
      { $group: { _id: null, collected: { $sum: '$amountPaid' }, billed: { $sum: '$amount' } } },
    ]),
    Order.find().sort({ createdAt: -1 }).limit(5).select('reference customerName clinicName items totalAmount status createdAt').lean(),
    Quotation.find().sort({ createdAt: -1 }).limit(5).select('reference name clinicName product status createdAt').lean(),
    ServiceTicket.find({ status: { $in: OPEN_TICKET_STATUSES } }).sort({ createdAt: -1 }).limit(5)
      .select('reference clinicName equipment issue priority status assignedEngineer').lean(),
    Order.aggregate([
      { $match: { createdAt: { $type: 'date', $gte: thirtyDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 }, value: { $sum: '$totalAmount' } } },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const products = activeProducts.length;
  const lowStockAll = activeProducts.filter(
    (p) => (p.stock || 0) > 0 && (p.stock || 0) <= (p.lowStockThreshold ?? 2)
  );
  const lowStockCount = lowStockAll.length;
  const lowStockItems = lowStockAll.slice(0, 8);
  const outOfStockCount = activeProducts.filter((p) => (p.stock || 0) <= 0).length;

  res.json({
    success: true,
    data: {
      stats: {
        customers,
        products,
        ordersTotal,
        ordersOpen,
        quotesNew,
        ticketsOpen,
        messagesNew,
        revenueCollected: revenueAgg[0]?.collected || 0,
        revenueBilled: revenueAgg[0]?.billed || 0,
        lowStock: lowStockCount,
        outOfStock: outOfStockCount,
      },
      recentOrders,
      recentQuotes,
      recentTickets,
      lowStockItems,
      last30Days: monthlyAgg,
    },
  });
});

export const listCustomers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePaging(req.query);
  const filter = { role: 'customer', ...customerScope(req.user) };
  if (req.query.q) {
    const rx = containsRegex(req.query.q);
    filter.$or = [{ name: rx }, { email: rx }, { clinicName: rx }, { phone: rx }];
  }

  const [items, total] = await Promise.all([
    User.find(filter).select('name email phone clinicName city address isActive createdAt').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);
  res.json({ success: true, data: items, meta: pageMeta(total, page, limit) });
});

export const getCustomer = asyncHandler(async (req, res) => {
  const user = await User.findOne({ ...customerScope(req.user, req.params.id), role: 'customer' })
    .select('name email phone clinicName city address isActive createdAt').lean();
  if (!user) throw ApiError.notFound('Customer not found');

  const [orders, quotations, tickets, invoices, messages] = await Promise.all([
    Order.find({ user: user._id }).sort({ createdAt: -1 }).lean(),
    Quotation.find({ user: user._id }).sort({ createdAt: -1 }).lean(),
    ServiceTicket.find({ user: user._id }).sort({ createdAt: -1 }).lean(),
    Invoice.find({ user: user._id }).sort({ issuedOn: -1 }).lean(),
    req.user.adminPermissions?.includes('messages:read')
      ? ContactMessage.find({ ...messageScope(req.user), user: user._id }).sort({ createdAt: -1 }).lean()
      : [],
  ]);

  res.json({ success: true, data: { user, orders, quotations, tickets, invoices, messages } });
});

export const setCustomerActive = asyncHandler(async (req, res) => {
  const user = await User.findOneAndUpdate(
    { ...customerScope(req.user, req.params.id), role: 'customer' },
    { isActive: req.body.isActive, statusChangedAt: new Date(), statusChangedBy: req.user._id },
    { new: true }
  );
  if (!user) throw ApiError.notFound('Customer not found');
  res.json({ success: true, data: user.toPublic() });
});

/**
 * Lets admin (support staff) update a customer's contact details on their
 * behalf - e.g. after a phone call asking to correct a clinic address.
 * Deliberately excludes email and password: those stay customer-controlled
 * so support can never silently take over a login.
 */
export const adminUpdateCustomer = asyncHandler(async (req, res) => {
  const { name, phone, clinicName, city, address } = req.body;
  const patch = {};
  if (name !== undefined) patch.name = name;
  if (phone !== undefined) patch.phone = phone;
  if (clinicName !== undefined) patch.clinicName = clinicName;
  if (city !== undefined) patch.city = city;
  if (address !== undefined) patch.address = address;

  const user = await User.findOneAndUpdate({ ...customerScope(req.user, req.params.id), role: 'customer' }, patch, {
    new: true,
    runValidators: true,
  });
  if (!user) throw ApiError.notFound('Customer not found');
  res.json({ success: true, data: user.toPublic() });
});
