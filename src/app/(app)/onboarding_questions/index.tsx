import { ThemedText } from "@/src/components/ThemedText";
import React from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function OnboardingQuestionsView() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 items-center justify-center px-6">
        <ThemedText variant="h1" className="text-center mb-4">
          Onboarding
        </ThemedText>
        <ThemedText variant="body" className="text-center text-muted-foreground">
          Coming soon...
        </ThemedText>
      </View>
    </SafeAreaView>
  );
}
