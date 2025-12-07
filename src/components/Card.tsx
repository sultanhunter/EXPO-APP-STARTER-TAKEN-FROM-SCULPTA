/**
 * Simple Reusable Card Component
 *
 * A basic card component with customizable padding, radius, and shadow.
 *
 * Usage Examples:
 *
 * Basic card:
 * <Card>Content</Card>
 *
 * Card with custom padding and radius:
 * <Card padding="large" radius="large">Content</Card>
 *
 * Card with shadow:
 * <Card shadow>Content</Card>
 * <Card shadow="large">Content</Card>
 */

import React from "react";
import { View, ViewProps } from "react-native";

export interface CardProps extends ViewProps {
  children: React.ReactNode;
  radius?: "none" | "small" | "medium" | "large" | "full";
  padding?: "none" | "small" | "medium" | "large";
  shadow?: boolean | "small" | "medium" | "large";
  className?: string;
  cornerStyle?: "rounded" | "squircle"; // iOS continuous corners when 'squircle'
  borderColor?: string; // Custom border color
}

export const Card: React.FC<CardProps> = ({
  children,
  radius = "medium",
  padding = "medium",
  shadow = false,
  className = "",
  cornerStyle = "rounded",
  borderColor,
  style,
  ...props
}) => {
  // const { colorScheme } = useColorScheme();
  // Get radius styles
  const getRadiusStyles = () => {
    switch (radius) {
      case "none":
        return "";
      case "small":
        return "rounded-lg";
      case "medium":
        return "rounded-2xl";
      case "large":
        return "rounded-3xl";
      case "full":
        return "rounded-full";
      default:
        return "rounded-2xl";
    }
  };

  // Get padding styles
  const getPaddingStyles = () => {
    switch (padding) {
      case "none":
        return "";
      case "small":
        return "p-3";
      case "medium":
        return "p-4";
      case "large":
        return "p-6";
      default:
        return "p-4";
    }
  };

  // Get shadow styles for React Native
  const getShadowStyle = () => {
    if (!shadow) return {};

    const shadowLevel = shadow === true ? "medium" : shadow;

    const shadowStyles = {
      small: {
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 1,
        },
        shadowOpacity: 0.06,
        shadowRadius: 3,
        elevation: 2,
      },
      medium: {
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 4,
        },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 4,
      },
      large: {
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 8,
        },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 8,
      },
    };

    return shadowStyles[shadowLevel] || shadowStyles.medium;
  };

  const baseStyles = "bg-card border border-border";
  const radiusStyles = getRadiusStyles();
  const paddingStyles = getPaddingStyles();
  const shadowStyle = getShadowStyle();

  // Map radius token to numeric for explicit borderRadius when using squircle
  const radiusToNumber = (r: typeof radius): number => {
    switch (r) {
      case "none":
        return 0;
      case "small":
        return 8;
      case "medium":
        return 16;
      case "large":
        return 24;
      case "full":
        return 9999;
      default:
        return 16;
    }
  };

  const squircleStyle =
    cornerStyle === "squircle"
      ? ({
          borderRadius: radiusToNumber(radius),
          // iOS-only style; cast to any to avoid type issues on RN types
          borderCurve: "continuous",
        } as any)
      : {};

  // Custom border color style
  const borderColorStyle = borderColor ? { borderColor } : {};

  const combinedClassName =
    `${baseStyles} ${radiusStyles} ${paddingStyles} ${className}`.trim();
  const combinedStyle = [
    shadowStyle,
    squircleStyle,
    borderColorStyle,
    style,
  ].filter(Boolean);

  return (
    <View className={combinedClassName} style={combinedStyle} {...props}>
      {children}
    </View>
  );
};

export default Card;
