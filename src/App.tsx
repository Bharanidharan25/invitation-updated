/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Heart, 
  Calendar, 
  MapPin, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Navigation, 
  Clock, 
  BookOpen, 
  HelpCircle,
  Maximize2,
  Minimize2,
  Music
} from "lucide-react";

// Types for floating hearts and user interactively generated particles
interface FloatingHeart {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  driftX: number;
  color: string;
  emoji: string;
}

interface SparkleParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
}

// Gold gradient SVG definition shared component to avoid duplicate code
const GoldGradientsDefs = () => (
  <svg className="absolute w-0 h-0" width="0" height="0">
    <defs>
      <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#d4af37" />
        <stop offset="25%" stopColor="#fcf6ba" />
        <stop offset="50%" stopColor="#aa771c" />
        <stop offset="75%" stopColor="#fbf5b7" />
        <stop offset="100%" stopColor="#bf953f" />
      </linearGradient>
      <linearGradient id="roseGoldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#b76e79" />
        <stop offset="30%" stopColor="#ffd1dc" />
        <stop offset="70%" stopColor="#f3a3b0" />
        <stop offset="100%" stopColor="#e0b0ff" />
      </linearGradient>
    </defs>
  </svg>
);

// Animated interlocking gold rings that slide together and join
const AnimatedEngagementRings = ({ trigger = true }: { trigger?: boolean }) => (
  <svg viewBox="0 0 120 70" className="w-28 h-16 mx-auto drop-shadow-[0_4px_12px_rgba(212,175,55,0.4)] overflow-visible">
    {/* Left Ring Group */}
    <g className={trigger ? "animate-left-ring" : ""}>
      <ellipse 
        cx="45" 
        cy="38" 
        rx="24" 
        ry="17" 
        fill="none" 
        stroke="url(#goldGradient)" 
        strokeWidth="3.5" 
        transform="rotate(-15 45 38)" 
      />
      {/* Diamond on Left Ring */}
      <g transform="translate(45, 12) scale(0.95)">
        <polygon points="0,-8 6,0 0,8 -6,0" fill="#e0f2fe" stroke="url(#goldGradient)" strokeWidth="0.75" />
        <polygon points="0,-8 3,0 0,8 -3,0" fill="#ffffff" opacity="0.8" />
        <circle cx="0" cy="0" r="1.5" fill="#ffffff" />
      </g>
    </g>
    
    {/* Right Ring Group */}
    <g className={trigger ? "animate-right-ring" : ""}>
      <ellipse 
        cx="75" 
        cy="38" 
        rx="24" 
        ry="17" 
        fill="none" 
        stroke="url(#goldGradient)" 
        strokeWidth="3.5" 
        transform="rotate(15 75 38)" 
      />
    </g>
    
    {/* Interlace overlap layer and central sparkle that appears when they join */}
    <g className={trigger ? "animate-ring-overlap" : ""}>
      <path 
        d="M 57 28 A 24 17 0 0 1 68 38" 
        fill="none" 
        stroke="url(#goldGradient)" 
        strokeWidth="3.5" 
        transform="rotate(-15 45 38)" 
      />
      <path 
        d="M 52 46 A 24 17 0 0 1 48 38" 
        fill="none" 
        stroke="url(#goldGradient)" 
        strokeWidth="3.5" 
        transform="rotate(-15 45 38)" 
      />
      {/* Sparkle highlight at the union point */}
      <path 
        d="M 60 25 Q 60 29 62 29 Q 60 29 60 33 Q 60 29 58 29 Q 60 29 60 25 Z" 
        fill="url(#goldGradient)" 
        className="animate-pulse"
      />
    </g>
  </svg>
);

// High-fidelity typing text component with zero layout shifts
const TypingText = ({ 
  text, 
  speed = 40, 
  delay = 0, 
  className = "", 
  trigger = true 
}: { 
  text: string; 
  speed?: number; 
  delay?: number; 
  className?: string; 
  trigger?: boolean;
}) => {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    if (!trigger) {
      setDisplayedText("");
      return;
    }
    
    setDisplayedText("");
    let timeoutId: any = null;
    let intervalId: any = null;

    timeoutId = setTimeout(() => {
      let currentIndex = 0;
      intervalId = setInterval(() => {
        if (currentIndex <= text.length) {
          setDisplayedText(text.slice(0, currentIndex));
          currentIndex++;
        } else {
          clearInterval(intervalId);
        }
      }, speed);
    }, delay);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [trigger, text, speed, delay]);

  return (
    <span className="relative inline-block">
      <span className="opacity-0 select-none pointer-events-none" aria-hidden="true">
        {text}
      </span>
      <span className="absolute left-0 top-0 w-full h-full text-center whitespace-normal">
        <span className={className}>{displayedText}</span>
        {displayedText.length < text.length && trigger && (
          <span className="animate-pulse text-amber-500 font-bold ml-0.5">|</span>
        )}
      </span>
    </span>
  );
};

// Self-contained background floating hearts to keep performance absolute
interface BgHeart {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  midOpacity: number;
}

const BackgroundFloatingHearts = () => {
  const [hearts, setHearts] = useState<BgHeart[]>([]);
  const idCounter = useRef(0);

  useEffect(() => {
    const createHeart = () => {
      const left = Math.random() * 100;
      const size = 0.9 + Math.random() * 1.4;
      const duration = 8 + Math.random() * 6;
      const delay = Math.random() * 1.2;
      const opacity = 0.12 + Math.random() * 0.25;
      const midOpacity = Math.min(0.55, opacity + 0.2);
      
      const newHeart: BgHeart = {
        id: idCounter.current++,
        left,
        size,
        duration,
        delay,
        opacity,
        midOpacity
      };

      setHearts(prev => [...prev, newHeart]);

      // Cleanup heart object when animation finishes to avoid memory leaks
      const totalTimeMs = (duration + delay + 1) * 1000;
      const timer = setTimeout(() => {
        setHearts(prev => prev.filter(h => h.id !== newHeart.id));
      }, totalTimeMs);

      return timer;
    };

    // Initial batch of 12 hearts
    const initialTimers: any[] = [];
    for (let i = 0; i < 12; i++) {
      const t = setTimeout(createHeart, i * 180);
      initialTimers.push(t);
    }

    // Continuous interval to spawn hearts
    const intervalId = setInterval(createHeart, 320);

    return () => {
      clearInterval(intervalId);
      initialTimers.forEach(t => clearTimeout(t));
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {hearts.map(heart => (
        <span
          key={heart.id}
          className="heart-float text-rose-500/25 select-none"
          style={{
            left: `${heart.left}%`,
            fontSize: `${heart.size}rem`,
            animationDuration: `${heart.duration}s`,
            animationDelay: `${heart.delay}s`,
            opacity: 0,
            // Custom CSS variables consumed by keyframe animation
            ["--start-opacity" as any]: heart.opacity,
            ["--mid-opacity" as any]: heart.midOpacity,
          }}
        >
          ♡
        </span>
      ))}
    </div>
  );
};

// Continuous looping horizontal celebratory ticker ribbon
const InfiniteMarqueeRibbon = () => {
  const text = "• FOREVER BEGINS NOW • AUGUST 31, 2026 • SWATHI & RAMPRASATH • JOIN US IN CELEBRATING LOVE • SRIRANGAM, TRICHY • SAVE THE DATE ";
  const repeatedText = Array(4).fill(text).join(" ");
  
  return (
    <div className="w-full bg-black/40 backdrop-blur-md border-y border-amber-500/20 py-1.5 overflow-hidden z-20 pointer-events-auto select-none mt-2">
      <div className="animate-marquee whitespace-nowrap flex text-[10px] md:text-xs font-serif tracking-[0.25em] text-amber-200/90 uppercase font-semibold">
        <span>{repeatedText}</span>
      </div>
    </div>
  );
};

// Continuous typewriter cycler for romantic quotes
const ContinuousTypingQuotes = ({ trigger }: { trigger: boolean }) => {
  const quotes = [
    "“True love is a promise of infinite support, interlinked souls, and shared laughter.”",
    "“Two souls, one beautiful journey, stepping into a lifetime of togetherness.”",
    "“With hearts intertwined and blessings of our families, we begin our forever.”",
    "“Every love story is beautiful, but ours is our absolute favorite.”",
    "“Love does not consist in gazing at each other, but in looking outward together.”"
  ];
  
  const [index, setIndex] = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  
  useEffect(() => {
    if (!trigger) {
      setDisplayed("");
      return;
    }
    
    let timer: any = null;
    const currentFullText = quotes[index];
    
    if (isDeleting) {
      timer = setTimeout(() => {
        setDisplayed(prev => prev.slice(0, prev.length - 1));
      }, 15);
    } else {
      timer = setTimeout(() => {
        setDisplayed(currentFullText.slice(0, displayed.length + 1));
      }, 35);
    }
    
    if (!isDeleting && displayed === currentFullText) {
      timer = setTimeout(() => {
        setIsDeleting(true);
      }, 3500);
    } else if (isDeleting && displayed === "") {
      setIsDeleting(false);
      setIndex(prev => (prev + 1) % quotes.length);
    }
    
    return () => clearTimeout(timer);
  }, [trigger, displayed, isDeleting, index]);

  return (
    <div className="min-h-[5rem] flex items-center justify-center">
      <p className="font-serif italic text-[11px] md:text-xs text-stone-700/90 leading-relaxed text-center px-4">
        {displayed}
        <span className="animate-pulse text-amber-600 font-bold ml-1">|</span>
      </p>
    </div>
  );
};

// Card-local rising bubbling hearts that move in 3D perspective with the card
interface LocalBubbleHeart {
  id: number;
  left: number;
  bottom: number;
  size: number;
  duration: number;
  drift: number;
  rotate: number;
  opacity: number;
  color: string;
  emoji: string;
}

const CardLocalBubblingHearts = () => {
  const [bubbles, setBubbles] = useState<LocalBubbleHeart[]>([]);
  const nextId = useRef(0);

  useEffect(() => {
    const emojis = ["❤", "♡", "💖", "💕", "✨", "💓", "💘", "🌹"];
    const colors = [
      "text-rose-400",
      "text-rose-500",
      "text-amber-300",
      "text-amber-400",
      "text-pink-300"
    ];

    const spawnBubble = () => {
      const id = nextId.current++;
      const newBubble: LocalBubbleHeart = {
        id,
        left: 15 + Math.random() * 70, // center on the card
        bottom: 10 + Math.random() * 20, // rise from bottom/middle
        size: 0.6 + Math.random() * 0.8,
        duration: 2.5 + Math.random() * 2,
        drift: -35 + Math.random() * 70,
        rotate: -30 + Math.random() * 60,
        opacity: 0.45 + Math.random() * 0.45,
        color: colors[Math.floor(Math.random() * colors.length)],
        emoji: emojis[Math.floor(Math.random() * emojis.length)]
      };

      setBubbles(prev => [...prev, newBubble]);

      setTimeout(() => {
        setBubbles(prev => prev.filter(b => b.id !== id));
      }, (newBubble.duration + 0.5) * 1000);
    };

    const interval = setInterval(spawnBubble, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-10" aria-hidden="true">
      {bubbles.map(bubble => (
        <span
          key={bubble.id}
          className={`absolute animate-bubble font-serif ${bubble.color}`}
          style={{
            left: `${bubble.left}%`,
            bottom: `${bubble.bottom}%`,
            fontSize: `${bubble.size}rem`,
            ["--bubble-duration" as any]: `${bubble.duration}s`,
            ["--bubble-drift" as any]: `${bubble.drift}px`,
            ["--bubble-rotate" as any]: `${bubble.rotate}deg`,
            ["--bubble-opacity" as any]: bubble.opacity,
          }}
        >
          {bubble.emoji}
        </span>
      ))}
    </div>
  );
};

// Canvas-based dual-corner confetti poppers for superb performance
interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  shape: 'circle' | 'square' | 'heart' | 'ribbon';
}

const PopperCanvas = ({ isOpen, triggerCount = 0 }: { isOpen: boolean; triggerCount?: number }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ConfettiParticle[]>([]);
  const animationRef = useRef<number | null>(null);
  const prevIsOpen = useRef(isOpen);

  useEffect(() => {
    if (isOpen && !prevIsOpen.current) {
      // Delay slightly for the opening cover swing to reveal the internal panels
      const timer = setTimeout(() => {
        triggerConfetti();
      }, 350);
      return () => clearTimeout(timer);
    }
    prevIsOpen.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    if (triggerCount > 0) {
      triggerConfetti();
    }
  }, [triggerCount]);

  const triggerConfetti = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * window.devicePixelRatio;
    canvas.height = height * window.devicePixelRatio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const colors = [
      '#bf953f', '#fcf6ba', '#b38728', '#fbf5b7', '#aa771c', // Gold shades
      '#e11d48', '#f43f5e', '#fb7185', '#fda4af', // Rose shades
      '#c084fc', '#e9d5ff', '#a78bfa', // Purple / Lilac
      '#60a5fa', '#38bdf8', // Blue accents
    ];

    const shapes: ('circle' | 'square' | 'heart' | 'ribbon')[] = ['circle', 'square', 'heart', 'ribbon'];
    const particles: ConfettiParticle[] = [];

    // Left Popper (bottom-left corner)
    for (let i = 0; i < 90; i++) {
      const angle = -Math.PI / 6 - Math.random() * (Math.PI / 4); // angle between -30 and -75 deg
      const speed = 12 + Math.random() * 16;
      particles.push({
        x: -20,
        y: height + 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 6 + Math.random() * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: -8 + Math.random() * 16,
        opacity: 1,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
      });
    }

    // Right Popper (bottom-right corner)
    for (let i = 0; i < 90; i++) {
      const angle = -Math.PI * 5 / 6 + Math.random() * (Math.PI / 4); // angle between -150 and -105 deg
      const speed = 12 + Math.random() * 16;
      particles.push({
        x: width + 20,
        y: height + 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 6 + Math.random() * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: -8 + Math.random() * 16,
        opacity: 1,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
      });
    }

    particlesRef.current = particles;

    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    
    const tick = () => {
      const pArr = particlesRef.current;
      if (pArr.length === 0) return;

      ctx.clearRect(0, 0, width, height);

      for (let i = pArr.length - 1; i >= 0; i--) {
        const p = pArr[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.38; // gravity
        p.vx *= 0.982; // air resistance
        p.vy *= 0.982;
        p.rotation += p.rotationSpeed;
        
        if (p.vy > 1.5) {
          p.opacity -= 0.012;
        }

        if (p.opacity <= 0 || p.y > height + 40 || p.x < -100 || p.x > width + 100) {
          pArr.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'square') {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        } else if (p.shape === 'ribbon') {
          ctx.fillRect(-p.size / 2, -p.size / 6, p.size, p.size / 3);
        } else if (p.shape === 'heart') {
          ctx.beginPath();
          const hs = p.size / 2;
          ctx.moveTo(0, hs / 2);
          ctx.bezierCurveTo(hs / 2, -hs / 4, hs, hs / 3, 0, hs);
          ctx.bezierCurveTo(-hs, hs / 3, -hs / 2, -hs / 4, 0, hs / 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (pArr.length > 0) {
        animationRef.current = requestAnimationFrame(tick);
      }
    };

    tick();
  };

  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = width * window.devicePixelRatio;
      canvas.height = height * window.devicePixelRatio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed inset-0 pointer-events-none z-50 overflow-hidden" 
    />
  );
};

// Elegant corner flourish vector
const CornerFlourish = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 80 80" className={`absolute w-12 h-12 pointer-events-none opacity-85 ${className}`}>
    <path d="M0,0 L20,0 C30,8 24,18 12,18 C16,28 6,34 0,30 Z" fill="url(#goldGradient)" />
    <path d="M0,0 L0,20 C8,30 18,24 18,12 C28,16 34,6 30,0 Z" fill="url(#goldGradient)" />
    <path d="M4,4 Q18,18 36,4" fill="none" stroke="url(#goldGradient)" strokeWidth="1.25" />
    <circle cx="12" cy="12" r="1.5" fill="url(#goldGradient)" />
    <circle cx="20" cy="20" r="1" fill="url(#goldGradient)" />
    <path d="M10,10 Q25,10 25,25" fill="none" stroke="url(#goldGradient)" strokeWidth="0.75" strokeDasharray="1,1" />
  </svg>
);

// Elegant initial monogram laurel seal
const MonogramSeal = () => (
  <div className="relative flex justify-center items-center my-4">
    <svg viewBox="0 0 100 100" className="w-24 h-24 drop-shadow-[0_4px_10px_rgba(212,175,55,0.25)]">
      {/* Laurel branches */}
      <path d="M 50,12 A 38,38 0 0,0 18,72" fill="none" stroke="url(#goldGradient)" strokeWidth="1.5" strokeDasharray="3,2" />
      <path d="M 50,12 A 38,38 0 0,1 82,72" fill="none" stroke="url(#goldGradient)" strokeWidth="1.5" strokeDasharray="3,2" />
      
      {/* Leaves left */}
      <path d="M 20,68 Q 12,58 18,48 Q 22,56 20,68" fill="url(#goldGradient)" />
      <path d="M 23,50 Q 15,40 22,31 Q 26,39 23,50" fill="url(#goldGradient)" />
      <path d="M 31,33 Q 25,23 34,17 Q 37,25 31,33" fill="url(#goldGradient)" />
      
      {/* Leaves right */}
      <path d="M 80,68 Q 88,58 82,48 Q 78,56 80,68" fill="url(#goldGradient)" />
      <path d="M 77,50 Q 85,40 78,31 Q 74,39 77,50" fill="url(#goldGradient)" />
      <path d="M 69,33 Q 75,23 66,17 Q 63,25 69,33" fill="url(#goldGradient)" />
      
      {/* Ribbon connector */}
      <path d="M 38,78 Q 50,73 62,78 Q 67,84 57,86 L 43,86 Z" fill="url(#goldGradient)" />
      <path d="M 43,86 L 38,94 L 46,91 Z" fill="url(#goldGradient)" opacity="0.8" />
      <path d="M 57,86 L 62,94 L 54,91 Z" fill="url(#goldGradient)" opacity="0.8" />
      
      {/* Initials & hearts */}
      <text x="50" y="50" dominantBaseline="middle" textAnchor="middle" fill="url(#goldGradient)" fontSize="18" fontWeight="bold" fontFamily="'Playfair Display', Georgia, serif">R & S</text>
      <text x="50" y="64" dominantBaseline="middle" textAnchor="middle" fill="url(#goldGradient)" fontSize="12" fontFamily="'Satisfy', cursive">♡</text>
    </svg>
  </div>
);

// Beautiful vector illustration of a loving couple as image fallback
const RomanticCoupleSilhouette = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full p-4 text-amber-200 opacity-90">
    <circle cx="60" cy="60" r="54" fill="none" stroke="url(#goldGradient)" strokeWidth="1" strokeDasharray="2,2" />
    <circle cx="60" cy="60" r="50" fill="none" stroke="url(#goldGradient)" strokeWidth="1.5" />
    
    {/* Ambient Glow Heart */}
    <path d="M60,25 C60,25 64,17 72,17 C81,17 86,24 84,33 C81,42 60,65 60,65 C60,65 39,42 36,33 C34,24 39,17 48,17 C56,17 60,25 60,25 Z" fill="url(#goldGradient)" opacity="0.15" />
    
    {/* Stylized Minimal Couple Linework */}
    {/* Groom Silhouette */}
    <path d="M 42,95 C 42,80 48,70 52,65 C 55,62 55,54 53,50 C 49,46 49,38 52,34 C 54,32 58,32 59,35 C 60,32 64,32 65,35 C 66,38 65,42 63,45 C 65,50 63,56 61,60 C 65,65 72,75 72,95" fill="none" stroke="url(#goldGradient)" strokeWidth="2.5" strokeLinecap="round" />
    
    {/* Bride Silhouette */}
    <path d="M 75,95 C 75,82 70,72 65,66 C 63,62 61,56 63,52 C 61,48 62,40 65,36 C 68,34 71,36 72,39 C 74,36 78,38 78,42 C 77,46 76,49 74,52 C 76,56 75,61 72,65 C 75,70 80,78 80,95" fill="none" stroke="url(#goldGradient)" strokeWidth="2" strokeLinecap="round" />
    
    {/* Interlocked Hands heart shape */}
    <path d="M 54,72 Q 60,76 66,72" fill="none" stroke="url(#goldGradient)" strokeWidth="2" strokeLinecap="round" />
    <path d="M 59,68 C 59,68 60,66 61,68" fill="none" stroke="url(#goldGradient)" strokeWidth="1.5" />
    
    {/* Flowers / sparkle decorative details */}
    <path d="M 60,22 Q 60,26 62,26 Q 60,26 60,30 Q 60,26 58,26 Q 60,26 60,22 Z" fill="url(#goldGradient)" />
    <path d="M 28,55 Q 28,58 30,58 Q 28,58 28,61 Q 28,58 26,58 Q 28,58 28,55 Z" fill="url(#goldGradient)" opacity="0.7" />
    <path d="M 92,50 Q 92,53 94,53 Q 92,53 92,56 Q 92,53 90,53 Q 92,53 92,50 Z" fill="url(#goldGradient)" opacity="0.7" />
    
    {/* Cursive text below */}
    <text x="60" y="105" textAnchor="middle" fill="url(#goldGradient)" fontSize="8" fontFamily="'Dancing Script', cursive" letterSpacing="1">Forever & Always</text>
  </svg>
);

export default function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [userSparkles, setUserSparkles] = useState<SparkleParticle[]>([]);
  const [countdown, setCountdown] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isOver: false
  });

  // Guestbook & Blessings states
  const [guestName, setGuestName] = useState("");
  const [guestMessage, setGuestMessage] = useState("");
  const [customWishes, setCustomWishes] = useState<{name: string, message: string, timestamp: string}[]>([]);
  const [blessingsCount, setBlessingsCount] = useState(() => {
    const saved = localStorage.getItem("wedding_blessings_count");
    return saved ? parseInt(saved, 10) : 108;
  });
  const [confettiTrigger, setConfettiTrigger] = useState(0);

  // Initialize wishes from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("wedding_guestbook");
    if (saved) {
      setCustomWishes(JSON.parse(saved));
    } else {
      const defaults = [
        { name: "Amma & Appa", message: "So incredibly proud of you both! Endlessly blessed. ❤️", timestamp: "Just now" },
        { name: "Brother Vivek", message: "Finally! Can't wait for the grand feast, congratulations! 🍗🎉", timestamp: "5m ago" },
        { name: "Friend Divya", message: "Wishing my bestie Swathi and Ram a lifetime of laughter! 🍦💕", timestamp: "12m ago" },
        { name: "Uncle Ramesh", message: "May your journey be filled with happiness and prosperity. God bless! ✨", timestamp: "1h ago" }
      ];
      localStorage.setItem("wedding_guestbook", JSON.stringify(defaults));
      setCustomWishes(defaults);
    }
  }, []);

  const handleBless = (customName?: string, customMsg?: string) => {
    const newCount = blessingsCount + 1;
    setBlessingsCount(newCount);
    localStorage.setItem("wedding_blessings_count", String(newCount));
    setConfettiTrigger(prev => prev + 1);
  };

  const handleAddPresetWish = (presetText: string) => {
    const nameToUse = guestName.trim() || "Wellwisher";
    const newWish = {
      name: nameToUse,
      message: presetText,
      timestamp: "Just now"
    };
    const updated = [...customWishes, newWish];
    setCustomWishes(updated);
    localStorage.setItem("wedding_guestbook", JSON.stringify(updated));
    handleBless();
    setGuestMessage("");
  };

  const handleSendCustomWish = () => {
    if (!guestMessage.trim()) return;
    const nameToUse = guestName.trim() || "Anonymous Friend";
    const newWish = {
      name: nameToUse,
      message: guestMessage.trim(),
      timestamp: "Just now"
    };
    const updated = [...customWishes, newWish];
    setCustomWishes(updated);
    localStorage.setItem("wedding_guestbook", JSON.stringify(updated));
    handleBless();
    setGuestMessage("");
  };
  
  
  // Ref for background music
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cardContainerRef = useRef<HTMLDivElement | null>(null);

  // Sound Track Source: Primary local, secondary premium fallback royalty-free classical wedding instrumental
  const soundSrc = "../assets/background.mp3"; // local asset
  const backupSoundSrc = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"; // generic flute template fallback

  // Generate unique ID
  const nextId = useRef(0);

  // Initialize background floating hearts (when open)
  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null;

    if (isOpen) {
      // Pre-populate with a rich cascade of beautiful hearts and flowers
      const initialHearts: FloatingHeart[] = Array.from({ length: 65 }, () => createRandomHeartObj(true));
      setHearts(initialHearts);

      // Add hearts continuously at a high rate to form a "heart rain"
      intervalId = setInterval(() => {
        setHearts(prev => {
          // Cap array to 130 to keep rendering butter-smooth but visually dense
          const filtered = prev.filter(h => h.delay + h.duration > 0);
          if (filtered.length < 120) {
            return [...filtered, createRandomHeartObj(false)];
          }
          return filtered;
        });
      }, 90);
    } else {
      setHearts([]);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isOpen]);

  // Handle countdown calculation
  useEffect(() => {
    // August 31, 2026, 9:00 AM in Chennai/Kolkata (Indian Standard Time offset is +05:30)
    // We construct the local time on August 31, 2026 at 09:00:00
    const targetDate = new Date(2026, 7, 31, 9, 0, 0).getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance < 0) {
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0, isOver: true });
      } else {
        const d = Math.floor(distance / (1000 * 60 * 60 * 24));
        const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((distance % (1000 * 60)) / 1000);
        setCountdown({ days: d, hours: h, minutes: m, seconds: s, isOver: false });
      }
    };

    updateTimer();
    const timerInterval = setInterval(updateTimer, 1000);
    return () => clearInterval(timerInterval);
  }, []);

  // Sync music state with open/mute states
  useEffect(() => {
    if (!audioRef.current) return;

    if (isOpen && !isMuted) {
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setAudioPlaying(true))
          .catch((err) => {
            console.log("Auto-play prevented or file missing, user can play manually:", err);
            setAudioPlaying(false);
          });
      }
    } else {
      audioRef.current.pause();
      setAudioPlaying(false);
    }
  }, [isOpen, isMuted]);

  // Helper to generate a random heart object
  const createRandomHeartObj = (isPrePopulating = false): FloatingHeart => {
    const id = nextId.current++;
    const colors = [
      "rgba(251, 113, 133, 0.7)", // Rose 400
      "rgba(244, 63, 94, 0.75)", // Rose 500
      "rgba(225, 29, 72, 0.7)",  // Rose 600
      "rgba(214, 175, 55, 0.8)",  // Shiny Gold
      "rgba(254, 240, 138, 0.7)"  // Pale Yellow Sparkle
    ];
    const emojis = ["❤", "♡", "💖", "💕", "❣", "🌸", "✨", "💓", "💘", "💝", "🌹"];
    const emoji = emojis[Math.floor(Math.random() * emojis.length)];
    
    return {
      id,
      left: Math.random() * 100,
      size: 0.8 + Math.random() * 1.8, // in rem
      duration: 5 + Math.random() * 8, // in seconds
      delay: isPrePopulating ? -Math.random() * 6 : -Math.random() * 1.5,
      opacity: 0.25 + Math.random() * 0.45,
      driftX: -40 + Math.random() * 80, // drift range
      color: colors[Math.floor(Math.random() * colors.length)],
      emoji
    };
  };

  // Toggle card state
  const handleToggleCard = () => {
    setIsOpen(!isOpen);
  };

  // Click handler to trigger sparkles/hearts on mouse interaction
  const handlePageClick = (e: React.MouseEvent) => {
    // We only spawn if the card is open
    if (!isOpen) return;

    // Get position relative to screen
    const x = e.clientX;
    const y = e.clientY;

    const sparkleColors = ["#fbcfe8", "#f472b6", "#fbbf24", "#fef08a", "#fff"];
    
    // Spawn 5 random small sparkle stars
    const newSparkles = Array.from({ length: 6 }, () => {
      const id = nextId.current++;
      return {
        id,
        x: x + (Math.random() * 40 - 20),
        y: y + (Math.random() * 40 - 20),
        size: 8 + Math.random() * 12,
        color: sparkleColors[Math.floor(Math.random() * sparkleColors.length)]
      };
    });

    setUserSparkles(prev => [...prev, ...newSparkles]);

    // Clean up sparkles after animation ends
    setTimeout(() => {
      setUserSparkles(prev => prev.filter(sp => !newSparkles.some(ns => ns.id === sp.id)));
    }, 1000);
  };

  // Calendar event details for Google Calendar
  const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=Engagement+Ceremony+-+Ramprasath+%26+Swathi&dates=20260831T090000/20260831T103000&ctz=Asia/Kolkata&details=Cordially+invite+you+to+share+in+the+joy+of+our+engagement+ceremony.&location=Sri+Srivignananidhi+Sabha+Mandir,+No.41+A,+South+Chitra+Street,+Srirangam,+Trichy+-+620006`;
  const googleMapsUrl = `https://maps.app.goo.gl/ShFMQvAf22dTDZtG6`;

  return (
    <div 
      className="relative min-h-screen w-full flex flex-col items-center justify-between py-6 px-4 md:py-10 select-none overflow-hidden transition-all duration-1000 cursor-crosshair bg-gradient-to-b from-[#140207] via-[#21020d] to-[#0c0005]"
      onClick={handlePageClick}
    >
      {/* Shared SVG Gradients */}
      <GoldGradientsDefs />

      {/* Background Floating Hearts */}
      <BackgroundFloatingHearts />

      {/* Confetti Popper Canvas */}
      <PopperCanvas isOpen={isOpen} triggerCount={confettiTrigger} />

      {/* Embedded Ambient Audio Element */}
      <audio 
        ref={audioRef} 
        id="card-audio" 
        src={soundSrc} 
        preload="auto" 
        loop
        onError={(e) => {
          // If local sound.mp3 fails, fall back gracefully to a generic flute link
          console.log("Local sound.mp3 missing or error. Attaching backup stream.");
          if (audioRef.current) {
            audioRef.current.src = backupSoundSrc;
          }
        }}
      />

      {/* Magical Background Sparkle Stars */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden opacity-40">
        <div className="absolute top-[10%] left-[15%] w-1.5 h-1.5 rounded-full bg-amber-200 animate-twinkle" style={{ '--duration': '5s', '--delay': '0s' } as React.CSSProperties}></div>
        <div className="absolute top-[25%] right-[20%] w-1 h-1 rounded-full bg-rose-200 animate-twinkle" style={{ '--duration': '7s', '--delay': '1s' } as React.CSSProperties}></div>
        <div className="absolute bottom-[35%] left-[8%] w-2 h-2 rounded-full bg-yellow-100 animate-twinkle" style={{ '--duration': '6s', '--delay': '3s' } as React.CSSProperties}></div>
        <div className="absolute bottom-[15%] right-[15%] w-1.5 h-1.5 rounded-full bg-pink-100 animate-twinkle" style={{ '--duration': '4s', '--delay': '2s' } as React.CSSProperties}></div>
        <div className="absolute top-[50%] left-[45%] w-1 h-1 rounded-full bg-amber-100 animate-twinkle" style={{ '--duration': '8s', '--delay': '4s' } as React.CSSProperties}></div>
      </div>

      {/* Floating Hearts Layer */}
      <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
        {hearts.map(heart => (
          <span
            key={heart.id}
            className="absolute bottom-[-10%] animate-heart-float pointer-events-none select-none transition-all"
            style={{
              left: `${heart.left}%`,
              fontSize: `${heart.size}rem`,
              color: heart.color,
              textShadow: heart.color.includes("214") ? "0 0 12px rgba(212,175,55,0.6)" : "0 0 12px rgba(244,63,94,0.4)",
              "--duration": `${heart.duration}s`,
              "--delay": `${heart.delay}s`,
              "--start-opacity": heart.opacity,
              "--mid-opacity": Math.min(0.95, heart.opacity + 0.45),
              "--drift-x": `${heart.driftX}px`,
            } as React.CSSProperties}
          >
            {heart.emoji}
          </span>
        ))}
      </div>

      {/* Interactive Sparkle Click Feedback Particles */}
      {userSparkles.map(sp => (
        <span
          key={sp.id}
          className="absolute pointer-events-none z-50 text-amber-300 font-bold scale-100 transition-all duration-1000 ease-out"
          style={{
            left: sp.x,
            top: sp.y,
            fontSize: `${sp.size}px`,
            color: sp.color,
            textShadow: "0 0 8px #fff, 0 0 15px var(--goldGradient)",
            transform: "translate(-50%, -50%) rotate(45deg) scale(0)",
            animation: "twinkle 1s forwards"
          }}
        >
          ✦
        </span>
      ))}

      {/* Elegant Header / Top Bar Controls */}
      <header className="w-full max-w-lg flex items-center justify-between px-4 z-20 pointer-events-auto">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
          <span className="text-xs uppercase tracking-[0.2em] font-serif text-amber-200/80">
            R & S • Engagement Invite
          </span>
        </div>

        {/* Music Controller & Info */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsMuted(!isMuted);
            }}
            id="mute-button"
            className="flex items-center justify-center w-8 h-8 rounded-full border border-amber-300/30 bg-black/40 hover:bg-rose-950/40 text-amber-200 transition-all active:scale-95"
            title={isMuted ? "Unmute Music" : "Mute Music"}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-rose-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-400 animate-bounce" />
            )}
          </button>
      </header>

      {/* Dynamic Instruction Label */}
      <div className="text-center mt-2 z-20 pointer-events-none min-h-[3.25rem]">
        <p className="text-xs tracking-[0.15em] uppercase text-stone-400/80 mb-1 font-serif min-h-[1.25rem]" key={isOpen ? "details" : "invited"}>
          <TypingText 
            text={isOpen ? "♡ Engagement Ceremony Details ♡" : "You are cordially invited"} 
            trigger={true} 
            speed={30} 
            delay={100}
          />
        </p>
        <p className="text-sm md:text-base font-cursive text-amber-300 tracking-wider min-h-[1.75rem]" key={isOpen ? "close" : "open"}>
          <TypingText 
            text={isOpen ? "Click to close invitation cover" : "Click the card to open"} 
            trigger={true} 
            speed={30} 
            delay={400}
          />
        </p>
      </div>

      {/* Infinite Continuous Celebration Ticker Ribbon */}
      <InfiniteMarqueeRibbon />

      {/* MAIN 3D INVITATION CARD COMPONENT */}
      <main className="w-full flex-1 flex items-center justify-center py-4 z-10 pointer-events-auto">
        <div 
          ref={cardContainerRef}
          className={`relative card-perspective cursor-pointer select-none transition-all duration-1000 ${
            isOpen ? "scale-95 md:scale-100" : "hover:scale-105"
          }`}
          style={{
            width: "88vw",
            height: "132vw",
            maxWidth: "380px",
            maxHeight: "560px",
          }}
          onClick={handleToggleCard}
        >
          {/* THE 3D ROTATABLE CONTAINER */}
          <div 
            className={`w-full h-full card-3d relative shadow-luxury rounded-xl overflow-visible`}
            style={{
              transform: isOpen 
                ? "rotateX(0deg) rotateY(0deg) rotateZ(0deg)" 
                : "rotateX(42deg) rotateY(-8deg) rotateZ(3deg)",
            }}
          >
            
            {/* FRONT PANEL (Lying on top, hinges to the left) */}
            <div 
              className={`absolute inset-0 rounded-xl overflow-hidden card-front-panel shadow-2xl transition-all duration-1000`}
              style={{
                transform: isOpen ? "rotateY(-165deg)" : "rotateY(0deg)",
                transformOrigin: "left center",
                zIndex: isOpen ? 5 : 20,
                // CUSTOM CSS BACKGROUND - Shimmering Ruby-Crimson Rich Satin Gradients
                background: "radial-gradient(circle at 50% 40%, #8c0c1b 0%, #4c030d 65%, #2a0005 100%)",
                boxShadow: isOpen 
                  ? "none" 
                  : "0 15px 35px rgba(0,0,0,0.8), inset 0 0 40px rgba(0,0,0,0.6)",
              }}
            >
              {/* Card-local bubbling micro-hearts on top of the card */}
              {!isOpen && <CardLocalBubblingHearts />}
              {/* Premium Double Gold Foil Border */}
              <div className="absolute inset-3 border-[3px] border-amber-300/30 rounded-lg p-1.5 flex flex-col justify-between items-center pointer-events-none">
                <div className="absolute inset-1 border border-amber-200/20 rounded-md"></div>
                
                {/* Gold Vector Corner Flourishes */}
                <CornerFlourish className="top-2 left-2" />
                <CornerFlourish className="top-2 right-2 rotate-90" />
                <CornerFlourish className="bottom-2 left-2 -rotate-90" />
                <CornerFlourish className="bottom-2 right-2 rotate-180" />

                {/* Cover Top Header */}
                <div className="mt-8 text-center z-10 min-h-[2.25rem]">
                  <p className="text-[10px] md:text-xs tracking-[0.3em] text-amber-200/80 uppercase font-serif font-semibold min-h-[1.25rem]">
                    <TypingText 
                      text="The Promise of Forever" 
                      trigger={!isOpen} 
                      speed={40} 
                      delay={200} 
                    />
                  </p>
                  <div className="h-[1px] w-12 bg-gradient-to-r from-transparent via-amber-300/50 to-transparent mx-auto mt-2"></div>
                </div>

                {/* Central Crest & Rings */}
                <div className="my-auto text-center z-10 flex flex-col items-center">
                  <AnimatedEngagementRings trigger={true} />
                  
                  {/* Hearts vector accent */}
                  <div className="flex gap-1 justify-center items-center mt-2 text-rose-500 animate-pulse">
                    <Heart className="w-3 h-3 fill-rose-500 text-rose-400" />
                    <span className="text-amber-200 text-xs font-serif">♥</span>
                    <Heart className="w-3 h-3 fill-rose-500 text-rose-400" />
                  </div>

                  {/* Groom and Bride Name */}
                  <h1 className="mt-4 font-cursive text-3xl md:text-4xl font-bold tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)] px-2 min-h-[2.5rem]">
                    <TypingText 
                      text="Swathi" 
                      trigger={!isOpen} 
                      speed={50} 
                      delay={600} 
                      className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-200"
                    />
                  </h1>
                  <p className="my-1 text-sm font-serif italic text-amber-200/70 min-h-[1.25rem]">
                    <TypingText 
                      text="and" 
                      trigger={!isOpen} 
                      speed={30} 
                      delay={1050} 
                    />
                  </p>
                  <h1 className="font-cursive text-3xl md:text-4xl font-bold tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)] px-2 min-h-[2.5rem]">
                    <TypingText 
                      text="Ramprasath" 
                      trigger={!isOpen} 
                      speed={45} 
                      delay={1200} 
                      className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-200"
                    />
                  </h1>

                  {/* Event Title */}
                  <div className="mt-5 py-1 px-4 bg-black/30 border border-amber-300/20 rounded-full min-h-[2.25rem]">
                    <p className="text-[11px] font-serif tracking-[0.25em] text-amber-200 uppercase">
                      <TypingText 
                        text="ENGAGEMENT CEREMONY" 
                        trigger={!isOpen} 
                        speed={35} 
                        delay={1750} 
                      />
                    </p>
                  </div>
                </div>

                {/* Invitation bottom footer */}
                <div className="mb-6 text-center z-10">
                  <div className="h-[1px] w-16 bg-gradient-to-r from-transparent via-amber-300/40 to-transparent mx-auto mb-2"></div>
                  <p className="text-[10px] font-mono tracking-widest text-amber-200/60 uppercase min-h-[1.25rem]">
                    <TypingText 
                      text="AUGUST 31, 2026" 
                      trigger={!isOpen} 
                      speed={40} 
                      delay={2400} 
                    />
                  </p>
                  <p className="text-[9px] font-serif italic text-stone-400 mt-1 min-h-[1.25rem] animate-pulse">
                    <TypingText 
                      text="Click to Open Invitation" 
                      trigger={!isOpen} 
                      speed={25} 
                      delay={3000} 
                    />
                  </p>
                </div>
              </div>

              {/* Shimmer overlay effect */}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent opacity-40 pointer-events-none transform -skew-x-12 translate-x-[-100%] animate-[pulse_8s_infinite]"></div>
            </div>

            {/* INSIDE LEFT PANEL (Back side of the front cover, faces inside left on flip) */}
            <div 
              className={`absolute inset-0 rounded-xl overflow-hidden shadow-inner transition-all duration-1000`}
              style={{
                transform: isOpen ? "rotateY(-165deg)" : "rotateY(0deg)",
                transformOrigin: "left center",
                zIndex: isOpen ? 6 : 5,
                // Cream ivory paper texture CSS
                background: "radial-gradient(circle at center, #ffffff 0%, #fcf9f2 70%, #f4edd9 100%)",
                borderRight: "1px solid rgba(212,175,55,0.15)",
                WebkitBackfaceVisibility: "hidden",
                backfaceVisibility: "hidden"
              }}
            >
              {/* Premium Inner Gold Border */}
              <div className="absolute inset-3 border-[2px] border-amber-700/20 rounded-lg p-3 flex flex-col justify-between items-center text-stone-800 pointer-events-none">
                <div className="absolute inset-0.5 border border-amber-600/10 rounded-md"></div>
                
                {/* Corner details */}
                <CornerFlourish className="top-1 left-1 opacity-40 transform scale-75" />
                <CornerFlourish className="top-1 right-1 rotate-90 opacity-40 transform scale-75" />
                <CornerFlourish className="bottom-1 left-1 -rotate-90 opacity-40 transform scale-75" />
                <CornerFlourish className="bottom-1 right-1 rotate-180 opacity-40 transform scale-75" />

                {/* Card-local bubbling micro-hearts inside left panel when open */}
                {isOpen && <CardLocalBubblingHearts />}

                {/* Scrollable container for Inside Left Panel content */}
                <div className="w-full h-full flex flex-col justify-between items-center py-1.5 px-0.5 z-10 overflow-y-auto scroll-touch pointer-events-auto">
                  
                  {/* Romantic Initials Seal */}
                  <div className={`mt-1 text-center w-full transition-all duration-1000 delay-300 transform ${
                    isOpen ? "scale-100 opacity-100 rotate-0" : "scale-75 opacity-0 rotate-12"
                  }`}>
                    <MonogramSeal />
                    <span className="text-[9px] uppercase tracking-[0.25em] text-stone-500 font-serif block mt-1 font-semibold">
                      Save the Date
                    </span>
                  </div>

                  {/* Love Quote */}
                  <div className={`my-1.5 px-3 text-center transition-all duration-1000 delay-500 transform ${
                    isOpen ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                  }`}>
                    <ContinuousTypingQuotes trigger={isOpen} />
                    
                    {/* Little heart row */}
                    <div className="flex justify-center gap-1.5 mt-1.5 text-rose-600/75">
                      <span className="animate-pulse">♥</span>
                      <span className="text-xs text-amber-600 animate-spin" style={{ animationDuration: '3s' }}>★</span>
                      <span className="animate-pulse">♥</span>
                    </div>
                  </div>

                  {/* Hand-drawn wedding vectors / "Happily Ever After" */}
                  <div className={`text-center transition-all duration-1000 delay-700 transform ${
                    isOpen ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                  }`}>
                    <p className="font-cursive text-xl text-rose-700 font-semibold tracking-wider min-h-[1.5rem]">
                      <TypingText 
                        text="Happily Ever After" 
                        trigger={isOpen} 
                        speed={55} 
                        delay={1800} 
                      />
                    </p>
                    <p className="text-[8px] font-mono tracking-widest text-stone-400 uppercase mt-0.5">
                      Ramprasath & Swathi • 2026
                    </p>
                  </div>

                  {/* INTERACTIVE GUESTBOOK AND BLESSINGS SECTION */}
                  <div className={`w-full border-t border-amber-300/30 pt-2 mt-2 text-center transition-all duration-[1000ms] delay-800 transform ${
                    isOpen ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                  }`}>
                    <div className="flex items-center justify-between px-1 mb-1">
                      <h3 className="font-serif text-[10px] font-bold tracking-wider text-amber-900 uppercase flex items-center gap-1">
                        <Heart className="w-2.5 h-2.5 fill-rose-600 text-rose-600 animate-pulse" />
                        <span>Guestbook & Blessings</span>
                      </h3>
                      <span className="text-[9px] font-mono text-rose-700 bg-rose-50 border border-rose-100 rounded-full px-2 py-0.5 font-bold flex items-center gap-0.5 shadow-2xs animate-pulse">
                        ♥ {blessingsCount}
                      </span>
                    </div>

                    {/* Wishes scroll box */}
                    <div className="h-24 overflow-y-auto space-y-1 p-1 rounded bg-stone-50/70 border border-stone-200/50 text-left max-h-[90px] scrollbar-thin select-text">
                      {customWishes.slice().reverse().map((wish, i) => (
                        <div key={i} className="p-1 rounded bg-amber-50/40 border border-amber-200/30 shadow-3xs hover:bg-amber-50/80 transition-all">
                          <div className="flex justify-between items-center">
                            <span className="font-serif text-[9px] font-bold text-amber-900">{wish.name}</span>
                            <span className="text-[7px] font-mono text-stone-400">{wish.timestamp}</span>
                          </div>
                          <p className="font-sans text-[8.5px] text-stone-700 mt-0.5 italic">"{wish.message}"</p>
                        </div>
                      ))}
                    </div>

                    {/* Quick presets buttons */}
                    <div className="flex flex-wrap gap-1 justify-center mt-1.5">
                      {[
                        "Happy Married Life! 🥂",
                        "Made for each other! 💖",
                        "Endless happiness! ✨",
                        "Congrats Swathi & Ram! 🎉"
                      ].map((presetText) => (
                        <button
                          key={presetText}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddPresetWish(presetText);
                          }}
                          className="text-[7.5px] font-sans font-medium px-1.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 hover:bg-rose-50 hover:border-rose-300 transition-all active:scale-95 cursor-pointer shadow-3xs"
                        >
                          {presetText}
                        </button>
                      ))}
                    </div>

                    {/* Custom input fields */}
                    <div className="mt-1.5 space-y-1">
                      <div className="grid grid-cols-3 gap-1">
                        <input
                          type="text"
                          placeholder="Your Name"
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          className="col-span-1 text-[8.5px] font-sans px-1 py-0.5 rounded bg-stone-50 border border-stone-300 focus:outline-none focus:border-amber-500 text-stone-800 placeholder-stone-400 font-semibold"
                        />
                        <input
                          type="text"
                          placeholder="Write a blessing..."
                          value={guestMessage}
                          onChange={(e) => setGuestMessage(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          className="col-span-2 text-[8.5px] font-sans px-1 py-0.5 rounded bg-stone-50 border border-stone-300 focus:outline-none focus:border-amber-500 text-stone-800 placeholder-stone-400"
                        />
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSendCustomWish();
                        }}
                        disabled={!guestMessage.trim()}
                        className="w-full text-[8.5px] font-serif font-bold py-1 rounded bg-gradient-to-r from-rose-600 to-pink-500 hover:from-rose-700 hover:to-pink-600 text-white transition-all active:scale-98 shadow-xs flex items-center justify-center gap-1 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                      >
                        <Sparkles className="w-2 h-2 animate-spin" style={{ animationDuration: '4s' }} />
                        <span>Send Blessing & Confetti 💖</span>
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            </div>

            {/* INSIDE RIGHT PANEL (Base layer, is revealed when cover flips open) */}
            <div 
              className={`absolute inset-0 rounded-xl overflow-hidden flex flex-col justify-between`}
              style={{
                zIndex: isOpen ? 10 : 1,
                // Soft cream luxury paper background
                background: "radial-gradient(circle at center, #ffffff 0%, #fefcf7 70%, #f6edd0 100%)",
                boxShadow: "inset 0 0 20px rgba(0,0,0,0.1), 0 10px 30px rgba(0,0,0,0.3)"
              }}
            >
              {/* Premium Double Border for Details Panel */}
              <div className="absolute inset-3 border-[2px] border-amber-700/20 rounded-lg p-2.5 flex flex-col justify-between text-stone-800 pointer-events-none">
                <div className="absolute inset-0.5 border border-amber-600/10 rounded-md"></div>

                {/* Card-local bubbling micro-hearts inside right panel when open */}
                {isOpen && <CardLocalBubblingHearts />}

                {/* Corner detail flourishes */}
                <CornerFlourish className="top-1 left-1 opacity-40 transform scale-75" />
                <CornerFlourish className="top-1 right-1 rotate-90 opacity-40 transform scale-75" />
                <CornerFlourish className="bottom-1 left-1 -rotate-90 opacity-40 transform scale-75" />
                <CornerFlourish className="bottom-1 right-1 rotate-180 opacity-40 transform scale-75" />

                {/* CONTENT COMPONENT - Inner scrolls */}
                <div className="w-full h-full flex flex-col justify-between items-center py-2 px-1 z-10 overflow-y-auto scroll-touch pointer-events-auto">
                  
                  {/* Top Quote */}
                  <div className={`text-center mt-1 transition-all duration-1000 delay-100 transform ${
                    isOpen ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"
                  }`}>
                    <p className="font-shadows text-xs text-stone-500 font-bold tracking-widest min-h-[1.25rem]">
                      <TypingText 
                        text="TOGETHER WITH THEIR FAMILIES" 
                        trigger={isOpen} 
                        speed={35} 
                        delay={150} 
                      />
                    </p>
                  </div>

                  {/* Photo Frame Container */}
                  <div className={`my-2 relative flex items-center justify-center transition-all duration-[1000ms] delay-200 transform ${
                    isOpen ? "scale-100 opacity-100 rotate-0" : "scale-75 opacity-0 rotate-6"
                  }`}>
                    
                    <div className="relative w-28 h-28 md:w-32 md:h-32 flex items-center justify-center">
                      
                      {/* NEW GLOW RING LAYER: Completely separated from the image elements */}
                      <div className="absolute inset-0 rounded-full border-2 border-amber-400 animate-pulse-glow pointer-events-none" />

                      {/* IMAGE CONTAINER: Clean, untouched, and displaying actual image colors */}
                      <div className="w-full h-full rounded-full overflow-hidden border-2 border-amber-400 bg-amber-50 shadow-md flex items-center justify-center p-0.5 relative group">
                        
                        {/* Couple illustration or photo toggler */}
                        {imageError ? (
                          <RomanticCoupleSilhouette />
                        ) : (
                          <img 
                            src="../assets/couple.png" 
                            alt="Ramprasath and Swathi" 
                            className="w-full h-full object-cover rounded-full transition-transform duration-700 group-hover:scale-110"
                            onError={() => {
                              console.log("No custom image found. Displaying romantic silhouette vector.");
                              setImageError(true);
                            }}
                          />
                        )}
                      </div>
                    </div>

                    {/* Ring decoration floating behind frame */}
                    <div className="absolute -bottom-1 -right-1 bg-amber-500/10 border border-amber-400 text-amber-700 w-7 h-7 rounded-full flex items-center justify-center shadow-sm animate-bounce">
                      <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                    </div>
                  </div>

                  {/* Cursive Names */}
                  <div className="text-center">
                    <h2 className={`font-cursive text-2xl md:text-3xl text-rose-800 font-bold tracking-wide transition-all duration-[1200ms] delay-300 transform ${
                      isOpen ? "translate-y-0 opacity-100 tracking-wider" : "translate-y-4 opacity-0 tracking-tight"
                    } min-h-[2.25rem]`}>
                      <TypingText 
                        text="Ramprasath & Swathi" 
                        trigger={isOpen} 
                        speed={50} 
                        delay={600} 
                      />
                    </h2>
                    <p className={`font-shadows text-[10px] md:text-xs text-stone-500/90 tracking-wide font-bold mt-1 transition-all duration-1000 delay-400 transform ${
                      isOpen ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                    } min-h-[1.5rem]`}>
                      <TypingText 
                        text="cordially invite you to share in the joy of their engagement ceremony" 
                        trigger={isOpen} 
                        speed={25} 
                        delay={1200} 
                      />
                    </p>
                  </div>

                  {/* Event Details Box */}
                  <div className="w-full px-2 mt-2 space-y-2">
                    
                    {/* Date with Add to Calendar */}
                    <a 
                      href={googleCalendarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`block group bg-amber-50/70 hover:bg-amber-100/80 border border-amber-200/60 rounded-lg p-2 transition-all duration-1000 delay-500 transform text-center shadow-xs ${
                        isOpen ? "translate-y-0 opacity-100 scale-100" : "translate-y-4 opacity-0 scale-95"
                      }`}
                      onClick={(e) => e.stopPropagation()} // Stop flip
                      title="Click to add to Google Calendar"
                    >
                      <div className="flex items-center justify-center gap-1.5 text-stone-800">
                        <Calendar className="w-4 h-4 text-rose-600 group-hover:scale-110 transition-transform" />
                        <span className="font-serif text-[11px] md:text-xs tracking-wider uppercase font-bold text-rose-900 min-h-[1.25rem]">
                          <TypingText 
                            text="AUGUST 31, 2026" 
                            trigger={isOpen} 
                            speed={30} 
                            delay={1800} 
                          />
                        </span>
                      </div>
                      <div className="text-[10px] text-stone-600 font-sans mt-0.5 flex items-center justify-center gap-1 font-semibold min-h-[1.25rem]">
                        <span>
                          <TypingText 
                            text="Monday at 9:00 AM IST" 
                            trigger={isOpen} 
                            speed={20} 
                            delay={2200} 
                          />
                        </span>
                        <span className="text-[8px] bg-amber-200 text-amber-800 px-1 py-0.2 rounded font-mono">
                          <TypingText 
                            text="Add to Calendar" 
                            trigger={isOpen} 
                            speed={15} 
                            delay={2500} 
                          />
                        </span>
                      </div>
                    </a>

                    {/* Venue with Google Maps */}
                    <a 
                      href={googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`block group bg-amber-50/70 hover:bg-amber-100/80 border border-amber-200/60 rounded-lg p-2 transition-all duration-1000 delay-600 transform text-center shadow-xs ${
                        isOpen ? "translate-y-0 opacity-100 scale-100" : "translate-y-4 opacity-0 scale-95"
                      }`}
                      onClick={(e) => e.stopPropagation()} // Stop flip
                      title="Click to view route on Google Maps"
                    >
                      <div className="flex items-center justify-center gap-1.5 text-stone-800">
                        <MapPin className="w-4 h-4 text-rose-600 group-hover:bounce transition-all" />
                        <span className="font-serif text-[11px] md:text-xs tracking-wider uppercase font-bold text-stone-900 min-h-[1.25rem]">
                          <TypingText 
                            text="Sri Srivignananidhi Sabha Mandir" 
                            trigger={isOpen} 
                            speed={30} 
                            delay={2700} 
                          />
                        </span>
                      </div>
                      <div className="text-[9px] text-stone-500 italic font-sans leading-tight mt-0.5 min-h-[1.25rem]">
                        <TypingText 
                          text="No.41 A, South Chitra Street, Srirangam, Trichy – 620006" 
                          trigger={isOpen} 
                          speed={18} 
                          delay={3100} 
                        />
                      </div>
                    </a>

                  </div>

                  {/* Tiny Interactive Footer RSVP */}
                  <div className={`text-center mt-2.5 transition-all duration-1000 delay-700 transform ${
                    isOpen ? "scale-100 opacity-100" : "scale-90 opacity-0"
                  }`}>
                    <p className="text-[8px] font-mono tracking-widest text-stone-400 uppercase min-h-[1rem]">
                      <TypingText 
                        text="#RamprasathWedsSwathi" 
                        trigger={isOpen} 
                        speed={25} 
                        delay={3500} 
                      />
                    </p>
                  </div>

                </div>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* COUNTDOWN TIMER WIDGET (Aesthetic ticker panel) - shown only when card is open */}
      <footer className={`w-full max-w-md z-20 pointer-events-auto mt-2 transition-all duration-1000 transform ${
        isOpen ? "scale-100 opacity-100 max-h-[500px]" : "scale-90 opacity-0 max-h-0 pointer-events-none overflow-hidden mt-0"
      }`}>
        <div className="bg-black/40 backdrop-blur-md border border-amber-500/20 rounded-2xl p-4 text-center shadow-lg">
          
          {countdown.isOver ? (
            <div className="flex flex-col items-center justify-center py-2 animate-bounce">
              <Heart className="w-6 h-6 text-rose-500 fill-rose-500 mb-1" />
              <p className="font-cursive text-xl text-amber-300 font-bold tracking-wide">
                The Celebration has Begun! ♡
              </p>
              <p className="text-[10px] font-mono text-amber-200/70 tracking-widest mt-1 uppercase">
                August 31, 2026
              </p>
            </div>
          ) : (
            <div>
              {/* Counter label */}
              <div className="flex items-center justify-center gap-1.5 mb-2.5">
                <Clock className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                <span className="text-[10px] uppercase font-mono tracking-[0.2em] text-amber-200/80">
                  COUNTDOWN TO THE CELEBRATION
                </span>
              </div>

              {/* Ticker units */}
              <div className="grid grid-cols-4 gap-2">
                
                {/* Days */}
                <div className="bg-rose-950/20 border border-amber-500/10 rounded-xl py-2 px-1 flex flex-col items-center justify-center">
                  <span className="text-xl md:text-2xl font-bold font-mono text-amber-300 tracking-tight">
                    {String(countdown.days).padStart(2, '0')}
                  </span>
                  <span className="text-[8px] font-sans text-stone-400 tracking-wider uppercase mt-0.5">
                    Days
                  </span>
                </div>

                {/* Hours */}
                <div className="bg-rose-950/20 border border-amber-500/10 rounded-xl py-2 px-1 flex flex-col items-center justify-center">
                  <span className="text-xl md:text-2xl font-bold font-mono text-amber-300 tracking-tight">
                    {String(countdown.hours).padStart(2, '0')}
                  </span>
                  <span className="text-[8px] font-sans text-stone-400 tracking-wider uppercase mt-0.5">
                    Hours
                  </span>
                </div>

                {/* Minutes */}
                <div className="bg-rose-950/20 border border-amber-500/10 rounded-xl py-2 px-1 flex flex-col items-center justify-center">
                  <span className="text-xl md:text-2xl font-bold font-mono text-amber-300 tracking-tight">
                    {String(countdown.minutes).padStart(2, '0')}
                  </span>
                  <span className="text-[8px] font-sans text-stone-400 tracking-wider uppercase mt-0.5">
                    Minutes
                  </span>
                </div>

                {/* Seconds */}
                <div className="bg-rose-950/20 border border-amber-500/10 rounded-xl py-2 px-1 flex flex-col items-center justify-center">
                  <span className="text-xl md:text-2xl font-bold font-mono text-rose-400 tracking-tight">
                    {String(countdown.seconds).padStart(2, '0')}
                  </span>
                  <span className="text-[8px] font-sans text-stone-400 tracking-wider uppercase mt-0.5">
                    Seconds
                  </span>
                </div>

              </div>
            </div>
          )}

          {/* Quick interactive note */}
          <div className="mt-3 flex items-center justify-center gap-1 text-[9px] text-stone-400/80">
            <span>Tap on page elements to spawn magic sparkles</span>
            <span>✨</span>
          </div>

        </div>
      </footer>
    </div>
  );
}
