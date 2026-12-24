import Order from '../models/Order.js';
import Quotation from '../models/Quotation.js';
import ServiceTicket from '../models/ServiceTicket.js';
import Invoice from '../models/Invoice.js';
import Document from '../models/Document.js';
import ContactMessage from '../models/ContactMessage.js';
import asyncHandler from '../utils/asyncHandler.js';

/** Single call that powers the whole customer portal, so the UI does not waterfall. */
export const overview = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [
    orders,
    quotations,
    tickets,
    invoices,
    documents,
    messages,
    ordersCount,
    activeQuotesCount,
    openTicketsCount,
    outstandingAgg,
  ] = await Promise.all([
    Order.find({ user: userId }).sort({ createdAt: -1 }).limit(50).lean(),
    Quotation.find({ user: userId }).sort({ createdAt: -1 }).limit(50).lean(),
    ServiceTicket.find({ user: userId }).sort({ createdAt: -1 }).limit(50).lean(),
    Invoice.find({ user: userId, status: { $ne: 'Draft' } }).sort({ issuedOn: -1 }).limit(50).lean(),
    Document.find({ $or: [{ user: userId }, { isPublic: true }] }).sort({ createdAt: -1 }).limit(50).lean(),
    ContactMessage.find({ user: userId, deletedAt: null }).sort({ createdAt: -1 }).limit(50).lean(),
    Order.countDocuments({ user: userId }),
    Quotation.countDocuments({ user: userId, status: { $in: ['New', 'In Review', 'Quoted'] } }),
    ServiceTicket.countDocuments({ user: userId, status: { $nin: ['Resolved', 'Closed', 'Cancelled'] } }),
    Invoice.aggregate([
      { $match: { user: userId, status: { $nin: ['Draft', 'Paid', 'Cancelled'] } } },
      { $group: { _id: null, outstanding: { $sum: { $subtract: ['$amount', '$amountPaid'] } } } },
    ]),
  ]);

  const outstanding = outstandingAgg[0]?.outstanding || 0;

  res.json({
    success: true,
    data: {
      user: req.user.toPublic(),
      stats: {
        orders: ordersCount,
        activeQuotes: activeQuotesCount,
        openTickets: openTicketsCount,
        outstanding,
      },
      orders,
      quotations,
      tickets,
      invoices,
      documents,
      messages,
    },
  });
});
