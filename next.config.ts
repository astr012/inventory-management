import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable React Compiler for automatic optimizations
  reactCompiler: true,
  
  // Production optimizations
  compress: true,
  poweredByHeader: false,
  
  // Bundle analyzer (can be enabled for debugging)
  // bundleAnalyzer: {
  //   enabled: process.env.ANALYZE === 'true',
  // },
  
  // Experimental features for better performance
  experimental: {
    // Enable optimized CSS loading
    optimizeCss: true,
    // Enable optimized package imports
    optimizePackageImports: ['lucide-react'],
  },
  
  // Image optimization
  images: {
    formats: ['image/webp', 'image/avif'],
  },
};

export default nextConfig;
