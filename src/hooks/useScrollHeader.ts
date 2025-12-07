import { useState } from "react";
import { type SharedValue, useSharedValue } from "react-native-reanimated";

interface ScrollHeaderResult {
    /**
     * Shared value tracking scroll position
     */
    scrollY: SharedValue<number>;
    /**
     * Y position where the title threshold is set
     */
    titleThreshold: number;
    /**
     * Callback to be used in onLayout of the main title component
     * Measures the title's position and sets it as the threshold
     */
    onTitleLayout: (event: {
        nativeEvent: { layout: { y: number; height: number } };
    }) => void;
    /**
     * Callback for ScrollView's onScroll event
     */
    onScroll: (
        event: { nativeEvent: { contentOffset: { y: number } } },
    ) => void;
}

/**
 * Custom hook to manage animated header state based on scroll position
 * Dynamically measures where the main title is positioned on screen
 *
 * The hook measures the Y position and height of your main title element,
 * then sets a threshold at (y + height). The header title will fade in
 * only when you've scrolled past this threshold, ensuring the main title
 * is completely off-screen before the header title appears.
 *
 * @example
 * ```tsx
 * const { scrollY, titleThreshold, onTitleLayout, onScroll } = useScrollHeader();
 *
 * return (
 *   <SafeAreaView>
 *     <AnimatedHeader
 *       title="My Title"
 *       onBack={() => router.back()}
 *       scrollY={scrollY}
 *       titleThreshold={titleThreshold}
 *     />
 *     <ScrollView onScroll={onScroll} scrollEventThrottle={16}>
 *       <View onLayout={onTitleLayout}>
 *         <ThemedText variant="h1">My Title</ThemedText>
 *       </View>
 *     </ScrollView>
 *   </SafeAreaView>
 * );
 * ```
 */
export const useScrollHeader = (): ScrollHeaderResult => {
    const scrollY = useSharedValue(0);
    const [titleThreshold, setTitleThreshold] = useState(9999); // High default to prevent premature showing

    const onTitleLayout = (event: {
        nativeEvent: { layout: { y: number; height: number } };
    }) => {
        const { y, height } = event.nativeEvent.layout;
        // Set the threshold to Y position + height of the title element
        // This ensures the header title appears only when the main title scrolls completely off screen
        // Add a small buffer (30px) to account for any padding/margin and ensure clean transition
        const threshold = y + height + 30;
        setTitleThreshold(threshold);
    };

    const onScroll = (event: {
        nativeEvent: { contentOffset: { y: number } };
    }) => {
        scrollY.value = event.nativeEvent.contentOffset.y;
    };

    return {
        scrollY,
        titleThreshold,
        onTitleLayout,
        onScroll,
    };
};
