import type { Metadata } from "next";
import { Claiming } from "@/components/Claiming";

export const metadata: Metadata = { title: "Claiming", description: "What claiming DUST means, and what you get from each choice: your wallet, a time lock or an Infinite Lock." };

export default function ClaimingPage() {
  return <Claiming />;
}
