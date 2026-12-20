"use client";

import { useSyncExternalStore } from "react";

import { isFestive } from "@/lib/festive";

const subscribe = () => () => {};

/** Decided in the browser (the server snapshot is always "off"), so cached pages switch on and off on the right day. */
export function useFestive() {
  return useSyncExternalStore(
    subscribe,
    () => isFestive(),
    () => false,
  );
}
