import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next's round "N" button sits on top of the phone tab bar while developing. Errors still pop up without it.
  devIndicators: false,
};

export default nextConfig;
