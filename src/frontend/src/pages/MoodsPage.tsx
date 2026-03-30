import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, Loader2, Smile } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  formatTimestampFull,
  useGetAllMoods,
  useSetMood,
} from "../hooks/useQueries";

const MOOD_PRESETS = [
  { emoji: "😊", label: "Happy" },
  { emoji: "😍", label: "In Love" },
  { emoji: "🥰", label: "Romantic" },
  { emoji: "😢", label: "Missing You" },
  { emoji: "🤗", label: "Excited" },
  { emoji: "😌", label: "Peaceful" },
  { emoji: "😴", label: "Sleepy" },
  { emoji: "🥺", label: "Emotional" },
  { emoji: "😎", label: "Confident" },
  { emoji: "🤔", label: "Thoughtful" },
  { emoji: "😋", label: "Hungry" },
  { emoji: "💪", label: "Motivated" },
];

export default function MoodsPage() {
  const { data: moods = [], isLoading } = useGetAllMoods();
  const setMood = useSetMood();
  const { identity } = useInternetIdentity();
  const myPrincipal = identity?.getPrincipal().toString();

  const [selectedEmoji, setSelectedEmoji] = useState("");
  const [customLabel, setCustomLabel] = useState("");

  const handlePreset = (emoji: string, label: string) => {
    setSelectedEmoji(emoji);
    setCustomLabel(label);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmoji) return;
    await setMood.mutateAsync({
      emoji: selectedEmoji,
      moodLabel: customLabel || "",
    });
    setSelectedEmoji("");
    setCustomLabel("");
  };

  const myMood = moods.find((m) => m.userId.toString() === myPrincipal);
  const partnerMoods = moods.filter((m) => m.userId.toString() !== myPrincipal);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8" data-ocid="moods.page">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="font-heading font-extrabold text-3xl text-foreground">
          Moods
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Let each other know how you&apos;re feeling 💕
        </p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Current moods display */}
        <div className="space-y-4" data-ocid="moods.list">
          <h2 className="font-heading font-semibold text-lg text-foreground">
            Right Now
          </h2>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="bg-card rounded-card p-4 animate-pulse h-20"
                />
              ))}
            </div>
          ) : moods.length === 0 ? (
            <div
              className="text-center py-8 rounded-card border-2 border-dashed border-border"
              data-ocid="moods.empty_state"
            >
              <Smile className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                No moods set yet — be the first! 😊
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {/* My mood */}
              {myMood && (
                <motion.div
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-secondary rounded-card p-4 flex items-center gap-3"
                  data-ocid="moods.my_mood.card"
                >
                  <span className="text-4xl leading-none">{myMood.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-foreground text-sm">You</p>
                    <p className="text-foreground/70 text-base">
                      {myMood.moodLabel}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatTimestampFull(myMood.updatedAt)}
                    </p>
                  </div>
                </motion.div>
              )}
              {/* Partner moods */}
              {partnerMoods.map((mood, i) => (
                <motion.div
                  key={mood.userId.toString()}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-accent rounded-card p-4 flex items-center gap-3"
                  data-ocid={`moods.partner_mood.item.${i + 1}`}
                >
                  <span className="text-4xl leading-none">{mood.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-foreground text-sm">
                      {mood.userName}
                    </p>
                    <p className="text-foreground/70 text-base">
                      {mood.moodLabel}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatTimestampFull(mood.updatedAt)}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Set mood */}
        <Card className="rounded-card shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-lg">
              Update Your Mood
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Emoji grid */}
              <div>
                <Label className="text-xs text-muted-foreground mb-2 block">
                  Pick an emoji
                </Label>
                <div className="grid grid-cols-6 gap-1.5">
                  {MOOD_PRESETS.map(({ emoji, label }) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => handlePreset(emoji, label)}
                      className={`text-2xl p-1.5 rounded-lg transition-all hover:scale-110 ${
                        selectedEmoji === emoji
                          ? "bg-secondary ring-2 ring-primary scale-110"
                          : "hover:bg-muted"
                      }`}
                      title={label}
                      data-ocid="moods.emoji.toggle"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              {/* Label */}
              <div className="space-y-1.5">
                <Label htmlFor="moodLabel">Mood label</Label>
                <Input
                  id="moodLabel"
                  value={customLabel}
                  onChange={(e) => setCustomLabel(e.target.value)}
                  placeholder="How are you feeling?"
                  data-ocid="moods.label.input"
                />
              </div>

              {/* Preview */}
              {selectedEmoji && (
                <div className="bg-muted rounded-lg p-3 flex items-center gap-2">
                  <span className="text-2xl">{selectedEmoji}</span>
                  <span className="text-sm text-foreground">
                    {customLabel || "(no label)"}
                  </span>
                </div>
              )}

              <Button
                type="submit"
                className="w-full rounded-pill"
                disabled={!selectedEmoji || setMood.isPending}
                data-ocid="moods.update.submit_button"
              >
                {setMood.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving…
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Update Mood
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
