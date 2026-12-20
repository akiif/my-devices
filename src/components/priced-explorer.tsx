"use client";

import { useRouter } from "next/navigation";
import { Lock, LockOpen } from "lucide-react";
import { DeviceExplorer } from "@/components/device-explorer";
import { useOpenUnlock } from "@/components/price-unlock";
import { Button } from "@/components/ui/button";
import { lockPrices, usePrices } from "@/lib/prices";

export function PricedExplorer() {
  const prices = usePrices();
  const openUnlock = useOpenUnlock();
  const router = useRouter();

  return (
    <>
      <div className="mx-auto mb-4 flex max-w-7xl items-center justify-end gap-2 px-4 sm:px-6 lg:px-8">
        {prices ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              lockPrices();
              router.push("/");
            }}
          >
            <LockOpen />
            Lock prices
          </Button>
        ) : (
          <Button variant="outline" size="sm" onClick={openUnlock}>
            <Lock />
            Unlock prices
          </Button>
        )}
      </div>
      <DeviceExplorer prices={prices} />
    </>
  );
}
