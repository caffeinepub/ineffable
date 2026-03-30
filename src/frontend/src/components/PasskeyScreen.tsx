import { Heart, Lock } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const CORRECT_CODE = "17032010";
const STORAGE_KEY = "ineffable_unlocked";

const FLOAT_ITEMS = [
  { id: "fe-0", emoji: "💕", size: 28 },
  { id: "fe-1", emoji: "🌸", size: 24 },
  { id: "fe-2", emoji: "💖", size: 30 },
  { id: "fe-3", emoji: "✨", size: 20 },
  { id: "fe-4", emoji: "🌷", size: 26 },
  { id: "fe-5", emoji: "💗", size: 22 },
  { id: "fe-6", emoji: "🌺", size: 28 },
  { id: "fe-7", emoji: "💓", size: 24 },
  { id: "fe-8", emoji: "✨", size: 18 },
  { id: "fe-9", emoji: "💕", size: 32 },
  { id: "fe-10", emoji: "🌸", size: 20 },
  { id: "fe-11", emoji: "💖", size: 26 },
];

const PIN_DOTS = ["d0", "d1", "d2", "d3", "d4", "d5", "d6", "d7"];

const KEY_ITEMS = [
  { id: "k1", label: "1" },
  { id: "k2", label: "2" },
  { id: "k3", label: "3" },
  { id: "k4", label: "4" },
  { id: "k5", label: "5" },
  { id: "k6", label: "6" },
  { id: "k7", label: "7" },
  { id: "k8", label: "8" },
  { id: "k9", label: "9" },
  { id: "kblank", label: "" },
  { id: "k0", label: "0" },
  { id: "kback", label: "⌫" },
];

function FloatingEmojis() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {FLOAT_ITEMS.map((item, i) => (
        <motion.div
          key={item.id}
          className="absolute select-none"
          style={{
            left: `${(i * 8.5 + 3) % 100}%`,
            fontSize: item.size,
          }}
          initial={{ y: "110vh", opacity: 0, rotate: -15 }}
          animate={{
            y: "-15vh",
            opacity: [0, 0.7, 0.7, 0],
            rotate: [0, 10, -10, 5],
          }}
          transition={{
            duration: 9 + (i % 4) * 2,
            delay: i * 0.8,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
        >
          {item.emoji}
        </motion.div>
      ))}
    </div>
  );
}

export function isUnlocked(): boolean {
  return sessionStorage.getItem(STORAGE_KEY) === "true";
}

interface PasskeyScreenProps {
  onUnlock: () => void;
}

export default function PasskeyScreen({ onUnlock }: PasskeyScreenProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);
  const shakeRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (shakeRef.current) clearTimeout(shakeRef.current);
    };
  }, []);

  const handleDigit = (digit: string) => {
    if (error || success || code.length >= CORRECT_CODE.length) return;
    const newCode = code + digit;
    setCode(newCode);

    if (newCode.length === CORRECT_CODE.length) {
      if (newCode === CORRECT_CODE) {
        setSuccess(true);
        sessionStorage.setItem(STORAGE_KEY, "true");
        setTimeout(() => onUnlock(), 900);
      } else {
        setError(true);
        shakeRef.current = setTimeout(() => {
          setCode("");
          setError(false);
        }, 900);
      }
    }
  };

  const handleBackspace = () => {
    if (!error && !success) setCode((c) => c.slice(0, -1));
  };

  return (
    <div className="min-h-screen hero-gradient relative flex items-center justify-center overflow-hidden">
      <FloatingEmojis />

      {/* Blurred blobs */}
      <div className="absolute top-1/4 -left-24 w-72 h-72 bg-pink-300/20 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 -right-24 w-72 h-72 bg-sky-300/20 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, scale: 0.88, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.34, 1.56, 0.64, 1] }}
        className="relative z-10 flex flex-col items-center gap-5 bg-white/75 backdrop-blur-xl rounded-3xl p-8 shadow-2xl max-w-[320px] w-full mx-4"
      >
        {/* Logo */}
        <motion.div
          animate={{ scale: [1, 1.18, 1] }}
          transition={{
            repeat: Number.POSITIVE_INFINITY,
            duration: 2.2,
            ease: "easeInOut",
          }}
          className="w-16 h-16 rounded-full hero-gradient flex items-center justify-center shadow-card"
        >
          <Heart className="w-8 h-8 text-white" fill="currentColor" />
        </motion.div>

        <div className="text-center">
          <p className="font-script text-4xl text-foreground leading-none">
            Ineffable
          </p>
          <p className="text-muted-foreground text-xs mt-1.5">
            Enter your passkey to continue 🔒
          </p>
        </div>

        {/* PIN dots */}
        <motion.div
          className="flex gap-2.5"
          animate={error ? { x: [-6, 6, -5, 5, -3, 3, 0] } : {}}
          transition={{ duration: 0.5 }}
        >
          {PIN_DOTS.map((dotId, i) => (
            <motion.div
              key={dotId}
              className="w-3 h-3 rounded-full border-2 transition-colors duration-150"
              style={{
                backgroundColor:
                  i < code.length
                    ? error
                      ? "oklch(0.65 0.2 15)"
                      : success
                        ? "oklch(0.65 0.18 145)"
                        : "oklch(0.693 0.12 10)"
                    : "transparent",
                borderColor:
                  i < code.length
                    ? error
                      ? "oklch(0.65 0.2 15)"
                      : success
                        ? "oklch(0.65 0.18 145)"
                        : "oklch(0.693 0.12 10)"
                    : "oklch(0.7 0.0 0 / 0.35)",
              }}
              animate={i < code.length && !error ? { scale: [1, 1.4, 1] } : {}}
              transition={{ duration: 0.2 }}
            />
          ))}
        </motion.div>

        {/* Status message */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.p
              key="error"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-xs font-medium"
              style={{ color: "oklch(0.6 0.2 15)" }}
            >
              Wrong passkey — try again
            </motion.p>
          )}
          {success && (
            <motion.p
              key="success"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-xs font-medium"
              style={{ color: "oklch(0.55 0.18 145)" }}
            >
              Welcome 💕
            </motion.p>
          )}
          {!error && !success && (
            <motion.div key="icon" className="w-4 h-4">
              <Lock className="w-4 h-4 text-muted-foreground/50" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-2 w-full">
          {KEY_ITEMS.map((item) => (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: item.label !== "" ? 0.88 : 1 }}
              onClick={() => {
                if (item.label === "⌫") handleBackspace();
                else if (item.label !== "") handleDigit(item.label);
              }}
              disabled={item.label === ""}
              className={[
                "py-3.5 rounded-2xl font-semibold text-lg transition-colors select-none",
                item.label === ""
                  ? "invisible"
                  : item.label === "⌫"
                    ? "bg-muted/80 hover:bg-muted text-muted-foreground text-base"
                    : "bg-secondary/70 hover:bg-primary hover:text-white active:bg-primary active:text-white text-foreground",
              ].join(" ")}
            >
              {item.label}
            </motion.button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
