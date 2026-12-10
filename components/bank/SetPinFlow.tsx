"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { PinPad } from "@/components/pay/PinPad";
import { getBank } from "@/data/banks";
import { cn } from "@/lib/utils";

type Stage = "card" | "new" | "confirm";

interface SetPinFlowProps {
  bankId: string;
  maskedAccount: string;
  heading?: string;
  /** Skip debit-card verification (e.g. change PIN after old PIN was verified). */
  skipCard?: boolean;
  defaultLength?: 4 | 6;
  onComplete: (pin: string, length: 4 | 6) => void;
  onCancel: () => void;
}

/**
 * Debit-card verification (mock: any valid-looking values work) followed by
 * "enter new PIN" and "confirm PIN" pads.
 */
export function SetPinFlow({ bankId, maskedAccount, heading = "Set UPI PIN", skipCard, defaultLength = 6, onComplete, onCancel }: SetPinFlowProps) {
  const bank = getBank(bankId);
  const [stage, setStage] = useState<Stage>(skipCard ? "new" : "card");
  const [length, setLength] = useState<4 | 6>(defaultLength);
  const [card, setCard] = useState("");
  const [expiry, setExpiry] = useState("");
  const [first, setFirst] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);

  const cardOk = /^\d{6}$/.test(card);
  const expiryOk = /^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry);

  if (stage === "new" || stage === "confirm") {
    return (
      <PinPad
        bankId={bankId}
        bankName={bank.name}
        maskedAccount={maskedAccount}
        title={stage === "new" ? `Enter new ${length}-digit UPI PIN` : `Re-enter ${length}-digit UPI PIN`}
        pinLength={length}
        error={error}
        resetKey={resetKey}
        onCancel={() => {
          if (stage === "confirm") {
            setStage("new");
            setError(null);
            setResetKey((k) => k + 1);
          } else if (skipCard) onCancel();
          else setStage("card");
        }}
        onSubmit={(pin) => {
          if (stage === "new") {
            if (/^(\d)\1+$/.test(pin) || "0123456789".includes(pin) || "9876543210".includes(pin)) {
              setError("Avoid repeated or sequential digits. Choose a stronger PIN.");
              setResetKey((k) => k + 1);
              return;
            }
            setFirst(pin);
            setError(null);
            setResetKey((k) => k + 1);
            setStage("confirm");
          } else if (pin !== first) {
            setError("PINs do not match. Try again.");
            setResetKey((k) => k + 1);
            setStage("new");
          } else {
            onComplete(pin, length);
          }
        }}
        footerNote="Your UPI PIN is stored only as a salted hash on this device. Never share it with anyone."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 rounded-2xl bg-primary-soft p-4">
        <CreditCard className="h-8 w-8 text-primary" />
        <div className="text-sm">
          <p className="font-medium">{heading}</p>
          <p className="text-muted-foreground">
            Enter your {bank.name} debit card details to verify it is you.
          </p>
        </div>
      </div>

      <Field label="Last 6 digits of debit card" htmlFor="card6" hint="Found on the front of your card">
        <Input
          id="card6"
          inputMode="numeric"
          autoComplete="off"
          maxLength={6}
          value={card}
          onChange={(e) => setCard(e.target.value.replace(/\D/g, "").slice(0, 6))}
          placeholder="XXXXXX"
          className="tracking-[0.3em]"
        />
      </Field>

      <Field label="Expiry date" htmlFor="expiry" hint="MM/YY">
        <Input
          id="expiry"
          inputMode="numeric"
          autoComplete="off"
          maxLength={5}
          value={expiry}
          onChange={(e) => {
            const d = e.target.value.replace(/\D/g, "").slice(0, 4);
            setExpiry(d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
          }}
          placeholder="MM/YY"
        />
      </Field>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">UPI PIN length</legend>
        <div className="flex gap-2">
          {([4, 6] as const).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setLength(n)}
              aria-pressed={length === n}
              className={cn(
                "tap flex-1 rounded-xl border px-4 py-3 text-sm font-medium",
                length === n ? "border-primary bg-primary-soft text-primary" : "hover:bg-muted"
              )}
            >
              {n} digits
            </button>
          ))}
        </div>
      </fieldset>

      <Button className="w-full" disabled={!cardOk || !expiryOk} onClick={() => setStage("new")}>
        Continue
      </Button>
    </div>
  );
}
