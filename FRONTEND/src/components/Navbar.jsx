import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  User, ArrowRight, ArrowUpRight, Menu, X, ChevronDown, LogOut, LayoutDashboard,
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
  'group/item flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white transition-colors';
const MENU_ARROW =
  'w-3.5 h-3.5 shrink-0 text-white/0 group-hover/item:text-white -translate-x-1 group-hover/item:translate-x-0 transition-all';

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
   * The site has both dark-hero pages (/) and white-bg pages (/contact, /about…).
   * A fully transparent navbar puts white text on a white background on those pages.
   *
   * Solution: always apply a top-of-page gradient that fades from dark → transparent,
   * giving the white nav text a dark backdrop without covering the page content.
   * Once the user scrolls down, switch to a frosted-glass dark panel.
   */
  const headerBg = scrolled
    ? 'bg-blue-950/90 backdrop-blur-xl border-b border-white/10 shadow-lg shadow-blue-950/20'
    : 'bg-gradient-to-b from-blue-950/70 via-blue-950/30 to-transparent backdrop-blur-sm';

  return (
    <>
      {/* Main Header Navbar */}
      <header className="fixed w-full top-0 z-40">
        {/* The header's glass lives on its own layer, not the <header> itself: an
            ancestor with backdrop-filter stops the dropdowns' own backdrop-blur
            from reaching the page behind them. */}
        <div aria-hidden="true" className={`absolute inset-0 -z-10 pointer-events-none transition-all duration-500 ${headerBg}`} />
        <div className="container-page max-w-7xl">
          {/* Tablet & Desktop Centered Brand Title above navbar */}
          <div className="hidden md:flex items-center justify-center pt-2.5 pb-0.5">
            <Link
              to="/"
              className="text-lg xl:text-xl font-semibold tracking-tight text-white hover:text-cyan-400 transition-colors whitespace-nowrap"
            >
              CareDent
            </Link>
          </div>

          <div className="relative flex items-center justify-between h-24 md:h-20 gap-4">
            {/* Logo */}
            <Link to="/" className="flex items-center shrink-0">
              <img
                src="/CareDent_Logo.webp"
                alt="CareDent"
                className="h-14 sm:h-16 w-auto object-contain"
              />
            </Link>

            {/* Mobile Centered Title */}
            <Link
              to="/"
              className="md:hidden absolute left-1/2 -translate-x-1/2 text-lg font-semibold tracking-tight text-white whitespace-nowrap"
            >
              CareDent
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-4 xl:gap-7">
              {navLinks.map((link) => {
                const active = isLinkActive(link.path);
                if (link.hasDropdown) {
                  return (
                    <div
                      key={link.name}
                      className="relative h-24 md:h-20 flex items-center group shrink-0"
                      onMouseEnter={() => setMegaMenuOpen(true)}
                      onMouseLeave={() => setMegaMenuOpen(false)}
                    >
                      <button
                        onClick={() => navigate('/products')}
                        className={`flex items-center gap-1 text-[13px] xl:text-sm font-medium tracking-tight whitespace-nowrap transition-colors ${active ? 'text-cyan-400' : 'text-white/90 group-hover:text-cyan-400'
                          }`}
                      >
                        {link.name}
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${megaMenuOpen ? 'rotate-180' : ''
                            }`}
                        />
                      </button>

                      {/* Products Mega-Menu — unified transparent glass panel, no split */}
                      {shouldRenderMegaMenu && (
                        <div
                          className={`absolute top-24 md:top-20 left-1/2 -translate-x-1/2 w-[560px] backdrop-blur-2xl bg-blue-950/60 border border-white/10 rounded-2xl overflow-hidden ${megaMenuOpen ? 'animate-drop-in' : 'animate-drop-out'}`}
                        >
                          <div className="grid grid-cols-2 divide-x divide-white/10">
                            {/* Popular Models */}
                            <div className="p-4">
                              <p className="px-3 pt-1 pb-3 text-xs uppercase tracking-widest text-slate-400">Popular Models</p>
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
                              <p className="px-3 pt-1 pb-3 text-xs uppercase tracking-widest text-slate-400">Categories</p>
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
                            className="group/all flex items-center justify-between gap-3 px-7 py-4 border-t border-white/10 text-sm font-medium text-white hover:bg-white/5 transition-colors"
                          >
                            <span>View all products</span>
                            <span className="w-7 h-7 rounded-full bg-white text-blue-950 flex items-center justify-center">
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
                    className={`text-[13px] xl:text-sm font-medium tracking-tight whitespace-nowrap shrink-0 transition-colors ${active ? 'text-cyan-400' : 'text-white/90 hover:text-cyan-400'
                      }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            {/* Header Right Actions */}
            <div className="hidden lg:flex items-center gap-3.5 xl:gap-5 shrink-0">

              {isAuthenticated ? (
                <div className="relative" ref={accountMenuRef}>
                  <button
                    onClick={() => setAccountMenuOpen((v) => !v)}
                    aria-expanded={accountMenuOpen}
                    aria-haspopup="menu"
                    className="flex items-center gap-2 text-sm font-medium text-white/90 hover:text-cyan-400 transition-colors"
                  >
                    <span className="w-7 h-7 rounded-full bg-cyan-600 text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                      {initials(user?.name)}
                    </span>
                    <span className="max-w-[110px] truncate">{user?.name?.split(' ')[0] || 'Account'}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${accountMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {accountMenuOpen && (
                    <div className="absolute right-0 top-full mt-3 w-64 backdrop-blur-2xl bg-blue-950/60 border border-white/10 rounded-2xl overflow-hidden animate-drop-in">
                      <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
                        <span className="w-9 h-9 rounded-full bg-white text-blue-950 flex items-center justify-center text-xs font-bold shrink-0">
                          {initials(user?.name)}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-white truncate">{user?.name}</div>
                          <div className="text-xs text-slate-400 truncate">{user?.email}</div>
                        </div>
                      </div>
                      <div className="p-2">
                        <Link
                          to={isAdmin ? '/admin' : '/portal'}
                          onClick={() => setAccountMenuOpen(false)}
                          className={MENU_ITEM}
                        >
                          <span className="flex items-center gap-2.5">
                            <LayoutDashboard className="w-4 h-4" />
                            {isAdmin ? 'Admin Dashboard' : 'My Account'}
                          </span>
                          <ArrowUpRight className={MENU_ARROW} />
                        </Link>
                        <button
                          onClick={handleSignOut}
                          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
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
                  className="flex items-center gap-1.5 text-sm font-medium text-white/90 hover:text-cyan-400 transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span>Login</span>
                </Link>
              )}

              <div className="w-px h-5 bg-white/20" />

              <button
                onClick={() => onOpenQuoteModal && onOpenQuoteModal()}
                className="inline-flex items-center gap-2 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white text-[13px] xl:text-sm px-4 xl:px-5 py-2 xl:py-2.5 whitespace-nowrap transition-all duration-300 hover:-translate-y-0.5 shadow-lg shadow-cyan-600/20 hover:shadow-cyan-500/30 active:scale-95"
              >
                <span>Request Quote</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>

            {/* Mobile Actions */}
            <div className="flex lg:hidden items-center gap-1">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-white/90 hover:text-cyan-400 transition-transform duration-200"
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
            className={`lg:hidden border-t border-white/10 backdrop-blur-2xl bg-blue-950/85 px-6 pt-4 pb-8 space-y-6 origin-top max-h-[calc(100dvh-6rem)] md:max-h-[calc(100dvh-7.5rem)] overflow-y-auto overscroll-contain ${mobileMenuOpen ? 'animate-drop-in' : 'animate-drop-out'}`}
          >
            <div className="space-y-1">
              {navLinks.map((link) => {
                const active = isLinkActive(link.path);
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`block py-3 text-base font-medium transition-colors ${active ? 'text-cyan-400' : 'text-white/80 hover:text-cyan-400'
                      }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </div>

            <div className="pt-4 border-t border-white/10 space-y-3">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center gap-3 px-1 pb-1">
                    <span className="w-9 h-9 rounded-full bg-cyan-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                      {initials(user?.name)}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate">{user?.name}</div>
                      <div className="text-xs text-slate-400 truncate">{user?.email}</div>
                    </div>
                  </div>
                  <Link
                    to={isAdmin ? '/admin' : '/portal'}
                    className="w-full flex items-center justify-center gap-2 rounded-full border border-white/20 py-2.5 text-white/80 font-medium text-sm hover:border-cyan-400 hover:text-cyan-400 transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>{isAdmin ? 'Admin Dashboard' : 'My Account'}</span>
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center justify-center gap-2 rounded-full border border-red-400/30 text-red-400 py-2.5 font-medium text-sm hover:bg-red-950/30 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign out</span>
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="w-full flex items-center justify-center gap-2 rounded-full border border-white/20 py-2.5 text-white/80 font-medium text-sm hover:border-cyan-400 hover:text-cyan-400 transition-colors"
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
                className="w-full rounded-full bg-cyan-600 hover:bg-cyan-500 text-white font-medium py-3 flex items-center justify-center gap-2 transition-colors"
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