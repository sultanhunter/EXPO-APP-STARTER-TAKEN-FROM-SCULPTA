import { ThemedText } from "@/src/components/ThemedText";
import { ChevronLeft } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import { Pressable, View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from "react-native-reanimated";

interface AnimatedHeaderProps {
  /**
   * The title to display in the header when scrolled
   */
  title: string;
  /**
   * Callback function when back button is pressed
   */
  onBack: () => void;
  /**
   * Shared value tracking scroll position
   */
  scrollY: SharedValue<number>;
  /**
   * Y position where the main title is located (measured via onLayout)
   * When scrollY passes this threshold, the header title will appear
   */
  titleThreshold: number;
  /**
   * Optional right-side action component
   */
  rightAction?: React.ReactNode;
  /**
   * Optional custom back icon color
   */
  backIconColor?: string;
}

export const AnimatedHeader = ({
  title,
  onBack,
  scrollY,
  titleThreshold,
  rightAction,
  backIconColor,
}: AnimatedHeaderProps) => {
  const { colorScheme } = useColorScheme();

  const defaultBackIconColor = colorScheme === "dark" ? "#fff" : "#000";
  const iconColor = backIconColor ?? defaultBackIconColor;

  // Animate header title based on scroll position
  // Start fading in 50px before the threshold for smooth transition
  const animatedHeaderStyle = useAnimatedStyle(() => {
    // Ensure the fade doesn't start until we're actually scrolling
    // If threshold is less than 50, adjust the start point to prevent premature showing
    const fadeStartOffset = Math.min(50, Math.max(titleThreshold * 0.5, 20));
    const fadeStart = titleThreshold - fadeStartOffset;

    const opacity = interpolate(
      scrollY.value,
      [fadeStart, titleThreshold],
      [0, 1],
      Extrapolation.CLAMP
    );

    const translateY = interpolate(
      scrollY.value,
      [fadeStart, titleThreshold],
      [10, 0],
      Extrapolation.CLAMP
    );

    return {
      opacity,
      transform: [{ translateY }],
    };
  });

  return (
    <View className="flex-row items-center justify-between px-4 py-3">
      {/* Back Button */}
      <Pressable
        onPress={onBack}
        className="rounded-full"
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <ChevronLeft size={24} color={iconColor} />
      </Pressable>

      {/* Animated Title */}
      <Animated.View style={animatedHeaderStyle} className="flex-1 mx-4">
        <ThemedText
          variant="h3"
          className="text-center font-bold"
          numberOfLines={1}
        >
          {title}
        </ThemedText>
      </Animated.View>

      {/* Right Action or Spacer */}
      {rightAction ? (
        <View>{rightAction}</View>
      ) : (
        <View className="w-10 h-10" />
      )}
    </View>
  );
};
