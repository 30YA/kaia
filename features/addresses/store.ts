"use client";

import { create } from "zustand";
import type { SavedAddress } from "./service";

type AddressState = { data?: { sessionId: string; addresses: readonly SavedAddress[] } };
export const useAddressSession = create<AddressState>(() => ({}));
