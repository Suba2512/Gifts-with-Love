import { motion, useReducedMotion } from 'framer-motion';

interface SantaCharacterProps {
  className?: string;
}

export function SantaCharacter({ className = '' }: SantaCharacterProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className={`pointer-events-none select-none ${className}`}
      animate={
        shouldReduceMotion
          ? undefined
          : {
              y: [0, -12, 0],
              rotate: [-1.5, 1.5, -1.5],
            }
      }
      transition={{
        duration: 5.5,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      aria-hidden="true"
    >
      <div className="relative">
        {/* Occasional frozen sparkle */}
        {!shouldReduceMotion && (
          <motion.div
            className="absolute -left-4 top-6 h-3 w-3 rounded-full bg-[#DAF1DE] shadow-[0_0_12px_#FFFFFF]"
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.5] }}
            transition={{ duration: 3.2, repeat: Infinity, delay: 0.8 }}
          />
        )}
        <svg
          viewBox="0 0 220 260"
          className="h-44 w-44 drop-shadow-[0_24px_32px_rgba(0,0,0,0.85)] md:h-64 md:w-64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Coat */}
          <path
            d="M42 238C42 178 72 148 110 148C148 148 178 178 178 238H42Z"
            fill="#B91C1C"
          />
          {/* Coat Trim */}
          <rect x="96" y="152" width="28" height="86" rx="14" fill="#FFFFFF" />
          {/* Belt */}
          <rect x="48" y="196" width="124" height="16" rx="8" fill="#000000" />
          <rect x="96" y="193" width="28" height="22" rx="6" fill="#DAF1DE" />
          {/* Beard */}
          <path
            d="M62 118C62 162 84 186 110 186C136 186 158 162 158 118C158 102 140 94 110 94C80 94 62 102 62 118Z"
            fill="#FFFFFF"
          />
          {/* Face */}
          <circle cx="110" cy="100" r="32" fill="#FDE2D2" />
          {/* Rosy Cheeks */}
          <circle cx="92" cy="106" r="6" fill="#DC2626" fillOpacity="0.3" />
          <circle cx="128" cy="106" r="6" fill="#DC2626" fillOpacity="0.3" />
          {/* Eyes */}
          <circle cx="98" cy="94" r="3.5" fill="#051F20" />
          <circle cx="122" cy="94" r="3.5" fill="#051F20" />
          {/* Nose */}
          <circle cx="110" cy="103" r="5" fill="#DC2626" />
          {/* Mustache */}
          <path
            d="M84 114C94 106 105 110 110 114C115 110 126 106 136 114C128 122 116 120 110 116C104 120 92 122 84 114Z"
            fill="#FFFFFF"
          />
          {/* Hat */}
          <path d="M72 78C78 40 112 20 148 34C158 38 166 56 156 78H72Z" fill="#DC2626" />
          <rect x="68" y="72" width="88" height="16" rx="8" fill="#FFFFFF" />
          <circle cx="156" cy="48" r="11" fill="#FFFFFF" />
        </svg>
      </div>
    </motion.div>
  );
}
