/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export — Cloudflare Pages serves the resulting `out/` folder
  // with no Node runtime. All Drive fetches happen in the user's browser.
  output: "export",
  reactStrictMode: true,
  // Trailing slashes match Cloudflare Pages' default routing behaviour.
  trailingSlash: false,
  images: { unoptimized: true },
};

export default nextConfig;
