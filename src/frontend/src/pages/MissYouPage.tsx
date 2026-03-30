import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Clock, Heart, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  formatTimestampFull,
  useGetMissYouEvents,
  useLogMissYou,
} from "../hooks/useQueries";

export default function MissYouPage() {
  const logMissYou = useLogMissYou();
  const { data: events = [], isLoading } = useGetMissYouEvents();
  const { identity } = useInternetIdentity();
  const myPrincipal = identity?.getPrincipal().toString();
  const [burst, setBurst] = useState(false);

  const sorted = [...events].sort((a, b) =>
    a.timestamp > b.timestamp ? -1 : 1,
  );

  const handleSendLove = async () => {
    setBurst(true);
    setTimeout(() => setBurst(false), 800);
    await logMissYou.mutateAsync();
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8" data-ocid="missyou.page">
      {/* Hero card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="miss-you-gradient rounded-[20px] shadow-card-hover p-8 text-center mb-8"
        data-ocid="missyou.card"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={burst ? "burst" : "idle"}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.3, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="text-6xl mb-3 leading-none"
          >
            {burst ? "💞" : "❤️"}
          </motion.div>
        </AnimatePresence>

        <h1 className="font-heading font-extrabold text-3xl text-foreground mb-2">
          Miss You
        </h1>
        <p className="text-foreground/70 mb-6 text-sm">
          Press the button whenever you miss your partner — they&apos;ll see it
          here 💕
        </p>

        <motion.div whileTap={{ scale: 0.95 }}>
          <Button
            size="lg"
            className="rounded-pill shadow-card font-bold text-lg px-8 gap-2"
            onClick={handleSendLove}
            disabled={logMissYou.isPending}
            data-ocid="missyou.send.button"
          >
            {logMissYou.isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Sending…
              </>
            ) : (
              <>
                <Heart className="w-5 h-5" fill="currentColor" />
                Send Love ❤️
              </>
            )}
          </Button>
        </motion.div>

        <p className="text-xs text-foreground/50 mt-4">
          {events.length > 0
            ? `${events.length} love signal${events.length === 1 ? "" : "s"} sent total`
            : "Be the first to send love!"}
        </p>
      </motion.div>

      {/* Events list */}
      <div data-ocid="missyou.list">
        <h2 className="font-heading font-bold text-lg text-foreground mb-4">
          Love Timeline
        </h2>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-card rounded-card p-4 animate-pulse h-16"
              />
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div
            className="text-center py-12 rounded-card border-2 border-dashed border-border"
            data-ocid="missyou.empty_state"
          >
            <Clock className="w-10 h-10 text-muted-foreground/25 mx-auto mb-3" />
            <p className="font-heading font-semibold text-foreground mb-1">
              No signals yet
            </p>
            <p className="text-sm text-muted-foreground">
              Send your first love signal above 💕
            </p>
          </div>
        ) : (
          <ScrollArea className="h-[400px] pr-3">
            <div className="space-y-3">
              {sorted.map((event, i) => {
                const isMe = event.userId.toString() === myPrincipal;
                return (
                  <motion.div
                    key={`${event.userId.toString()}-${event.timestamp.toString()}`}
                    initial={{ opacity: 0, x: isMe ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className={`flex items-center gap-3 p-4 rounded-card bg-card shadow-xs ${
                      isMe ? "flex-row-reverse" : ""
                    }`}
                    data-ocid={`missyou.item.${i + 1}`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                        isMe ? "bg-secondary" : "bg-accent"
                      }`}
                    >
                      <Heart
                        className="w-4 h-4 text-primary"
                        fill="currentColor"
                      />
                    </div>
                    <div
                      className={`min-w-0 flex-1 ${isMe ? "text-right" : ""}`}
                    >
                      <p className="text-sm font-semibold text-foreground">
                        {isMe ? "You" : event.userName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatTimestampFull(event.timestamp)}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  );
}
