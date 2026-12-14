'use client';

import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

/**
 * Anthropic Mark Logo
 */
export function AnthropicLogo({ className = 'h-5 w-5', size = 20 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Anthropic"
    >
      <path d="M13.82 3.5h3.42L24 20.5h-3.48l-2.07-4.68H9.55l-2.07 4.68H4L13.82 3.5zm2.08 9.38l-2.65-6.02-2.66 6.02h5.31zM0 20.5l4.89-11.08h3.33L3.33 20.5H0z" />
    </svg>
  );
}

/**
 * Claude AI Star/Spark Logo
 */
export function ClaudeLogo({ className = 'h-5 w-5', size = 20 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Claude AI"
    >
      <path
        d="M12 2C12.4 7.2 16.8 11.6 22 12C16.8 12.4 12.4 16.8 12 22C11.6 16.8 7.2 12.4 2 12C7.2 11.6 11.6 7.2 12 2Z"
        fill="url(#claude-gradient)"
      />
      <circle cx="12" cy="12" r="2.5" fill="#ffffff" />
      <defs>
        <linearGradient id="claude-gradient" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="#d97706" />
          <stop offset="0.5" stopColor="#ea580c" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Microsoft Azure Logo (Official polygon cloud)
 */
export function AzureLogo({ className = 'h-5 w-5', size = 20 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Microsoft Azure"
    >
      <path
        d="M13.05 3.5L4.85 15.5H10.1L12.5 10.9L16.2 17.5L8.45 20.5H21.5L13.05 3.5Z"
        fill="url(#azure-grad-1)"
      />
      <path
        d="M4.85 15.5L2.5 19L8.45 20.5L10.1 15.5H4.85Z"
        fill="#0078D4"
        opacity="0.9"
      />
      <defs>
        <linearGradient id="azure-grad-1" x1="4.85" y1="3.5" x2="21.5" y2="20.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#50E6FF" />
          <stop offset="0.4" stopColor="#0078D4" />
          <stop offset="1" stopColor="#004E8C" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Microsoft 4-Color Brand Logo
 */
export function MicrosoftLogo({ className = 'h-5 w-5', size = 20 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Microsoft"
    >
      <rect x="2" y="2" width="9.5" height="9.5" fill="#F25022" rx="1" />
      <rect x="12.5" y="2" width="9.5" height="9.5" fill="#7FBA00" rx="1" />
      <rect x="2" y="12.5" width="9.5" height="9.5" fill="#00A4EF" rx="1" />
      <rect x="12.5" y="12.5" width="9.5" height="9.5" fill="#FFB900" rx="1" />
    </svg>
  );
}

/**
 * Google Cloud Official 4-Color Logo
 */
export function GoogleCloudLogo({ className = 'h-5 w-5', size = 20 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Google Cloud"
    >
      <path
        d="M19.35 10.04C18.67 6.59 15.64 4 12 4C9.11 4 6.6 5.64 5.35 8.04C2.34 8.36 0 10.91 0 14C0 17.31 2.69 20 6 20H19C21.76 20 24 17.76 24 15C24 12.36 21.95 10.22 19.35 10.04Z"
        fill="url(#gcp-grad)"
      />
      <path
        d="M19 18.5H6C3.51 18.5 1.5 16.49 1.5 14C1.5 11.66 3.28 9.74 5.6 9.53L6.5 9.45L6.92 8.65C7.94 6.7 9.85 5.5 12 5.5C14.77 5.5 17.09 7.42 17.72 10.12L17.93 11.02L18.85 11.08C20.62 11.2 22 12.69 22 14.5C22 16.71 20.21 18.5 19 18.5Z"
        fill="#090E1C"
        fillOpacity="0.3"
      />
      <circle cx="9" cy="13" r="2" fill="#4285F4" />
      <circle cx="15" cy="13" r="2" fill="#EA4335" />
      <circle cx="12" cy="10" r="2" fill="#FBBC04" />
      <circle cx="12" cy="16" r="2" fill="#34A853" />
      <defs>
        <linearGradient id="gcp-grad" x1="0" y1="4" x2="24" y2="20" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4285F4" />
          <stop offset="0.33" stopColor="#EA4335" />
          <stop offset="0.66" stopColor="#FBBC04" />
          <stop offset="1" stopColor="#34A853" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Databricks Official Isometric Logo
 */
export function DatabricksLogo({ className = 'h-5 w-5', size = 20 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Databricks"
    >
      <path
        d="M1.125 18.375L12 24.375L22.875 18.375L12 12.375L1.125 18.375Z"
        fill="#FF3621"
      />
      <path
        d="M1.125 12.375L12 18.375L22.875 12.375L12 6.375L1.125 12.375Z"
        fill="#FF5A47"
        opacity="0.9"
      />
      <path
        d="M1.125 6.375L12 12.375L22.875 6.375L12 0.375L1.125 6.375Z"
        fill="#FF8070"
        opacity="0.95"
      />
    </svg>
  );
}

/**
 * SAP Official Brand Logo
 */
export function SAPLogo({ className = 'h-5 w-5', size = 20 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="SAP"
    >
      <path
        d="M23 4H1L7.5 20H23V4Z"
        fill="#008FD3"
      />
      <text
        x="6.5"
        y="15.5"
        fill="#FFFFFF"
        fontFamily="sans-serif"
        fontWeight="900"
        fontSize="8.5"
        letterSpacing="0.2"
      >
        SAP
      </text>
    </svg>
  );
}

/**
 * Salesforce Official Cloud Logo
 */
export function SalesforceLogo({ className = 'h-5 w-5', size = 20 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Salesforce"
    >
      <path
        d="M10 4.5C11.3 3.3 13.1 2.5 15.1 2.5C19 2.5 22.2 5.5 22.5 9.3C23.4 10.2 24 11.5 24 12.9C24 15.7 21.7 18 18.9 18H5.5C2.5 18 0 15.5 0 12.5C0 9.8 1.9 7.5 4.5 7.1C5.4 4.7 7.7 3.1 10.4 3.1C10.3 3.5 10 4 10 4.5Z"
        fill="#00A1E0"
      />
      <path
        d="M9.5 9C10.5 8 11.8 7.5 13.2 7.5C16.1 7.5 18.5 9.7 18.8 12.5C19.5 13.2 20 14.1 20 15.1C20 17.2 18.3 19 16.2 19H6.1C3.8 19 2 17.2 2 15C2 13 3.4 11.3 5.4 11C6.1 9.2 7.8 8 9.8 8C9.7 8.3 9.5 8.7 9.5 9Z"
        fill="#FFFFFF"
        opacity="0.2"
      />
    </svg>
  );
}

/**
 * ServiceNow Official Logo
 */
export function ServiceNowLogo({ className = 'h-5 w-5', size = 20 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="ServiceNow"
    >
      <circle cx="12" cy="7" r="3.5" fill="#81B5A1" />
      <path
        d="M4 17C4 12.58 7.58 9 12 9C16.42 9 20 12.58 20 17C17.5 14.5 14.5 13.5 12 13.5C9.5 13.5 6.5 14.5 4 17Z"
        fill="#293E40"
      />
      <circle cx="12" cy="17" r="4.5" fill="#81B5A1" />
      <circle cx="12" cy="17" r="2" fill="#032D42" />
    </svg>
  );
}

/**
 * GitHub Logo
 */
export function GitHubLogo({ className = 'h-5 w-5', size = 20 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="GitHub"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

/**
 * Animated Certification Badge Trophy SVG
 */
export function AnimatedCertBadge({ className = 'h-16 w-16' }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Outer ambient glow */}
      <div className="absolute inset-0 rounded-full bg-blue-500/20 blur-xl animate-pulse" />
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="relative z-10 w-full h-full drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Shield background */}
        <path
          d="M32 4L10 14V30C10 44.5 19.5 56.5 32 60C44.5 56.5 54 44.5 54 30V14L32 4Z"
          fill="url(#shield-fill)"
          stroke="url(#shield-stroke)"
          strokeWidth="2"
        />
        {/* Inner star */}
        <path
          d="M32 18L35.5 25.5L43.5 26.5L37.5 32L39 40L32 36L25 40L26.5 32L20.5 26.5L28.5 25.5L32 18Z"
          fill="url(#gold-grad)"
          className="animate-pulse"
        />
        <circle cx="32" cy="32" r="1.5" fill="#ffffff" />
        <defs>
          <linearGradient id="shield-fill" x1="10" y1="4" x2="54" y2="60" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0f172a" />
            <stop offset="0.5" stopColor="#1e3a8a" />
            <stop offset="1" stopColor="#0284c7" />
          </linearGradient>
          <linearGradient id="shield-stroke" x1="10" y1="4" x2="54" y2="60" gradientUnits="userSpaceOnUse">
            <stop stopColor="#60a5fa" />
            <stop offset="0.5" stopColor="#38bdf8" />
            <stop offset="1" stopColor="#93c5fd" />
          </linearGradient>
          <linearGradient id="gold-grad" x1="20" y1="18" x2="44" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fef08a" />
            <stop offset="0.5" stopColor="#facc15" />
            <stop offset="1" stopColor="#ca8a04" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

/**
 * Animated AI Agent Particle Brain Illustration
 */
export function AnimatedAIBrain({ className = 'h-14 w-14' }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div className="absolute inset-0 rounded-full bg-cyan-500/20 blur-lg animate-pulse" />
      <svg
        viewBox="0 0 50 50"
        fill="none"
        className="relative z-10 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="25" cy="25" r="20" stroke="rgba(56, 189, 248, 0.3)" strokeWidth="1.5" strokeDasharray="3 3" />
        <circle cx="25" cy="25" r="14" stroke="rgba(59, 130, 246, 0.5)" strokeWidth="1.5" />
        {/* Nodes */}
        <circle cx="25" cy="11" r="3" fill="#38bdf8" className="animate-ping" style={{ animationDuration: '3s' }} />
        <circle cx="37" cy="20" r="3" fill="#60a5fa" />
        <circle cx="34" cy="35" r="2.5" fill="#38bdf8" />
        <circle cx="16" cy="35" r="2.5" fill="#818cf8" />
        <circle cx="13" cy="20" r="3" fill="#38bdf8" />
        <circle cx="25" cy="25" r="4.5" fill="#ffffff" />
        {/* Connections */}
        <line x1="25" y1="11" x2="25" y2="25" stroke="#38bdf8" strokeWidth="1.2" opacity="0.7" />
        <line x1="37" y1="20" x2="25" y2="25" stroke="#60a5fa" strokeWidth="1.2" opacity="0.7" />
        <line x1="34" y1="35" x2="25" y2="25" stroke="#38bdf8" strokeWidth="1.2" opacity="0.7" />
        <line x1="16" y1="35" x2="25" y2="25" stroke="#818cf8" strokeWidth="1.2" opacity="0.7" />
        <line x1="13" y1="20" x2="25" y2="25" stroke="#38bdf8" strokeWidth="1.2" opacity="0.7" />
      </svg>
    </div>
  );
}

/**
 * Returns the matching SVG logo for an exam provider/category
 */
export function ExamVendorIcon({
  category,
  title = '',
  className = 'h-4 w-4',
}: {
  category: string;
  title?: string;
  className?: string;
}) {
  if (category.toLowerCase().includes('sap') || title.toLowerCase().includes('sap') || title.toLowerCase().includes('s/4hana')) {
    return <SAPLogo className={className} />;
  }
  if (category.toLowerCase().includes('salesforce') || title.toLowerCase().includes('salesforce') || title.toLowerCase().includes('einstein') || title.toLowerCase().includes('agentforce')) {
    return <SalesforceLogo className={className} />;
  }
  if (category.toLowerCase().includes('servicenow') || title.toLowerCase().includes('servicenow') || title.toLowerCase().includes('now assist')) {
    return <ServiceNowLogo className={className} />;
  }
  if (category.toLowerCase().includes('databricks') || title.toLowerCase().includes('databricks')) {
    return <DatabricksLogo className={className} />;
  }
  if (category.toLowerCase().includes('anthropic') || title.toLowerCase().includes('claude') || title.toLowerCase().includes('mcp')) {
    return <AnthropicLogo className={`${className} text-amber-400`} />;
  }
  if (category.toLowerCase().includes('google') || title.toLowerCase().includes('google') || title.toLowerCase().includes('gcp')) {
    return <GoogleCloudLogo className={className} />;
  }
  if (category.toLowerCase().includes('github') || title.toLowerCase().includes('github')) {
    return <GitHubLogo className={`${className} text-slate-300`} />;
  }
  if (category.toLowerCase().includes('power platform') || title.toLowerCase().includes('power')) {
    return <MicrosoftLogo className={className} />;
  }
  return <AzureLogo className={className} />;
}
