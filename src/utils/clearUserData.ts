/**
 * Utility to clear all user-related data from local storage on logout
 * This ensures no stale data persists after user signs out
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

// All AsyncStorage keys used in the app for user data
const USER_DATA_KEYS = {
    USER_PROFILE: "@skulpta_user_profile",
    USER_PLAN: "@skulpta_user_plan",
    USER_PROGRESS: "@skulpta_user_progress",
    COMPLETED_DAYS: "@skulpta_completed_days",
    PLAN_INFO_SHOWN: "@skulpta_plan_info_shown",
    PLAN_GENERATION_STATUS: "@skulpta_plan_generation_status",
    PLAN_GENERATION_ERROR: "@skulpta_plan_generation_error",
} as const;

/**
 * Clears all user data from AsyncStorage
 * Call this when user signs out to ensure clean state
 */
export const clearAllUserData = async (): Promise<void> => {
    try {
        console.log("🧹 Clearing all user data from local storage...");

        const keysToRemove = Object.values(USER_DATA_KEYS);

        // Clear all keys in parallel for better performance
        await Promise.all(
            keysToRemove.map((key) =>
                AsyncStorage.removeItem(key).catch((error) => {
                    console.error(`Error removing ${key}:`, error);
                })
            ),
        );

        console.log("✅ All user data cleared successfully");
    } catch (error) {
        console.error("Error clearing user data:", error);
    }
};

/**
 * Clears specific user data key
 * @param keyName - The key to clear from storage
 */
export const clearUserDataKey = async (
    keyName: keyof typeof USER_DATA_KEYS,
): Promise<void> => {
    try {
        const key = USER_DATA_KEYS[keyName];
        await AsyncStorage.removeItem(key);
        console.log(`Cleared ${keyName} from local storage`);
    } catch (error) {
        console.error(`Error clearing ${keyName}:`, error);
    }
};

// Export keys for reference (if needed elsewhere)
export { USER_DATA_KEYS };
