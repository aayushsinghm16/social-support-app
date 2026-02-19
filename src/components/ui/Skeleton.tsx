'use client';

import { cn } from '@/utils/cn';

export interface SkeletonProps {
  /** Additional className for width/height customization */
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-md bg-muted',
        className
      )}
      aria-hidden="true"
    />
  );
}
