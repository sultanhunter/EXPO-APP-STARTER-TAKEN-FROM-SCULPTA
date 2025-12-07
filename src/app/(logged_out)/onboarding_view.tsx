import { PrimaryButton } from "@/src/components/PrimaryButton";
import { ThemedText } from "@/src/components/ThemedText";
import { Colors } from "@/src/constants/Colors";
import { useSession } from "@/src/context/SessionProvider";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useColorScheme } from "nativewind";
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Alert,
  Dimensions,
  ImageSourcePropType,
  Pressable,
  View,
} from "react-native";
import Animated, {
  Easing,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Create animated version of expo-image for smooth, cached image transitions
const AnimatedImage = Animated.createAnimatedComponent(Image);

const { width } = Dimensions.get("window");
const SLIDE_DURATION = 7000; // ms per story

type Slide = {
  id: number;
  title: string;
  description: string;
  image: ImageSourcePropType;
};

const SLIDES: Slide[] = [
  {
    id: 1,
    title: "Transform Your Face Naturally",
    description:
      "Sculpt, tone, and rejuvenate your face with proven face yoga techniques—no tools or surgery needed.",
    image: require("@/assets/images/get_started_1.png"),
  },
  {
    id: 2,
    title: "Your Personal Face Coach",
    description:
      "Get a customized workout plan designed for your unique facial structure and beauty goals.",
    image: require("@/assets/images/get_started_2.png"),
  },
  {
    id: 3,
    title: "See Real Results Fast",
    description:
      "Join thousands achieving firmer skin, reduced wrinkles, and a radiant glow with consistent practice.",
    image: require("@/assets/images/get_started_3.png"),
  },
];

export default function OnboardingScreen() {
  const { colorScheme } = useColorScheme();
  const palette = Colors[colorScheme === "dark" ? "dark" : "light"];
  const insets = useSafeAreaInsets();
  const { signInAnonymously } = useSession();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [segmentWidths, setSegmentWidths] = useState<number[]>(
    Array(SLIDES.length).fill(0)
  );
  const [imagesLoaded, setImagesLoaded] = useState<boolean[]>(
    Array(SLIDES.length).fill(false)
  );

  // Reanimated shared values
  const progress = useSharedValue(0); // 0..1 for active segment
  const scale = useSharedValue(1); // image zoom

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const handleGetStarted = useCallback(async () => {
    if (isSigningIn) return;

    setIsSigningIn(true);
    try {
      console.log("🔓 Signing in anonymously...");
      await signInAnonymously();
      // Navigation will be handled by the SessionProvider automatically
    } catch (error) {
      console.error("❌ Anonymous sign-in failed:", error);
      Alert.alert("Error", "Failed to start your session. Please try again.", [
        { text: "OK" },
      ]);
      setIsSigningIn(false);
    }
  }, [isSigningIn, signInAnonymously]);

  const goNext = useCallback(() => {
    if (currentIndex < SLIDES.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      handleGetStarted();
    }
  }, [currentIndex, handleGetStarted]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  }, [currentIndex]);

  const handleImageLoad = useCallback((index: number) => {
    setImagesLoaded((prev) => {
      const next = [...prev];
      next[index] = true;
      return next;
    });
  }, []);

  const startAnimations = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    // Reset values
    progress.value = 0;
    scale.value = 1;

    // Start progress animation
    progress.value = withTiming(
      1,
      {
        duration: SLIDE_DURATION,
        easing: Easing.linear,
      },
      (finished) => {
        // Only auto-advance if not on the last slide
        if (finished && currentIndex < SLIDES.length - 1) {
          runOnJS(goNext)();
        }
      }
    );

    // Start zoom animation
    scale.value = withTiming(1.08, {
      duration: SLIDE_DURATION,
      easing: Easing.inOut(Easing.quad),
    });
  }, [progress, scale, goNext, currentIndex]);

  const stopAnimations = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    progress.value = 0;
    scale.value = 1;
  }, [progress, scale]);

  const pause = useCallback(() => {
    if (isPaused) return;
    setIsPaused(true);
    stopAnimations();
  }, [isPaused, stopAnimations]);

  const resume = useCallback(() => {
    if (!isPaused) return;
    setIsPaused(false);
    startAnimations();
  }, [isPaused, startAnimations]);

  useEffect(() => {
    // When either currentIndex changes OR the current image loads, handle animations
    stopAnimations();

    // Only start animations if the current image is loaded
    if (imagesLoaded[currentIndex]) {
      const timer = setTimeout(() => {
        startAnimations();
      }, 50);

      return () => {
        clearTimeout(timer);
        stopAnimations();
      };
    }

    return () => {
      stopAnimations();
    };
  }, [currentIndex, imagesLoaded[currentIndex], startAnimations, stopAnimations]);

  useEffect(() => {
    return () => stopAnimations();
  }, [stopAnimations]);


  // Animated styles
  const progressAnimatedStyle = useAnimatedStyle(() => {
    const activeWidth = segmentWidths[currentIndex] || 0;
    return {
      width: interpolate(progress.value, [0, 1], [0, activeWidth]),
    };
  });

  const imageAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  return (
    <View style={{ flex: 1 }}>
      {/* Render all images and control visibility with opacity */}
      {SLIDES.map((slide, index) => {
        const isActive = index === currentIndex;
        return (
          <AnimatedImage
            key={slide.id}
            source={slide.image}
            contentFit="cover"
            cachePolicy="memory-disk"
            priority={index === 0 ? "high" : "normal"}
            onLoad={() => handleImageLoad(index)}
            style={[
              isActive && imageAnimatedStyle,
              {
                position: "absolute",
                width: "100%",
                height: "100%",
                opacity: isActive ? 1 : 0,
              },
            ]}
          />
        );
      })}

      {/* Gradient overlay for text readability */}
      <LinearGradient
        colors={["transparent", "rgba(0, 0, 0, 0.7)"]}
        locations={[0.3, 1]}
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
        }}
      />

      {/* Content overlay */}
      <View
        style={{
          flex: 1,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        }}
      >
        {/* Progress bars */}
        <View className="flex-row items-center justify-between px-4 pt-13">
          <View className="flex-row flex-1 mr-3">
            {SLIDES.map((_, idx) => {
              const isActive = idx === currentIndex;
              const isDone = idx < currentIndex;
              return (
                <View
                  key={idx}
                  className="flex-1 h-1 rounded-full overflow-hidden"
                  style={{ marginRight: idx !== SLIDES.length - 1 ? 6 : 0 }}
                  onLayout={(e) => {
                    const w = e.nativeEvent.layout.width;
                    setSegmentWidths((prev) => {
                      if (prev[idx] === w) return prev;
                      const next = [...prev];
                      next[idx] = w;
                      return next;
                    });
                  }}
                >
                  <View
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: "rgba(255, 255, 255, 0.3)" }}
                  />
                  {isDone ? (
                    <View
                      className="absolute left-0 top-0 bottom-0 w-full rounded-full"
                      style={{ backgroundColor: "#FFFFFF" }}
                    />
                  ) : isActive ? (
                    <Animated.View
                      style={[
                        progressAnimatedStyle,
                        {
                          position: "absolute",
                          left: 0,
                          top: 0,
                          bottom: 0,
                          backgroundColor: "#FFFFFF",
                          borderRadius: 999,
                        },
                      ]}
                    />
                  ) : null}
                </View>
              );
            })}
          </View>
        </View>

        {/* Main content */}
        <View className="flex-1 items-center justify-end px-5">
          <View className="mb-8 px-2">
            <ThemedText
              variant="h1"
              className="text-center"
              style={{ color: "#FFFFFF" }}
            >
              {SLIDES[currentIndex].title}
            </ThemedText>
            <ThemedText
              variant="bodyMuted"
              className="text-center mt-3"
              style={{ color: "#FFFFFF", opacity: 0.9 }}
            >
              {SLIDES[currentIndex].description}
            </ThemedText>
          </View>
        </View>

        {/* Footer CTA */}
        <View className="px-5">
          {currentIndex < 2 ? (
            <Pressable
              onPress={goNext}
              disabled={isSigningIn}
              className="rounded-full py-4 items-center"
              style={{
                opacity: isSigningIn ? 0.7 : 1,
                backgroundColor: "#FFFFFF",
              }}
            >
              <ThemedText
                variant="subheading"
                style={{ color: palette.primary, fontWeight: "600" }}
              >
                {currentIndex === SLIDES.length - 1 ? "Get Started" : "Continue"}
              </ThemedText>
            </Pressable>
          ) : (
            <PrimaryButton
              title={currentIndex === SLIDES.length - 1 ? "Get Started" : "Continue"}
              onPress={goNext}
              loading={isSigningIn}
              disabled={isSigningIn}
              size="large"
              fullWidth
            />
          )}
        </View>
      </View>
    </View>
  );
}
