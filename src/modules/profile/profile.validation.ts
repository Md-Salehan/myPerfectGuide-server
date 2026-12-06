// src/profile/profile.valitaion.ts
import { z } from "zod";

/**
 * Fields a user is allowed to update on their own profile.
 *
 * Privileged fields (kycStatus, emailVerified, phoneVerified, panNumber,
 * aadhaarNumber) are intentionally excluded — they are set by KYC/admin flows.
 */
export const updateProfileSchema = z
  .object({
    firstName: z.string().trim().min(1).max(100).optional(),
    lastName: z.string().trim().min(1).max(100).optional(),

    // Email/phone changes must go through OTP verification flows, so they are
    // not updatable here. Exposed as read-only in the profile response.

    dateOfBirth: z.coerce.date().optional().nullable(),
    gender: z.string().trim().max(32).optional().nullable(),
    address: z.string().trim().max(500).optional().nullable(),
    city: z.string().trim().max(100).optional().nullable(),
    state: z.string().trim().max(100).optional().nullable(),
    postalCode: z.string().trim().max(20).optional().nullable(),
    country: z.string().trim().max(100).optional().nullable(),
    profileImage: z.string().url().max(2048).optional().nullable(),
  })
  .strict() // reject unknown keys (defense-in-depth against mass-assignment)
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;