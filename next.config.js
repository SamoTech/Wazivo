/** @type {import('next').NextConfig} */
const nextConfig = {
  // Avoid runtime image transformations on Vercel's free plan.
  images: { unoptimized: true },
  // Server Actions are now stable by default in Next.js 14
  // Body size limit is handled at the route level
};

module.exports = nextConfig;
