import type { Metadata } from "next";
import { Basics } from "@/components/Basics";

export const metadata: Metadata = { title: "DUST Basics", description: "What DUST is, how you get it, how it becomes veDUST, and where the 100 million supply went." };

export default function BasicsPage() {
  return <Basics />;
}
