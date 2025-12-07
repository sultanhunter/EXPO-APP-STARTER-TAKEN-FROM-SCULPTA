import { AuthenticatedUserDataProvider } from "@/src/context/AuthenticatedUserDataProvider";
import { Stack } from "expo-router";
import React from "react";

// Group-level stack for authenticated app screens. Ensures that navigating
// from tabs (home, etc.) to detail screens like view_program participates in
// a single shared stack so iOS edge-swipe back works.
export default function SetupCompleteGroupLayout() {
  return (
    <AuthenticatedUserDataProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
      </Stack>
    </AuthenticatedUserDataProvider>
  );
}
