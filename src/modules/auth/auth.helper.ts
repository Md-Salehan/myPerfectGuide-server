import type { Request } from "express";

import { UnauthorizedError } from "@/shared/errors";
import { AuthenticatedPrincipal } from "@/shared/types/express";
import { PrincipalDto, StaffDto, StudentDto } from "./auth.types";



export function getAuthContext(req: Request) {
  if (!req.firebaseUid || !req.firebaseClaims) {
    throw new UnauthorizedError(
      "Authentication context missing",
      "AUTH_CONTEXT_MISSING",
    );
  }
  return { firebaseUid: req.firebaseUid, firebaseClaims: req.firebaseClaims };
}


/**
 * Flatten a principal into a client-facing DTO. Excludes firebaseUid.
 */
export function toPrincipalDto(principal: AuthenticatedPrincipal): PrincipalDto {
  if (principal.kind === "STUDENT") {
    const s = principal.student;
    const p = principal.profile;
    const dto: StudentDto = {
      kind: "STUDENT",
      id: s.id,
      profileId: s.profileId,
      status: s.status,
      email: p.email,
      phone: p.phone,
      emailVerified: p.emailVerified,
      phoneVerified: p.phoneVerified,
      firstName: p.firstName,
      lastName: p.lastName,
      kycStatus: p.kycStatus,
      createdAt: s.createdAt.toISOString(),
      updatedAt: s.updatedAt.toISOString(),
    };
    return dto;
  }

  const st = principal.staff;
  const p = principal.profile;
  const dto: StaffDto = {
    kind: "STAFF",
    id: st.id,
    profileId: st.profileId,
    role: st.role,
    status: st.status,
    email: p.email,
    phone: p.phone,
    emailVerified: p.emailVerified,
    phoneVerified: p.phoneVerified,
    firstName: p.firstName,
    lastName: p.lastName,
    kycStatus: p.kycStatus,
    createdAt: st.createdAt.toISOString(),
    updatedAt: st.updatedAt.toISOString(),
  };
  return dto;
}