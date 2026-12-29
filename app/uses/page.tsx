import type { Metadata } from "next";
import { Uses } from "@/components/Uses";

export const metadata: Metadata = { title: "Uses", description: "Share Neverland's revenue, vote, make a Legendary veDUST, and shop with Nadette." };

export default function UsesPage() {
  return <Uses />;
}
