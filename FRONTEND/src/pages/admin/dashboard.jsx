import { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import { AlertTriangle, Boxes, CreditCard, FileText, Mail, Package, RefreshCw, ShoppingCart, Trash2, TrendingUp, Users, Wrench } from 'lucide-react';
import { adminApi } from '../../lib/api';
import { ErrorBlock, LoadingBlock, StatusPill } from '../../components/ui';
import { formatCurrency } from '../../lib/format';
import { Btn, DataTable, Panel, Td } from '../../components/admin/AdminBits';

function Dashboard({ onJump, onRefreshStats, notify }) {
  const { data, loading, error, reload } = useFetch((signal) => adminApi.dashboard({ signal }), []);
  const [cleaning, setCleaning] = useState(false);

  const handleCleanTestData = async () => {
    if (!window.confirm('Remove all test/customer accounts, orders, quotations, service tickets, invoices, messages, and documents? Products, services, gallery photos, and your admin account will stay intact.')) {
      return;
    }
    setCleaning(true);
    try {
      const res = await adminApi.cleanTestData();
      notify?.(res.message || 'Test & customer data cleaned');
      reload();
      onRefreshStats?.();
    } catch (err) {
      notify?.(err.message, 'error');
    } finally {
      setCleaning(false);
    }
  };

  if (loading) return <LoadingBlock label="Loading dashboard…" />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;

  const { stats, recentOrders, recentQuotes, recentTickets, lowStockItems = [] } = data.data;

  const cards = [
    { label: 'Customers', value: stats.customers, tab: 'customers', icon: Users },
    { label: 'Products live', value: stats.products, tab: 'products', icon: Package },
    { label: 'Open orders', value: stats.ordersOpen, sub: `${stats.ordersTotal} total`, tab: 'orders', icon: ShoppingCart },
    { label: 'New quote requests', value: stats.quotesNew, tab: 'quotations', icon: FileText, tone: stats.quotesNew > 0 ? 'text-cyan-700' : undefined },
    { label: 'Open service tickets', value: stats.ticketsOpen, tab: 'service-requests', icon: Wrench, tone: stats.ticketsOpen > 0 ? 'text-amber-600' : undefined },
    { label: 'Unread enquiries', value: stats.messagesNew, tab: 'messages', icon: Mail, tone: stats.messagesNew > 0 ? 'text-cyan-700' : undefined },
    { label: 'Low stock', value: stats.lowStock, tab: 'inventory', icon: AlertTriangle, tone: stats.lowStock > 0 ? 'text-amber-600' : undefined },
    { label: 'Out of stock', value: stats.outOfStock, tab: 'inventory', icon: Boxes, tone: stats.outOfStock > 0 ? 'text-red-600' : undefined },
    { label: 'Collected', value: formatCurrency(stats.revenueCollected), tab: 'invoices', icon: TrendingUp, small: true, tone: 'text-emerald-600' },
    { label: 'Billed', value: formatCurrency(stats.revenueBilled), tab: 'invoices', icon: CreditCard, small: true },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500">Live database metrics (no cached data)</p>
        <div className="flex items-center gap-2">
          <Btn
            variant="danger"
            onClick={handleCleanTestData}
            disabled={cleaning}
          >
            <Trash2 className="w-3.5 h-3.5" /> {cleaning ? 'Cleaning…' : 'Clean Test Data'}
          </Btn>
          <Btn
            variant="ghost"
            onClick={() => {
              reload();
              onRefreshStats?.();
            }}
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh data
          </Btn>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.label}
              onClick={() => onJump(c.tab)}
              className="group text-left bg-white border border-slate-200 hover:border-cyan-300 hover:shadow-md hover:shadow-cyan-900/5 rounded-2xl p-5 transition-all duration-200 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">{c.label}</span>
                <span className="w-8 h-8 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 group-hover:bg-cyan-50 group-hover:border-cyan-200 group-hover:text-cyan-700 transition-colors shrink-0">
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className={`${c.small ? 'text-lg' : 'text-2xl'} font-bold ${c.tone || 'text-blue-950'} mt-2`}>{c.value}</div>
              {c.sub && <div className="text-[11px] text-slate-500 mt-0.5">{c.sub}</div>}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Panel title="Latest orders" action={<Btn variant="ghost" onClick={() => onJump('orders')}>View all</Btn>}>
          <DataTable head={['Ref', 'Customer', 'Amount', 'Status']} empty="No orders yet.">
            {recentOrders.map((o) => (
              <tr key={o._id}>
                <Td className="font-mono font-semibold text-cyan-700">{o.reference}</Td>
                <Td className="font-medium text-slate-900">{o.clinicName || o.customerName}</Td>
                <Td className="font-medium text-slate-900">{formatCurrency(o.totalAmount)}</Td>
                <Td><StatusPill status={o.status} /></Td>
              </tr>
            ))}
          </DataTable>
        </Panel>

        <Panel title="Latest quote requests" action={<Btn variant="ghost" onClick={() => onJump('quotations')}>View all</Btn>}>
          <DataTable head={['Ref', 'Clinic', 'Product', 'Status']} empty="No quote requests yet.">
            {recentQuotes.map((q) => (
              <tr key={q._id}>
                <Td className="font-mono font-semibold text-cyan-700">{q.reference}</Td>
                <Td className="font-medium text-slate-900">{q.clinicName || q.name}</Td>
                <Td>{q.product}</Td>
                <Td><StatusPill status={q.status} /></Td>
              </tr>
            ))}
          </DataTable>
        </Panel>
      </div>

      {lowStockItems.length > 0 && (
        <Panel
          title="Needs reordering"
          subtitle="At or below the reorder point"
          action={<Btn variant="ghost" onClick={() => onJump('inventory')}>Manage stock</Btn>}
        >
          <DataTable head={['Product', 'On hand', 'Reorder at', 'Suggested order']} empty="Nothing to reorder.">
            {lowStockItems.map((p) => (
              <tr key={p._id}>
                <Td className="text-slate-900 font-semibold">{p.name}</Td>
                <Td><span className={p.stock <= 0 ? 'text-red-600 font-bold' : 'text-amber-600 font-bold'}>{p.stock}</span></Td>
                <Td>{p.lowStockThreshold}</Td>
                <Td>{p.reorderQuantity || '—'}</Td>
              </tr>
            ))}
          </DataTable>
        </Panel>
      )}

      <Panel title="Open service tickets" action={<Btn variant="ghost" onClick={() => onJump('service-requests')}>View all</Btn>}>
        <DataTable head={['Ref', 'Clinic', 'Equipment', 'Priority', 'Engineer', 'Status']} empty="No open tickets. ">
          {recentTickets.map((t) => (
            <tr key={t._id}>
              <Td className="font-mono font-semibold text-cyan-700">{t.reference}</Td>
              <Td className="font-medium text-slate-900">{t.clinicName || '—'}</Td>
              <Td>{t.equipment}</Td>
              <Td>{t.priority}</Td>
              <Td>{t.assignedEngineer || '—'}</Td>
              <Td><StatusPill status={t.status} /></Td>
            </tr>
          ))}
        </DataTable>
      </Panel>
    </div>
  );
}

export default Dashboard;
