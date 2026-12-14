/**
 * lib/cdn-assets.ts
 *
 * Centralized Content Delivery Network (CDN) asset registry
 * Provides fast, high-resolution vendor logos, badges, and hero imagery from
 * jsDelivr, Wikimedia, and high-performance image CDNs with fallback mechanisms.
 */

export const CDN_ASSETS = {
  // ── Provider Logos ────────────────────────────────────────────────────────
  logos: {
    anthropic: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/anthropic/anthropic-original.svg',
    azure: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/azure/azure-original.svg',
    googleCloud: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/googlecloud/googlecloud-original.svg',
    github: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/github/github-original.svg',
    python: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg',
    react: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg',
    typescript: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg',
    docker: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/docker/docker-original.svg',
  },

  // ── High-Tech Futuristic Hero & Poster Backgrounds (Unsplash CDN) ─────────
  posters: {
    heroNeuralNetwork:
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    cloudDatacenter:
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
    aiCircuitMatrix:
      'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1200&q=80',
    cyberGridAbstract:
      'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1200&q=80',
  },

  // ── Verification Badges & Trophy Shields ───────────────────────────────────
  badges: {
    goldTrophy:
      'https://upload.wikimedia.org/wikipedia/commons/4/46/Golden_star_award.svg',
    shieldCheck:
      'https://upload.wikimedia.org/wikipedia/commons/e/e4/Twitter_Verified_Badge.svg',
  },
} as const;
