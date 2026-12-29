import type { Metadata } from "next";
import { Locking } from "@/components/Locking";

export const metadata: Metadata = { title: "Locking", description: "Time lock or Infinite Lock: what each one means, and which one suits you." };

export default function LockingPage() {
  return <Locking />;
}
