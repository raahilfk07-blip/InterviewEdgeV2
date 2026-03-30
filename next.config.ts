import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  transpilePackages: [
    '@tensorflow/tfjs',
    '@tensorflow/tfjs-core',
    '@tensorflow/tfjs-backend-webgl',
    '@tensorflow/tfjs-converter',
    '@tensorflow-models/face-landmarks-detection',
  ],
  webpack: (config) => {
    config.externals = config.externals || []
    if (Array.isArray(config.externals)) {
      config.externals.push({ canvas: 'canvas' })
    }
    return config
  },
}

export default nextConfig
