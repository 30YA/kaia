"use client";

import { create } from "zustand";
import type { Review } from "./service";

export const useReviewSession = create<{ data?: { sessionId: string; reviews: readonly Review[] } }>(() => ({}));
