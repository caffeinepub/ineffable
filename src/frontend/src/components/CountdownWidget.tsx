import { CalendarDays, Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { useGetCountdownDate } from "../hooks/useQueries";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calculateTimeLeft(targetDate: string): TimeLeft {
  const diff = new Date(targetDate).getTime() - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1_000),
  };
}

function TimerSegment({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <div className="bg-secondary rounded-lg px-3 py-2 min-w-[52px] text-center">
        <span className="font-heading font-bold text-2xl tabular-nums text-foreground">
          {String(value).padStart(2, "0")}
        </span>
      </div>
      <span className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
        {label}
      </span>
    </div>
  );
}

export default function CountdownWidget() {
  const { data: countdownDate } = useGetCountdownDate();
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    if (!countdownDate) {
      setTimeLeft(null);
      return;
    }
    setTimeLeft(calculateTimeLeft(countdownDate));
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(countdownDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdownDate]);

  return (
    <div
      className="bg-card rounded-card shadow-card p-4"
      data-ocid="countdown.card"
    >
      <div className="flex items-center gap-2 mb-3">
        <CalendarDays className="w-4 h-4 text-primary" />
        <h3 className="font-heading font-semibold text-sm text-foreground">
          Countdown
        </h3>
      </div>

      {!countdownDate ? (
        <div className="text-center py-2">
          <Clock className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
          <p className="text-xs text-muted-foreground">No date set yet</p>
          <p className="text-xs text-muted-foreground">Set one in Settings ⚙️</p>
        </div>
      ) : timeLeft &&
        timeLeft.days === 0 &&
        timeLeft.hours === 0 &&
        timeLeft.minutes === 0 &&
        timeLeft.seconds === 0 ? (
        <div className="text-center py-2">
          <p className="text-2xl">🎉</p>
          <p className="font-heading font-bold text-foreground text-sm mt-1">
            It&apos;s the day!
          </p>
        </div>
      ) : (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground mb-2">
            Until{" "}
            {new Date(countdownDate).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
          {timeLeft && (
            <div className="flex items-start gap-2 flex-wrap">
              <TimerSegment value={timeLeft.days} label="Days" />
              <TimerSegment value={timeLeft.hours} label="Hrs" />
              <TimerSegment value={timeLeft.minutes} label="Min" />
              <TimerSegment value={timeLeft.seconds} label="Sec" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
