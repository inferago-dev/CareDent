import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Images, Wrench, Award, Phone } from 'lucide-react';
import { COMPANY_DETAILS } from '../data/products';
import useParallax from '../hooks/useParallax';

const HERO_FACTS = [
  { icon: Images, title: 'Clinic Gallery', detail: 'View real setups', position: '-left-14 top-2', to: '/gallery' },
  { icon: Wrench, title: 'Site-Ready Installs', detail: 'Surveyed before delivery', position: '-right-10 bottom-16' },
  { icon: Award, title: 'Sales · Service', detail: 'Support, end to end', position: 'right-12 -top-5' },
];

/* Inline hero entrance animations — triggered once on mount, not on scroll */
const heroEnter = {
  label:   { animation: 'fade-in 600ms cubic-bezier(0.22, 1, 0.36, 1) 100ms both' },
  h1:      { animation: 'hero-rise 900ms cubic-bezier(0.22, 1, 0.36, 1) 180ms both' },
  tagline: { animation: 'fade-in 700ms cubic-bezier(0.22, 1, 0.36, 1) 320ms both' },
  ctas:    { animation: 'fade-in 700ms cubic-bezier(0.22, 1, 0.36, 1) 440ms both' },
  phone:   { animation: 'fade-in 600ms cubic-bezier(0.22, 1, 0.36, 1) 560ms both' },
  image:   { animation: 'hero-scale 1000ms cubic-bezier(0.22, 1, 0.36, 1) 200ms both' },
  // `backwards`, not `both`: the cards hold their start state through the delay,
  // then hand control back so their hover lift still works afterwards.
  card0:   { animation: 'hero-zoom 900ms cubic-bezier(0.22, 1, 0.36, 1) 600ms backwards' },
  card1:   { animation: 'hero-zoom 900ms cubic-bezier(0.22, 1, 0.36, 1) 740ms backwards' },
  card2:   { animation: 'hero-zoom 900ms cubic-bezier(0.22, 1, 0.36, 1) 880ms backwards' },
};

export default function Hero({ onOpenQuoteModal }) {
  const [isBlurVisible, setIsBlurVisible] = useState(true);
  const parallaxRef = useParallax(0.08);
  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsBlurVisible(!entry.isIntersecting);
      },
      { root: null, threshold: 0.1 }
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);
  return (
    <section className="relative overflow-hidden text-white bg-blue-950 pt-28 sm:pt-36 lg:pt-36 pb-14 lg:pb-16 lg:min-h-screen lg:flex lg:items-center">
      {/* Concentric circles pattern */}
      <svg
        className={`absolute -right-72 top-1/2 -translate-y-1/2 w-[600px] h-[600px] sm:w-[1200px] sm:h-[1200px] pointer-events-none transition-opacity duration-500 mask-[linear-gradient(to_right,transparent,black_40%)] ${isBlurVisible ? 'opacity-100' : 'opacity-0'}`}
        viewBox="0 0 800 800"
        fill="none"
      >
        {[100, 140, 180, 220, 260, 300, 340, 380, 420, 460, 500, 540, 580, 620, 660, 700, 740, 780, 820].map((r, i) => (
          <circle
            key={r}
            cx="400"
            cy="400"
            r={r}
            stroke="white"
            strokeOpacity={0.12 - i * 0.01}
            strokeWidth="1"
          />
        ))}
      </svg>

      {/* Glassmorphism blur glow */}
      <div className={`absolute inset-x-0 bottom-0 h-64 pointer-events-none transition-opacity duration-500 ${isBlurVisible ? 'opacity-100' : 'opacity-0'}`}>
        <div className="absolute -bottom-16 right-0 w-[500px] h-[500px] bg-cyan-500/20 rounded-full blur-[100px]" />
        <div className="absolute -bottom-20 right-1/4 w-[600px] h-[600px] bg-blue-500/20 rounded-full blur-[100px]" />
        <div className="absolute inset-0 backdrop-blur-2xl mask-[linear-gradient(to_top,black,transparent)]" />
      </div>

      <div ref={parallaxRef} className="relative container-page max-w-7xl will-change-transform w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-16 lg:gap-24 items-center">

          {/* Left Content */}
          <div className="lg:col-span-7 space-y-6">
            <span style={heroEnter.label} className="block text-xs uppercase tracking-widest text-slate-400">
              Dental Equipment &amp; Clinical Solutions · Chennai, Tamil Nadu
            </span>

            <h1 style={heroEnter.h1} className="text-4xl sm:text-5xl lg:text-6xl tracking-tighter font-medium">
              <span className="text-cyan-500 font-playfair italic">Dental chairs</span> that come with the engineers who service them.
            </h1>

            <p style={heroEnter.tagline} className="text-slate-400 text-base leading-relaxed tracking-tight max-w-xl">
              We survey your room before you buy, install it ourselves, and pick up
              the phone when something goes wrong. Spares held in stock, so most
              repairs finish in a single visit.
            </p>

            {/* CTAs */}
            <div style={heroEnter.ctas} className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 font-medium rounded-full tracking-tighter bg-white text-blue-950 hover:bg-blue-300 px-2 ps-5 py-2 transition-colors"
              >
                <span>Explore Products</span>
                <ArrowRight className="w-8 h-8 bg-blue-950 p-2 text-white rounded-full" />
              </Link>

              <button
                onClick={() => onOpenQuoteModal()}
                className="inline-flex items-center gap-2 rounded-full tracking-tighter hover:bg-white/5 border border-white/20 text-white px-6 py-3 transition-colors"
              >
                Request a Quote
              </button>
            </div>

            {/* Most enquiries for equipment at this price start as a phone call,
                so the number is a primary action rather than a footer detail. */}
            <a
              href={COMPANY_DETAILS.phoneHrefs[0]}
              style={heroEnter.phone}
              className="inline-flex items-center gap-2.5 text-sm text-slate-300 hover:text-cyan-400 transition-colors pt-1"
            >
              <Phone className="w-4 h-4 text-cyan-500" />
              <span>
                Or talk to {COMPANY_DETAILS.founder.replace('Mr. ', '')} directly —{' '}
                <span className="font-semibold text-white">{COMPANY_DETAILS.phoneNumbers[0]}</span>
              </span>
            </a>

          </div>

          {/* Right Image with Floating Stats */}
          <div className="lg:col-span-5 relative flex flex-col items-center justify-center mt-10 lg:mt-0 lg:min-h-[600px]">
            <div className="relative w-full max-w-[320px] sm:max-w-[400px] lg:max-w-[500px] aspect-square flex items-center justify-center">

              {/* The three trust cards float around the tooth from sm up. On a
                  narrow phone the box is ~320px wide and each card is ~180px,
                  so floating them put two cards on top of the image and pushed
                  the outer edges past the viewport (only the global
                  overflow-x:hidden was keeping that off-screen). Below sm the
                  same three facts render as the strip underneath instead. */}
              {HERO_FACTS.map(({ icon: Icon, title, detail, position, to }, i) => {
                const Tag = to ? Link : 'div';
                return (
                  <Tag
                    key={title}
                    {...(to ? { to } : {})}
                    style={heroEnter[`card${i}`]}
                    className={`hidden sm:flex absolute z-20 backdrop-blur-xl bg-white/5 border border-white/10 p-2 pe-4 rounded-2xl items-center gap-3.5 hover:-translate-y-1 transition-all ${to ? 'cursor-pointer hover:bg-white/10 hover:border-cyan-400/40' : 'cursor-default'} ${position}`}
                  >
                    <div className="bg-cyan-500/20 p-2.5 rounded-xl border border-cyan-500/20">
                      <Icon className="w-6 h-6 text-cyan-500" />
                    </div>
                    <div className="text-left">
                      <div className="text-white text-sm sm:text-base tracking-tight">{title}</div>
                      <div className="text-slate-400 text-xs tracking-tight">{detail}</div>
                    </div>
                  </Tag>
                );
              })}

              {/* The Tooth Image */}
              <img
                src="/Tooth.png"
                alt=""
                width="360" height="360"
                style={heroEnter.image}
                className="relative z-10 w-full h-full object-contain drop-shadow-[0_0_80px_rgba(34,211,238,0.15)] hover:scale-105 transition-transform duration-700 ease-out"
                fetchPriority="high"
                decoding="async"
              />
            </div>

            {/* Phone layout for the same three facts. */}
            <ul className="sm:hidden grid grid-cols-3 gap-2 w-full mt-6">
              {HERO_FACTS.map(({ icon: Icon, title, detail, to }, i) => {
                const content = (
                  <>
                    <Icon className="w-5 h-5 text-cyan-500 mx-auto" />
                    <div className="text-white text-xs tracking-tight mt-2 leading-snug">{title}</div>
                    <div className="text-slate-400 text-[11px] tracking-tight leading-snug mt-0.5">{detail}</div>
                  </>
                );
                return (
                  <li
                    key={title}
                    style={heroEnter[`card${i}`]}
                    className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-3 text-center"
                  >
                    {to ? <Link to={to} className="block">{content}</Link> : content}
                  </li>
                );
              })}
            </ul>
          </div>

        </div>
      </div>
    </section>
  );
}