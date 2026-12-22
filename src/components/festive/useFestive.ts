"use client";

import { useSyncExternalStore } from "react";

import { isFestive, isQuantitySale } from "@/lib/festive";

const subscribe = () => () => {};

export function useFestive() {
  return useSyncExternalStore(
    subscribe,
    () => isFestive(),
    () => false,
  );
}

export function useQuantitySale() {
  return useSyncExternalStore(
    subscribe,
    () => isQuantitySale(),
    () => false,
  );
}
