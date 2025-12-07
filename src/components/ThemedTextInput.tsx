import { Colors } from "@/src/constants/Colors";
import { useColorScheme } from "nativewind";
import React from "react";
import { TextInput, TextInputProps } from "react-native";

export interface ThemedTextInputProps extends TextInputProps {
    variant?: "default" | "centered";
    height?: number;
}

export const ThemedTextInput: React.FC<ThemedTextInputProps> = ({
    variant = "default",
    height = 56,
    style,
    className = "",
    placeholderTextColor,
    value,
    ...props
}) => {
    const { colorScheme } = useColorScheme();
    const palette = Colors[colorScheme === "dark" ? "dark" : "light"];

    // Check if input has content
    const hasContent = value && value.toString().length > 0;

    const baseClassName = "bg-card rounded-xl px-6 text-lg text-foreground border-2";
    const borderClassName = hasContent ? "border-primary" : "border-border";
    const variantClassName = variant === "centered" ? "text-center" : "";
    const combinedClassName = `${baseClassName} ${borderClassName} ${variantClassName} ${className}`.trim();

    const defaultStyle = {
        height,
        lineHeight: 20,
        paddingTop: 18,
        paddingBottom: 18,
    };

    return (
        <TextInput
            className={combinedClassName}
            placeholderTextColor={placeholderTextColor || palette["muted-foreground"]}
            selectionColor={palette.primary}
            style={[defaultStyle, style]}
            value={value}
            {...props}
        />
    );
};

export default ThemedTextInput;

