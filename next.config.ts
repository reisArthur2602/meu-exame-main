import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["basic-ftp", "@prisma/client", "bcryptjs"],
  experimental: {
    serverActions: {
      bodySizeLimit: "25mb",
    },
  },
  // Em ambientes onde o `prisma generate` não pôde rodar (ex: sandbox isolada),
  // descomente as opções abaixo para gerar uma build mesmo assim.
  // Em uso normal, deixe ambas comentadas para manter os checks rigorosos.
  // typescript: { ignoreBuildErrors: true },
  // eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
