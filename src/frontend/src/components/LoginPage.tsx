import { Button } from "@/components/ui/button";
import { Heart, Lock } from "lucide-react";
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen hero-gradient flex items-center justify-center p-4">
      {/* Decorative hearts */}
      <span className="absolute top-12 left-[12%] text-4xl opacity-30 select-none">
        💕
      </span>
      <span className="absolute top-24 right-[15%] text-3xl opacity-20 select-none">
        🌸
      </span>
      <span className="absolute bottom-20 left-[18%] text-3xl opacity-20 select-none">
        ✨
      </span>
      <span className="absolute bottom-16 right-[12%] text-4xl opacity-30 select-none">
        💖
      </span>

      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="bg-card rounded-[20px] shadow-card-hover p-8 sm:p-12 w-full max-w-md text-center"
        data-ocid="login.card"
      >
        {/* Logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.4 }}
          className="flex flex-col items-center gap-2 mb-6"
        >
          <div className="w-16 h-16 rounded-full hero-gradient flex items-center justify-center shadow-card mb-1">
            <Heart className="w-8 h-8 text-card" fill="currentColor" />
          </div>
          <h1 className="font-script text-5xl text-foreground leading-tight">
            Ineffable
          </h1>
        </motion.div>

        {/* Tagline */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <p className="font-heading text-xl font-bold text-foreground mb-2">
            Your Private Space
          </p>
          <p className="text-muted-foreground text-sm mb-8">
            for Shared Memories 💕
          </p>
        </motion.div>

        {/* Privacy note */}
        <div className="flex items-center gap-2 justify-center text-xs text-muted-foreground mb-6 bg-muted/60 rounded-lg p-3">
          <Lock className="w-3.5 h-3.5 shrink-0" />
          <span>Private & encrypted — only the two of you</span>
        </div>

        {/* Login button */}
        <Button
          size="lg"
          className="w-full rounded-pill font-semibold text-base shadow-card"
          onClick={login}
          disabled={isLoggingIn}
          data-ocid="login.primary_button"
        >
          {isLoggingIn ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Logging in…
            </>
          ) : (
            "Log In ❤️"
          )}
        </Button>

        <p className="text-xs text-muted-foreground mt-4">
          Secured with Internet Identity
        </p>
      </motion.div>
    </div>
  );
}
