import { Router } from 'express';
import { adminOnly, requirePermission, requireGlobalCustomerScope } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import validate from '../middleware/validate.js';
import * as admin from '../controllers/admin.controller.js';
import * as product from '../controllers/product.controller.js';
import * as quotation from '../controllers/quotation.controller.js';
import * as order from '../controllers/order.controller.js';
import * as ticket from '../controllers/ticket.controller.js';
import * as invoice from '../controllers/invoice.controller.js';
import * as contact from '../controllers/contact.controller.js';
import * as document from '../controllers/document.controller.js';
import * as service from '../controllers/service.controller.js';
import * as inventory from '../controllers/inventory.controller.js';
import * as gallery from '../controllers/gallery.controller.js';
import {
  productSchema, productUpdateSchema, quotationUpdateSchema, orderSchema,
  orderUpdateSchema, ticketUpdateSchema, invoiceSchema, invoicePaymentSchema,
  stockAdjustSchema, replySchema, updateMeSchema, invoiceUpdateSchema,
  messageUpdateSchema, customerActiveSchema, serviceUpsertSchema, idParamSchema,
} from '../validators/schemas.js';

const router = Router();
router.use(adminOnly);
router.use(['/dashboard', '/orders', '/quotations', '/service-requests', '/invoices', '/documents'], requireGlobalCustomerScope);
const withId = validate({ params: idParamSchema });

/* dashboard */
router.get('/dashboard', admin.dashboard);

/* customers */
router.get('/customers', requirePermission('customers:read'), admin.listCustomers);
router.get('/customers/:id', requirePermission('customers:read'), withId, admin.getCustomer);
router.patch('/customers/:id', requirePermission('customers:write'), validate({ params: idParamSchema, body: updateMeSchema }), admin.adminUpdateCustomer);
router.patch('/customers/:id/active', requirePermission('customers:status'), validate({ params: idParamSchema, body: customerActiveSchema }), admin.setCustomerActive);

/* products */
router.get('/products', product.adminListProducts);
router.post('/products', validate({ body: productSchema }), product.createProduct);
router.patch('/products/:id', validate({ params: idParamSchema, body: productUpdateSchema }), product.updateProduct);
router.delete('/products/:id', withId, product.deleteProduct);
router.post('/products/:id/images', withId, upload.array('images', 8), product.uploadProductImages);

/* inventory & stock */
router.get('/inventory', inventory.listInventory);
router.patch('/inventory/:id', validate({ params: idParamSchema, body: stockAdjustSchema }), inventory.adjustStock);

/* quotations */
router.get('/quotations', quotation.adminListQuotations);
router.get('/quotations/:id', withId, quotation.adminGetQuotation);
router.patch('/quotations/:id', validate({ params: idParamSchema, body: quotationUpdateSchema }), quotation.adminUpdateQuotation);
router.post('/quotations/:id/reply', validate({ params: idParamSchema, body: replySchema }), quotation.adminReplyQuotation);
router.delete('/quotations/:id', withId, quotation.adminDeleteQuotation);

/* orders */
router.get('/orders', order.adminListOrders);
router.get('/orders/:id', withId, order.adminGetOrder);
router.post('/orders', validate({ body: orderSchema }), order.adminCreateOrder);
router.patch('/orders/:id', validate({ params: idParamSchema, body: orderUpdateSchema }), order.adminUpdateOrder);
router.delete('/orders/:id', withId, order.adminDeleteOrder);

/* service requests */
router.get('/service-requests', ticket.adminListTickets);
router.patch('/service-requests/:id', validate({ params: idParamSchema, body: ticketUpdateSchema }), ticket.adminUpdateTicket);
router.delete('/service-requests/:id', withId, ticket.adminDeleteTicket);

/* invoices */
router.get('/invoices', invoice.adminListInvoices);
router.post('/invoices', validate({ body: invoiceSchema }), invoice.adminCreateInvoice);
router.patch('/invoices/:id', validate({ params: idParamSchema, body: invoiceUpdateSchema }), invoice.adminUpdateInvoice);
router.post('/invoices/:id/payment', validate({ params: idParamSchema, body: invoicePaymentSchema }), invoice.adminRecordPayment);
router.delete('/invoices/:id', withId, invoice.adminDeleteInvoice);

/* contact messages */
router.get('/messages', requirePermission('messages:read'), contact.adminListMessages);
router.patch('/messages/:id', requirePermission('messages:write'), validate({ params: idParamSchema, body: messageUpdateSchema }), contact.adminUpdateMessage);
router.post('/messages/:id/reply', requirePermission('messages:write'), validate({ params: idParamSchema, body: replySchema }), contact.adminReplyMessage);
router.delete('/messages/:id', requirePermission('messages:delete'), withId, contact.adminDeleteMessage);

/* documents */
router.get('/documents', document.adminListDocuments);
router.post('/documents', upload.single('file'), document.adminUploadDocument);
router.delete('/documents/:id', withId, document.adminDeleteDocument);

/* gallery */
router.get('/gallery', gallery.adminListGallery);
router.post('/gallery', upload.single('image'), gallery.adminUploadGallery);
router.delete('/gallery/:id', withId, gallery.adminDeleteGallery);

/* services / content */
router.put('/services', validate({ body: serviceUpsertSchema }), service.adminUpsertService);
router.delete('/services/:id', withId, service.adminDeleteService);

export default router;
