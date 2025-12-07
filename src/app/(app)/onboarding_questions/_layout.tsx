import { Stack } from "expo-router";
import { OnboardingRepoProvider } from "../../../context/onboarding_questions/OnboardingRepoProvider";

export default function OnboardingLayout() {
  return (
    <OnboardingRepoProvider>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
      </Stack>
    </OnboardingRepoProvider>
  );
}
