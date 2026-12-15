'use client';

/**
 * components/ui/Button.tsx
 *
 * Shared button primitive. Variants:
 *   primary   — solid blue, main call-to-action
 *   secondary — dark slate surface, neutral actions
 *   outline   — blue border, tinted background
 *   ghost     — text only, shows a background on hover
 *   danger    — solid red, destructive actions
 * Sizes sm / md / lg control padding and font size; `icon` renders before the label.
 */
import React, { memo } from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export const Button = memo(function Button({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const baseCls = 'inline-flex items-center justify-center font-bold rounded-xl transition-all duration-180 focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed';

  const sizeCls = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2 text-xs md:text-sm gap-2',
    lg: 'px-6 py-3 text-sm md:text-base gap-2.5',
  }[size];

  const variantCls = {
    primary: 'bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-600/30 hover:-translate-y-0.5',
    secondary: 'bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/80 hover:border-slate-600',
    outline: 'border border-blue-500/40 hover:border-blue-500 text-blue-300 hover:text-white bg-blue-950/20 hover:bg-blue-600/30',
    ghost: 'text-slate-400 hover:text-white hover:bg-slate-800/60',
    danger: 'bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-600/30',
  }[variant];

  return (
    <button
      className={`${baseCls} ${sizeCls} ${variantCls} ${className}`}
      disabled={disabled}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </button>
  );
});
