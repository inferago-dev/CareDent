// An unconfigured admin has no customer scope. Guest messages require global scope.
export function customerScope(admin, id) {
  const allowed = admin.adminAllCustomers ? null : (admin.adminCustomerIds || []);
  return { ...(allowed ? { _id: { $in: allowed, ...(id ? { $eq: id } : {}) } } : id ? { _id: id } : {}) };
}

export function messageScope(admin) {
  return {
    deletedAt: null,
    ...(admin.adminAllCustomers ? {} : { user: { $in: admin.adminCustomerIds || [] } }),
  };
}
