import { ThemedText } from "@/src/components/ThemedText";
import { Colors } from "@/src/constants/Colors";
import { useSession } from "@/src/context/SessionProvider";
import { handleAuthError } from "@/src/utils/networkUtils";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "nativewind";
import React, { useState } from "react";
import { ActivityIndicator, Platform, Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface SocialButtonProps {
  onPress: () => void;
  icon: React.ReactNode;
  label: string;
  disabled?: boolean;
  loading?: boolean;
}

const SocialButton: React.FC<SocialButtonProps> = ({
  onPress,
  icon,
  label,
  disabled = false,
  loading = false,
}) => {
  const scale = useSharedValue(1);
  const { colorScheme } = useColorScheme();
  const scheme = (colorScheme as any)?.colorScheme === "dark" ? "dark" : "light";
  const theme = Colors[scheme as keyof typeof Colors];

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!disabled && !loading) {
      scale.value = withSpring(0.97, { damping: 15, stiffness: 300 });
    }
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      style={[
        animatedStyle,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
          borderWidth: 1.5,
          borderRadius: 16,
          paddingVertical: 16,
          paddingHorizontal: 24,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.5 : 1,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.05,
          shadowRadius: 8,
          elevation: 2,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={theme.primary} />
      ) : (
        <>
          <View style={{ marginRight: 12 }}>{icon}</View>
          <ThemedText variant="subheading" className="font-semibold text-foreground">
            {label}
          </ThemedText>
        </>
      )}
    </AnimatedPressable>
  );
};

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colorScheme } = useColorScheme();
  const scheme = (colorScheme as any)?.colorScheme === "dark" ? "dark" : "light";
  const theme = Colors[scheme as keyof typeof Colors];
  const { signInWithGoogle, signInWithApple } = useSession();
  const [isGoogleLoading, setGoogleLoading] = useState(false);
  const [isAppleLoading, setAppleLoading] = useState(false);

  const isLoading = isGoogleLoading || isAppleLoading;

  const handleGoogleSignIn = async () => {
    if (isLoading) return;
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      handleAuthError(error, "Google Sign In");
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    if (isLoading) return;
    setAppleLoading(true);
    try {
      await signInWithApple();
    } catch (error) {
      handleAuthError(error, "Apple Sign In");
    } finally {
      setAppleLoading(false);
    }
  };

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      {/* Dark status bar icons */}
      <StatusBar style="dark" />

      {/* Main content */}
      <View className="flex-1 justify-center px-6">
        {/* Decorative Icon */}
        <View className="items-center mb-8">
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              backgroundColor: theme.primary + '20',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="sparkles" size={36} color={theme["primary-foreground"]} />
          </View>
        </View>

        {/* Header */}
        <View className="mb-12">
          <ThemedText variant="h1" className="text-center mb-3">
            Welcome back
          </ThemedText>
          <ThemedText variant="bodyMuted" className="text-center px-4">
            Sign in to continue your beauty journey
          </ThemedText>
        </View>

        {/* Sign In Buttons */}
        <View className="gap-4">
          {/* Google Sign In Button */}
          <SocialButton
            onPress={handleGoogleSignIn}
            icon={
              <Ionicons
                name="logo-google"
                size={22}
                color={theme.foreground}
              />
            }
            label="Continue with Google"
            disabled={isAppleLoading}
            loading={isGoogleLoading}
          />

          {/* Apple Sign In Button (iOS only) */}
          {Platform.OS === 'ios' && (
            <SocialButton
              onPress={handleAppleSignIn}
              icon={
                <Ionicons
                  name="logo-apple"
                  size={24}
                  color={theme.foreground}
                />
              }
              label="Continue with Apple"
              disabled={isGoogleLoading}
              loading={isAppleLoading}
            />
          )}
        </View>

        {/* Sign Up Link */}
        <Pressable
          onPress={() => router.replace("/onboarding_view")}
          className="mt-10 py-3"
        >
          <ThemedText variant="body" className="text-center text-foreground/70">
            Don't have an account?{" "}
            <ThemedText variant="body" className="text-primary font-semibold">
              Sign up
            </ThemedText>
          </ThemedText>
        </Pressable>
      </View>

      {/* Terms */}
      <View className="px-8 pb-4">
        <ThemedText variant="caption" className="text-center text-muted-foreground">
          By continuing, you agree to our Terms of Service and Privacy Policy
        </ThemedText>
      </View>
    </View>
  );
}
