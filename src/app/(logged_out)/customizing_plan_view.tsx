import { Colors } from "@/src/constants/Colors";
import { router } from "expo-router";
import { Star } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import React from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

export default function CustomizingPlanScreen() {
  const { colorScheme } = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const steps = [
    { label: "Analyzing profile: Oily skin type", progress: 49 },
    { label: "Target areas", progress: 0 },
    { label: "Beauty goal", progress: 0 },
    { label: "Skin concerns", progress: 0 },
  ];

  const handleContinue = () => {
    // Navigate to next screen
    router.push("/"); // replace with your screen name
  };

  return (
    <View className="flex-1 bg-[#FAF7F2] px-6 py-12 justify-between">
      {/* Title */}
      <Text className="text-center text-2xl font-bold mb-8">
        Creating your personalized plan...
      </Text>

      {/* Progress bars */}
      <View className="space-y-6">
        {steps.map((step, i) => (
          <View key={i} className="w-full">
            <View className="flex-row justify-between items-center mb-1">
              <Text className="text-base text-gray-700">{step.label}</Text>
              <Text className="text-base text-gray-700">{step.progress}%</Text>
            </View>
            <View className="h-2 w-full rounded-full bg-gray-200 overflow-hidden">
              <View
                className="h-2 bg-green-600 rounded-full"
                style={{ width: `${step.progress}%` }}
              />
            </View>
          </View>
        ))}
      </View>

      {/* Testimonial */}
      <View className="bg-white rounded-2xl p-4 shadow mt-10">
        <View className="flex-row items-center justify-center mb-2">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={20} fill="#FFD700" color="#FFD700" />
          ))}
        </View>
        <Text className="text-sm text-gray-700 text-center mb-2">
          1 week and I can see a huge difference. Of course, I am also eating
          healthier and working out. Wish I could post a picture.
        </Text>
        <Text className="text-base font-semibold text-center">
          Charlotte Torres-Cuenca
        </Text>
      </View>

      {/* Loader + Continue CTA */}
      <View className="items-center mt-8">
        <ActivityIndicator
          size="large"
          color={colors.primary}
          className="mb-6"
        />
        <TouchableOpacity
          onPress={handleContinue}
          className="bg-green-600 rounded-full py-4 px-10"
        >
          <Text className="text-white text-lg font-semibold">Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
