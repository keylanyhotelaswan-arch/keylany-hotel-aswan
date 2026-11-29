"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { Currency, NationalityCategory } from "@/types/hotel";

interface NationalityContextValue {
  nationality: NationalityCategory | null;
  currency: Currency | null;
  setNationality: (value: NationalityCategory) => void;
}

const NationalityContext = createContext<NationalityContextValue>({
  nationality: null,
  currency: null,
  setNationality: () => {},
});

const STORAGE_KEY = "keylany_guest_category";

export function NationalityProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [nationality, setNationalityState] =
    useState<NationalityCategory | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "egyptian" || saved === "international") {
        setNationalityState(saved);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const setNationality = (value: NationalityCategory) => {
    setNationalityState(value);
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Ignore storage access errors
    }
  };

  const currency: Currency | null =
    nationality === "egyptian"
      ? "EGP"
      : nationality === "international"
        ? "USD"
        : null;

  return (
    <NationalityContext.Provider
      value={{ nationality, currency, setNationality }}
    >
      {children}
    </NationalityContext.Provider>
  );
}

export function useNationality() {
  return useContext(NationalityContext);
}
