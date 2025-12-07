// src/utils/networkUtils.ts
import NetInfo from "@react-native-community/netinfo";
import { Alert } from "react-native";

// Check if device is connected to mobile data or WiFi (no internet ping)
export const isOnline = async (): Promise<boolean> => {
  try {
    console.log("Checking Network Connectivity (no internet ping)");
    const netInfo = await NetInfo.fetch();
    const isConnected = netInfo.isConnected ?? false;
    console.log("IS_CONNECTED", isConnected, "Type:", netInfo.type);
    return isConnected;
  } catch (error) {
    console.log("Error checking network status:", error);
    return false; // Assume offline if check fails
  }
};

export const withNetworkRetry = async <T>(
  operation: () => Promise<T>,
  retries: number = 2,
  timeout: number = 10000,
  allowOffline: boolean = false
): Promise<T> => {
  // Check if operation requires network
  if (!allowOffline) {
    const online = await isOnline();
    if (!online) {
      throw new Error("This operation requires a network connection.");
    }
  }

  for (let attempt = 0; attempt <= retries; attempt++) {
    let timeoutId: any = null;

    try {
      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(
          () => reject(new Error("Operation timeout")),
          timeout
        );
      });

      const result = await Promise.race([operation(), timeoutPromise]);

      // Clear timeout if operation succeeds
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      return result;
    } catch (error: any) {
      // Clear timeout on error as well
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      console.log(`Attempt ${attempt + 1} failed:`, error);

      if (attempt === retries) {
        // Last attempt failed - provide more specific error messages
        if (isNetworkError(error.message)) {
          throw new Error(
            "Request timed out. Please check your network connection and try again."
          );
        }
        // Preserve original error for non-network issues
        throw error;
      }

      // Check if still online before retrying (but only for network-related errors)

      if (isNetworkError(error.message)) {
        const stillOnline = await isOnline();
        if (!stillOnline && !allowOffline) {
          throw new Error(
            "Network connection lost. Please check your connection."
          );
        }
      }

      // Wait before retrying (exponential backoff)
      await new Promise((resolve) =>
        setTimeout(resolve, Math.pow(2, attempt) * 1000)
      );
    }
  }

  throw new Error("All retry attempts failed");
};

export const handleAuthError = (error: any, operation: string) => {
  console.error(`${operation} error:`, error);

  if (
    error.message?.includes("Network request failed") ||
    error.message?.includes("timeout") ||
    error.message?.includes("fetch") ||
    error.message?.includes("connection") ||
    error.message?.includes("network connection")
  ) {
    Alert.alert(
      "Network Error",
      "Please check your network connection and try again. You can still use the app offline if you're already signed in.",
      [{ text: "OK" }]
    );
  } else if (error.message?.includes("Invalid login credentials")) {
    Alert.alert(
      "Invalid Credentials",
      "Please check your email and password.",
      [{ text: "OK" }]
    );
  } else if (error.message?.includes("Email not confirmed")) {
    Alert.alert(
      "Email Verification Required",
      "Please check your email and click the verification link before signing in.",
      [{ text: "OK" }]
    );
  } else if (error.message?.includes("User already registered")) {
    Alert.alert(
      "Account Exists",
      "An account with this email already exists. Please sign in instead.",
      [{ text: "OK" }]
    );
  } else {
    Alert.alert(
      `${operation} Error`,
      error.message || "An unexpected error occurred. Please try again.",
      [{ text: "OK" }]
    );
  }
};

// Helper to handle offline-capable operations
export const withOfflineSupport = async <T>(
  operation: () => Promise<T>,
  fallback?: () => T | Promise<T>
): Promise<T> => {
  try {
    const online = await isOnline();
    if (!online && fallback) {
      console.log("Device offline, using fallback");
      const fallbackResult = fallback();
      // Handle both sync and async fallbacks
      return fallbackResult instanceof Promise
        ? await fallbackResult
        : fallbackResult;
    }
    return await operation();
  } catch (error: any) {
    if (isNetworkError(error.message) && fallback) {
      console.log("Network error, using fallback");
      const fallbackResult = fallback();
      // Handle both sync and async fallbacks
      return fallbackResult instanceof Promise
        ? await fallbackResult
        : fallbackResult;
    }
    throw error;
  }
};

// Helper to check if an error is network-related
export const isNetworkError = (error: any): boolean => {
  if (!error?.message) return false;

  const networkKeywords = [
    "Network request failed",
    "timeout",
    "fetch",
    "connection",
    "network connection",
    "ERR_NETWORK",
    "ERR_INTERNET_DISCONNECTED",
  ];

  return networkKeywords.some((keyword) =>
    error.message.toLowerCase().includes(keyword.toLowerCase())
  );
};

// Helper to create offline-first operations with automatic fallback
export const createOfflineFirst = <T>(
  networkOperation: () => Promise<T>,
  cacheKey: string,
  fallbackValue?: T
) => {
  return withOfflineSupport(networkOperation, () => {
    // Try to get from cache first
    // In a real app, you'd implement proper caching here
    console.log(`Using cached value for ${cacheKey}`);
    return fallbackValue || ({} as T);
  });
};
