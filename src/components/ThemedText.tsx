import { Text, type TextProps } from "react-native";

// Define typography variants and apply theme token colors from Tailwind
const textVariants = {
  h1: "font-serif-bold text-4xl text-foreground",
  h2: "font-serif-semibold text-3xl text-foreground",
  h3: "font-serif-medium text-xl text-foreground",
  subheading: "font-sans-semibold text-lg text-foreground",
  body: "font-sans text-base leading-relaxed text-foreground",
  bodyMuted: "font-sans text-base leading-relaxed text-foreground/80",
  caption: "font-sans-medium text-sm text-foreground/70",
  link: "font-sans-medium text-base text-primary underline",
};

export type ThemedTextProps = TextProps & {
  variant?: keyof typeof textVariants;
  className?: string;
};

export function ThemedText({
  variant = "body",
  className,
  ...props
}: ThemedTextProps) {
  const combinedClassName = `${className || ""} ${
    textVariants[variant]
  } `.trim();

  return <Text className={combinedClassName} {...props} />;
}
