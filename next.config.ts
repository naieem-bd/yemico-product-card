import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Stop `next dev` from writing an AGENTS.md file into the project.
  agentRules: false,
  // `next dev` prints the arguments of every Server Action, and ours include a name and an address.
  logging: { serverFunctions: false },
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
