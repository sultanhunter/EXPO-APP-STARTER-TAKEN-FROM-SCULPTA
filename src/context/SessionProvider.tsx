// context/SessionProvider.tsx
import type { DatabaseResponse } from "@/src/types/database";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Session } from "@supabase/supabase-js";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { DatabaseUtils } from "../utils/database";
import { supabase } from "../utils/supabase";

import NetInfo, { NetInfoSubscription } from "@react-native-community/netinfo";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import * as AppleAuthentication from 'expo-apple-authentication';
import { AppState, Platform } from "react-native";
import { User } from "../types/user";
import { clearAllUserData, USER_DATA_KEYS } from "../utils/clearUserData";
import { setupPushNotifications } from "../utils/notificationService";

// Helper functions for local storage
const storeUserProfileLocally = async (userProfile: User): Promise<void> => {
  try {
    await AsyncStorage.setItem(
      USER_DATA_KEYS.USER_PROFILE,
      JSON.stringify(userProfile)
    );
    console.log("User profile stored locally");
  } catch (error) {
    console.error("Error storing user profile locally:", error);
  }
};

const getUserProfileFromStorage = async (): Promise<User | null> => {
  try {
    const storedProfile = await AsyncStorage.getItem(
      USER_DATA_KEYS.USER_PROFILE
    );
    if (storedProfile) {
      const userProfile = JSON.parse(storedProfile) as User;
      console.log("User profile loaded from local storage");
      return userProfile;
    }
    return null;
  } catch (error) {
    console.error("Error getting user profile from storage:", error);
    return null;
  }
};

// Create the context
const SessionContext = createContext<{
  session: Session | null;
  isLoading: boolean;
  isOffline: boolean;
  userProfile: User | null;
  isAnonymous: boolean;
  signInAnonymously: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  linkGoogleAccount: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  linkAppleAccount: () => Promise<void>;
  updateUserProfile: (
    userData: Partial<User>
  ) => Promise<DatabaseResponse<User>>;
  deleteUserProfile: () => Promise<DatabaseResponse<void>>;
}>({
  session: null,
  isLoading: true,
  isOffline: false,
  userProfile: null,
  isAnonymous: false,
  signInAnonymously: async () => { },
  signInWithGoogle: async () => { },
  signInWithApple: async () => { },
  linkGoogleAccount: async () => { },
  linkAppleAccount: async () => { },
  updateUserProfile: async () => ({
    data: null,
    error: "Not implemented",
    success: false,
  }),
  deleteUserProfile: async () => ({
    data: null,
    error: "Not implemented",
    success: false,
  }),
});

// Create a custom hook to use the session context
export function useSession() {
  return useContext(SessionContext);
}

// Create the provider component
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const mountedRef = useRef(true);
  const syncInProgressRef = useRef(false);

  // Configure Google Sign-In
  useEffect(() => {
    const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
    const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

    if (!webClientId) {
      console.warn("⚠️ EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is not set");
    }
    if (!iosClientId && Platform.OS === "ios") {
      console.warn("⚠️ EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID is not set");
    }

    GoogleSignin.configure({
      webClientId: webClientId,
      iosClientId: iosClientId,
      offlineAccess: false,
      forceCodeForRefreshToken: false,
    });
  }, []);

  // Load user profile from local storage on app start
  const loadUserProfileFromStorage = useCallback(async (): Promise<void> => {
    if (!mountedRef.current) return;

    try {
      const storedProfile = await getUserProfileFromStorage();
      if (storedProfile && mountedRef.current) {
        setUserProfile(storedProfile);
        console.log("Loaded user profile from local storage on app start");
      }
    } catch (error) {
      console.error("Error loading user profile from storage on start:", error);
    }
  }, []);

  // Update user profile in state and local storage
  const updateUserProfileState = useCallback(
    async (profile: User): Promise<void> => {
      if (!mountedRef.current) return;

      setUserProfile(profile);
      await storeUserProfileLocally(profile);
    },
    []
  );

  // Clear user profile from state and ALL user data from local storage
  const clearUserProfileState = useCallback(async (): Promise<void> => {
    if (!mountedRef.current) return;
    console.log("🚪 User logged out - clearing all user data...");
    setUserProfile(null);
    setIsAnonymous(false);
    // Clear ALL user data (profile, plan, progress, etc.)
    await clearAllUserData();
  }, []);

  // Anonymous authentication
  const signInAnonymously = useCallback(async (): Promise<void> => {
    try {
      console.log("🔓 Signing in anonymously...");
      const { error } = await supabase.auth.signInAnonymously();
      if (error) throw error;
      console.log("✅ Anonymous sign-in successful");
    } catch (error) {
      console.error("❌ Error signing in anonymously:", error);
      throw error;
    }
  }, []);

  // Native Google Sign-In authentication
  const signInWithGoogle = useCallback(async (): Promise<void> => {
    try {
      console.log("🔓 Signing in with Google...");
      console.log("Platform:", Platform.OS);
      console.log("Web Client ID configured:", !!process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID);
      console.log("iOS Client ID configured:", !!process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID);

      // Check if device supports Google Play services (Android only)
      if (Platform.OS === "android") {
        await GoogleSignin.hasPlayServices();
      }

      // Sign in with Google
      console.log("Calling GoogleSignin.signIn()...");
      const userInfo = await GoogleSignin.signIn();
      console.log("Google Sign-In response received:", {
        hasData: !!userInfo.data,
        hasIdToken: !!userInfo.data?.idToken,
        type: userInfo.type,
      });

      if (!userInfo.data?.idToken) {
        console.error("No ID token in response:", userInfo);
        throw new Error("No ID token received from Google");
      }

      console.log("Signing in to Supabase with ID token...");
      // Sign in to Supabase with the Google ID token
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: "google",
        token: userInfo.data.idToken,
      });

      if (error) {
        console.error("Supabase sign-in error:", error);
        throw error;
      }

      console.log("✅ Google sign-in successful");
    } catch (error: any) {
      console.error("❌ Error signing in with Google:", error);
      console.error("Error code:", error?.code);
      console.error("Error message:", error?.message);
      console.error("Full error:", JSON.stringify(error, null, 2));

      // If it's a network or web view error, provide more helpful message
      if (error?.message?.includes("network") || error?.code === "NETWORK_ERROR") {
        throw new Error("Network error. Please check your internet connection and try again.");
      }

      // If it's a cancelled sign-in, don't throw an error
      if (error?.code === "SIGN_IN_CANCELLED" || error?.code === "10") {
        console.log("User cancelled Google sign-in");
        return;
      }

      throw error;
    }
  }, []);

  // Apple Sign-In authentication
  const signInWithApple = useCallback(async (): Promise<void> => {
    try {
      console.log("🔓 Signing in with Apple...");
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      console.log("Apple Sign-In successful, credential received");

      if (!credential.identityToken) {
        throw new Error("No identity token received from Apple");
      }

      console.log("Signing in to Supabase with Apple ID token...");
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: "apple",
        token: credential.identityToken,
      });

      if (error) {
        console.error("Supabase sign-in error:", error);
        throw error;
      }

      console.log("✅ Apple sign-in successful");
    } catch (error: any) {
      console.error("❌ Error signing in with Apple:", error);

      if (error.code === 'ERR_REQUEST_CANCELED') {
        console.log("User cancelled Apple sign-in");
        return;
      }

      throw error;
    }
  }, []);

  // Link Google account to anonymous user
  const linkGoogleAccount = useCallback(async (): Promise<void> => {
    if (!isAnonymous) {
      throw new Error("User is not anonymous");
    }

    try {
      // Check if device supports Google Play services (Android only)
      if (Platform.OS === "android") {
        await GoogleSignin.hasPlayServices();
      }

      // Sign in with Google to get the ID token
      const userInfo = await GoogleSignin.signIn();

      if (!userInfo.data?.idToken) {
        throw new Error("No ID token received from Google");
      }

      // Step 1: Call our server to verify token and update user email
      const serverUrl = process.env.EXPO_PUBLIC_API_URL;
      const linkResponse = await fetch(`${serverUrl}/api/link-identity`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: session?.user?.id,
          idToken: userInfo.data.idToken,
          provider: "google",
        }),
      });

      const linkData = await linkResponse.json();

      if (!linkResponse.ok || !linkData.success) {
        throw new Error(linkData.error || "Failed to link identity on server");
      }

      // Step 2: Now sign in with ID token - Supabase will automatically link
      // because the anonymous user now has the same email as the Google account
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: "google",
        token: userInfo.data.idToken,
      });

      if (error) {
        console.error("❌ Error signing in with ID token:", error);
        throw error;
      }

      // Update the user profile in the database to mark as non-anonymous
      if (data.user?.id && userProfile) {
        await DatabaseUtils.update<User>("users", data.user.id, {
          is_anonymous: false,
        });

        // Refresh the user profile to get the updated state
        const updatedProfile = await DatabaseUtils.getById<User>("users", data.user.id);
        if (updatedProfile.success && updatedProfile.data) {
          await updateUserProfileState(updatedProfile.data);
        }
      }
    } catch (error) {
      console.error("❌ Error linking Google account:", error);
      throw error;
    }
  }, [isAnonymous, session?.user?.id, userProfile, updateUserProfileState]);

  // Link Apple account to anonymous user
  const linkAppleAccount = useCallback(async (): Promise<void> => {
    if (!isAnonymous) {
      throw new Error("User is not anonymous");
    }

    try {
      console.log("🔗 Linking Apple account...");
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      // Step 1: Call our server to verify token and update user email
      const serverUrl = process.env.EXPO_PUBLIC_API_URL;
      const linkResponse = await fetch(`${serverUrl}/api/link-identity`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: session?.user?.id,
          idToken: credential.identityToken,
          provider: "apple",
        }),
      });

      const linkData = await linkResponse.json();

      if (!linkResponse.ok || !linkData.success) {
        throw new Error(linkData.error || "Failed to link identity on server");
      }

      // Step 2: Now sign in with ID token - Supabase will automatically link
      // because the anonymous user now has the same email as the Google account
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: "apple",
        token: credential.identityToken!,
      });

      if (error) {
        console.error("❌ Error signing in with ID token:", error);
        throw error;
      }

      // Update the user profile in the database to mark as non-anonymous
      if (data.user?.id && userProfile) {
        await DatabaseUtils.update<User>("users", data.user.id, {
          is_anonymous: false,
        });

        // Refresh the user profile to get the updated state
        const updatedProfile = await DatabaseUtils.getById<User>("users", data.user.id);
        if (updatedProfile.success && updatedProfile.data) {
          await updateUserProfileState(updatedProfile.data);
        }
      }
    } catch (error) {
      console.error("❌ Error linking Apple account:", error);
      throw error;
    }
  }, [isAnonymous, session?.user?.id, userProfile]);

  // Private function to handle user profile on login - checks if user exists, creates if not
  const handleUserProfileOnLogin = useCallback(
    async (
      userId: string,
      userEmail: string,
      isAnonymousUser: boolean
    ): Promise<void> => {
      try {
        console.log("Handling user profile on login for userId:", userId);

        // If offline, try to load from local storage first
        if (isOffline) {
          console.log("Device is offline, loading profile from local storage");
          const storedProfile = await getUserProfileFromStorage();
          if (
            storedProfile &&
            storedProfile.id === userId &&
            mountedRef.current
          ) {
            setUserProfile(storedProfile);
            console.log(
              "Loaded user profile from local storage (offline mode)"
            );
            return;
          }
        }

        // First, try to get the existing user profile from database

        const existingProfileResponse = await DatabaseUtils.getById<User>("users", userId);

        if (existingProfileResponse.success && existingProfileResponse.data) {
          // User exists, save it locally and in storage
          console.log("User profile found, loading locally and storing");
          await updateUserProfileState(existingProfileResponse.data);
        } else {
          // User doesn't exist, create a new profile
          console.log("User profile not found, creating new profile");
          const newUserData = {
            id: userId,
            email: userEmail,
            is_anonymous: isAnonymousUser,
            is_onboarding_done: false,
          };

          const createResponse = await DatabaseUtils.insert<User>(
            "users",
            newUserData
          );

          if (createResponse.success && createResponse.data) {
            await updateUserProfileState(createResponse.data);
            console.log("New user profile created and saved locally");
          } else {
            console.error(
              "Failed to create user profile:",
              createResponse.error
            );
          }
        }
      } catch (error) {
        console.error("Error handling user profile on login:", error);

        // If there's an error (like network issue), try to load from local storage
        if (mountedRef.current) {
          console.log(
            "Attempting to load profile from local storage due to error"
          );
          const storedProfile = await getUserProfileFromStorage();
          if (storedProfile && storedProfile.id === userId) {
            setUserProfile(storedProfile);
            console.log("Fallback: Loaded user profile from local storage");
          }
        }
      }
    },
    [isOffline, updateUserProfileState]
  );

  const setupNetworkListener = () => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      console.log("Network state changed:", state);
      setIsOffline(!state.isConnected || !state.isInternetReachable);
    });
    return unsubscribe;
  };

  // Sync user profile when internet is restored
  const syncUserProfileOnReconnect = useCallback(async (): Promise<void> => {
    // Prevent duplicate syncs
    if (syncInProgressRef.current) {
      console.log("Sync already in progress, skipping...");
      return;
    }

    if (!session?.user?.id || !userProfile) return;

    syncInProgressRef.current = true;
    try {
      console.log("Internet restored, syncing user profile...");
      const response = await DatabaseUtils.getById<User>(
        "users",
        session.user.id
      );

      if (response.success && response.data) {
        // Check if the remote profile is different from local
        const remoteProfile = response.data;
        const localProfile = userProfile;

        // Compare updated_at timestamps to see which is newer
        const remoteUpdated = new Date(
          remoteProfile.updated_at || remoteProfile.created_at
        );
        const localUpdated = new Date(
          localProfile.updated_at || localProfile.created_at
        );

        if (remoteUpdated > localUpdated) {
          console.log("Remote profile is newer, updating local profile");
          await updateUserProfileState(remoteProfile);
        } else {
          console.log("Local profile is up to date");
          // Optionally, you could push local changes to remote here if needed
        }
      }
    } catch (error) {
      console.error("Error syncing user profile on reconnect:", error);
    } finally {
      syncInProgressRef.current = false;
    }
  }, [session?.user?.id, userProfile, updateUserProfileState]);


  useEffect(() => {
    mountedRef.current = true;
    let authListener: any = null;
    let networkUnsubscribe: NetInfoSubscription;
    let appStateSubscription: any = null;

    // Load user profile from storage on app start
    loadUserProfileFromStorage();

    networkUnsubscribe = setupNetworkListener();

    // Listen for app state changes to refresh session when coming to foreground
    appStateSubscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        supabase.auth.startAutoRefresh()
      } else {
        supabase.auth.stopAutoRefresh()
      }
    });

    // Listen for auth state changes with error handling
    try {
      const { data } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          if (mountedRef.current) {
            console.log("Auth state changed:", event);
            setSession(session);

            // Check if user is anonymous
            const anonymous = session?.user?.is_anonymous ?? false;
            setIsAnonymous(anonymous);
            console.log("User is anonymous:", anonymous);

            // Load user profile when user signs in, clear when signs out
            if (session?.user?.id && (event === "SIGNED_IN" || event === "INITIAL_SESSION" || event === "TOKEN_REFRESHED")) {

              setTimeout(async () => {
                const userEmail = session.user.email || "";
                await handleUserProfileOnLogin(
                  session.user.id,
                  userEmail,
                  anonymous
                );
                // Register for push notifications after profile is loaded
                await setupPushNotifications(session.user.id);
              }, 0)

            } else if (event === "SIGNED_OUT") {
              clearUserProfileState();
            }

            setIsLoading(false);
          }
        }
      );
      authListener = data;
    } catch (error) {
      console.error("Error setting up auth listener:", error);
      if (mountedRef.current) {
        setIsLoading(false);
      }
    }

    // Cleanup function
    return () => {
      mountedRef.current = false;
      if (authListener) {
        try {
          authListener.subscription.unsubscribe();
        } catch (error) {
          console.error("Error unsubscribing from auth listener:", error);
        }
      }
      if (appStateSubscription) {
        appStateSubscription.remove();
      }
      networkUnsubscribe();
    };
  }, [
    handleUserProfileOnLogin,
    loadUserProfileFromStorage,
    clearUserProfileState,
    session?.access_token, // Add dependency to compare tokens
  ]);

  // Track previous offline state to detect transitions
  const prevIsOfflineRef = useRef(isOffline);

  useEffect(() => {
    if (isOffline) {
      console.log("IS_OFFLINE", isOffline);
      prevIsOfflineRef.current = true;
    } else if (prevIsOfflineRef.current && !isOffline && session?.user?.id && userProfile) {
      // Only sync when transitioning from offline to online
      console.log("Coming back online, syncing user profile...");
      prevIsOfflineRef.current = false;
      syncUserProfileOnReconnect();
    } else if (!isOffline) {
      prevIsOfflineRef.current = false;
    }
    // Note: syncUserProfileOnReconnect is NOT in dependencies to prevent infinite loop
    // The function is stable enough and we only want to run this on network state changes
  }, [isOffline, session?.user?.id, userProfile]);

  // User profile management functions
  const updateUserProfile = async (
    userData: Partial<User>
  ): Promise<DatabaseResponse<User>> => {
    if (!session?.user?.id) {
      return {
        data: null,
        error: "No authenticated user found",
        success: false,
      };
    }

    try {
      const response = await DatabaseUtils.update<User>(
        "users",
        session.user.id,
        {
          ...userData,
          updated_at: new Date().toISOString(),
        }
      );

      if (response.success && response.data) {
        await updateUserProfileState(response.data);
      }

      return response;
    } catch (error) {
      console.error("Error updating user profile:", error);
      return {
        data: null,
        error: "Failed to update user profile",
        success: false,
      };
    }
  };

  const deleteUserProfile = async (): Promise<DatabaseResponse<void>> => {
    if (!session?.user?.id) {
      return {
        data: null,
        error: "No authenticated user found",
        success: false,
      };
    }

    try {
      const response = await DatabaseUtils.delete("users", session.user.id);

      if (response.success) {
        await clearUserProfileState();
      }

      return response;
    } catch (error) {
      console.error("Error deleting user profile:", error);
      return {
        data: null,
        error: "Failed to delete user profile",
        success: false,
      };
    }
  };

  return (
    <SessionContext.Provider
      value={{
        session,
        isLoading,
        isOffline,
        userProfile,
        isAnonymous,
        signInAnonymously,
        signInWithGoogle,
        signInWithApple,
        linkGoogleAccount,
        linkAppleAccount,
        updateUserProfile,
        deleteUserProfile,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}
