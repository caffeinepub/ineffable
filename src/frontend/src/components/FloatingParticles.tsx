import { motion } from "motion/react";
import { useMemo } from "react";

const PARTICLE_COUNT = 14;

interface Particle {
  id: number;
  emoji: string;
  left: number;
  size: number;
  duration: number;
  delay: number;
  rotate: number;
}

const EMOJIS = ["💕", "🌸", "✨", "💗", "🌷", "💖", "⭐", "🌺"];

function seeded(seed: number, min: number, max: number) {
  const x = Math.sin(seed + 1) * 10000;
  const r = x - Math.floor(x);
  return min + r * (max - min);
}

export default function FloatingParticles({
  opacity = 0.5,
}: { opacity?: number }) {
  const particles = useMemo<Particle[]>(
    () =>
      Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
        id: i,
        emoji: EMOJIS[i % EMOJIS.length],
        left: seeded(i * 3.7, 2, 98),
        size: seeded(i * 1.9, 14, 28),
        duration: seeded(i * 2.3, 10, 18),
        delay: seeded(i * 4.1, 0, 8),
        rotate: seeded(i * 5.7, -20, 20),
      })),
    [],
  );

  return (
    <div
      className="fixed inset-0 overflow-hidden pointer-events-none z-0"
      style={{ opacity }}
      aria-hidden
    >
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute select-none"
          style={{
            left: `${p.left}%`,
            fontSize: p.size,
            rotate: p.rotate,
          }}
          initial={{ y: "105vh", opacity: 0 }}
          animate={{
            y: "-10vh",
            opacity: [0, 0.85, 0.85, 0],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
        >
          {p.emoji}
        </motion.div>
      ))}
    </div>
  );
}
