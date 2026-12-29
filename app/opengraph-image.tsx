import { shareImage } from "@/lib/brand";

export const dynamic = "force-static";
export const alt = "Luna's Dust Jar: How DUST works on Neverland";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage({ motif: "jar", name: "Luna's Dust Jar", tagline: "How DUST works on Neverland", domain: "An interactive guide by Hyper" });
}
