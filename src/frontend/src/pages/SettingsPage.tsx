import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { CalendarDays, Check, Loader2, User } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import {
  useGetCountdownDate,
  useGetMyDisplayName,
  useSetCountdownDate,
  useSetDisplayName,
} from "../hooks/useQueries";

export default function SettingsPage() {
  const { data: displayName = "" } = useGetMyDisplayName();
  const { data: countdownDate } = useGetCountdownDate();
  const setDisplayName = useSetDisplayName();
  const setCountdownDate = useSetCountdownDate();

  const [nameInput, setNameInput] = useState("");
  const [dateInput, setDateInput] = useState("");

  useEffect(() => {
    if (displayName) setNameInput(displayName);
  }, [displayName]);

  useEffect(() => {
    if (countdownDate) setDateInput(countdownDate);
  }, [countdownDate]);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed || trimmed === displayName) return;
    await setDisplayName.mutateAsync(trimmed);
  };

  const handleSaveDate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateInput) return;
    await setCountdownDate.mutateAsync(dateInput);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8" data-ocid="settings.page">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="font-heading font-extrabold text-3xl text-foreground">
          Settings
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Customise your Ineffable experience
        </p>
      </motion.div>

      <div className="space-y-6">
        {/* Display name */}
        <Card
          className="rounded-card shadow-card"
          data-ocid="settings.display_name.card"
        >
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-primary" />
              <CardTitle className="font-heading text-base">
                Display Name
              </CardTitle>
            </div>
            <CardDescription>
              This is how your partner sees you in the album
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveName} className="flex gap-2">
              <Input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Your name"
                className="flex-1"
                data-ocid="settings.name.input"
              />
              <Button
                type="submit"
                className="rounded-pill shrink-0 gap-1.5"
                disabled={
                  !nameInput.trim() ||
                  nameInput.trim() === displayName ||
                  setDisplayName.isPending
                }
                data-ocid="settings.name.save_button"
              >
                {setDisplayName.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Save
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Separator />

        {/* Countdown date */}
        <Card
          className="rounded-card shadow-card"
          data-ocid="settings.countdown.card"
        >
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-primary" />
              <CardTitle className="font-heading text-base">
                Next Meeting Date
              </CardTitle>
            </div>
            <CardDescription>
              Set the date of your next meeting — a live countdown will appear
              on the home screen
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {countdownDate && (
              <div className="bg-secondary rounded-lg px-3 py-2 text-sm">
                <span className="text-muted-foreground">
                  Currently set to:{" "}
                </span>
                <span className="font-semibold text-foreground">
                  {new Date(countdownDate).toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
            )}
            <form onSubmit={handleSaveDate} className="flex gap-2">
              <Input
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="flex-1"
                min={new Date().toISOString().split("T")[0]}
                data-ocid="settings.countdown_date.input"
              />
              <Button
                type="submit"
                className="rounded-pill shrink-0 gap-1.5"
                disabled={!dateInput || setCountdownDate.isPending}
                data-ocid="settings.countdown.save_button"
              >
                {setCountdownDate.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Save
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
