import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from "@expo-google-fonts/inter";

import { PostHogProvider } from "posthog-react-native";

import {
  Lora_400Regular,
  Lora_500Medium,
  Lora_600SemiBold,
  Lora_700Bold,
  useFonts,
} from "@expo-google-fonts/lora";

// Removed React Navigation ThemeProvider; NativeWind Theme handles app theming

import * as Sentry from "@sentry/react-native";
import { Slot, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import "../../global.css";

import { SessionProvider, useSession } from "@/src/context/SessionProvider";
import { Asset } from "expo-asset";
import * as SplashScreen from "expo-splash-screen";
import { useCallback, useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import ThemeProvider from "../components/Theme";

// Prevent the splash screen from auto-hiding before asset loading is complete
SplashScreen.preventAutoHideAsync();

Sentry.init({
  dsn: "https://0778e6d6da59686af5ef6a108d4287cd@o4510317005504512.ingest.us.sentry.io/4510317006749696",

  // Adds more context data to events (IP address, cookies, user, etc.)
  // For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
  sendDefaultPii: true,

  // Enable Logs for crash context
  enableLogs: true,

  // Session Replay: ONLY record when errors/crashes happen
  replaysSessionSampleRate: 0, // Don't record normal sessions
  replaysOnErrorSampleRate: 1.0, // Record 100% of sessions with errors
  integrations: [Sentry.mobileReplayIntegration()],

  // uncomment the line below to enable Spotlight (https://spotlightjs.com)
  // spotlight: __DEV__,
});

function RootLayoutNav() {
  const { session, isLoading, userProfile } = useSession();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // Return early if still loading
    if (isLoading) return;

    const inLoggedOutGroup = segments[0] === "(logged_out)";

    // If the user is not signed in, redirect to root
    if (!session) {
      if (!inLoggedOutGroup) {
        router.replace("/");
      }
      return;
    }

    // If the user is signed in, wait for userProfile to be loaded
    if (session) {
      // Don't navigate until userProfile is loaded
      if (!userProfile) {
        return;
      }

      // If user is in logged out group, redirect based on progress
      if (inLoggedOutGroup) {
        if (!userProfile.is_onboarding_done) {
          router.replace("/onboarding_questions");
        } else {
          // Face analysis done -> always go to Home; Home/Provider handle plan generation states
          router.replace("/home");
        }
      }
      // If user is not in logged out group, check current flow and redirect if needed
      else {
        const inOnboardingFlow = segments.some((segment) =>
          segment.includes("onboarding_questions")
        );
        const inFaceAnalysisFlow = segments.some((segment) =>
          segment.includes("face_analysis")
        );
        // const inPersonalPlanFlow = segments.some((segment) =>
        //   segment.includes("personal_plan")
        // );

        /// Onboarding Done
        if (userProfile.is_onboarding_done) {

          // Face analysis done -> Home route should be the default entry point
          // If already inside the setup complete group, allow free navigation.
          // Only redirect to home if the user is not in the setup complete group at all.
          const inSetupCompleteGroup = segments.some((segment) =>
            segment.includes("(setup_complete)")
          );

          // Only redirect to home if completely outside the app group
          // This allows navigation to screens like /view_program, /face_analysis, etc.
          if (!inSetupCompleteGroup) {
            router.replace("/home");
          }
        }
        /// Onboarding not done
        else {
          if (!inOnboardingFlow) {
            router.replace("/onboarding_questions");
          }
        }
      }
    }
  }, [
    session,
    isLoading,
    segments,
    router,
    userProfile,
    userProfile?.is_onboarding_done,
  ]);

  // You can return a loading indicator here if you want
  if (isLoading) {
    // For example, a simple View or a dedicated Splash Screen component
    return null;
  }

  return <Slot />;
}

function RootLayout() {
  const [appIsReady, setAppIsReady] = useState(false);
  const [fontsLoaded] = useFonts({
    Lora_400Regular,
    Lora_500Medium,
    Lora_600SemiBold,
    Lora_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  useEffect(() => {
    const prepareApp = async () => {
      try {
        // Preload images
        const response = await Asset.loadAsync([
          require("@/assets/images/get_started.png"),
          require("@/assets/images/get_started_1.png"),
          require("@/assets/images/get_started_2.png"),
          require("@/assets/images/get_started_3.png"),
          require("@/assets/images/face.png"),
          require("@/assets/sounds/3.mp3"),
          require("@/assets/sounds/2.mp3"),
          require("@/assets/sounds/1.mp3"),
          require("@/assets/sounds/go.mp3"),
        ]);
      } catch (error) {
        console.warn("Error preloading assets:", error);
      } finally {
        setAppIsReady(true);
      }
    };

    if (fontsLoaded) {
      prepareApp();
    }
  }, [fontsLoaded]);

  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      // Hide the splash screen after the app is ready and layout is complete
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  if (!appIsReady) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <PostHogProvider
        apiKey={process.env.EXPO_PUBLIC_POSTHOG_API}
        options={{
          host: "https://us.i.posthog.com",
          captureAppLifecycleEvents: true, // Captures app lifecycle events (opened, backgrounded, etc.)
        }}
        autocapture={{
          captureTouches: true, // Captures touch/press events
          captureScreens: true, // Captures screen navigation
        }}
      >
        <SafeAreaProvider>
          <SessionProvider>
            <ThemeProvider>
              <RootLayoutNav />
            </ThemeProvider>
            <StatusBar style="auto" />
          </SessionProvider>
        </SafeAreaProvider>
      </PostHogProvider>
    </GestureHandlerRootView>
  );
}

export default Sentry.wrap(RootLayout);
