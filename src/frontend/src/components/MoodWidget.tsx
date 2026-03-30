import { Smile } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetAllMoods } from "../hooks/useQueries";

export default function MoodWidget() {
  const { data: moods = [] } = useGetAllMoods();
  const { identity } = useInternetIdentity();
  const myPrincipal = identity?.getPrincipal().toString();

  const sorted = [...moods].sort((a, b) =>
    a.userId.toString() === myPrincipal
      ? -1
      : b.userId.toString() === myPrincipal
        ? 1
        : 0,
  );

  return (
    <div
      className="bg-card rounded-card shadow-card p-4"
      data-ocid="mood_widget.card"
    >
      <div className="flex items-center gap-2 mb-3">
        <Smile className="w-4 h-4 text-primary" />
        <h3 className="font-heading font-semibold text-sm text-foreground">
          Moods Today
        </h3>
      </div>

      {moods.length === 0 ? (
        <div className="text-center py-2">
          <p className="text-2xl">🌸</p>
          <p className="text-xs text-muted-foreground mt-1">No moods set yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {sorted.slice(0, 2).map((mood, i) => {
            const isMe = mood.userId.toString() === myPrincipal;
            return (
              <div
                key={mood.userId.toString()}
                className={`rounded-lg p-2.5 flex items-center gap-2.5 ${
                  i === 0 ? "bg-secondary" : "bg-accent"
                }`}
                data-ocid={`mood_widget.item.${i + 1}`}
              >
                <span className="text-2xl leading-none">{mood.emoji}</span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">
                    {isMe ? "You" : mood.userName}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {mood.moodLabel}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
