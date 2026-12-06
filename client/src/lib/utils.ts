import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatUsd(amount: number): string {
  return `$${Math.round(amount)}`;
}

export function isCutoutImage(url?: string): boolean {
  if (!url) return false;
  return url.includes('/images/runway-') || url.includes('/images/prod-01.');
}
