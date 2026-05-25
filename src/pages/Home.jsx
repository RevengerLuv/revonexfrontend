import React, { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';

const HERO_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_080021_d598092b-c4c2-4e53-8e46-94cf9064cd50.mp4';

const CAPABILITIES_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_094631_d30ab262-45ee-4b7d-99f3-5d5848c8ef13.mp4';

const FADE_MS = 500;
const FADE_OUT_LEAD = 0.55;

const easeOut = [0.16, 1, 0.3, 1];

function ArrowUpRight({ className = 'h-6 w-6' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7 17L17 7M7 7h10v10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlayIcon({ className = 'h-6 w-6' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <polygon points="6 4 20 12 6 20 6 4" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M12 7v5l3.4 2.1"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
      <path d="M3 12h18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path
        d="M12 3c2.2 2.4 3.4 5.4 3.4 9S14.2 18.6 12 21c-2.2-2.4-3.4-5.4-3.4-9S9.8 5.4 12 3Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MaterialIcon({ path }) {
  return (
    <svg className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

function FadingVideo({ src, className, style }) {
  const videoRef = useRef(null);
  const rafRef = useRef(null);
  const monitorRafRef = useRef(null);
  const fadingOutRef = useRef(false);
  const resetTimerRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const cancelFade = () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    const cancelMonitor = () => {
      if (monitorRafRef.current) {
        cancelAnimationFrame(monitorRafRef.current);
        monitorRafRef.current = null;
      }
    };

    const fadeTo = (target, duration = FADE_MS) => {
      cancelFade();

      const rawOpacity = parseFloat(video.style.opacity);
      const startOpacity = Number.isFinite(rawOpacity) ? rawOpacity : 0;
      const startedAt = performance.now();

      const step = (now) => {
        const progress = Math.min((now - startedAt) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        video.style.opacity = String(startOpacity + (target - startOpacity) * eased);

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(step);
    };

    const maybeFadeOut = () => {
      const remaining = video.duration - video.currentTime;
      if (!fadingOutRef.current && remaining <= FADE_OUT_LEAD && remaining > 0) {
        fadingOutRef.current = true;
        fadeTo(0);
      }
    };

    const monitorPlayback = () => {
      maybeFadeOut();
      monitorRafRef.current = requestAnimationFrame(monitorPlayback);
    };

    const startMonitor = () => {
      cancelMonitor();
      monitorRafRef.current = requestAnimationFrame(monitorPlayback);
    };

    const handleLoadedData = () => {
      video.style.opacity = '0';
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
      fadeTo(1);
      startMonitor();
    };

    const handleTimeUpdate = () => {
      maybeFadeOut();
    };

    const handleEnded = () => {
      cancelMonitor();
      video.style.opacity = '0';
      resetTimerRef.current = setTimeout(() => {
        video.currentTime = 0;
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
        fadingOutRef.current = false;
        fadeTo(1);
        startMonitor();
      }, 100);
    };

    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', handleEnded);

    return () => {
      cancelFade();
      cancelMonitor();
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', handleEnded);
    };
  }, []);

  return (
    <video
      ref={videoRef}
      src={src}
      className={className}
      style={{ ...style, opacity: 0 }}
      autoPlay
      muted
      playsInline
      preload="auto"
    />
  );
}

function BlurText({ text, className = '' }) {
  const words = text.split(' ');
  const ref = useRef(null);
  const inViewRef = useRef(false);
  const [, forceRender] = React.useReducer((value) => value + 1, 0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !inViewRef.current) {
          inViewRef.current = true;
          forceRender();
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <p
      ref={ref}
      className={`${className} flex flex-wrap justify-center`}
      style={{ rowGap: '0.1em', letterSpacing: 0 }}
    >
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          className="inline-block"
          style={{ marginRight: '0.28em' }}
          initial={{ filter: 'blur(10px)', opacity: 0, y: 50 }}
          animate={
            inViewRef.current
              ? {
                  filter: ['blur(10px)', 'blur(5px)', 'blur(0px)'],
                  opacity: [0, 0.5, 1],
                  y: [50, -5, 0],
                }
              : undefined
          }
          transition={{
            duration: 0.7,
            times: [0, 0.5, 1],
            ease: 'easeOut',
            delay: (index * 100) / 1000,
          }}
        >
          {word}
        </motion.span>
      ))}
    </p>
  );
}

function MotionFade({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      className={className}
      initial={{ filter: 'blur(10px)', opacity: 0, y: 20 }}
      whileInView={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.8, delay, ease: easeOut }}
    >
      {children}
    </motion.div>
  );
}

const capabilityCards = [
  {
    title: 'Automated Store & Delivery',
    iconPath:
      'M4 6h16v12H4V6Zm2 2v8h12V8H6Zm3 10h6v2H9v-2Zm-1-8h8v2H8v-2Z',
    tags: ['Instant fulfillment', 'Product control', 'Hands-free delivery'],
    body: 'Launch digital products with instant order handling, automated delivery, and inventory control built into the mission console.',
  },
  {
    title: 'Secure & Private by Design',
    iconPath:
      'M12 2 5 5v6c0 4.55 2.99 8.79 7 10 4.01-1.21 7-5.45 7-10V5l-7-3Zm0 2.2 5 2.14V11c0 3.31-1.99 6.53-5 7.75C8.99 17.53 7 14.31 7 11V6.34l5-2.14Zm-1 4.8h2v4h-2V9Zm0 5h2v2h-2v-2Z',
    tags: ['Encrypted flows', 'Abuse controls', 'DDoS aware'],
    body: 'Protect stores, customers, and payments with hardened access patterns, security monitoring, and guarded platform surfaces.',
  },
  {
    title: 'Sales & Customer Insights',
    iconPath:
      'M5 19h14v2H5v-2Zm1-2h2V9H6v8Zm5 0h2V5h-2v12Zm5 0h2v-6h-2v6Z',
    tags: ['Revenue view', 'Traffic signals', 'Product analytics'],
    body: 'Track revenue, orders, products, traffic, and customers in one orbit so every launch decision has useful telemetry.',
  },
  {
    title: 'Builder, Plugins & Scale',
    iconPath:
      'M4 4h7v7H4V4Zm2 2v3h3V6H6Zm7-2h7v7h-7V4Zm2 2v3h3V6h-3ZM4 13h7v7H4v-7Zm2 2v3h3v-3H6Zm10-2h2v3h3v2h-3v3h-2v-3h-3v-2h3v-3Z',
    tags: ['Store builder', 'Plugin systems', 'Team workflows'],
    body: 'Shape storefronts, activate plugins, connect domains, and grow into staff workflows without leaving the command deck.',
  },
];

const pricingTiers = [
  {
    name: 'Free Plan',
    price: 'INR 0',
    period: '/forever',
    description: 'For first launch checks and early store setup.',
    features: [
      'Launch 18 digital products',
      'Manage 5 active stores',
      'Basic store builder',
      'Order management',
      'Essential analytics',
      'Email support',
    ],
    cta: 'Start Free',
    path: '/register',
  },
  {
    name: 'Starter',
    price: 'INR 249',
    period: '/month',
    description: 'For operators building repeatable digital commerce.',
    features: [
      'Sell 30 high-value products',
      'Run 15 managed stores',
      'Advanced analytics',
      'Auto order processing',
      'Custom branding',
      'Priority support',
    ],
    cta: 'Get Started',
    path: '/plans',
  },
  {
    name: 'Pro',
    price: 'INR 549',
    period: '/month',
    description: 'For serious builders scaling a multi-store system.',
    features: [
      '50 premium products',
      '30 scalable stores',
      'Custom store subdomain',
      'Revenue analytics',
      '0% transaction fees',
      'Dedicated support',
    ],
    cta: 'Go Pro',
    path: '/plans',
    featured: true,
  },
];

const navLinks = ['Home', 'Create Store', 'Dashboard', 'Profile', 'Pricing'];

const Home = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const goToLaunch = () => {
    navigate(isAuthenticated ? '/dashboard' : '/register');
  };

  const handleNav = (label) => {
    if (label === 'Home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const path = {
      'Create Store': '/create-store',
      Dashboard: '/dashboard',
      Profile: '/profile',
    }[label];

    if (path) {
      navigate(path);
      return;
    }

    const target = { Pricing: 'pricing' }[label];

    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="min-h-screen bg-black text-white font-body">
      <nav className="fixed left-0 right-0 top-4 z-50 px-8 lg:px-16">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="liquid-glass flex h-12 w-12 items-center justify-center rounded-full text-4xl italic leading-none text-white font-heading"
            aria-label="Revonex home"
          >
            a
          </button>

          <div className="liquid-glass hidden items-center gap-1 rounded-full px-1.5 py-1.5 font-body md:flex">
            {navLinks.map((link) => (
              <button
                key={link}
                onClick={() => handleNav(link)}
                className="rounded-full px-3 py-2 text-sm font-medium text-white/90"
              >
                {link}
              </button>
            ))}
            <button
              onClick={goToLaunch}
              className="flex items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 py-2 text-sm font-semibold text-black"
            >
              {isAuthenticated ? 'Dashboard' : 'Start Free'}
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div className="h-12 w-12" aria-hidden="true" />
        </div>
      </nav>

      <section className="relative flex h-screen overflow-hidden bg-black">
        <FadingVideo
          src={HERO_VIDEO}
          className="absolute left-1/2 top-0 z-0 -translate-x-1/2 object-cover object-top"
          style={{ width: '120%', height: '120%' }}
        />

        <div className="relative z-10 flex h-screen w-full flex-col">
          <div className="flex h-full flex-col items-center justify-center px-4 pb-28 pt-24 text-center">
            <MotionFade delay={0.4}>
              <div className="liquid-glass inline-flex items-center gap-2 rounded-full px-1.5 py-1.5">
                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-black">Live</span>
                <span className="pr-3 text-sm text-white/90">Revonex v1.0 Live</span>
              </div>
            </MotionFade>

            <BlurText
              text="Build Your Digital Empire Today"
              className="mt-7 max-w-2xl font-heading text-6xl italic leading-[0.8] text-white md:text-7xl lg:text-[5.5rem]"
            />

            <MotionFade
              delay={0.8}
              className="mt-4 max-w-2xl text-sm font-light leading-tight text-white md:text-base"
            >
              The all-in-one platform to launch, manage, and scale your digital business empire.
            </MotionFade>

            <MotionFade delay={1.1} className="mt-6 flex flex-wrap items-center justify-center gap-6">
              <button
                onClick={goToLaunch}
                className="liquid-glass-strong flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-white"
              >
                Start Building Free
                <ArrowUpRight className="h-5 w-5" />
              </button>
              <button
                onClick={() => document.getElementById('capabilities')?.scrollIntoView({ behavior: 'smooth' })}
                className="flex items-center gap-2 text-sm font-medium text-white"
              >
                See Features
                <PlayIcon className="h-4 w-4" />
              </button>
            </MotionFade>

            <MotionFade delay={1.3} className="mt-8 flex flex-wrap items-stretch justify-center gap-4">
              {[
                { icon: <GlobeIcon />, value: '10K+', label: 'Active Stores' },
                { icon: <ClockIcon />, value: '$50M+', label: 'Monthly Sales' },
                { icon: <ClockIcon />, value: '99.9%', label: 'Uptime' },
                { icon: <GlobeIcon />, value: '150+', label: 'Countries' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="liquid-glass flex w-[155px] flex-col justify-between rounded-[1.25rem] p-4 text-left sm:w-[170px]"
                >
                  <div className="flex h-7 w-7 items-center justify-center text-white">{stat.icon}</div>
                  <div className="mt-6">
                    <div
                      className="font-heading text-3xl italic leading-none text-white md:text-4xl"
                      style={{ letterSpacing: 0 }}
                    >
                      {stat.value}
                    </div>
                    <div className="mt-2 font-body text-xs font-light text-white">{stat.label}</div>
                  </div>
                </div>
              ))}
            </MotionFade>
          </div>
        </div>
      </section>

      <section
        id="capabilities"
        className="relative min-h-screen overflow-hidden bg-black"
      >
        <FadingVideo
          src={CAPABILITIES_VIDEO}
          className="absolute inset-0 z-0 h-full w-full object-cover"
        />

        <div className="relative z-10 flex min-h-screen flex-col px-8 pb-10 pt-24 md:px-16 lg:px-20">
          <MotionFade className="mb-auto">
            <p className="mb-6 font-body text-sm text-white/80">// Everything You Need to Succeed</p>
            <h2
              className="font-heading text-6xl italic leading-[0.9] text-white md:text-7xl lg:text-[6rem]"
              style={{ letterSpacing: 0 }}
            >
              Build, sell,
              <br />
              and scale in orbit
            </h2>
          </MotionFade>

          <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            {capabilityCards.map((card, index) => (
              <motion.article
                key={card.title}
                className="liquid-glass flex min-h-[330px] flex-col rounded-[1.25rem] p-6"
                initial={{ filter: 'blur(10px)', opacity: 0, y: 20 }}
                whileInView={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.8, delay: index * 0.12, ease: easeOut }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="liquid-glass flex h-11 w-11 shrink-0 items-center justify-center rounded-[0.75rem]">
                    <MaterialIcon path={card.iconPath} />
                  </div>
                  <div className="flex max-w-[70%] flex-wrap justify-end gap-1.5">
                    {card.tags.map((tag) => (
                      <span
                        key={tag}
                        className="liquid-glass whitespace-nowrap rounded-full px-3 py-1 font-body text-[11px] text-white/90"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex-1" />

                <div className="mt-6">
                  <h3
                    className="font-heading text-3xl italic leading-none text-white md:text-4xl"
                    style={{ letterSpacing: 0 }}
                  >
                    {card.title}
                  </h3>
                  <p className="mt-3 max-w-[32ch] font-body text-sm font-light leading-snug text-white/90">
                    {card.body}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section id="system" className="relative overflow-hidden bg-black px-6 py-24 md:px-16 lg:px-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <MotionFade>
            <p className="mb-5 font-body text-sm text-white/70">// Revonex Global System</p>
            <h2
              className="font-heading text-5xl italic leading-[0.9] text-white md:text-7xl"
              style={{ letterSpacing: 0 }}
            >
              One command layer
              <br />
              for every store
            </h2>
            <p className="mt-6 max-w-xl font-body text-base font-light leading-tight text-white/85">
              The original Revonex system banner now sits inside the cinematic launch story:
              stores, payments, products, analytics, and customer operations connected like
              one flight map.
            </p>
            <button
              onClick={() => navigate('/dashboard')}
              className="liquid-glass-strong mt-8 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-white"
            >
              Open Mission Control
              <ArrowUpRight className="h-5 w-5" />
            </button>
          </MotionFade>

          <MotionFade delay={0.12}>
            <div className="liquid-glass rounded-[1.25rem] p-3">
              <img
                src="/revonex-global-system.png"
                alt="Revonex global system"
                className="h-auto w-full rounded-[1rem] object-contain"
              />
            </div>
          </MotionFade>
        </div>
      </section>

      <section id="pricing" className="relative overflow-hidden bg-black px-6 py-24 md:px-16 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <MotionFade className="mx-auto max-w-3xl text-center">
            <p className="mb-5 font-body text-sm text-white/70">// Pricing</p>
            <h2
              className="font-heading text-5xl italic leading-[0.9] text-white md:text-7xl"
              style={{ letterSpacing: 0 }}
            >
              Choose your launch window
            </h2>
            <p className="mx-auto mt-5 max-w-2xl font-body text-base font-light leading-tight text-white/80">
              Start free, then unlock more products, stores, analytics, and scale as your
              commerce mission grows.
            </p>
          </MotionFade>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
            {pricingTiers.map((tier, index) => (
              <motion.article
                key={tier.name}
                className={`liquid-glass flex min-h-[520px] flex-col rounded-[1.25rem] p-7 ${
                  tier.featured ? 'ring-1 ring-white/35' : ''
                }`}
                initial={{ filter: 'blur(10px)', opacity: 0, y: 20 }}
                whileInView={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.75, delay: index * 0.1, ease: easeOut }}
              >
                {tier.featured && (
                  <div className="mb-5 w-fit rounded-full bg-white px-3 py-1 font-body text-xs font-semibold text-black">
                    Most Popular
                  </div>
                )}
                <h3
                  className="font-heading text-4xl italic leading-none text-white"
                  style={{ letterSpacing: 0 }}
                >
                  {tier.name}
                </h3>
                <p className="mt-4 min-h-[42px] font-body text-sm font-light leading-snug text-white/80">
                  {tier.description}
                </p>
                <div className="mt-8 flex items-end gap-2">
                  <span
                    className="font-heading text-5xl italic leading-none text-white"
                    style={{ letterSpacing: 0 }}
                  >
                    {tier.price}
                  </span>
                  <span className="pb-1 font-body text-sm text-white/65">{tier.period}</span>
                </div>

                <div className="mt-8 space-y-3">
                  {tier.features.map((feature) => (
                    <div key={feature} className="flex items-start gap-3 font-body text-sm text-white/85">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-white" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => navigate(tier.path)}
                  className={`mt-auto inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold ${
                    tier.featured
                      ? 'liquid-glass-strong text-white'
                      : 'bg-white text-black'
                  }`}
                >
                  {tier.cta}
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-black px-6 py-24 md:px-16 lg:px-20">
        <MotionFade className="mx-auto max-w-4xl text-center">
          <p className="mb-5 font-body text-sm text-white/70">// Final Approach</p>
          <h2
            className="font-heading text-5xl italic leading-[0.9] text-white md:text-7xl"
            style={{ letterSpacing: 0 }}
          >
            Ready to build your digital empire?
          </h2>
          <p className="mx-auto mt-5 max-w-2xl font-body text-base font-light leading-tight text-white/80">
            Keep the cinematic launch, keep the working Revonex platform. Create your
            store, manage products, and scale from one unified cockpit.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
            <button
              onClick={goToLaunch}
              className="liquid-glass-strong inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-white"
            >
              Start Building Free
              <ArrowUpRight className="h-5 w-5" />
            </button>
            <button
              onClick={() => navigate('/create-store')}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black"
            >
              Create Store
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </MotionFade>
      </section>

      <footer className="relative bg-black px-6 pb-10 pt-8 md:px-16 lg:px-20">
        <div className="liquid-glass mx-auto flex max-w-7xl flex-col gap-8 rounded-[1.25rem] p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="font-heading text-4xl italic leading-none text-white">Revonex</div>
            <p className="mt-2 max-w-sm font-body text-sm font-light text-white/70">
              Build your digital empire with a cinematic launch surface and a real commerce engine underneath.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-3 font-body text-sm text-white/75">
            <Link to="/plans" className="hover:text-white">Pricing</Link>
            <Link to="/about-us" className="hover:text-white">About Us</Link>
            <Link to="/blog" className="hover:text-white">Blog</Link>
            <Link to="/faq" className="hover:text-white">FAQs</Link>
            <Link to="/contact" className="hover:text-white">Contact</Link>
            <Link to="/terms" className="hover:text-white">Terms</Link>
            <Link to="/privacy" className="hover:text-white">Privacy</Link>
            <Link to="/refunds-and-cancelletion" className="hover:text-white">Refunds</Link>
          </div>
        </div>
      </footer>
    </main>
  );
};

export default Home;
