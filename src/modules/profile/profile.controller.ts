// src/profile/profile.controller.ts

import type { Request, Response } from "express";

import { sendSuccess } from "@/shared/responses/api-response";
import { parseOrThrow } from "@/shared/utils/validation";
import { updateProfileSchema } from "./profile.validation";
import { serializeProfile } from "./profile.helper";
import {
    getProfileForPrincipal,
    updateProfileForPrincipal,
} from "./profile.service";
import { asyncHandler } from "@/shared/middleware";

/* ------------------------------------------------------------
   GET /api/v1/profile/me
   ------------------------------------------------------------
   Returns the authenticated principal's profile.
   Works for STUDENT and STAFF (both own a Profile row).
   Requires `authenticate` upstream — req.user is guaranteed.
   ------------------------------------------------------------ */
export const getMyProfile = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
        const principal = req.user!;
        const profile = await getProfileForPrincipal(principal);

        sendSuccess(
            res,
            { ...serializeProfile(profile, principal) },
            "Profile fetched",
        );
    })

/* ------------------------------------------------------------
   PATCH /api/v1/profile/me
   ------------------------------------------------------------
   Partial update of whitelisted profile fields.
   - 422 VALIDATION_ERROR on bad payload (empty, unknown keys, bad types)
   - 404 PROFILE_NOT_FOUND if the profile vanished mid-request
   ------------------------------------------------------------ */
export const updateMyProfile = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
        const principal = req.user!;
        const input = parseOrThrow(updateProfileSchema, req.body ?? {});

        const updated = await updateProfileForPrincipal(principal, input);

        sendSuccess(
            res,
            { ...serializeProfile(updated, principal) },
            "Profile updated",
        );
    })