import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  User, ArrowRight, ArrowUpRight, Menu, X, ChevronDown, LogOut, LayoutDashboard,
  ShoppingBag, FileText, FileDown, Wrench, Download, Mail,
} from 'lucide-react';
import useCatalogue from '../hooks/useCatalogue';
import useMountedTransition from '../hooks/useMountedTransition';
import useBodyScrollLock from '../hooks/useBodyScrollLock';
import { useAuth } from '../context/AuthContext';

const PRODUCT_CATEGORIES = [
  { label: 'Dental Chairs', query: 'chairs' },
  { label: 'X-Ray Units', query: 'xray' },
  { label: 'Autoclaves', query: 'autoclaves' },
  { label: 'Compressors', query: 'compressors' },
  { label: 'Ultrasonic Scalers', query: 'scalers' },
];

// One row style for every dropdown item, so the products and account menus match.
const MENU_ITEM =
  'group/item flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-800 hover:bg-slate-100 hover:text-cyan-700 transition-colors';
const MENU_ARROW =
  'w-3.5 h-3.5 shrink-0 text-slate-400 opacity-0 group-hover/item:opacity-100 group-hover/item:text-cyan-700 -translate-x-1 group-hover/item:translate-x-0 transition-all';

const initials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || 'U';

export default function Navbar({ onOpenQuoteModal }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const { chairs } = useCatalogue();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const accountMenuRef = useRef(null);

  const location = useLocation();
  const navigate = useNavigate();

  const shouldRenderMegaMenu = useMountedTransition(megaMenuOpen, 150);
  const shouldRenderMobileMenu = useMountedTransition(mobileMenuOpen, 200);

  // The drawer covers the page; without this, scrolling it once it runs out
  // carries on scrolling the page behind, so closing the menu leaves you
  // somewhere else entirely.
  useBodyScrollLock(mobileMenuOpen);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close every menu on navigation. Adjusted during render rather than in an
  // effect, so the new page never paints for a frame with the old page's menu
  // still open over it.
  const [lastPath, setLastPath] = useState(location.pathname);
  if (location.pathname !== lastPath) {
    setLastPath(location.pathname);
    setMobileMenuOpen(false);
    setMegaMenuOpen(false);
    setAccountMenuOpen(false);
  }

  // Escape closes whichever menu is open.
  useEffect(() => {
    if (!mobileMenuOpen && !accountMenuOpen) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setMobileMenuOpen(false);
      setAccountMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen, accountMenuOpen]);

  // Close the account dropdown on outside click
  useEffect(() => {
    if (!accountMenuOpen) return undefined;
    const onClick = (e) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [accountMenuOpen]);

  const handleSignOut = async () => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    await logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Products', path: '/products', hasDropdown: true },
    { name: 'Services', path: '/services' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Guides', path: '/guides' },
    { name: 'Track Order', path: '/track-order' },
    { name: 'Contact', path: '/contact' },
  ];

  const isLinkActive = (path) =>
    location.pathname === path || (path !== '/' && location.pathname.startsWith(path));

  /*
   * Navbar background strategy:
   *
   * Crisp light ice-frosted bar (slate-50 -> white -> cyan-50/70) that cleanly
   * separates from the deep blue-950 hero, keeps the dark-blue/red CareDent
   * logo naturally visible without a separate box, and provides high contrast
   * across every page.
   */
  const headerBg = scrolled
    ? 'bg-white/95 backdrop-blur-xl border-b border-slate-200 shadow-md shadow-slate-900/10'
    : 'bg-gradient-to-r from-slate-50/95 via-white/95 to-cyan-50/90 backdrop-blur-md border-b border-slate-200/80 shadow-sm';

  return (
    <>
      {/* Main Header Navbar */}
      <header className="fixed w-full top-0 z-40">
        {/* The header's glass lives on its own layer, not the <header> itself: an
            ancestor with backdrop-filter stops the dropdowns' own backdrop-blur
            from reaching the page behind them. */}
        <div aria-hidden="true" className={`absolute inset-0 -z-10 pointer-events-none transition-all duration-500 ${headerBg}`} />
        <div className="container-page max-w-7xl">
          <div className="relative flex items-center justify-between py-2 sm:py-2.5 lg:py-3 gap-3 lg:gap-6">
            {/* Logo on the left, large and crisp on the light header */}
            <Link
              to="/"
              className="flex items-center shrink-0 py-0.5 transition-transform duration-300 hover:scale-[1.03]"
            >
              <img
                src="/CareDent_Logo.webp"
                alt="CareDent"
                className="h-20 sm:h-24 lg:h-24 xl:h-28 w-auto object-contain"
              />
            </Link>

            {/* Mobile & Tablet Centered CareDent Title */}
            <Link
              to="/"
              className="lg:hidden absolute left-1/2 -translate-x-1/2 text-2xl sm:text-3xl font-extrabold tracking-tight text-blue-950 hover:text-cyan-700 transition-colors whitespace-nowrap"
            >
              CareDent
            </Link>

            {/* Desktop Center Column: Big Centered CareDent + Nav Links */}
            <div className="hidden lg:flex flex-col items-center justify-center flex-1 min-w-0 gap-1.5">
              <Link
                to="/"
                className="text-3xl xl:text-4xl font-extrabold tracking-tight leading-none text-blue-950 hover:text-cyan-700 transition-colors whitespace-nowrap"
              >
                CareDent
              </Link>

              {/* Desktop Navigation Links */}
              <nav className="flex items-center gap-4 xl:gap-7">
              {navLinks.map((link) => {
                const active = isLinkActive(link.path);
                if (link.hasDropdown) {
                  return (
                    <div
                      key={link.name}
                      className="relative h-10 flex items-center group shrink-0"
                      onMouseEnter={() => setMegaMenuOpen(true)}
                      onMouseLeave={() => setMegaMenuOpen(false)}
                    >
                      <button
                        onClick={() => navigate('/products')}
                        className={`flex items-center gap-1 text-[13px] xl:text-sm font-medium tracking-tight whitespace-nowrap transition-colors ${active ? 'text-cyan-700 font-semibold' : 'text-slate-800 group-hover:text-cyan-700'
                          }`}
                      >
                        {link.name}
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${megaMenuOpen ? 'rotate-180' : ''
                            }`}
                        />
                      </button>

                      {/* Products Mega-Menu — unified light glass panel */}
                      {shouldRenderMegaMenu && (
                        <div
                          className={`absolute top-10 left-1/2 -translate-x-1/2 w-[560px] backdrop-blur-2xl bg-white/95 border border-slate-200 shadow-xl rounded-2xl overflow-hidden ${megaMenuOpen ? 'animate-drop-in' : 'animate-drop-out'}`}
                        >
                          <div className="grid grid-cols-2 divide-x divide-slate-200">
                            {/* Popular Models */}
                            <div className="p-4">
                              <p className="px-3 pt-1 pb-3 text-xs uppercase tracking-widest text-slate-500 font-semibold">Popular Models</p>
                              {chairs.slice(0, 4).map((chair) => (
                                <Link
                                  key={chair._id || chair.id}
                                  to={`/products/${chair.slug}`}
                                  onClick={() => setMegaMenuOpen(false)}
                                  className={MENU_ITEM}
                                >
                                  <span className="truncate">{chair.name}</span>
                                  <ArrowUpRight className={MENU_ARROW} />
                                </Link>
                              ))}
                            </div>

                            {/* Categories */}
                            <div className="p-4">
                              <p className="px-3 pt-1 pb-3 text-xs uppercase tracking-widest text-slate-500 font-semibold">Categories</p>
                              {PRODUCT_CATEGORIES.map(({ label, query }) => (
                                <Link
                                  key={query}
                                  to={`/products?category=${query}`}
                                  onClick={() => setMegaMenuOpen(false)}
                                  className={MENU_ITEM}
                                >
                                  <span className="truncate">{label}</span>
                                  <ArrowUpRight className={MENU_ARROW} />
                                </Link>
                              ))}
                            </div>
                          </div>

                          <Link
                            to="/products"
                            onClick={() => setMegaMenuOpen(false)}
                            className="group/all flex items-center justify-between gap-3 px-7 py-4 border-t border-slate-200 text-sm font-medium text-blue-950 hover:bg-slate-50 transition-colors"
                          >
                            <span>View all products</span>
                            <span className="w-7 h-7 rounded-full bg-blue-950 text-white flex items-center justify-center">
                              <ArrowUpRight className="w-3.5 h-3.5 group-hover/all:translate-x-0.5 group-hover/all:-translate-y-0.5 transition-transform" />
                            </span>
                          </Link>
                        </div>
                      )}
                    </div>
                  );
                }
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`text-[13px] xl:text-sm font-medium tracking-tight whitespace-nowrap shrink-0 transition-colors ${active ? 'text-cyan-700 font-semibold' : 'text-slate-800 hover:text-cyan-700'
                      }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
              </nav>
            </div>

            {/* Header Right Actions */}
            <div className="hidden lg:flex items-center gap-3.5 xl:gap-5 shrink-0">

              {isAuthenticated ? (
                <div className="relative" ref={accountMenuRef}>
                  <button
                    onClick={() => setAccountMenuOpen((v) => !v)}
                    aria-expanded={accountMenuOpen}
                    aria-haspopup="menu"
                    className="flex items-center gap-2 text-sm font-medium text-slate-800 hover:text-cyan-700 transition-colors"
                  >
                    <span className="w-7 h-7 rounded-full bg-blue-950 text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                      {initials(user?.name)}
                    </span>
                    <span className="max-w-[110px] truncate">{user?.name?.split(' ')[0] || 'Account'}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${accountMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {accountMenuOpen && (
                    <div className="absolute right-0 top-full mt-3 w-64 backdrop-blur-2xl bg-white/95 border border-slate-200 shadow-xl rounded-2xl overflow-hidden animate-drop-in">
                      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200">
                        <span className="w-9 h-9 rounded-full bg-blue-950 text-white flex items-center justify-center text-xs font-bold shrink-0">
                          {initials(user?.name)}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-slate-900 truncate">{user?.name}</div>
                          <div className="text-xs text-slate-500 truncate">{user?.email}</div>
                        </div>
                      </div>
                      <div className="p-2">
                        {isAdmin ? (
                          <Link
                            to="/admin"
                            onClick={() => setAccountMenuOpen(false)}
                            className={MENU_ITEM}
                          >
                            <span className="flex items-center gap-2.5">
                              <LayoutDashboard className="w-4 h-4" />
                              Admin Dashboard
                            </span>
                            <ArrowUpRight className={MENU_ARROW} />
                          </Link>
                        ) : (
                          <>
                            {[
                              { to: '/portal?tab=orders', label: 'My Orders', Icon: ShoppingBag },
                              { to: '/portal?tab=invoices', label: 'Invoices & Payments', Icon: FileDown },
                              { to: '/portal?tab=quotations', label: 'Quotations', Icon: FileText },
                              { to: '/portal?tab=service', label: 'Service Requests', Icon: Wrench },
                              { to: '/portal?tab=messages', label: 'My Enquiries', Icon: Mail },
                              { to: '/portal?tab=downloads', label: 'Downloads', Icon: Download },
                              { to: '/portal?tab=account', label: 'Profile & Password', Icon: User },
                            ].map(({ to, label, Icon }) => (
                              <Link
                                key={to}
                                to={to}
                                onClick={() => setAccountMenuOpen(false)}
                                className={MENU_ITEM}
                              >
                                <span className="flex items-center gap-2.5">
                                  <Icon className="w-4 h-4" />
                                  {label}
                                </span>
                                <ArrowUpRight className={MENU_ARROW} />
                              </Link>
                            ))}
                          </>
                        )}
                        <button
                          onClick={handleSignOut}
                          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 text-sm font-medium text-slate-800 hover:text-cyan-700 transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span>Login</span>
                </Link>
              )}

              <div className="w-px h-5 bg-slate-200" />

              <button
                onClick={() => onOpenQuoteModal && onOpenQuoteModal()}
                className="inline-flex items-center gap-2 rounded-full bg-cyan-600 hover:bg-cyan-700 text-white text-[13px] xl:text-sm font-medium px-4 xl:px-5 py-2 xl:py-2.5 whitespace-nowrap transition-all duration-300 hover:-translate-y-0.5 shadow-md shadow-cyan-600/20 hover:shadow-cyan-700/25 active:scale-95"
              >
                <span>Request Quote</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>

            {/* Mobile Actions */}
            <div className="flex lg:hidden items-center gap-1 ml-auto">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-800 hover:text-cyan-700 transition-transform duration-200"
                style={{ transform: mobileMenuOpen ? 'rotate(90deg)' : 'rotate(0deg)' }}
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {shouldRenderMobileMenu && (
          <div
            id="mobile-nav"
            className={`lg:hidden border-t border-slate-200 backdrop-blur-2xl bg-white/95 shadow-xl px-6 pt-4 pb-8 space-y-6 origin-top max-h-[calc(100dvh-6rem)] md:max-h-[calc(100dvh-8.25rem)] overflow-y-auto overscroll-contain ${mobileMenuOpen ? 'animate-drop-in' : 'animate-drop-out'}`}
          >
            <div className="space-y-1">
              {navLinks.map((link) => {
                const active = isLinkActive(link.path);
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`block py-3 text-base font-medium transition-colors ${active ? 'text-cyan-700 font-semibold' : 'text-black hover:text-cyan-700'
                      }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center gap-3 px-1 pb-1">
                    <span className="w-9 h-9 rounded-full bg-blue-950 text-white flex items-center justify-center text-xs font-bold shrink-0">
                      {initials(user?.name)}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">{user?.name}</div>
                      <div className="text-xs text-slate-500 truncate">{user?.email}</div>
                    </div>
                  </div>
                  <Link
                    to={isAdmin ? '/admin' : '/portal'}
                    className="w-full flex items-center justify-center gap-2 rounded-full border border-slate-300 py-2.5 text-slate-800 font-medium text-sm hover:border-cyan-600 hover:text-cyan-700 transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>{isAdmin ? 'Admin Dashboard' : 'My Account'}</span>
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center justify-center gap-2 rounded-full border border-red-200 text-red-600 py-2.5 font-medium text-sm hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign out</span>
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="w-full flex items-center justify-center gap-2 rounded-full border border-slate-300 py-2.5 text-slate-800 font-medium text-sm hover:border-cyan-600 hover:text-cyan-700 transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span>Customer Portal Login</span>
                </Link>
              )}

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenQuoteModal && onOpenQuoteModal();
                }}
                className="w-full rounded-full bg-cyan-600 hover:bg-cyan-700 text-white font-medium py-3 flex items-center justify-center gap-2 transition-colors"
              >
                <span>Request a Quote</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </header>

    </>
  );
}