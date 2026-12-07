import "server-only";

import { notFound } from "next/navigation";

import { getFlag } from "@/lib/flags/flags.server";
import { INTERSECTION_MODE_FLAG } from "./keys";

/**
 * Named feature checks. Pages and actions ask these, so a flag's key and its
 * fallback (always off) live in one place.
 */

/** Is intersection mode (SSHD-3) on for this request? */
export function isIntersectionModeEnabled(): Promise<boolean> {
  return getFlag(INTERSECTION_MODE_FLAG, false);
}

/** For server actions: respond with a 404 unless intersection mode is on. */
export async function requireIntersectionMode(): Promise<void> {
  if (!(await isIntersectionModeEnabled())) notFound();
}
