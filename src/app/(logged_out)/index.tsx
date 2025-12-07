import { PrimaryButton } from "@/src/components/PrimaryButton";
import { ThemedText } from "@/src/components/ThemedText";
import { Colors } from "@/src/constants/Colors";
import { useSession } from "@/src/context/SessionProvider";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "nativewind";
import React, { useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import Svg, { Circle, Line } from "react-native-svg";

const FaceMeshOverlay = ({
  width,
  height,
}: {
  width: number;
  height: number;
}) => {
  // Points are relative percentages so it scales with the image
  const P = (xPct: number, yPct: number): { x: number; y: number } => ({
    x: (xPct / 100) * width,
    y: (yPct / 100) * height,
  });

  // Roughly shaped network similar to the reference image
  const pts = {
    topLeft: P(15, 12),
    topRight: P(85, 12),
    browLeft: P(35, 33),
    browRight: P(65, 33),
    center: P(50, 44),
    cheekLeft: P(12, 44),
    cheekRight: P(88, 44),
    midLeft: P(28, 60),
    midRight: P(72, 60),
    lipTop: P(50, 64),
    jawLeft: P(18, 78),
    jawRight: P(82, 78),
    chin: P(50, 90),
  } as const;

  const { colorScheme } = useColorScheme();
  const scheme =
    (colorScheme as any)?.colorScheme === "dark" ? "dark" : "light";
  const theme = Colors[scheme as keyof typeof Colors];

  return (
    <Svg width={width} height={height}>
      {/* nodes */}
      {Object.values(pts).map((p, i) => (
        <Circle
          key={`c-${i}`}
          cx={p.x}
          cy={p.y}
          r={4}
          fill={theme.card}
          stroke={theme["card-foreground"]}
          strokeOpacity={0.8}
        />
      ))}

      {/* outline top */}
      <Line
        x1={pts.topLeft.x}
        y1={pts.topLeft.y}
        x2={pts.topRight.x}
        y2={pts.topRight.y}
        stroke={theme["card-foreground"]}
        strokeOpacity={0.35}
        strokeWidth={2}
      />
      {/* diagonals to center */}
      <Line
        x1={pts.topLeft.x}
        y1={pts.topLeft.y}
        x2={pts.center.x}
        y2={pts.center.y}
        stroke={theme["card-foreground"]}
        strokeOpacity={0.35}
        strokeWidth={2}
      />
      <Line
        x1={pts.topRight.x}
        y1={pts.topRight.y}
        x2={pts.center.x}
        y2={pts.center.y}
        stroke={theme["card-foreground"]}
        strokeOpacity={0.35}
        strokeWidth={2}
      />
      {/* brow to center */}
      <Line
        x1={pts.browLeft.x}
        y1={pts.browLeft.y}
        x2={pts.center.x}
        y2={pts.center.y}
        stroke={theme["card-foreground"]}
        strokeOpacity={0.35}
        strokeWidth={2}
      />
      <Line
        x1={pts.browRight.x}
        y1={pts.browRight.y}
        x2={pts.center.x}
        y2={pts.center.y}
        stroke={theme["card-foreground"]}
        strokeOpacity={0.35}
        strokeWidth={2}
      />
      {/* cheek line */}
      <Line
        x1={pts.cheekLeft.x}
        y1={pts.cheekLeft.y}
        x2={pts.cheekRight.x}
        y2={pts.cheekRight.y}
        stroke={theme["card-foreground"]}
        strokeOpacity={0.35}
        strokeWidth={2}
      />
      {/* mid to lip */}
      <Line
        x1={pts.midLeft.x}
        y1={pts.midLeft.y}
        x2={pts.lipTop.x}
        y2={pts.lipTop.y}
        stroke={theme["card-foreground"]}
        strokeOpacity={0.35}
        strokeWidth={2}
      />
      <Line
        x1={pts.midRight.x}
        y1={pts.midRight.y}
        x2={pts.lipTop.x}
        y2={pts.lipTop.y}
        stroke={theme["card-foreground"]}
        strokeOpacity={0.35}
        strokeWidth={2}
      />
      {/* jaw outline */}
      <Line
        x1={pts.midLeft.x}
        y1={pts.midLeft.y}
        x2={pts.jawLeft.x}
        y2={pts.jawLeft.y}
        stroke={theme["card-foreground"]}
        strokeOpacity={0.35}
        strokeWidth={2}
      />
      <Line
        x1={pts.jawLeft.x}
        y1={pts.jawLeft.y}
        x2={pts.chin.x}
        y2={pts.chin.y}
        stroke={theme["card-foreground"]}
        strokeOpacity={0.35}
        strokeWidth={2}
      />
      <Line
        x1={pts.chin.x}
        y1={pts.chin.y}
        x2={pts.jawRight.x}
        y2={pts.jawRight.y}
        stroke={theme["card-foreground"]}
        strokeOpacity={0.35}
        strokeWidth={2}
      />
      <Line
        x1={pts.jawRight.x}
        y1={pts.jawRight.y}
        x2={pts.midRight.x}
        y2={pts.midRight.y}
        stroke={theme["card-foreground"]}
        strokeOpacity={0.35}
        strokeWidth={2}
      />
    </Svg>
  );
};

export default function PreOnboardingScreen() {
  const router = useRouter();
  const { session, isLoading } = useSession();
  const colorScheme = useColorScheme();
  const scheme =
    (colorScheme as any)?.colorScheme === "dark" ? "dark" : "light";
  const theme = Colors[scheme as keyof typeof Colors];
  const [heroSize, setHeroSize] = useState({ width: 0, height: 0 });

  if (isLoading || session) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      {/* Force white status bar icons over hero image */}
      <StatusBar style="light" translucent />
      <Image
        source={require("@/assets/images/get_started.png")}
        contentFit="cover"
        style={{ position: 'absolute', width: '100%', height: '100%' }}
      />
      <View style={{ flex: 1 }}>
        <View className="flex-1"></View>

        {/* Bottom content */}
        <LinearGradient
          colors={["rgba(255, 255, 255, 0)", "rgba(255, 255, 255, 0.8)"]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={{ paddingHorizontal: 24, paddingBottom: 20 }}
        >
          <ThemedText
            variant="h1"
            className="text-center mb-2 text-5xl"
            style={{ color: '#000000' }}
          >
            Sculpt Your
          </ThemedText>
          <ThemedText
            variant="h1"
            className="text-center mb-4 text-5xl"
            style={{ color: '#000000' }}
          >
            Natural Glow
          </ThemedText>
          <ThemedText
            variant="body"
            className="text-center mb-6 px-3 text-foreground/90"
          >
            Transform your beauty routine with guided face yoga designed to tone, lift, and enhance your natural radiance
          </ThemedText>

          <PrimaryButton
            title="Get Started"
            size="large"
            fullWidth
            onPress={() => router.replace("/onboarding_view")}
          />

          <Pressable
            onPress={() => router.push("/auth_view")}
            className="mt-4 py-3"
          >
            <ThemedText
              variant="body"
              className="text-center text-foreground/70"
            >
              Already have an account?{" "}
              <ThemedText variant="body" className="text-primary font-semibold">
                Sign In
              </ThemedText>
            </ThemedText>
          </Pressable>
        </LinearGradient>
      </View>
    </View>
  );
}
