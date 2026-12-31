import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next's round "N" button sits on top of the phone tab bar while developing. Errors still pop up without it.
  devIndicators: false,
  // Pages that were on the live site and have since gone or moved.
  redirects: async () => [{ source: "/good-to-know", destination: "/", permanent: false }, { source: "/leave", destination: "/lock#early", permanent: false }],
};

export default nextConfig;
