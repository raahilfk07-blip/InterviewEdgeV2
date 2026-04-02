import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  transpilePackages: [
    '@tensorflow/tfjs',
    '@tensorflow/tfjs-core',
    '@tensorflow/tfjs-backend-webgl',
    '@tensorflow/tfjs-converter',
    '@tensorflow-models/face-landmarks-detection',
  ],
}

export default nextConfig
