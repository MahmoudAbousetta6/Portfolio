import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Converts Firebase Timestamps to plain objects to avoid serialization issues
 * when passing data from Server Components to Client Components
 */
export function convertFirebaseTimestamps(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === 'object') {
    // Check if it's a Firebase Timestamp
    if (obj.toDate && typeof obj.toDate === 'function') {
      return {
        seconds: obj.seconds,
        nanoseconds: obj.nanoseconds,
        _timestamp: true
      };
    }
    // Handle arrays
    if (Array.isArray(obj)) {
      return obj.map(convertFirebaseTimestamps);
    }
    // Handle objects
    const converted: any = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        converted[key] = convertFirebaseTimestamps(obj[key]);
      }
    }
    return converted;
  }
  return obj;
}

/**
 * Converts converted timestamp objects back to Date objects
 */
export function convertTimestampObjects(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === 'object') {
    // Convert timestamp objects back to Date
    if (obj._timestamp && obj.seconds !== undefined && obj.nanoseconds !== undefined) {
      return new Date(obj.seconds * 1000 + obj.nanoseconds / 1000000);
    }
    // Handle arrays
    if (Array.isArray(obj)) {
      return obj.map(convertTimestampObjects);
    }
    // Handle objects
    const converted: any = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        converted[key] = convertTimestampObjects(obj[key]);
      }
    }
    return converted;
  }
  return obj;
}
