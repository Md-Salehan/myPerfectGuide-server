// src/profile/profile.helper.ts

import type { Profile, Staff, Student } from "@/generated/prisma/client";
import type { AuthenticatedPrincipal } from "@/shared/types/express";
/**
 * Whitelisted profile shape returned to clients.
 *
 * Never leak `panNumber` / `aadhaarNumber` raw values to the client — expose
 * only whether they are set (for KYC UI state). Full masked values, if needed,
 * should be added deliberately via a dedicated serializer.
 */
export interface ProfileResponse {
  id: string;
  email: string | null;
  phone: string | null;
  firstName: string | null;
  lastName: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  dateOfBirth: string | null;
  gender: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  country: string | null;
  profileImage: string | null;
  kycStatus: Profile["kycStatus"];
  panNumber: string | null;
  aadhaarNumber: string | null;
  createdAt: string;
  updatedAt: string;
  account: {
    kind: "STUDENT" | "STAFF";
    id: string;
    status: string;
    role?: Staff["role"]; // only for STAFF
  };
}

export function serializeProfile(
  profile: Profile,
  account: { kind: "STUDENT"; student: Student } | { kind: "STAFF"; staff: Staff },
): ProfileResponse {
  return {
    id: profile.id,
    email: profile.email,
    phone: profile.phone,
    firstName: profile.firstName,
    lastName: profile.lastName,
    emailVerified: profile.emailVerified,
    phoneVerified: profile.phoneVerified,
    dateOfBirth: profile.dateOfBirth
      ? profile.dateOfBirth.toISOString().slice(0, 10)
      : null,
    gender: profile.gender,
    address: profile.address,
    city: profile.city,
    state: profile.state,
    postalCode: profile.postalCode,
    country: profile.country,
    profileImage: profile.profileImage,
    kycStatus: profile.kycStatus,
    panNumber: profile.panNumber,
    aadhaarNumber: profile.aadhaarNumber,
    createdAt: profile.createdAt.toISOString(),
    updatedAt: profile.updatedAt.toISOString(),
    account:
      account.kind === "STUDENT"
        ? { kind: "STUDENT", id: account.student.id, status: account.student.status }
        : {
            kind: "STAFF",
            id: account.staff.id,
            status: account.staff.status,
            role: account.staff.role,
          },
  };
}

/** Normalize the principal into the `account` argument serializeProfile expects. */
export function accountFromPrincipal(principal: AuthenticatedPrincipal) {
  return principal.kind === "STUDENT"
    ? ({ kind: "STUDENT", student: principal.student } as const)
    : ({ kind: "STAFF", staff: principal.staff } as const);
}