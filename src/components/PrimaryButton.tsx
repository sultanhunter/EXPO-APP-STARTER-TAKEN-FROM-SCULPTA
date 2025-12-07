import { ThemedText } from "@/src/components/ThemedText";
import * as Haptics from "expo-haptics";
import { useColorScheme } from "nativewind";
import React from "react";
import { ActivityIndicator, Pressable, PressableProps, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

export interface PrimaryButtonProps extends Omit<PressableProps, "children"> {
  title: string;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "small" | "medium" | "large";
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  fullWidth?: boolean;
  hapticFeedback?: boolean;
  className?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  title,
  variant = "primary",
  size = "medium",
  loading = false,
  disabled = false,
  icon,
  iconPosition = "left",
  fullWidth = false,
  hapticFeedback = true,
  className = "",
  onPress,
  onPressIn,
  onPressOut,
  ...props
}) => {
  const { colorScheme } = useColorScheme();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const isDisabled = disabled || loading;
  const isInteractionDisabled = disabled || loading; // Block interactions when disabled or loading
  const shouldLookDisabled = disabled && !loading; // Only look disabled when actually disabled, not loading

  // Animation styles
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  // Handle press animations and haptics
  const handlePressIn = (event: any) => {
    if (!isInteractionDisabled) {
      scale.value = withSpring(0.95, { damping: 15, stiffness: 300 });

      if (hapticFeedback && process.env.EXPO_OS === "ios") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    }
    onPressIn?.(event);
  };

  const handlePressOut = (event: any) => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
    onPressOut?.(event);
  };

  const handlePress = (event: any) => {
    if (!isInteractionDisabled) {
      onPress?.(event);
    }
  };

  // Handle disabled state - only reduce opacity when actually disabled, not when loading
  React.useEffect(() => {
    opacity.value = withTiming(shouldLookDisabled ? 0.5 : 1, { duration: 200 });
  }, [shouldLookDisabled]);

  // Get variant styles
  const getVariantStyles = () => {
    switch (variant) {
      case "primary":
        return "bg-primary border-primary";
      case "secondary":
        return "bg-secondary border-secondary";
      case "outline":
        return "bg-transparent border-primary";
      case "ghost":
        return "bg-transparent border-transparent";
      default:
        return "bg-primary border-primary";
    }
  };

  // Get text color based on variant
  const getTextColor = () => {
    switch (variant) {
      case "primary":
        return "text-primary-foreground";
      case "secondary":
        return "text-secondary-foreground";
      case "outline":
        return "text-primary";
      case "ghost":
        return "text-primary";
      default:
        return "text-primary-foreground";
    }
  };

  // Get size styles
  const getSizeStyles = () => {
    switch (size) {
      case "small":
        return "px-4 py-2 min-h-[36px]";
      case "medium":
        return "px-6 py-3 min-h-[44px]";
      case "large":
        return "px-8 py-4 min-h-[52px]";
      default:
        return "px-6 py-3 min-h-[44px]";
    }
  };

  // Get text variant based on size
  const getTextVariant = () => {
    switch (size) {
      case "small":
        return "caption" as const;
      case "medium":
        return "subheading" as const;
      case "large":
        return "subheading" as const;
      default:
        return "subheading" as const;
    }
  };

  const baseStyles = "rounded-full border-2 items-center justify-center";
  const variantStyles = getVariantStyles();
  const sizeStyles = getSizeStyles();
  const widthStyles = fullWidth ? "w-full" : "";
  const textColor = getTextColor();
  const textVariant = getTextVariant();

  const combinedClassName = `${baseStyles} ${variantStyles} ${sizeStyles} ${widthStyles} ${className}`.trim();

  return (
    <AnimatedPressable
      className={combinedClassName}
      style={animatedStyle}
      onPress={isInteractionDisabled ? undefined : handlePress}
      onPressIn={isInteractionDisabled ? undefined : handlePressIn}
      onPressOut={isInteractionDisabled ? undefined : handlePressOut}
      disabled={isInteractionDisabled}
      {...props}
    >
      <View className="flex-row items-center justify-center space-x-2">
        {/* Left Icon */}
        {icon && iconPosition === "left" && !loading && (
          <View className="mr-2">{icon}</View>
        )}

        {/* Loading Spinner */}
        {loading && (
          <View className="mr-2">
            <ActivityIndicator
              size="small"
              color={
                variant === "primary"
                  ? colorScheme === "dark"
                    ? "#FFFFFF"
                    : "#FFFFFF"
                  : colorScheme === "dark"
                    ? "#FFFFFF"
                    : "#000000"
              }
            />
          </View>
        )}

        {/* Button Text */}
        <ThemedText variant={textVariant} className={`${textColor} font-semibold`}>
          {loading ? "Loading..." : title}
        </ThemedText>

        {/* Right Icon */}
        {icon && iconPosition === "right" && !loading && (
          <View className="ml-2">{icon}</View>
        )}
      </View>
    </AnimatedPressable>
  );
};

// Export convenience components for common use cases
export const PrimaryButtonSmall: React.FC<Omit<PrimaryButtonProps, "size">> = (
  props
) => <PrimaryButton {...props} size="small" />;

export const PrimaryButtonLarge: React.FC<Omit<PrimaryButtonProps, "size">> = (
  props
) => <PrimaryButton {...props} size="large" />;

export const SecondaryButton: React.FC<Omit<PrimaryButtonProps, "variant">> = (
  props
) => <PrimaryButton {...props} variant="secondary" />;

export const OutlineButton: React.FC<Omit<PrimaryButtonProps, "variant">> = (
  props
) => <PrimaryButton {...props} variant="outline" />;

export const GhostButton: React.FC<Omit<PrimaryButtonProps, "variant">> = (
  props
) => <PrimaryButton {...props} variant="ghost" />;

export default PrimaryButton;
