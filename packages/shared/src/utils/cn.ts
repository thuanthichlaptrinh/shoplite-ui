import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Joins class names. When two set the same property the last one wins, so put the `className` prop last. */
export const cn = (...classes: ClassValue[]): string => twMerge(clsx(classes));
