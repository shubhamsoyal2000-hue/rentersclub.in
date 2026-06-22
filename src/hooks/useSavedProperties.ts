"use client";

import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "rc_saved_properties";

export function useSavedProperties() {
  const [saved, setSaved] = useState<string[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setSaved(JSON.parse(stored));
    } catch {
      // ignore
    }
  }, []);

  const toggle = useCallback((propertyId: string) => {
    setSaved((prev) => {
      const next = prev.includes(propertyId)
        ? prev.filter((id) => id !== propertyId)
        : [...prev, propertyId];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const isSaved = useCallback(
    (propertyId: string) => saved.includes(propertyId),
    [saved]
  );

  return { saved, toggle, isSaved };
}
