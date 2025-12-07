import { Stack } from "expo-router";

export default function AppStartupLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding_view" options={{ headerShown: false }} />
      <Stack.Screen name="auth_view" options={{ headerShown: false }} />
      <Stack.Screen
        name="customizing_plan_view"
        options={{ headerShown: false }}
      />
    </Stack>
  );
}
