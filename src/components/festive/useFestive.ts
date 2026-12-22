"use client";

import { useSyncExternalStore } from "react";

import { isFestive } from "@/lib/festive";

const subscribe = () => () => {};

export function useFestive() {
  return useSyncExternalStore(
    subscribe,
    () => isFestive(),
    () => false,
  );
}
