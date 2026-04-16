import React, { useState, useRef, useEffect } from 'react';

import { motion } from 'framer-motion';

import { Chip, Wifi, Eye, EyeOff, Sparkles, Zap, Shield } from 'lucide-react';



const VIPCardDisplay = ({ card, showCVV = false, size = 'normal' }) => {

    const [flipped, setFlipped] = useState(false);

    const [showFullDetails, setShowFullDetails] = useState(false);

    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    const cardRef = useRef();

    const [isMobile, setIsMobile] = useState(false);

    const handleMouseMove = (e) => {

        if (!cardRef.current) return;

        const rect = cardRef.current.getBoundingClientRect();

        const x = ((e.clientX - rect.left) / rect.width - 0.5) * 20;

        const y = ((e.clientY - rect.top) / rect.height - 0.5) * 20;

        setMousePosition({ x, y });

    };



    const handleMouseLeave = () => {

        setMousePosition({ x: 0, y: 0 });

    };



    const getCardGradient = () => {

        const { appearance, cardType } = card;

        const { x, y } = mousePosition;



        if (appearance?.gradientStart && appearance?.gradientEnd) {

            const angle = appearance.gradientAngle || 135;

            return `linear-gradient(${angle + x}deg, ${appearance.gradientStart} 0%, ${appearance.gradientEnd} 100%)`;

        }



        if (appearance?.cardColor) {

            return appearance.cardColor;

        }

        const sizeClasses = {

            small: 'w-full max-w-[280px] aspect-[1.586/1] text-sm',

            normal: 'w-full max-w-md aspect-[1.586/1]',

            large: 'w-full max-w-xl aspect-[1.586/1] text-lg'

        };



        switch (cardType) {

            case 'visa':

                return 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)';

            case 'mastercard':

                return 'linear-gradient(135deg, #eb3349 0%, #f45c43 100%)';

            case 'amex':

                return 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)';

            case 'credit':

            default:

                return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';

        }

    };



    const getCardTypeLogo = () => {

        switch (card.cardType) {

            case 'visa':

                return 'VISA';

            case 'mastercard':

                return 'Mastercard';

            case 'amex':

                return 'AMEX';

            case 'credit':

            default:

                return 'VIP';

        }

    };





    // Simplify animations on mobile

    const cardAnimation = {

        rotateX: isMobile ? 0 : mousePosition.y * -0.5,

        rotateY: isMobile ? 0 : mousePosition.x * 0.5,

        scale: flipped ? 0.95 : 1

    };

    const sizeClasses = {

        small: 'w-full max-w-[280px] aspect-[1.586/1] text-sm',

        normal: 'w-full max-w-md aspect-[1.586/1]',

        large: 'w-full max-w-xl aspect-[1.586/1] text-lg'

    };

    useEffect(() => {

        const checkMobile = () => {

            setIsMobile(window.innerWidth <= 768);

        };



        checkMobile();

        window.addEventListener('resize', checkMobile);

        return () => window.removeEventListener('resize', checkMobile);

    }, []);

    return (

        <div className={`perspective-[2000px] ${sizeClasses[size]}`}>

            <motion.div

                ref={cardRef}

                className="relative w-full h-full cursor-pointer preserve-3d"

                animate={{ rotateY: flipped ? 180 : 0 }}

                transition={{ type: "spring", stiffness: 300, damping: 30 }}

                onClick={() => showCVV && setFlipped(!flipped)}

                style={{ transformStyle: 'preserve-3d' }}

                onMouseMove={handleMouseMove}

                onMouseLeave={handleMouseLeave}

            >

                {/* Front of Card */}

                <motion.div

                    className="absolute inset-0 rounded-3xl shadow-2xl backface-hidden overflow-hidden"

                    style={{

                        background: getCardGradient(),

                        backfaceVisibility: 'hidden',

                        transform: 'rotateY(0deg)',

                        transformStyle: 'preserve-3d'

                    }}

                    animate={{

                        rotateX: mousePosition.y * -0.5,

                        rotateY: mousePosition.x * 0.5,

                        scale: flipped ? 0.95 : 1

                    }}

                    transition={{ type: "spring", stiffness: 300, damping: 20 }}

                >

                    {/* Dynamic shine layer */}

                    <motion.div

                        className="absolute inset-0 pointer-events-none"

                        animate={{

                            background: `linear-gradient(${45 + mousePosition.x * 10}deg, transparent 30%, rgba(255,255,255,0.1) 50%, transparent 70%)`,

                            x: mousePosition.x * 100 + '%',

                            y: mousePosition.y * 100 + '%'

                        }}

                    />



                    {/* Glassmorphism overlay */}

                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/5 backdrop-blur-[2px]" />



                    {/* Micro noise texture */}

                    <div 
                        className="absolute inset-0 opacity-10 mix-blend-overlay pointer-events-none" 
                        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}
                    />



                    {/* Card content */}

                    <div className="relative h-full p-8 flex flex-col justify-between text-white">

                        {/* Top section */}

                        <div className="flex items-start justify-between">

                            <div className="flex items-center gap-4">

                                {/* Animated Chip */}

                                <motion.div

                                    animate={{

                                        rotateY: [0, 180, 360],

                                        scale: [1, 1.1, 1]

                                    }}

                                    transition={{

                                        duration: 4,

                                        repeat: Infinity,

                                        ease: "linear"

                                    }}

                                    className="relative"

                                >

                                    <div className="w-14 h-11 bg-gradient-to-br from-yellow-300 via-yellow-500 to-yellow-700 rounded-xl shadow-lg overflow-hidden border border-yellow-400/50">

                                        <div className="absolute inset-0 opacity-40 flex items-center justify-center">

                                            <div className="w-full h-[1px] bg-yellow-900/40" />

                                            <div className="absolute h-full w-[1px] bg-yellow-900/40" />

                                            <div className="absolute w-[70%] h-[60%] border border-yellow-900/30 rounded-sm" />

                                        </div>

                                        {/* Chip sparkles */}

                                        <Sparkles className="absolute -top-1 -right-1 w-3 h-3 text-yellow-300" />

                                    </div>

                                </motion.div>



                                {/* Contactless */}

                                <motion.div

                                    animate={{ rotate: [90, 450] }}

                                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}

                                >

                                    <Wifi className="w-7 h-7 opacity-80" />

                                </motion.div>

                            </div>



                            {/* Brand */}

                            <div className="text-right">

                                {card.appearance?.logoUrl ? (

                                    <motion.div

                                        animate={{ scale: [1, 1.05, 1] }}

                                        transition={{ duration: 2, repeat: Infinity }}

                                    >

                                        <img

                                            src={card.appearance.logoUrl}

                                            alt="Brand"

                                            className="h-10 w-auto object-contain drop-shadow-xl"

                                        />

                                    </motion.div>

                                ) : (

                                    <div className="text-xl lg:text-2xl font-black opacity-95 bg-gradient-to-br from-white via-white/80 to-white/40 bg-clip-text text-transparent tracking-tight drop-shadow-2xl">

                                        {card.appearance?.brandName || 'ELITE MEMBER'}

                                    </div>

                                )}

                            </div>

                        </div>



                        {/* Middle section */}

                        <div className="space-y-3">

                            <motion.div

                                className="font-mono text-3xl tracking-widest text-center"

                                animate={{

                                    letterSpacing: ['0.2em', '0.25em', '0.2em'],

                                    backgroundPosition: ['0%', '100%', '0%']

                                }}

                                transition={{ duration: 3, repeat: Infinity }}

                                style={{

                                    background: 'linear-gradient(90deg, #fff, #ccc, #fff)',

                                    backgroundSize: '200% 100%',

                                    WebkitBackgroundClip: 'text',

                                    WebkitTextFillColor: 'transparent'

                                }}

                            >

                                {showFullDetails && card.cardNumber ? (

                                    <span>{card.cardNumber.match(/.{1,4}/g)?.join(' ')}</span>

                                ) : (

                                    <span>•••• •••• •••• {card.cardNumberLast4}</span>

                                )}

                            </motion.div>



                            <div className="flex justify-center">

                                <button

                                    onClick={(e) => {

                                        e.stopPropagation();

                                        setShowFullDetails(!showFullDetails);

                                    }}

                                    className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm text-sm hover:bg-white/20 transition-colors"

                                >

                                    {showFullDetails ? (

                                        <>

                                            <EyeOff className="w-3 h-3" />

                                            Hide Number

                                        </>

                                    ) : (

                                        <>

                                            <Eye className="w-3 h-3" />

                                            Show Number

                                        </>

                                    )}

                                </button>

                            </div>

                        </div>



                        {/* Bottom section */}

                        <div className="flex items-end justify-between">

                            <div>

                                <div className="text-xs uppercase tracking-widest opacity-70 mb-1">CARD HOLDER</div>

                                <div className="font-bold text-lg tracking-wide text-white/90 drop-shadow-md">

                                    {card.appearance?.cardHolderName || 'CARD HOLDER'}

                                </div>

                            </div>



                            <div className="text-right">

                                <div className="text-xs uppercase tracking-widest opacity-70 mb-1">EXPIRES</div>

                                <div className="font-bold text-lg">{card.expiryDate}</div>

                            </div>



                            {/* Card type */}

                            <motion.div

                                animate={{ scale: [1, 1.1, 1] }}

                                transition={{ duration: 2, repeat: Infinity }}

                                className="text-right font-black text-xl opacity-95"

                            >

                                {getCardTypeLogo()}

                            </motion.div>

                        </div>

                    </div>



                    {/* Hologram effect */}

                    <motion.div

                        className="absolute top-6 right-6 w-20 h-20 rounded-full blur-xl pointer-events-none"

                        animate={{

                            background: [

                                'radial-gradient(circle at 30% 30%, rgba(79,70,229,0.3), transparent 70%)',

                                'radial-gradient(circle at 70% 70%, rgba(236,72,153,0.3), transparent 70%)',

                                'radial-gradient(circle at 30% 30%, rgba(79,70,229,0.3), transparent 70%)'

                            ]

                        }}

                        transition={{ duration: 4, repeat: Infinity }}

                    />

                </motion.div>



                {/* Back of Card */}

                <motion.div

                    className="absolute inset-0 rounded-3xl shadow-2xl backface-hidden overflow-hidden"

                    style={{

                        background: getCardGradient(),

                        backfaceVisibility: 'hidden',

                        transform: 'rotateY(180deg)',

                        transformStyle: 'preserve-3d'

                    }}

                    animate={{

                        rotateX: mousePosition.y * -0.5,

                        rotateY: mousePosition.x * 0.5 + 180,

                        scale: flipped ? 1 : 0.95

                    }}

                    transition={{ type: "spring", stiffness: 300, damping: 20 }}

                >

                    <div className="h-full flex flex-col">

                        {/* Magnetic stripe */}

                        <div className="relative h-16 bg-gradient-to-r from-black via-gray-900 to-black mt-8 overflow-hidden">

                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />

                        </div>



                        {/* CVV section */}

                        <div className="flex-1 p-8">

                            <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm rounded-2xl p-5 mb-6 border border-white/20">

                                <div className="flex items-center justify-between">

                                    <div className="text-gray-300 text-sm font-medium">SECURITY CODE</div>

                                    <div className="font-mono text-2xl font-bold text-white">

                                        {showCVV ? card.cvv || '123' : '•••'}

                                    </div>

                                </div>

                                <div className="text-xs text-gray-400 mt-2">

                                    <Shield className="w-3 h-3 inline mr-1" />

                                    3-digit code on back of card

                                </div>

                            </div>



                            <div className="text-white/70 text-sm space-y-2">

                                <p>Authorized signature required for all transactions</p>

                                <p>Issued by: {card.appearance?.brandName || 'Revonex'}</p>

                                <p>For support: {card.metadata?.contactEmail || 'support@revonex.store'}</p>

                            </div>



                            {/* Card type */}

                            <div className="absolute bottom-8 right-8">

                                <div className="text-white font-black text-2xl opacity-95">

                                    {getCardTypeLogo()}

                                </div>

                            </div>

                        </div>

                    </div>

                </motion.div>

            </motion.div>



            {/* Flip instruction */}

            {showCVV && (

                <motion.div

                    initial={{ opacity: 0, y: 10 }}

                    animate={{ opacity: 1, y: 0 }}

                    className="text-center mt-6 text-sm text-gray-400 flex items-center justify-center gap-2"

                >

                    <Zap className="w-4 h-4" />

                    <span>Click card to flip and view security details</span>

                    <Shield className="w-4 h-4" />

                </motion.div>

            )}

            {!isMobile && (

                <motion.div

                    className="absolute inset-0 pointer-events-none"

                    animate={{

                        background: `linear-gradient(${45 + mousePosition.x * 10}deg, transparent 30%, rgba(255,255,255,0.1) 50%, transparent 70%)`,

                        x: mousePosition.x * 100 + '%',

                        y: mousePosition.y * 100 + '%'

                    }}

                />

            )}

            {/* Style for shimmer animation */}

            <style>{`

                @keyframes shimmer {

                    0% { transform: translateX(-100%); }

                    100% { transform: translateX(100%); }

                }

                .animate-shimmer {

                    animation: shimmer 2s infinite;

                }

            `}</style>

        </div>



    );

};



export default VIPCardDisplay;
