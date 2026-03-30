import { Button } from "@/components/ui/button";
import { Heart, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  formatTimestampFull,
  useGetMissYouEvents,
  useLogMissYou,
} from "../hooks/useQueries";

export default function MissYouWidget() {
  const logMissYou = useLogMissYou();
  const { data: events = [] } = useGetMissYouEvents();
  const { identity } = useInternetIdentity();
  const [burst, setBurst] = useState(false);

  const lastEvent =
    events.length > 0
      ? [...events].sort((a, b) => (a.timestamp > b.timestamp ? -1 : 1))[0]
      : null;

  const handleSendLove = async () => {
    setBurst(true);
    setTimeout(() => setBurst(false), 700);
    await logMissYou.mutateAsync();
  };

  const myPrincipal = identity?.getPrincipal().toString();

  return (
    <div
      className="miss-you-gradient rounded-card shadow-card p-4 text-center"
      data-ocid="miss_you_widget.card"
    >
      <motion.div
        animate={burst ? { scale: [1, 1.3, 0.9, 1.2, 1] } : {}}
        transition={{ duration: 0.55 }}
        className="text-4xl mb-2 leading-none"
      >
        ❤️
      </motion.div>
      <h3 className="font-heading font-bold text-foreground text-base mb-1">
        Miss You
      </h3>
      {lastEvent && (
        <p className="text-xs text-foreground/60 mb-3">
          Last:{" "}
          {lastEvent.userId.toString() === myPrincipal
            ? "You"
            : lastEvent.userName}
          , {formatTimestampFull(lastEvent.timestamp)}
        </p>
      )}
      <Button
        size="sm"
        className="rounded-pill w-full shadow-card font-semibold"
        onClick={handleSendLove}
        disabled={logMissYou.isPending}
        data-ocid="miss_you_widget.button"
      >
        {logMissYou.isPending ? (
          <>
            <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
            Sending…
          </>
        ) : (
          <>
            <Heart className="w-3.5 h-3.5 mr-1.5" fill="currentColor" />
            Send Love
          </>
        )}
      </Button>
    </div>
  );
}
