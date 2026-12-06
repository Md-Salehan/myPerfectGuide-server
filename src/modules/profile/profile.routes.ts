// src/profile/profile.routes.ts

import { Router } from "express";

import { asyncHandler } from "@/shared/middleware/async-handler";
import { getMyProfile, updateMyProfile } from "./profile.controller";
import { authenticate } from "../auth/authenticate.middleware";

export const profileRouter = Router();

/**
 * All profile routes require an authenticated principal.
 * `authenticate` is mounted at the app level on `/api/v1/profile`
 * (see wiring below), so req.user is always set here.
 */
profileRouter.get("/me", asyncHandler(authenticate), getMyProfile);
profileRouter.patch("/me", asyncHandler(authenticate),  updateMyProfile);

