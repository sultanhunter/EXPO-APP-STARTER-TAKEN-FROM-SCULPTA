import { ThemedText } from "@/src/components/ThemedText";
import { Colors } from "@/src/constants/Colors";
import { useSession } from "@/src/context/SessionProvider";
import { handleAuthError, withNetworkRetry } from "@/src/utils/networkUtils";
import { supabase } from "@/src/utils/supabase";
import * as Sentry from "@sentry/react-native";
import { router } from "expo-router";
import { useColorScheme } from "nativewind";
import { usePostHog } from "posthog-react-native";
import React, { useState } from "react";
import { Alert, Pressable, ScrollView, Switch, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const { isOffline, isAnonymous, linkGoogleAccount, linkAppleAccount } =
    useSession();
  const { colorScheme } = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const posthog = usePostHog();

  const handleLinkGoogle = async () => {
    if (isOffline) {
      Alert.alert(
        "Offline Mode",
        "You need a network connection to link your account."
      );
      return;
    }

    try {
      await linkGoogleAccount();
      Alert.alert(
        "Success",
        "Google account linked successfully! Your data is now saved permanently."
      );
    } catch (error) {
      Alert.alert("Error", "Failed to link Google account. Please try again.");
      console.error("Error linking Google:", error);
    }
  };

  const handleLinkApple = async () => {
    if (isOffline) {
      Alert.alert(
        "Offline Mode",
        "You need a network connection to link your account."
      );
      return;
    }

    try {
      await linkAppleAccount();
      Alert.alert(
        "Success",
        "Apple account linked successfully! Your data is now saved permanently."
      );
    } catch (error) {
      Alert.alert("Error", "Failed to link Apple account. Please try again.");
      console.error("Error linking Apple:", error);
    }
  };

  const handleLogout = async () => {
    // Check if online for sign out
    if (isOffline) {
      Alert.alert(
        "Offline Mode",
        "You need a network connection to sign out properly. Would you like to clear local session anyway?",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Clear Local Session",
            style: "destructive",
            onPress: () => {
              // Clear local session even when offline
              supabase.auth.signOut({ scope: "local" });
            },
          },
        ]
      );
    } else {
      Alert.alert(
        "Sign Out",
        isAnonymous
          ? "⚠️ You are using an anonymous account. Your data will be permanently lost if you sign out. Consider linking your account first to save your data."
          : "Are you sure you want to sign out?",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Sign Out",
            style: "destructive",
            onPress: async () => {
              try {
                await withNetworkRetry(async () => {
                  await supabase.auth.signOut();
                });
              } catch (error) {
                handleAuthError(error, "Sign Out");
              }
            },
          },
        ]
      );
    }
  };

  const handleTestSentry = () => {
    Alert.alert("Test Sentry", "Choose a test to verify Sentry integration:", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Test Error",
        onPress: () => {
          try {
            throw new Error("Test Sentry Error - Everything is working! ✅");
          } catch (error) {
            Sentry.captureException(error);
            Alert.alert(
              "Success",
              "Error captured by Sentry! Check your Sentry dashboard."
            );
          }
        },
      },
      {
        text: "Test Message",
        onPress: () => {
          Sentry.captureMessage("Test Sentry message from settings screen");
          Alert.alert(
            "Success",
            "Message sent to Sentry! Check your dashboard."
          );
        },
      },
    ]);
  };

  const handleTestPostHog = () => {
    Alert.alert(
      "Test PostHog",
      "Choose a test to verify PostHog integration:",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Test Event",
          onPress: () => {
            posthog?.capture("test_button_clicked", {
              location: "settings_screen",
              test_property: "This is a test event",
              timestamp: new Date().toISOString(),
            });
            Alert.alert(
              "Success",
              "Event captured by PostHog! Check your PostHog dashboard at https://app.posthog.com"
            );
          },
        },
        {
          text: "Test Screen View",
          onPress: () => {
            posthog?.screen("test_screen", {
              source: "manual_test",
              screen_type: "settings",
            });
            Alert.alert(
              "Success",
              "Screen view sent to PostHog! Check your dashboard."
            );
          },
        },
        {
          text: "Test User Properties",
          onPress: () => {
            posthog?.capture("test_user_properties", {
              $set: {
                test_user_property: "test_value",
                last_tested: new Date().toISOString(),
              },
            });
            Alert.alert(
              "Success",
              "User properties sent to PostHog! Check your dashboard."
            );
          },
        },
      ]
    );
  };

  // Debug navigation routes
  const debugRoutes = [
    {
      title: "Face Analysis Camera",
      route: "/(app)/face_analysis/face_analysis_camera",
      icon: "📸",
      description: "Test face analysis capture",
    },
    {
      title: "Face Analysis Report",
      route: "/(app)/face_analysis/face_analysis_report",
      icon: "📊",
      description: "View face analysis report",
    },
    {
      title: "Face Analysis SC",
      route: "/(app)/(setup_complete)/face_analysis_sc",
      icon: "😊",
      description: "Setup complete face analysis",
    },
    {
      title: "Face Analysis Trends",
      route: "/(app)/(setup_complete)/face_analysis_sc/trends",
      icon: "📈",
      description: "View facial trends over time",
    },
    {
      title: "Onboarding Questions",
      route: "/(app)/onboarding_questions",
      icon: "❓",
      description: "User onboarding flow",
    },
    {
      title: "Personal Plan Generation",
      route: "/(app)/(setup_complete)/personal_plan_generation",
      icon: "🎯",
      description: "Generate custom plan",
    },
    {
      title: "Personal Plan Info",
      route:
        "/(app)/(setup_complete)/personal_plan_generation/personal_plan_info",
      icon: "ℹ️",
      description: "Plan information screen",
    },
    {
      title: "View Program",
      route: "/(app)/(setup_complete)/view_program",
      icon: "📋",
      description: "View workout program",
    },
    {
      title: "Collections",
      route: "/(app)/(setup_complete)/collections",
      icon: "📚",
      description: "Browse collections",
    },
    {
      title: "Home Tab",
      route: "/(app)/(setup_complete)/(tabs)/home",
      icon: "🏠",
      description: "Main home screen",
    },
    {
      title: "Progress Tab",
      route: "/(app)/(setup_complete)/(tabs)/progress",
      icon: "📊",
      description: "Track progress",
    },
    {
      title: "Discover Tab",
      route: "/(app)/(setup_complete)/(tabs)/discover",
      icon: "🔍",
      description: "Discover content",
    },
    {
      title: "Success Screen (Dummy)",
      route: "/(app)/(setup_complete)/course/dummy-course-id/success",
      icon: "🎉",
      description: "Test success screen",
    },
  ];

  const handleDebugNavigation = (route: string, title: string) => {
    try {
      router.push(route as any);
    } catch (error) {
      Alert.alert("Navigation Error", `Failed to navigate to ${title}`);
      console.error("Navigation error:", error);
    }
  };

  return (
    <SafeAreaView
      className="flex-1"
      style={{ backgroundColor: colors.background }}
    >
      <ScrollView className="px-5">
        <View className="flex-row justify-between items-center mb-6 mt-4">
          <ThemedText className="text-2xl font-bold">Settings</ThemedText>
          {isOffline && (
            <View
              className="px-3 py-1 rounded-full"
              style={{ backgroundColor: colors.warning + "30" }}
            >
              <ThemedText
                className="text-xs font-medium"
                style={{ color: colors.warning }}
              >
                Offline
              </ThemedText>
            </View>
          )}
        </View>

        {/* Anonymous Account Warning */}
        {isAnonymous && (
          <Animated.View entering={FadeInDown.delay(100)}>
            <View
              className="p-4 rounded-2xl mb-6"
              style={{ backgroundColor: colors.warning + "20" }}
            >
              <ThemedText
                className="text-sm font-semibold mb-2"
                style={{ color: colors.warning }}
              >
                ⚠️ Anonymous Account
              </ThemedText>
              <ThemedText
                className="text-sm mb-3"
                style={{ color: colors.warning }}
              >
                You&apos;re using a temporary account. Link your Google or Apple
                account to save your data permanently.
              </ThemedText>

              <Pressable
                onPress={handleLinkGoogle}
                className="p-3 rounded-xl mb-2 active:opacity-70"
                style={{ backgroundColor: colors.card }}
              >
                <ThemedText className="text-center font-semibold">
                  🔵 Link Google Account
                </ThemedText>
              </Pressable>

              <Pressable
                onPress={handleLinkApple}
                className="p-3 rounded-xl active:opacity-70"
                style={{ backgroundColor: colors.card }}
              >
                <ThemedText className="text-center font-semibold">
                  🍎 Link Apple Account
                </ThemedText>
              </Pressable>
            </View>
          </Animated.View>
        )}

        {/* Account Status */}
        {!isAnonymous && (
          <Animated.View entering={FadeInDown.delay(100)}>
            <View
              className="p-4 rounded-2xl mb-6"
              style={{ backgroundColor: colors.success + "20" }}
            >
              <ThemedText
                className="text-sm font-semibold"
                style={{ color: colors.success }}
              >
                ✓ Account Connected
              </ThemedText>
              <ThemedText
                className="text-xs mt-1"
                style={{ color: colors.success }}
              >
                Your data is saved permanently
              </ThemedText>
            </View>
          </Animated.View>
        )}

        {/* App Settings */}
        <Animated.View entering={FadeInDown.delay(200)}>
          <ThemedText className="text-lg font-semibold mb-4">
            App Settings
          </ThemedText>

          <View
            className="p-4 rounded-2xl mb-4"
            style={{ backgroundColor: colors.card }}
          >
            <View className="flex-row justify-between items-center mb-4">
              <ThemedText className="text-base">Push Notifications</ThemedText>
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.card}
              />
            </View>

            <View className="flex-row justify-between items-center">
              <ThemedText className="text-base">Dark Mode</ThemedText>
              <Switch
                value={darkMode}
                onValueChange={setDarkMode}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.card}
              />
            </View>
          </View>
        </Animated.View>

        {/* Developer Tools - Only visible in development */}
        {__DEV__ && (
          <Animated.View entering={FadeInDown.delay(250)}>
            <ThemedText className="text-lg font-semibold mb-4 mt-4">
              Developer Tools
            </ThemedText>

            <View
              className="p-4 rounded-2xl mb-4"
              style={{ backgroundColor: colors.card }}
            >
              <Pressable
                onPress={handleTestSentry}
                className="active:opacity-70 mb-4"
              >
                <View className="flex-row justify-between items-center">
                  <View className="flex-1">
                    <ThemedText className="text-base font-medium mb-1">
                      Test Sentry Integration
                    </ThemedText>
                    <ThemedText className="text-xs opacity-60">
                      Verify crash reporting is working
                    </ThemedText>
                  </View>
                  <ThemedText className="text-2xl">🐛</ThemedText>
                </View>
              </Pressable>

              <View
                style={{ height: 1, backgroundColor: colors.border }}
                className="my-4"
              />

              <Pressable
                onPress={handleTestPostHog}
                className="active:opacity-70"
              >
                <View className="flex-row justify-between items-center">
                  <View className="flex-1">
                    <ThemedText className="text-base font-medium mb-1">
                      Test PostHog Integration
                    </ThemedText>
                    <ThemedText className="text-xs opacity-60">
                      Verify analytics and event tracking
                    </ThemedText>
                  </View>
                  <ThemedText className="text-2xl">📊</ThemedText>
                </View>
              </Pressable>
            </View>

            {/* Debug Navigation */}
            <ThemedText className="text-base font-semibold mb-3 mt-6">
              🚀 Debug Navigation
            </ThemedText>

            <View
              className="p-4 rounded-2xl mb-4"
              style={{ backgroundColor: colors.card }}
            >
              {debugRoutes.map((route, index) => (
                <React.Fragment key={route.route}>
                  {index > 0 && (
                    <View
                      style={{ height: 1, backgroundColor: colors.border }}
                      className="my-3"
                    />
                  )}
                  <Pressable
                    onPress={() =>
                      handleDebugNavigation(route.route, route.title)
                    }
                    className="active:opacity-70"
                  >
                    <View className="flex-row justify-between items-center">
                      <View className="flex-1">
                        <ThemedText className="text-sm font-medium mb-1">
                          {route.title}
                        </ThemedText>
                        <ThemedText className="text-xs opacity-60">
                          {route.description}
                        </ThemedText>
                      </View>
                      <View className="flex-row items-center gap-2">
                        <ThemedText className="text-xl">
                          {route.icon}
                        </ThemedText>
                        <ThemedText className="text-base opacity-40">
                          ›
                        </ThemedText>
                      </View>
                    </View>
                  </Pressable>
                </React.Fragment>
              ))}
            </View>
          </Animated.View>
        )}

        {/* Sign Out Button */}
        <Animated.View entering={FadeInDown.delay(300)} className="mt-4 mb-8">
          <Pressable
            onPress={handleLogout}
            className="p-4 rounded-2xl active:opacity-70"
            style={{ backgroundColor: colors.error + "20" }}
          >
            <ThemedText
              className="text-center font-semibold text-base"
              style={{ color: colors.error }}
            >
              Sign Out
            </ThemedText>
          </Pressable>

          {isOffline && (
            <ThemedText className="text-sm mt-3 text-center opacity-60">
              Some features require a network connection
            </ThemedText>
          )}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
