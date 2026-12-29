import { Hero } from "@/components/Hero";
import { HomeCards } from "@/components/HomeCards";
import { MagicJar } from "@/components/MagicJar";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6">
      <MagicJar>
        <Hero />
      </MagicJar>
      <HomeCards />
    </main>
  );
}
