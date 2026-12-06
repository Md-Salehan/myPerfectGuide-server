// src/profile/profile.service.ts

import { getPrisma } from "@/config/database";
import type { Prisma, Profile } from "@/generated/prisma/client";
import type { AuthenticatedPrincipal } from "@/shared/types/express";
import { NotFoundError } from "@/shared/errors";
import type { UpdateProfileInput } from "./profile.validation";

/**
 * Fetch the Profile row for the authenticated principal.
 *
 * `authenticate` already loaded `principal.profile` in its query, so this is
 * normally a no-op fetch. Kept as a service call so admin/audit flows can
 * reuse it by id and so the response reflects the *current* DB state (the
 * principal may be cached across a long-lived request lifecycle).
 */
export async function getProfileForPrincipal(
  principal: AuthenticatedPrincipal,
): Promise<Profile> {
  const prisma = await getPrisma();

  const profile = await prisma.profile.findUnique({
    where: { id: principal.profile.id },
  });

  if (!profile) {
    // Race: profile deleted between authenticate and handler.
    throw new NotFoundError("Profile not found", "PROFILE_NOT_FOUND");
  }

  return profile;
}

/**
 * Apply a whitelisted partial update to the authenticated principal's profile.
 *
 * `undefined` fields are dropped so Prisma treats them as "no change"; `null`
 * explicitly clears a nullable column. Zod (`.strict()`) has already rejected
 * unknown / privileged keys, so this cannot mass-assign `kycStatus`,
 * `emailVerified`, `firebaseUid`, etc.
 *
 * Returns the updated row plus the principal's account info so the controller
 * can serialize the full response shape without re-querying.
 */
export async function updateProfileForPrincipal(
  principal: AuthenticatedPrincipal,
  input: UpdateProfileInput,
): Promise<Profile> {
  const prisma = await getPrisma();

  const data: Prisma.ProfileUpdateInput = {};
  for (const [key, value] of Object.entries(input)) {
    if (value !== undefined) {
      (data as Record<string, unknown>)[key] = value;
    }
  }

  try {
    return await prisma.profile.update({
      where: { id: principal.profile.id },
      data,
    });
  } catch (err) {
    // P2025 = record not found (profile deleted mid-request).
    if ((err as { code?: string }).code === "P2025") {
      throw new NotFoundError("Profile not found", "PROFILE_NOT_FOUND");
    }
    throw err;
  }
}