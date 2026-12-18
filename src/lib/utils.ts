import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/**
 * Interleaves long and short items (longest, shortest, 2nd-longest, 2nd-shortest...)
 * so flex-wrap pill rows stay balanced instead of clumping short pills on top
 * and single long pills on the bottom.
 */
export function interleaveByLength<T>(
  items: T[],
  getText: (item: T) => string
): T[] {
  const sorted = [...items].sort(
    (a, b) => getText(b).length - getText(a).length
  );
  const result: T[] = [];
  let left = 0;
  let right = sorted.length - 1;
  while (left <= right) {
    result.push(sorted[left]);
    if (left !== right) {
      result.push(sorted[right]);
    }
    left++;
    right--;
  }
  return result;
}

