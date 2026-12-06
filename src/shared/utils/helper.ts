import { UnauthorizedError } from "../errors";
import { AuthenticatedPrincipal } from "../types/express";
import type { Request } from "express";

export function getStudentPrincipal(
  req: Request,
): Extract<AuthenticatedPrincipal, { kind: "STUDENT" }> {
  if (!req.user || req.user.kind !== "STUDENT") {
    throw new UnauthorizedError(
      "Student authentication required",
      "AUTH_CONTEXT_MISSING",
    );
  }
  return req.user;
}