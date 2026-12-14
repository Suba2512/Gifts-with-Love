import { motion, useReducedMotion } from 'framer-motion';

interface ElfCharacterProps {
  name: 'Pip' | 'Jingle' | 'Noel';
  role: string;
  argument?: string;
  catchphrase?: string;
  supportedGiftTitle?: string;
  delay?: number;
}

const ELF_STYLES = {
  Pip: {
    hat: '#163832',
    trim: '#DAF1DE',
    tunic: '#1b433c',
    badge: 'bg-[#163832] border-[#DAF1DE]/40 text-[#DAF1DE]',
    accent: 'border-[#DAF1DE]/30',
  },
  Jingle: {
    hat: '#B91C1C',
    trim: '#FFFFFF',
    tunic: '#991B1B',
    badge: 'bg-[#991B1B]/60 border-[#DC2626] text-[#FFFFFF]',
    accent: 'border-[#DC2626]/50',
  },
  Noel: {
    hat: '#DAF1DE',
    trim: '#163832',
    tunic: '#163832',
    badge: 'bg-[#051F20] border-[#DAF1DE]/60 text-[#DAF1DE]',
    accent: 'border-[#DAF1DE]/40',
  },
};

export function ElfCharacter({
  name,
  role,
  argument,
  catchphrase,
  supportedGiftTitle,
  delay = 0,
}: ElfCharacterProps) {
  const shouldReduceMotion = useReducedMotion();
  const style = ELF_STYLES[name];

  return (
    <motion.div
      initial={shouldReduceMotion ? undefined : { opacity: 0, y: 24 }}
      animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className={`clay-surface flex flex-col gap-4 p-6 ${style.accent}`}
    >
      <div className="flex items-center gap-4">
        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  y: [0, -4, 0],
                  rotate: [-1, 1, -1],
                }
          }
          transition={{ duration: 3.6 + delay, repeat: Infinity, ease: 'easeInOut' }}
          className="shrink-0"
        >
          <svg
            viewBox="0 0 100 110"
            className="h-20 w-20 drop-shadow-[0_10px_14px_rgba(0,0,0,0.65)]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label={`${name} the Elf`}
          >
            {/* Pointy Ears */}
            <path d="M18 54L6 44L20 62Z" fill="#FDE2D2" />
            <path d="M82 54L94 44L80 62Z" fill="#FDE2D2" />
            {/* Tunic */}
            <path d="M24 104C24 80 36 72 50 72C64 72 76 80 76 104H24Z" fill={style.tunic} />
            {/* Face */}
            <circle cx="50" cy="54" r="22" fill="#FDE2D2" />
            {/* Eyes */}
            <circle cx="42" cy="52" r="2.8" fill="#051F20" />
            <circle cx="58" cy="52" r="2.8" fill="#051F20" />
            {/* Smile */}
            <path
              d="M42 62C46 66 54 66 58 62"
              stroke="#051F20"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Hat */}
            <path d="M26 42L50 6L74 42H26Z" fill={style.hat} />
            <rect x="24" y="38" width="52" height="8" rx="4" fill={style.trim} />
            <circle cx="50" cy="7" r="5" fill={style.trim} />
          </svg>
        </motion.div>

        <div>
          <span className={`inline-block rounded-full border px-3 py-0.5 text-xs font-semibold tracking-wide ${style.badge}`}>
            {role}
          </span>
          <h3 className="mt-1 font-serif-editorial text-2xl font-bold text-[#DAF1DE]">{name}</h3>
          {supportedGiftTitle && (
            <p className="text-xs text-[#DAF1DE]/70">
              Champions: <span className="font-semibold text-[#DAF1DE]">{supportedGiftTitle}</span>
            </p>
          )}
        </div>
      </div>

      {argument && (
        <div className="clay-surface-deep p-4 text-sm leading-relaxed text-[#DAF1DE]/90">
          <p>{argument}</p>
          {catchphrase && (
            <p className="mt-2 font-serif-editorial text-base italic text-[#DAF1DE]/75">
              “{catchphrase}”
            </p>
          )}
        </div>
      )}
    </motion.div>
  );
}
