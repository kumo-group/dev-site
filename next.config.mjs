import { createMDX } from "fumadocs-mdx/next";

const withMDX = createMDX();

const imageRemoteHostnames = [
  "cdn.sanity.io",
  "prisma.io",
  "www.prisma.io",
  "dev.kumose.cc",
  "kumose.cc",
];

const allowedDevOrigins = (process.env.ALLOWED_DEV_ORIGINS ?? "localhost,127.0.0.1,192.168.1.48")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

/** @type {import('next').NextConfig} */
const config = {
  output: "export",
  poweredByHeader: false,
  reactCompiler: true,
  assetPrefix: "/site-static",
  allowedDevOrigins,
  reactStrictMode: true,
  images: {
    unoptimized: true,
    remotePatterns: imageRemoteHostnames.map((hostname) => ({
      protocol: "https",
      hostname,
    })),
  },
  transpilePackages: ["@kumo-group/eclipse", "@kumo-group/docs-ui"],
};

export default withMDX(config);
