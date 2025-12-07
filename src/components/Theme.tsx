import { Colors } from "@/src/constants/Colors";
import { useColorScheme, vars } from "nativewind";
import React, { PropsWithChildren, useMemo } from "react";
import { View } from "react-native";

// Convert strings like "hsl(347, 40%, 65%)" to an RGB triplet string: "r g b"
function hslStringToRgbTriplet(hsl: string): string {
  // Normalize input and extract numbers
  const match = hsl
    .replace(/\s+/g, "")
    .match(/^hsl\(([-\d.]+),([-\d.]+)%,([-\d.]+)%\)$/i);
  if (!match) {
    // Fallback: if already looks like a space-separated rgb, return as-is
    if (/^\d+\s+\d+\s+\d+$/.test(hsl)) return hsl;
    return "0 0 0";
  }
  let [, hStr, sStr, lStr] = match;
  let h = ((parseFloat(hStr) % 360) + 360) % 360; // ensure 0-360
  let s = parseFloat(sStr) / 100;
  let l = parseFloat(lStr) / 100;

  if (s === 0) {
    const v = Math.round(l * 255);
    return `${v} ${v} ${v}`;
  }

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r1 = 0,
    g1 = 0,
    b1 = 0;

  if (h < 60) [r1, g1, b1] = [c, x, 0];
  else if (h < 120) [r1, g1, b1] = [x, c, 0];
  else if (h < 180) [r1, g1, b1] = [0, c, x];
  else if (h < 240) [r1, g1, b1] = [0, x, c];
  else if (h < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];

  const r = Math.round((r1 + m) * 255);
  const g = Math.round((g1 + m) * 255);
  const b = Math.round((b1 + m) * 255);
  return `${r} ${g} ${b}`;
}

export function NativewindTheme({ children }: PropsWithChildren) {
  const { colorScheme } = useColorScheme();
  const scheme = colorScheme || "light";
  const palette = scheme === "dark" ? Colors.dark : Colors.light;

  const themeVars = useMemo(
    () =>
      vars({
        "--background": hslStringToRgbTriplet(palette.background),
        "--foreground": hslStringToRgbTriplet(palette.foreground),
        "--card": hslStringToRgbTriplet(palette.card),
        "--card-foreground": hslStringToRgbTriplet(palette["card-foreground"]),
        "--primary": hslStringToRgbTriplet(palette.primary),
        "--primary-foreground": hslStringToRgbTriplet(
          palette["primary-foreground"]
        ),
        "--secondary": hslStringToRgbTriplet(palette.secondary),
        "--secondary-foreground": hslStringToRgbTriplet(
          palette["secondary-foreground"]
        ),
        "--accent": hslStringToRgbTriplet(palette.accent),
        "--accent-foreground": hslStringToRgbTriplet(
          palette["accent-foreground"]
        ),
        "--border": hslStringToRgbTriplet(palette.border),
        "--muted": hslStringToRgbTriplet(palette.muted),
        "--muted-foreground": hslStringToRgbTriplet(
          palette["muted-foreground"]
        ),
      }),
    [palette]
  );

  return (
    <View className="bg-background" style={[{ flex: 1 }, themeVars]}>
      {children}
    </View>
  );
}

export default NativewindTheme;
