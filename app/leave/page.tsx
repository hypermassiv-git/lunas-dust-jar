import type { Metadata } from "next";
import { LeavingEarly } from "@/components/LeavingEarly";

export const metadata: Metadata = { title: "Leaving Early", description: "What happens if you break a DUST lock before it ends, and the ways out that burn nothing." };

export default function LeavingEarlyPage() {
  return <LeavingEarly />;
}
