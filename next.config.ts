import type { NextConfig } from "next";

const isDevelopment = process.env.NODE_ENV === "development";

/**
 * Only our own files, and nothing may put this site in a frame.
 *
 * Scripts need 'unsafe-inline': Next.js puts the data of a page in inline scripts. A nonce would make every
 * page dynamic, and hashes would change each time ISR refreshes the home page. So this policy does not stop
 * an injected inline script by itself. What does is that React escapes all text, and that we never use
 * dangerouslySetInnerHTML. The policy still stops scripts from, and requests to, any other origin.
 *
 * Development needs more: React uses eval for its error messages, and the error overlay has inline styles.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}`,
  `style-src 'self'${isDevelopment ? " 'unsafe-inline'" : ""}`,
  "img-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    // Sharing and the clipboard are not listed. The share button needs them, and by default only this
    // site may use them.
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  // For old browsers that do not know frame-ancestors.
  { key: "X-Frame-Options", value: "DENY" },
];

const nextConfig: NextConfig = {
  // Stop `next dev` from writing an AGENTS.md file into the project.
  agentRules: false,
  // `next dev` prints the arguments of every Server Action, and ours include a name and an address.
  logging: { serverFunctions: false },
  experimental: {
    agentUpgrade: false,
  },
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
};

export default nextConfig;
