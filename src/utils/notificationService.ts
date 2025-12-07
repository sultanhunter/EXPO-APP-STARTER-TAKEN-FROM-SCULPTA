// src/utils/notificationService.ts
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { supabase } from "./supabase";

// Configure how notifications are handled when app is in foreground
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

/**
 * Register for push notifications and get the Expo push token
 * @returns The Expo push token or undefined if registration fails
 */
export async function registerForPushNotificationsAsync(): Promise<
    string | undefined
> {
    let token: string | undefined;

    // Push notifications only work on physical devices
    if (!Device.isDevice) {
        console.log("Push notifications require a physical device");
        return undefined;
    }

    // Check existing permission status
    const { status: existingStatus } = await Notifications
        .getPermissionsAsync();
    let finalStatus = existingStatus;

    // Request permission if not already granted
    if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }

    if (finalStatus !== "granted") {
        console.log("Push notification permission not granted");
        return undefined;
    }

    try {
        // Get the Expo push token
        const projectId = process.env.EXPO_PUBLIC_PROJECT_ID ||
            "7ab609c9-a832-4060-9517-44e5f1a0e803";
        const tokenData = await Notifications.getExpoPushTokenAsync({
            projectId,
        });
        token = tokenData.data;
        console.log("Expo push token:", token);
    } catch (error) {
        console.error("Error getting push token:", error);
        return undefined;
    }

    // Configure notification channel for Android
    if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("default", {
            name: "default",
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: "#FF231F7C",
        });
    }

    return token;
}

/**
 * Save the push token to the user's profile in the database
 * @param userId The user's ID
 * @param token The Expo push token
 */
export async function savePushTokenToDatabase(
    userId: string,
    token: string,
): Promise<void> {
    try {
        const { error } = await supabase
            .from("users")
            .update({ expo_push_token: token })
            .eq("id", userId);

        if (error) {
            console.error("Error saving push token to database:", error);
            throw error;
        }

        console.log("Push token saved to database successfully");
    } catch (error) {
        console.error("Failed to save push token:", error);
    }
}

/**
 * Register for push notifications and save the token
 * Call this after user signs in
 * @param userId The user's ID
 */
export async function setupPushNotifications(userId: string): Promise<void> {
    try {
        const token = await registerForPushNotificationsAsync();

        if (token) {
            await savePushTokenToDatabase(userId, token);
        }
    } catch (error) {
        console.error("Error setting up push notifications:", error);
    }
}

/**
 * Add a listener for notification responses (when user taps a notification)
 * @param callback Function to call when a notification is tapped
 * @returns Subscription that can be removed
 */
export function addNotificationResponseListener(
    callback: (response: Notifications.NotificationResponse) => void,
): Notifications.EventSubscription {
    return Notifications.addNotificationResponseReceivedListener(callback);
}

/**
 * Add a listener for notifications received while app is in foreground
 * @param callback Function to call when a notification is received
 * @returns Subscription that can be removed
 */
export function addNotificationReceivedListener(
    callback: (notification: Notifications.Notification) => void,
): Notifications.EventSubscription {
    return Notifications.addNotificationReceivedListener(callback);
}
