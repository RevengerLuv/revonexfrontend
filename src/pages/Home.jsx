import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';

const HERO_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_080021_d598092b-c4c2-4e53-8e46-94cf9064cd50.mp4';

const CAPABILITIES_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_094631_d30ab262-45ee-4b7d-99f3-5d5848c8ef13.mp4';

const PRICING_VIDEO = '/A_sleek_modern_SaaS_product_v.mp4';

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

const SLIDER_IMAGES = [
  '/Gemini_Generated_Image_ohgshcohgshcohgs.png',
  '/Gemini_Generated_Image_lz5tmalz5tmalz5t.png',
  '/Gemini_Generated_Image_5wl4a85wl4a85wl4.png',
];

function ZoomingImageSlider() {
  const [activeIndex, setActiveIndex] = React.useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDER_IMAGES.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative mt-20 w-full overflow-hidden py-10">
      <div className="flex justify-center items-center">
        <div className="relative flex items-center justify-center h-[240px] sm:h-[300px] md:h-[360px] w-full max-w-5xl overflow-visible">
          {SLIDER_IMAGES.map((imgSrc, index) => {
            let offset = index - activeIndex;
            if (offset < -1) offset += 3;
            if (offset > 1) offset -= 3;

            const isActive = index === activeIndex;

            return (
              <motion.div
                key={imgSrc}
                onClick={() => setActiveIndex(index)}
                className="absolute w-[220px] sm:w-[320px] md:w-[420px] aspect-[16/10] rounded-2xl overflow-hidden border border-white/10 shadow-2xl cursor-pointer"
                initial={false}
                animate={{
                  x: `${offset * 105}%`,
                  scale: isActive ? 1.12 : 0.85,
                  opacity: isActive ? 1 : 0.35,
                  zIndex: isActive ? 10 : 1,
                  filter: isActive ? 'blur(0px)' : 'blur(4px)',
                }}
                transition={{
                  type: 'spring',
                  stiffness: 260,
                  damping: 26,
                }}
              >
                <img
                  src={imgSrc}
                  alt={`SaaS Preview ${index + 1}`}
                  className="h-full w-full object-cover"
                />
                {/* Glow effect on the active card to match the brand style */}
                {isActive && (
                  <div className="absolute inset-0 bg-gradient-to-t from-purple-500/20 to-transparent pointer-events-none mix-blend-plus-lighter" />
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
      
      {/* Indicator dots */}
      <div className="mt-8 flex justify-center gap-2">
        {SLIDER_IMAGES.map((_, index) => (
          <button
            key={index}
            onClick={() => setActiveIndex(index)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              index === activeIndex ? 'w-6 bg-purple-500' : 'w-1.5 bg-white/35'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

const PARTNERS = ['Razorpay', 'BigRock', 'Render', 'Delhivery', 'XmartterX'];

function PartnersMarquee() {
  const list = [...PARTNERS, ...PARTNERS, ...PARTNERS, ...PARTNERS];
  return (
    <div className="relative w-full border-y border-white/5 bg-white/[0.01] py-8 overflow-hidden">
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-black to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-black to-transparent z-10" />
      
      <div className="flex w-max">
        <motion.div
          className="flex gap-20 pr-20"
          animate={{ x: ['0%', '-50%'] }}
          transition={{
            ease: 'linear',
            duration: 15,
            repeat: Infinity,
          }}
        >
          {list.map((partner, index) => (
            <div
              key={`${partner}-${index}`}
              className="flex items-center gap-3 text-white/40 hover:text-purple-400 transition-colors duration-300 select-none"
            >
              <span className="text-purple-500/80 text-lg">✦</span>
              <span className="font-heading text-2xl italic tracking-wider uppercase font-light">
                {partner}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

const BAR_DATA = [25, 38, 30, 48, 40, 58, 52, 65, 78, 70, 88, 98];

function MiniBarChart() {
  return (
    <div>
      <div className="flex items-end justify-between h-28 gap-1.5 sm:gap-2">
        {BAR_DATA.map((height, i) => (
          <div key={i} className="flex-1 flex flex-col items-center">
            <motion.div
              className="w-full bg-[#10b981] rounded-t-sm"
              style={{ height: `${height}%`, transformOrigin: 'bottom' }}
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.8,
                delay: i * 0.04,
                ease: easeOut,
              }}
            />
          </div>
        ))}
      </div>
      <div className="flex justify-between mt-2 text-[10px] text-gray-500 font-mono">
        <span>1</span>
        <span>12</span>
      </div>
    </div>
  );
}

function RevenueChartCard() {
  return (
    <div className="liquid-glass rounded-[1.5rem] p-6 md:p-8 flex flex-col justify-between border border-white/5 bg-neutral-900/30 relative overflow-hidden h-full min-h-[480px]">
      <div>
        <div className="flex justify-between items-start">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold font-mono">Revenue This Month</p>
            <h3 className="text-3xl md:text-4xl font-bold text-white mt-1 font-sans">₹14,22,500</h3>
            <span className="text-xs text-emerald-400 font-medium mt-1 inline-flex items-center gap-1">
              ↑ 38% <span className="text-gray-500">vs last month</span>
            </span>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold font-mono">Orders</p>
            <h3 className="text-2xl md:text-3xl font-bold text-white mt-1 font-sans">6,235</h3>
            <span className="text-xs text-emerald-400 font-medium mt-1 inline-flex items-center gap-1.5 justify-end w-full">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live
            </span>
          </div>
        </div>
        
        <div className="mt-8">
          <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold font-mono mb-4">Daily Orders — Last 12 Days</p>
          <MiniBarChart />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-3">
        <div className="bg-neutral-800/40 border border-white/5 rounded-xl p-3">
          <p className="text-[9px] sm:text-[10px] uppercase tracking-wider text-gray-500 font-semibold font-mono">Avg Order</p>
          <p className="text-base sm:text-lg font-bold text-white mt-1 font-sans">₹9,200</p>
        </div>
        <div className="bg-neutral-800/40 border border-white/5 rounded-xl p-3">
          <p className="text-[9px] sm:text-[10px] uppercase tracking-wider text-gray-500 font-semibold font-mono">Customers</p>
          <p className="text-base sm:text-lg font-bold text-white mt-1 font-sans">4,460</p>
        </div>
        <div className="bg-neutral-800/40 border border-white/5 rounded-xl p-3">
          <p className="text-[9px] sm:text-[10px] uppercase tracking-wider text-gray-500 font-semibold font-mono">Return %</p>
          <p className="text-base sm:text-lg font-bold text-white mt-1 font-sans">41%</p>
        </div>
      </div>
    </div>
  );
}

function LiveOrdersFeed() {
  const [orders, setOrders] = React.useState([
    { id: 1, name: 'Ananya K.', item: 'Mango Smoothie x2', price: '₹320', time: '5 min ago', initial: 'A' },
    { id: 2, name: 'Rahul S.', item: 'Wireless Earbuds', price: '₹2,899', time: '2 min ago', initial: 'R' },
    { id: 3, name: 'Priya M.', item: 'Floral Kurta Set', price: '₹1,249', time: 'Just now', initial: 'P' }
  ]);

  useEffect(() => {
    let orderIdCounter = 4;
    const itemsPool = [
      { name: 'Vikram R.', item: 'Leather Wallet', price: '₹1,850', initial: 'V' },
      { name: 'Sneha P.', item: 'Silk Saree', price: '₹4,500', initial: 'S' },
      { name: 'Arjun N.', item: 'Mechanical Keyboard', price: '₹3,200', initial: 'A' },
      { name: 'Diya V.', item: 'Ceramic Coffee Mug', price: '₹450', initial: 'D' },
      { name: 'Kabir B.', item: 'Noise-Cancelling Headphones', price: '₹7,999', initial: 'K' },
    ];
    let poolIndex = 0;

    const interval = setInterval(() => {
      const newOrder = {
        id: orderIdCounter++,
        name: itemsPool[poolIndex].name,
        item: itemsPool[poolIndex].item,
        price: itemsPool[poolIndex].price,
        time: 'Just now',
        initial: itemsPool[poolIndex].initial
      };

      setOrders((prev) => {
        const updatedPrev = prev.map((ord) => {
          if (ord.time === 'Just now') return { ...ord, time: '1 min ago' };
          if (ord.time === '1 min ago') return { ...ord, time: '3 min ago' };
          if (ord.time === '2 min ago') return { ...ord, time: '4 min ago' };
          if (ord.time === '3 min ago') return { ...ord, time: '5 min ago' };
          if (ord.time.includes('min ago')) {
            const mins = parseInt(ord.time) + 2;
            return { ...ord, time: `${mins} min ago` };
          }
          return ord;
        });

        return [newOrder, ...updatedPrev].slice(0, 3);
      });

      poolIndex = (poolIndex + 1) % itemsPool.length;
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="liquid-glass rounded-[1.5rem] p-6 md:p-8 flex flex-col justify-between border border-white/5 bg-neutral-900/30 relative overflow-hidden h-full min-h-[480px]">
      <div>
        <div className="flex justify-between items-center mb-6">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold font-mono">Live Orders</p>
            <h3 className="text-xl md:text-2xl font-bold text-white mt-1">Incoming right now</h3>
          </div>
          <span className="text-xs text-emerald-400 bg-emerald-950/50 border border-emerald-500/20 px-3 py-1 rounded-full font-medium inline-flex items-center gap-1.5 select-none">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            Live Feed
          </span>
        </div>

        <div className="relative flex flex-col gap-4">
          <AnimatePresence initial={false}>
            {orders.map((order) => (
              <motion.div
                key={order.id}
                layout
                initial={{ opacity: 0, y: -30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 30, scale: 0.95, position: 'absolute', width: '100%' }}
                transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                className="flex items-center justify-between rounded-xl bg-neutral-800/40 border border-white/5 p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 font-bold font-mono">
                    {order.initial}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">
                      {order.name} <span className="text-white/60 font-normal">- {order.item}</span>
                    </h4>
                    <span className="text-xs text-gray-500">{order.time}</span>
                  </div>
                </div>
                <div className="text-sm font-bold text-emerald-400 font-mono">
                  {order.price}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function AdminDashboardPreview() {
  return (
    <section className="relative overflow-hidden bg-black px-6 py-24 md:px-16 lg:px-20 border-t border-white/5">
      <div className="mx-auto max-w-7xl relative z-10">
        <MotionFade className="mb-14">
          <p className="mb-4 font-mono text-xs uppercase tracking-widest text-white/50">
            [ Powerful Admin ]
          </p>
          <h2
            className="font-heading text-4xl md:text-5xl lg:text-6xl italic leading-[0.9] text-white uppercase"
            style={{ letterSpacing: 0 }}
          >
            Everything your
            <br />
            business needs
          </h2>
          <p className="mt-5 max-w-2xl font-body text-base font-light leading-tight text-white/70">
            Analytics, broadcast, orders, inventory — one admin panel that runs
            your entire business.
          </p>
        </MotionFade>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.8, ease: easeOut }}
          >
            <RevenueChartCard />
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.8, delay: 0.15, ease: easeOut }}
          >
            <LiveOrdersFeed />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

const BagIcon = () => (
  <svg className="h-5 w-5 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
    <path d="M3 6h18" />
    <path d="M16 10a4 4 0 01-8 0" />
  </svg>
);

const UtensilsIcon = () => (
  <svg className="h-5 w-5 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 002-2V2" />
    <path d="M7 2v4" />
    <path d="M21 15V2v0a5 5 0 00-5 5v8" />
    <path d="M12 15v7" />
    <path d="M18 15v7" />
  </svg>
);

const ServicesIcon = () => (
  <svg className="h-5 w-5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 008 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
  </svg>
);

const GlobeNetworkIcon = () => (
  <svg className="h-5 w-5 text-purple-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
    <path d="M2 12h20" />
  </svg>
);

function InteractiveGlobe() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  // Define stores created in Revonex
  const stores = [
    { name: 'Biryani Hub', lat: 20.5937, lon: 78.9629, color: '#f59e0b' }, // India
    { name: 'BuenosMart', lat: -38.4161, lon: -63.6167, color: '#f59e0b' }, // Argentina
    { name: 'TokyoTech', lat: 35.6762, lon: 139.6503, color: '#f59e0b' }, // Japan
    { name: 'NYCart', lat: 40.7128, lon: -74.0060, color: '#f59e0b' }, // USA
    { name: 'LondonStore', lat: 51.5074, lon: -0.1278, color: '#f59e0b' } // UK
  ];

  // Convert lat/lon to 3D Cartesian coordinates
  const getCartesian = (lat, lon) => {
    const radLat = (lat * Math.PI) / 180;
    const radLon = (lon * Math.PI) / 180;
    return {
      x: Math.cos(radLat) * Math.cos(radLon),
      y: Math.sin(radLat),
      z: Math.cos(radLat) * Math.sin(radLon)
    };
  };

  const storeCoords = React.useMemo(() => stores.map(store => ({
    ...store,
    base: getCartesian(store.lat, store.lon)
  })), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width;
    let height = canvas.height;

    // Simplified list of land centers to approximate the world map
    const LAND_CENTERS = [
      // Eurasia
      { lat: 55, lon: 30, rad: 25 },  // Europe
      { lat: 60, lon: 90, rad: 38 },  // Siberia / N Asia
      { lat: 38, lon: 105, rad: 28 }, // China / East Asia
      { lat: 35, lon: 45, rad: 18 },  // Middle East
      // India
      { lat: 21, lon: 78, rad: 13 },  // India (distinct, accurate)
      // Indochina & Maritime Southeast Asia
      { lat: 15, lon: 100, rad: 10 }, 
      { lat: -3, lon: 115, rad: 12 }, // Indonesia
      // Africa
      { lat: 15, lon: 15, rad: 22 },  // North Africa
      { lat: -2, lon: 22, rad: 20 },  // Central Africa
      { lat: -20, lon: 25, rad: 15 }, // South Africa
      // North America
      { lat: 48, lon: -100, rad: 30 }, // USA / Canada
      { lat: 62, lon: -120, rad: 24 }, // Alaska / NW Canada
      { lat: 24, lon: -102, rad: 12 }, // Mexico / Central America
      // South America
      { lat: -8, lon: -60, rad: 22 },  // Brazil / Amazon
      { lat: -30, lon: -62, rad: 18 }, // Argentina / South SA
      // Australia
      { lat: -25, lon: 134, rad: 18 }, // Australia
      // Greenland
      { lat: 72, lon: -40, rad: 14 }
    ];

    const landVectors = LAND_CENTERS.map(center => {
      const radLat = (center.lat * Math.PI) / 180;
      const radLon = (center.lon * Math.PI) / 180;
      return {
        x: Math.cos(radLat) * Math.cos(radLon),
        y: Math.sin(radLat),
        z: Math.cos(radLat) * Math.sin(radLon),
        threshold: Math.cos((center.rad * Math.PI) / 180)
      };
    });

    // Generate grid points on sphere
    const points = [];
    const samples = 950;
    const phi = Math.PI * (Math.sqrt(5) - 1);
    for (let i = 0; i < samples; i++) {
      const y = 1 - (i / (samples - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = phi * i;
      const x = Math.cos(theta) * radius;
      const z = Math.sin(theta) * radius;
      
      const p = { x, y, z };
      // Check if this point is on land
      p.isLand = landVectors.some(lv => {
        const dot = p.x * lv.x + p.y * lv.y + p.z * lv.z;
        return dot > lv.threshold;
      });

      points.push(p);
    }

    let rx = 0.3; // rotation x
    let ry = 1.5; // rotation y
    let isDragging = false;
    let startX = 0;
    let startY = 0;

    const handleMouseDown = (e) => {
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
    };

    const handleMouseMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      ry += dx * 0.007;
      rx -= dy * 0.007;
      rx = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, rx));
      startX = e.clientX;
      startY = e.clientY;
    };

    const handleMouseUp = () => {
      isDragging = false;
    };

    const handleTouchStart = (e) => {
      if (e.touches.length === 1) {
        isDragging = true;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e) => {
      if (!isDragging || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;
      ry += dx * 0.007;
      rx -= dy * 0.007;
      rx = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, rx));
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    };

    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchmove', handleTouchMove);
    window.addEventListener('touchend', handleMouseUp);

    let animationFrameId;

    const resizeCanvas = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      width = canvas.width;
      height = canvas.height;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const render = () => {
      if (!isDragging) {
        ry += 0.0015; // slow auto rotation
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const R = Math.min(width, height) * 0.42;
      const fov = 400;

      // Light source (normalized)
      const lx = -0.35;
      const ly = -0.35;
      const lz = 0.87;

      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);

      const rotate = (p) => {
        // Rotate Y
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        // Rotate X
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;
        return { x: x1, y: y2, z: z2 };
      };

      // Draw atmospheric glow behind the globe
      const glowGrad = ctx.createRadialGradient(cx, cy, R * 0.85, cx, cy, R * 1.25);
      glowGrad.addColorStop(0, 'rgba(139, 92, 246, 0.18)'); // Purple glow
      glowGrad.addColorStop(0.5, 'rgba(59, 130, 246, 0.06)'); // Blue glow
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.3, 0, 2 * Math.PI);
      ctx.fill();

      // Draw grid points (representing Earth)
      points.forEach(p => {
        const rp = rotate(p);
        const scale = fov / (fov + rp.z * R);
        const px = cx + rp.x * R * scale;
        const py = cy + rp.y * R * scale;
        const isFront = rp.z > -0.15;

        // Calculate shading based on rotated normal and light source
        const dotLight = rp.x * lx + rp.y * ly + rp.z * lz;
        const shading = Math.max(0.15, (dotLight + 1) / 2);

        ctx.beginPath();
        if (p.isLand) {
          // Land points are larger and have glowing violet/blue colors to match the video
          ctx.arc(px, py, isFront ? 1.6 : 0.9, 0, 2 * Math.PI);
          ctx.fillStyle = isFront
            ? `rgba(168, 85, 247, ${shading * 0.85})` // Glowing violet
            : `rgba(139, 92, 246, ${shading * 0.2})`;
        } else {
          // Water points are smaller and very faint blue-grey to outline the sphere shape
          ctx.arc(px, py, isFront ? 0.9 : 0.6, 0, 2 * Math.PI);
          ctx.fillStyle = isFront
            ? `rgba(59, 130, 246, ${shading * 0.15})` // Faint blue
            : `rgba(59, 130, 246, ${shading * 0.05})`;
        }
        ctx.fill();
      });

      // Project store coordinates
      const rotatedStores = storeCoords.map(store => {
        const rp = rotate(store.base);
        const scale = fov / (fov + rp.z * R);
        const px = cx + rp.x * R * scale;
        const py = cy + rp.y * R * scale;
        const isFront = rp.z > -0.25;
        return { ...store, px, py, isFront };
      });

      // Draw connections
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)'; // Amber connections
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 4]);
      for (let i = 0; i < rotatedStores.length; i++) {
        for (let j = i + 1; j < rotatedStores.length; j++) {
          const s1 = rotatedStores[i];
          const s2 = rotatedStores[j];
          if (s1.isFront && s2.isFront) {
            ctx.beginPath();
            ctx.moveTo(s1.px, s1.py);
            const mx = (s1.px + s2.px) / 2;
            const my = (s1.py + s2.py) / 2 - 25;
            ctx.quadraticCurveTo(mx, my, s2.px, s2.py);
            ctx.stroke();
          }
        }
      }
      ctx.setLineDash([]);

      // Draw active store dots and glowing names
      rotatedStores.forEach(store => {
        if (!store.isFront) return;

        // Base dot
        ctx.beginPath();
        ctx.arc(store.px, store.py, 4.5, 0, 2 * Math.PI);
        ctx.fillStyle = '#f59e0b';
        ctx.fill();

        // Pulsing glow
        const glowPulse = 6 + Math.sin(Date.now() * 0.005) * 3.5;
        ctx.beginPath();
        ctx.arc(store.px, store.py, glowPulse, 0, 2 * Math.PI);
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Label
        const labelText = store.name;
        ctx.font = 'bold 9px monospace';
        const textWidth = ctx.measureText(labelText).width;
        const padX = 6;
        const padY = 3.5;
        const rectW = textWidth + padX * 2;
        const rectH = 14;
        const rectX = store.px - rectW / 2;
        const rectY = store.py - 22;

        ctx.fillStyle = 'rgba(10, 10, 10, 0.9)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(rectX, rectY, rectW, rectH, 6);
        } else {
          ctx.rect(rectX, rectY, rectW, rectH);
        }
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(labelText, store.px, rectY + rectH / 2);
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [storeCoords]);

  return (
    <div ref={containerRef} className="relative w-full h-[320px] sm:h-[350px] cursor-grab active:cursor-grabbing overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}

function RevonexGlobalPresence() {
  return (
    <section className="relative overflow-hidden bg-black px-6 py-24 md:px-16 lg:px-20 border-t border-white/5">
      <div className="mx-auto max-w-7xl relative z-10">
        
        {/* 4 Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { value: '500+', label: 'Brands Launched', color: 'text-[#00e1a0]', border: 'border-t-2 border-[#00e1a0]' },
            { value: '₹12Cr+', label: 'GMV Processed', color: 'text-[#3b82f6]', border: 'border-t-2 border-[#3b82f6]' },
            { value: '2.5L+', label: 'Orders Fulfilled', color: 'text-[#f59e0b]', border: 'border-t-2 border-[#f59e0b]' },
            { value: '99.9%', label: 'Uptime SLA', color: 'text-[#ec4899]', border: 'border-t-2 border-[#ec4899]' }
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.1 }}
              className={`bg-neutral-900/35 border border-white/5 ${stat.border} rounded-xl p-5 md:p-6`}
            >
              <h4 className={`font-heading text-3xl sm:text-4xl italic font-bold ${stat.color}`}>
                {stat.value}
              </h4>
              <p className="mt-2 font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-gray-500 font-semibold">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>

        {/* 2 Main Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Left Card: Platform Coverage */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-5 liquid-glass rounded-[1.5rem] p-6 md:p-8 flex flex-col justify-between border border-white/5 bg-neutral-900/30"
          >
            <div>
              <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold font-mono">Platform Coverage</p>
              <h3 className="text-3xl font-bold text-white mt-1">4 Business Types</h3>
              <p className="text-sm text-gray-400 mt-1 font-mono">39 Categories Total</p>

              <div className="grid grid-cols-2 gap-4 mt-8">
                {[
                  { name: 'Ecommerce', cat: '8 categories', icon: <BagIcon />, bg: 'bg-blue-500/5 hover:bg-blue-500/10 border-blue-500/10 hover:border-blue-500/20 text-blue-400' },
                  { name: 'Restaurant', cat: '9 categories', icon: <UtensilsIcon />, bg: 'bg-amber-500/5 hover:bg-amber-500/10 border-amber-500/10 hover:border-amber-500/20 text-amber-500' },
                  { name: 'Services', cat: '13 categories', icon: <ServicesIcon />, bg: 'bg-emerald-500/5 hover:bg-emerald-500/10 border-emerald-500/10 hover:border-emerald-500/20 text-emerald-400' },
                  { name: 'Informational', cat: '9 categories', icon: <GlobeNetworkIcon />, bg: 'bg-purple-500/5 hover:bg-purple-500/10 border-purple-500/10 hover:border-purple-500/20 text-purple-400' }
                ].map((type, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col p-4 rounded-xl border transition-all duration-300 ${type.bg}`}
                  >
                    <div className="mb-3">{type.icon}</div>
                    <h5 className="font-semibold text-white text-sm">{type.name}</h5>
                    <span className="text-[10px] text-gray-500 font-mono mt-1">{type.cat}</span>
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-8 text-xs font-light leading-relaxed text-white/70">
              One platform. Every vertical. Whether you sell products, serve food, offer appointments, or share your brand story — Revonex has a purpose-built solution.
            </p>
          </motion.div>

          {/* Right Card: Interactive Globe */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-7 liquid-glass rounded-[1.5rem] p-6 md:p-8 flex flex-col justify-between border border-white/5 bg-neutral-900/30 overflow-hidden"
          >
            <div>
              <div className="flex flex-wrap justify-between items-start gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold font-mono">Our Home</p>
                  <h3 className="text-3xl font-bold text-white mt-1">
                    BASED IN <span className="italic font-light text-gray-400 font-heading">INDIA</span>
                  </h3>
                  <p className="text-xs text-white/75 mt-2 max-w-sm">
                    Built in India — empowering businesses across the country and around the world.
                  </p>
                </div>
                
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 bg-neutral-800/60 border border-white/5 px-3 py-1.5 rounded-full text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold font-mono text-white/90 select-none">
                    <div className="flex gap-0.5">
                      <span className="h-3 w-1.5 rounded-[1px] bg-[#FF9933]" />
                      <span className="h-3 w-1.5 rounded-[1px] bg-[#FFFFFF]" />
                      <span className="h-3 w-1.5 rounded-[1px] bg-[#138808]" />
                    </div>
                    Made In India
                  </div>
                  
                  <div className="flex items-center gap-2 bg-neutral-800/60 border border-white/5 px-3 py-1.5 rounded-full text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold font-mono text-white/90 select-none">
                    <span className="h-2.5 w-2.5 rounded-full bg-blue-500 animate-pulse border border-white/20" />
                    Global Reach
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 w-full">
              <InteractiveGlobe />
            </div>
          </motion.div>

        </div>
      </div>
    </section>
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
    price: 'INR 299',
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
    price: 'INR 579',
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="liquid-glass flex h-12 w-12 items-center justify-center rounded-full md:hidden"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {mobileMenuOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </>
              )}
            </svg>
          </button>

          {/* Hidden spacer for desktop alignment */}
          <div className="hidden md:block h-12 w-12" aria-hidden="true" />
        </div>
      </nav>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-black/95 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col items-center gap-4">
              {navLinks.map((link) => (
                <button
                  key={link}
                  onClick={() => {
                    handleNav(link);
                    setMobileMenuOpen(false);
                  }}
                  className="text-xl font-medium text-white/90 hover:text-white transition-colors py-2 px-6 rounded-full hover:bg-white/5"
                >
                  {link}
                </button>
              ))}
              <button
                onClick={() => {
                  goToLaunch();
                  setMobileMenuOpen(false);
                }}
                className="mt-4 flex items-center gap-2 rounded-full bg-white px-6 py-3 text-base font-semibold text-black"
              >
                {isAuthenticated ? 'Dashboard' : 'Start Free'}
                <ArrowUpRight className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
        <FadingVideo
          src={PRICING_VIDEO}
          className="absolute inset-0 z-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/75 z-0 pointer-events-none" />

        <div className="mx-auto max-w-7xl relative z-10">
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

          <ZoomingImageSlider />
        </div>
      </section>

      <PartnersMarquee />

      <AdminDashboardPreview />

      <RevonexGlobalPresence />

      <section className="relative overflow-hidden bg-black px-6 py-24 md:px-16 lg:px-20 border-t border-white/5">
        <div className="mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-neutral-900/60 to-neutral-950/80 border border-white/5 p-10 md:p-16 text-center shadow-2xl"
          >
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

            <div className="relative z-10 flex flex-col items-center">
              <h2 className="font-heading text-4xl sm:text-5xl md:text-6xl font-black tracking-wider text-white uppercase leading-none">
                BUILD. LAUNCH. DOMINATE.
              </h2>
              <p className="mt-3 font-heading text-xl sm:text-2xl italic tracking-wide text-white/50 uppercase">
                YOUR BUSINESS STARTS HERE.
              </p>
              
              <button
                onClick={goToLaunch}
                className="mt-8 bg-white hover:bg-neutral-200 text-black font-extrabold text-xs sm:text-sm tracking-widest uppercase rounded-full px-8 py-4 transition-all duration-300 shadow-lg hover:shadow-white/10"
              >
                GET STARTED FOR FREE
              </button>
            </div>
          </motion.div>

          <div className="relative mt-20 flex flex-col items-center justify-center overflow-visible py-8">
            <div className="absolute w-[280px] sm:w-[480px] h-[70px] sm:h-[100px] rounded-full blur-[35px] opacity-[0.22] pointer-events-none select-none mix-blend-screen bg-gradient-to-r from-orange-600 via-white to-emerald-600" />
            
            <h3 className="font-heading text-4xl sm:text-6xl md:text-[5.5rem] font-black tracking-widest text-center select-none text-white/20 uppercase relative z-10 bg-gradient-to-b from-white/30 to-white/5 bg-clip-text text-transparent">
              PROUDLY MADE IN INDIA
            </h3>
          </div>
        </div>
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

          <div className="mt-8 flex flex-col items-center gap-6">
            <a
              href="https://www.producthunt.com/products/revonex?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-revonex-business-empire-builder"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1211300&theme=dark&t=1785570966771"
                alt="Revonex - Business Empire Builder - The all-in-one Shopify alternative built for Indian sellers | Product Hunt"
                width="250"
                height="54"
                style={{ width: 250, height: 54 }}
              />
            </a>

            <div
              style={{
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 12,
                padding: 20,
                maxWidth: 500,
                width: '100%',
                background: 'rgba(255,255,255,0.03)',
                boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <img
                  alt="Revonex - Business Empire Builder"
                  src="https://ph-files.imgix.net/958975d8-2416-4fe1-840e-ac5c176b17a2.jpeg?auto=compress,format&codec=mozjpeg&cs=strip&fit=crop&h=80&w=80"
                  style={{ width: 64, height: 64, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: '#fff', lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    Revonex - Business Empire Builder
                  </h3>
                  <p style={{ margin: '4px 0 0', fontSize: 14, color: 'rgba(255,255,255,0.5)', lineHeight: 1.4 }}>
                    The all-in-one Shopify alternative built for Indian sellers
                  </p>
                </div>
              </div>
              <a
                href="https://www.producthunt.com/products/revonex?embed=true&utm_source=embed&utm_medium=post_embed"
                target="_blank"
                rel="noopener"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  marginTop: 12,
                  padding: '8px 16px',
                  background: '#ff6154',
                  color: '#fff',
                  textDecoration: 'none',
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                Check it out on Product Hunt →
              </a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
};

export default Home;
