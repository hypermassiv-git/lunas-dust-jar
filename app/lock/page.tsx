import type { Metadata } from "next";
import { Locking } from "@/components/Locking";

export const metadata: Metadata = { title: "Locking", description: "Time lock or Infinite Lock: what each one means, which one suits you, and how to get your DUST back." };

export default function LockingPage() {
  return <Locking />;
}
