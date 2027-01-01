"use client";

import { useState, useTransition } from "react";
import { useLang, useT } from "@/components/prefs/I18nProvider";
import { num } from "@/lib/i18n";
import { fill } from "@/lib/people";
import { startPayment } from "./actions";

export function PayButton({ invoiceId, amount, label }: { invoiceId: string; amount: number; label: string }) {
  const f = useT().fees;
  const lang = useLang();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  const [going, setGoing] = useState(false);
  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending || going}
        aria-label={`${fill(f.pay, { a: num(lang, amount) })}: ${label}`}
        onClick={() =>
          start(async () => {
            setError(undefined);
            const r = await startPayment(invoiceId);
            if (r.url) {
              setGoing(true);
              window.location.assign(r.url);
            } else setError(r.error);
          })
        }
        className="rounded-md bg-accent px-3 py-1.5 text-sm font-semibold text-on-accent shadow-sm hover:brightness-95 disabled:opacity-60"
      >
        {going || pending ? f.paying : fill(f.pay, { a: num(lang, amount) })}
      </button>
      {error && <span role="alert" className="text-xs text-red-700">{f.errors[error] ?? f.errors.generic}</span>}
    </div>
  );
}
