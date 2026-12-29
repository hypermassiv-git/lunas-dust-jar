import type { Metadata } from "next";
import { GoodToKnow } from "@/components/GoodToKnow";

export const metadata: Metadata = { title: "Good to Know", description: "Lock dates, top-ups, merging, selling, risks, and the real DUST address." };

export default function GoodToKnowPage() {
  return <GoodToKnow />;
}
