import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * 从对象中排除指定的键
 * 
 * @example
 * omit({ a: 1, b: 2, c: 3 }, 'a', 'b') // { c: 3 }
 * omit({ a: 1, b: 2 }, ['a']) // { b: 2 }
 */
export function omit<T extends Record<string, any>, K extends keyof T>(
  obj: T,
  ...keys: K[]
): Omit<T, K> {
  const result = { ...obj };
  keys.forEach(key => {
    delete result[key];
  });
  return result;
}
