import { useState, useCallback, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingCart, Users, FileText, Wrench,
  CreditCard, Globe, Boxes, Mail, ShieldCheck, LogOut, ExternalLink, Bell, Images,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { adminApi } from '../lib/api';
import { Toast } from '../components/admin/AdminBits';
import Seo from '../components/Seo';

import Dashboard from './admin/dashboard';
import Products from './admin/products';
import Inventory from './admin/inventory';
import Orders from './admin/orders';
import Quotations from './admin/quotations';
import Tickets from './admin/tickets';
import Invoices from './admin/invoices';
import Customers from './admin/customers';
import Messages from './admin/messages';
import Documents from './admin/documents';
import GalleryManager from './admin/gallery';

const MENU = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products & Catalogue', icon: Package },
  { id: 'inventory', label: 'Inventory & Stock', icon: Boxes },
  { id: 'orders', label: 'Orders & Fulfillment', icon: ShoppingCart },
  { id: 'quotations', label: 'Quotations', icon: FileText },
  { id: 'service-requests', label: 'Service Requests', icon: Wrench },
  { id: 'invoices', label: 'Invoices & Payments', icon: CreditCard },
  { id: 'customers', label: 'Customers & Clinics', icon: Users },
  { id: 'messages', label: 'Website Enquiries', icon: Mail },
  { id: 'gallery', label: 'Gallery Photos', icon: Images },
  { id: 'documents', label: 'Documents', icon: Globe },
];


export default function Admin() {
  const [tab, setTab] = useState('dashboard');
  const [toast, setToast] = useState(null);
  const [stats, setStats] = useState(null);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const { user, logout } = useAuth();
  const permissions = user?.adminPermissions || [];
  const globalAccess = user?.adminAllCustomers === true;
  const globalTabs = ['orders', 'quotations', 'service-requests', 'invoices', 'documents'];
  const canOpen = (id) => id === 'customers' ? permissions.includes('customers:read')
    : id === 'messages' ? permissions.includes('messages:read') : !globalTabs.includes(id) || globalAccess;
  const navigate = useNavigate();

  const notify = useCallback((message, tone = 'ok') => setToast({ message, tone }), []);

  const refreshStats = useCallback(() => {
    if (!globalAccess) return;
    adminApi.dashboard().then((res) => setStats(res?.data?.stats || null)).catch(() => {});
  }, [globalAccess]);

  useEffect(() => {
    refreshStats();
    const timer = setInterval(refreshStats, 60000);
    return () => clearInterval(timer);
  }, [refreshStats, tab]);

  const badgeFor = (id) => {
    if (!stats) return 0;
    if (id === 'orders') return stats.ordersOpen || 0;
    if (id === 'quotations') return stats.quotesNew || 0;
    if (id === 'service-requests') return stats.ticketsOpen || 0;
    if (id === 'messages') return stats.messagesNew || 0;
    if (id === 'inventory') return (stats.lowStock || 0) + (stats.outOfStock || 0);
    return 0;
  };

  const alerts = stats
    ? [
        stats.quotesNew > 0 && { tab: 'quotations', label: `${stats.quotesNew} new quote request${stats.quotesNew > 1 ? 's' : ''}` },
        stats.ticketsOpen > 0 && { tab: 'service-requests', label: `${stats.ticketsOpen} open service ticket${stats.ticketsOpen > 1 ? 's' : ''}` },
        stats.messagesNew > 0 && { tab: 'messages', label: `${stats.messagesNew} unread website enquir${stats.messagesNew > 1 ? 'ies' : 'y'}` },
        stats.outOfStock > 0 && { tab: 'inventory', label: `${stats.outOfStock} product${stats.outOfStock > 1 ? 's' : ''} out of stock` },
        stats.lowStock > 0 && { tab: 'inventory', label: `${stats.lowStock} product${stats.lowStock > 1 ? 's' : ''} low on stock` },
      ].filter(Boolean)
    : [];
  const totalAlerts = (stats?.quotesNew || 0) + (stats?.ticketsOpen || 0) + (stats?.messagesNew || 0) + (stats?.outOfStock || 0) + (stats?.lowStock || 0);

  const handleSignOut = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const active = MENU.find((m) => m.id === tab);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col lg:flex-row">
      <Seo title="Admin" noindex />

      {/*
        SIDEBAR

        Same story as the portal: `w-full` on a phone put ten menu items above
        the first row of data. Below lg the menu is one horizontally scrolling
        strip; the vertical sidebar returns at lg.
      */}
      <aside className="w-full lg:w-72 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 shrink-0 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto p-4 lg:p-6 space-y-5 lg:space-y-7">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-3.5 min-w-0">
            <img
              src="/CareDent_Logo.webp"
              alt="CareDent"
              className="h-14 sm:h-16 w-auto object-contain shrink-0"
            />
            <div className="min-w-0">
              <h3 className="font-bold text-lg sm:text-xl tracking-tight text-blue-950 leading-tight">CareDent Admin</h3>
              <span className="text-xs text-cyan-700 font-semibold truncate block mt-0.5">{user?.name}</span>
            </div>
          </Link>

          <div className="flex items-center gap-1 lg:hidden">
            <Link
              to="/"
              aria-label="Exit to public site"
              className="p-2.5 rounded-xl text-slate-500 hover:text-blue-950 hover:bg-slate-100 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
            </Link>
            <button
              onClick={handleSignOut}
              aria-label="Sign out"
              className="p-2.5 rounded-xl text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        <nav
          aria-label="Admin sections"
          className="flex lg:block gap-2 lg:gap-0 lg:space-y-1.5 overflow-x-auto lg:overflow-visible -mx-4 px-4 lg:mx-0 lg:px-0 pb-1 lg:pb-0 text-sm font-medium"
        >
          {MENU.filter((item) => canOpen(item.id)).map((item) => {
            const Icon = item.icon;
            const isActive = tab === item.id;
            const badge = badgeFor(item.id);
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`group shrink-0 lg:w-full flex items-center justify-between gap-2.5 px-4 py-3 rounded-xl transition-all text-left whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-blue-950 text-white font-semibold shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-blue-950'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 shrink-0 transition-colors ${isActive ? 'text-cyan-300' : 'text-slate-400 group-hover:text-cyan-600'}`} />
                  <span>{item.label}</span>
                </span>
                {badge > 0 && (
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                    isActive ? 'bg-cyan-500 text-blue-950' : 'bg-cyan-50 text-cyan-700 border border-cyan-200'
                  }`}>
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block pt-4 border-t border-slate-200 space-y-1.5">
          <Link to="/" className="flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:text-cyan-700 hover:bg-slate-50 rounded-xl transition-colors">
            <ExternalLink className="w-4 h-4" />
            <span>Back to website</span>
          </Link>
          <button onClick={handleSignOut} className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer">
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-10 space-y-8 max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <span className="inline-flex items-center text-xs font-bold text-cyan-700 uppercase tracking-widest bg-cyan-50 px-3.5 py-1 rounded-full border border-cyan-200">
              Admin control panel
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-blue-950 mt-2.5">{active?.label}</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                type="button"
                onClick={() => setAlertsOpen((o) => !o)}
                aria-label="Admin notifications"
                className="relative inline-flex items-center justify-center w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-blue-950 hover:border-cyan-300 transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {totalAlerts > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {totalAlerts > 99 ? '99+' : totalAlerts}
                  </span>
                )}
              </button>
              {alertsOpen && (
                <div className="absolute right-0 mt-2 w-[min(18rem,calc(100vw-2rem))] bg-white border border-slate-200 rounded-2xl shadow-xl p-3 z-40 space-y-1">
                  <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Actionable notifications
                  </div>
                  {alerts.length === 0 ? (
                    <div className="px-2 py-3 text-xs text-slate-500">All caught up — no pending alerts.</div>
                  ) : (
                    alerts.map((a) => (
                      <button
                        key={`${a.tab}-${a.label}`}
                        type="button"
                        onClick={() => { setTab(a.tab); setAlertsOpen(false); }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-cyan-50 hover:text-cyan-800 transition-colors cursor-pointer"
                      >
                        {a.label} →
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
            <div className="hidden sm:flex items-center gap-2 text-sm text-slate-600 bg-white border border-slate-200 px-4 py-2 rounded-full shadow-xs">
              <ShieldCheck className="w-4 h-4 text-cyan-600" />
              <span>Signed in as <strong className="font-semibold text-slate-900">{user?.email}</strong></span>
            </div>
          </div>
        </div>

        {tab === 'dashboard' && (globalAccess
          ? <Dashboard onJump={(id) => { if (canOpen(id)) setTab(id); }} onRefreshStats={refreshStats} />
          : <p className="text-sm text-slate-600">Choose an available section from the menu. The dashboard requires global customer access.</p>)}
        {tab === 'products' && <Products notify={notify} />}
        {tab === 'inventory' && <Inventory notify={notify} />}
        {tab === 'orders' && <Orders notify={notify} />}
        {tab === 'quotations' && <Quotations notify={notify} />}
        {tab === 'service-requests' && <Tickets notify={notify} />}
        {tab === 'invoices' && <Invoices notify={notify} />}
        {tab === 'customers' && <Customers notify={notify} />}
        {tab === 'messages' && <Messages notify={notify} />}
        {tab === 'gallery' && <GalleryManager notify={notify} />}
        {tab === 'documents' && <Documents notify={notify} />}
      </main>

      <Toast message={toast?.message} tone={toast?.tone} onDismiss={() => setToast(null)} />
    </div>
  );
}
