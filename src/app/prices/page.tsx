import type { Metadata } from "next";
import { PricedExplorer } from "@/components/priced-explorer";
import { SitePage } from "@/components/site-page";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function PricesPage() {
  return (
    <SitePage>
      <PricedExplorer />
    </SitePage>
  );
}
