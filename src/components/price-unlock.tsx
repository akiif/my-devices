"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { KeyRound, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { unlockPrices, usePrices } from "@/lib/prices";

// Typing this anywhere on the site (outside a text field) opens the password prompt.
// Gwent, the card game every innkeeper in The Witcher 3 wants to play.
const KEY_SEQUENCE = "crowns";
const PRICES_ROUTE = "/prices";

const OpenUnlockContext = createContext<() => void>(() => {});

export const useOpenUnlock = () => useContext(OpenUnlockContext);

export function PriceUnlockProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const unlocked = usePrices() !== null;

  const open = useCallback(() => {
    // Already unlocked in this tab: skip the prompt.
    if (unlocked) {
      if (pathname !== PRICES_ROUTE) router.push(PRICES_ROUTE);
      return;
    }
    setPassword("");
    setError(null);
    dialogRef.current?.showModal();
  }, [unlocked, pathname, router]);

  useEffect(() => {
    let typed = "";
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (e.metaKey || e.ctrlKey || e.altKey || target?.closest("input, textarea, [contenteditable]")) return;
      if (e.key.length !== 1) return;
      typed = (typed + e.key.toLowerCase()).slice(-KEY_SEQUENCE.length);
      if (typed === KEY_SEQUENCE) {
        typed = "";
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (!(await unlockPrices(password))) {
        setError("That's not it.");
        return;
      }
      dialogRef.current?.close();
      if (pathname !== PRICES_ROUTE) router.push(PRICES_ROUTE);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
      setPassword("");
    }
  }

  return (
    <OpenUnlockContext.Provider value={open}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby="unlock-title"
        // Clicking the backdrop (the dialog element itself, outside the panel) closes it.
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-border bg-popover p-0 text-popover-foreground shadow-2xl backdrop:bg-background/60 backdrop:backdrop-blur-sm"
      >
        <form onSubmit={submit} className="flex flex-col gap-4 p-5">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-muted">
              <KeyRound className="size-4" />
            </span>
            <h2 id="unlock-title" className="font-semibold tracking-tight">
              Password
            </h2>
          </div>
          <input
            type="password"
            autoFocus
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "unlock-error" : undefined}
            className="h-9 rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
          />
          {error && (
            <p id="unlock-error" className="-mt-2 text-xs text-destructive">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => dialogRef.current?.close()}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy || !password}>
              {busy && <Loader2 className="animate-spin" />}
              Unlock
            </Button>
          </div>
        </form>
      </dialog>
    </OpenUnlockContext.Provider>
  );
}

// Wraps something ordinary-looking; clicking it three times in a row opens the password prompt.
export function SecretTrigger({ children }: { children: React.ReactNode }) {
  const open = useOpenUnlock();
  return (
    <span className="select-none" onClick={(e) => e.detail === 3 && open()}>
      {children}
    </span>
  );
}
