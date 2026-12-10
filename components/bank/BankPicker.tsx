"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { BANKS, POPULAR_BANK_IDS, getBank } from "@/data/banks";
import { BankLogo } from "@/components/common/BankLogo";
import { Input } from "@/components/ui/input";

export function BankPicker({ onSelect }: { onSelect: (bankId: string) => void }) {
  const [q, setQ] = useState("");
  const filtered = useMemo(
    () => BANKS.filter((b) => b.name.toLowerCase().includes(q.trim().toLowerCase())),
    [q]
  );

  return (
    <div className="space-y-5">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search for your bank"
          aria-label="Search banks"
          className="rounded-full bg-muted pl-12"
        />
      </div>

      {!q && (
        <section>
          <h3 className="mb-3 text-sm font-medium text-muted-foreground">Popular banks</h3>
          <div className="grid grid-cols-4 gap-y-4">
            {POPULAR_BANK_IDS.map((id) => {
              const b = getBank(id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelect(id)}
                  className="flex flex-col items-center gap-1.5 rounded-xl p-1 text-center hover:bg-muted"
                >
                  <BankLogo bankId={id} size={48} />
                  <span className="line-clamp-2 text-[12px] leading-tight">{b.name}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section>
        <h3 className="mb-1 text-sm font-medium text-muted-foreground">{q ? "Results" : "All banks"}</h3>
        <ul>
          {filtered.map((b) => (
            <li key={b.id}>
              <button
                type="button"
                onClick={() => onSelect(b.id)}
                className="flex w-full items-center gap-3 rounded-xl px-1 py-2.5 text-left hover:bg-muted"
              >
                <BankLogo bankId={b.id} size={36} />
                <span>{b.name}</span>
              </button>
            </li>
          ))}
          {filtered.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">No banks found</li>}
        </ul>
      </section>
    </div>
  );
}
