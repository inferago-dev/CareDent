import test from 'node:test';
import assert from 'node:assert/strict';
import { customerScope, messageScope } from '../src/utils/adminScope.js';
import { requirePermission, requireGlobalCustomerScope } from '../src/middleware/auth.js';
import { browserOriginGuard } from '../src/middleware/browserOrigin.js';
import { contactSchema, quotationSchema, customerActiveSchema } from '../src/validators/schemas.js';
import { detailsTable } from '../src/utils/mailer.js';
import { serializeJson } from '../../FRONTEND/src/lib/serializeJson.js';

test('unconfigured admins have no permissions or customer scope', () => {
  let error;
  requirePermission('customers:status')({ user: { role: 'admin' } }, {}, (e) => { error = e; });
  assert.equal(error.statusCode, 403);
  assert.deepEqual(customerScope({}, 'other'), { _id: { $in: [], $eq: 'other' } });
  assert.deepEqual(messageScope({}), { deletedAt: null, user: { $in: [] } });
});

test('specific customer scope remains enforced for detail and mutation queries', () => {
  const admin = { role: 'admin', adminPermissions: ['customers:status'], adminCustomerIds: ['one'] };
  let error = 'unset';
  requirePermission('customers:status')({ user: admin }, {}, (e) => { error = e; });
  assert.equal(error, undefined);
  assert.deepEqual(customerScope(admin, 'two'), { _id: { $in: ['one'], $eq: 'two' } });
  assert.deepEqual(messageScope(admin), { deletedAt: null, user: { $in: ['one'] } });
  assert.deepEqual(customerScope({ adminAllCustomers: true }, 'two'), { _id: 'two' });
});

test('cross-customer business routes require explicitly global access', () => {
  let result;
  requireGlobalCustomerScope({ user: { role: 'admin' } }, {}, (e) => { result = e; });
  assert.equal(result.statusCode, 403);
  requireGlobalCustomerScope({ user: { adminAllCustomers: true } }, {}, (e) => { result = e; });
  assert.equal(result, undefined);
});

test('browser mutations reject untrusted origins and missing cookie origins', () => {
  const guard = browserOriginGuard('https://www.caredent.net');
  const run = (headers, cookies = {}) => {
    let result;
    guard({ method: 'POST', cookies, get: (key) => headers[key] }, {}, (e) => { result = e; });
    return result;
  };
  assert.equal(run({ Origin: 'https://untrusted.example' }).statusCode, 403);
  assert.equal(run({}, { token: 'cookie' }).statusCode, 403);
  assert.equal(run({ 'Sec-Fetch-Site': 'cross-site' }).statusCode, 403);
  assert.equal(run({ Origin: 'https://www.caredent.net' }), undefined);
  assert.equal(run({ Authorization: 'Bearer explicit' }, { token: 'cookie' }), undefined);
});

test('public enquiries accept text and reject HTML markup', () => {
  const contact = { name: 'Clinic Staff', email: 'staff@example.com', message: 'Please call us' };
  assert.equal(contactSchema.safeParse(contact).success, true);
  assert.equal(contactSchema.safeParse({ ...contact, message: '<b>hello</b>' }).success, false);
  const quote = { name: 'Clinic Staff', email: 'staff@example.com', phone: '1234567890', product: 'Chair' };
  assert.equal(quotationSchema.safeParse({ ...quote, notes: '<b>hello</b>' }).success, false);
  assert.equal(customerActiveSchema.safeParse({ isActive: 'false' }).success, false);
});

test('HTML email and JSON-LD encode untrusted text', () => {
  assert.ok(detailsTable('Enquiry', [['Name', '<b>name</b>']]).includes('&lt;b&gt;name&lt;/b&gt;'));
  const value = { text: '</script><b>hello</b>' };
  const json = serializeJson(value);
  assert.ok(!json.includes('<'));
  assert.deepEqual(JSON.parse(json), value);
});
