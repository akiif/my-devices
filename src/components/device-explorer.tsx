"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Gamepad2,
  GanttChart,
  Keyboard,
  Laptop,
  Layers,
  LayoutGrid,
  Monitor,
  Smartphone,
  Tablet,
  Watch,
  type LucideIcon,
} from "lucide-react";
import { DeviceCard } from "@/components/device-card";
import { DeviceTimeline } from "@/components/device-timeline";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { devices, type Category } from "@/data/devices";
import type { Prices } from "@/lib/prices";
import { cn } from "@/lib/utils";

type Filter = "all" | Category;
type View = "grid" | "timeline";

// How much the filter bar is collapsed to fit its width, from roomiest to tightest:
// 0 every tab shows its label and count, 1 only the active tab does,
// 2 icons only, 3 icons only with the view toggle moved onto its own row.
type Density = 0 | 1 | 2 | 3;

const filters: { value: Filter; label: string; icon: LucideIcon }[] = [
  { value: "all", label: "All", icon: Layers },
  { value: "phones", label: "Phones", icon: Smartphone },
  { value: "tablets", label: "Tablets", icon: Tablet },
  { value: "laptops", label: "Laptops", icon: Laptop },
  { value: "consoles", label: "Consoles", icon: Gamepad2 },
  { value: "monitors", label: "Monitors", icon: Monitor },
  { value: "keyboards", label: "Keyboards", icon: Keyboard },
  { value: "wearables", label: "Wearables", icon: Watch },
];

// prices is only passed on the /prices page, once unlocked.
export function DeviceExplorer({ prices }: { prices?: Prices | null }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [view, setView] = useState<View>("grid");
  const [density, setDensity] = useState<Density>(0);
  const [resizes, setResizes] = useState(0);
  const barRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  // The bar's width doesn't depend on its contents, so watching it can't feed back into itself.
  // On every resize start from the roomiest layout again and let the effect below step down.
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    let width = bar.clientWidth;
    const observer = new ResizeObserver(() => {
      if (bar.clientWidth === width) return;
      width = bar.clientWidth;
      setDensity(0);
      setResizes((n) => n + 1);
    });
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  // Runs before paint, so the intermediate layouts that overflow are never shown.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (scroller && density < 3 && scroller.scrollWidth > scroller.clientWidth) {
      setDensity((d) => Math.min(d + 1, 3) as Density);
    }
  }, [density, filter, resizes]);

  const visible = filter === "all" ? devices : devices.filter((d) => d.category === filter);
  const count = (f: Filter) =>
    f === "all" ? devices.length : devices.filter((d) => d.category === f).length;

  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <div
        ref={barRef}
        className={cn(
          "sticky top-14 z-30 -mx-4 mb-8 flex items-center justify-between gap-x-3 gap-y-2 bg-background/70 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8",
          density === 3 && "flex-wrap",
        )}
      >
        {/* flex-1 gives the tabs a width set by the bar rather than by their own contents. */}
        <Tabs
          value={filter}
          onValueChange={(v) => {
            setFilter(v as Filter);
            setDensity(0);
          }}
          className={cn("min-w-0 flex-1", density === 3 && "basis-full")}
        >
          {/* Scrolling is only a fallback: the density steps above normally keep everything visible. */}
          <div ref={scrollerRef} className="-my-1 overflow-x-auto py-1 [scrollbar-width:none]">
            <TabsList className="h-9!">
              {filters.map((f) => (
                <TabsTrigger
                  key={f.value}
                  value={f.value}
                  aria-label={f.label}
                  title={density > 0 ? f.label : undefined}
                  className={density >= 2 ? "px-2" : "px-2 sm:px-3"}
                >
                  <f.icon />
                  <span
                    className={cn(
                      "hidden",
                      // Before hydration (density 0) phones fall back to showing only the active label.
                      density === 0 && "in-data-active:inline sm:inline",
                      density === 1 && "in-data-active:inline",
                    )}
                  >
                    {f.label}
                  </span>
                  <span
                    className={cn(
                      "hidden font-mono text-[0.7rem] text-muted-foreground tabular-nums",
                      density === 0 && "sm:inline",
                      density === 1 && "in-data-active:inline",
                    )}
                  >
                    {count(f.value)}
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </Tabs>

        <ToggleGroup
          variant="outline"
          spacing={0}
          value={[view]}
          onValueChange={(v) => v[0] && setView(v[0] as View)}
          aria-label="View"
          className="ml-auto shrink-0"
        >
          <ToggleGroupItem value="grid" aria-label="Grid view" className="h-9 px-2.5">
            <LayoutGrid />
            <span className="hidden md:inline">Grid</span>
          </ToggleGroupItem>
          <ToggleGroupItem value="timeline" aria-label="Timeline view" className="h-9 px-2.5">
            <GanttChart />
            <span className="hidden md:inline">Timeline</span>
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div key={`${view}-${filter}`} className="animate-in fade-in-0 slide-in-from-bottom-2 duration-500">
        {view === "grid" ? (
          <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((d) => (
              <DeviceCard key={d.id} device={d} showPrice={Boolean(prices)} price={prices?.[d.id]} />
            ))}
          </div>
        ) : (
          <DeviceTimeline devices={visible} prices={prices} />
        )}
      </div>
    </section>
  );
}
