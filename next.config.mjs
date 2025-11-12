/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    config.resolve.alias = {
      ...(config.resolve.alias ?? {}),
      "onnxruntime-node": false,
      fs: false,
      path: false
    };
    return config;
  }
};

export default nextConfig;
