import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import {
  Icon,
  Label,
  NativeTabs,
  VectorIcon,
} from "expo-router/unstable-native-tabs";
import React from "react";
import { Platform } from "react-native";

import { Colors } from "@/src/constants/Colors";
import { useColorScheme } from "nativewind";

export default function TabLayout() {
  const { colorScheme } = useColorScheme();
  const colors = colorScheme === "dark" ? Colors.dark : Colors.light;
  return (
    <NativeTabs
      // Use distinct accent color for active tabs
      labelStyle={{
        color: colors["muted-foreground"],
      }}
      tintColor={colors.primary}
      disableTransparentOnScrollEdge
    >
      <NativeTabs.Trigger name="home">
        {Platform.select({
          ios: (
            <Icon
              sf={{ default: "house", selected: "house.fill" }}
              selectedColor={colors.primary}
            />
          ),
          android: (
            <Icon
              src={<VectorIcon family={MaterialIcons} name="home" />}
              selectedColor={colors.primary}
            />
          ),
          default: (
            <Icon
              src={<VectorIcon family={MaterialIcons} name="home" />}
              selectedColor={colors.primary}
            />
          ),
        })}
        <Label selectedStyle={{ color: colors.primary }}>Home</Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="discover">
        {Platform.select({
          ios: (
            <Icon
              sf={{ default: "paperplane", selected: "paperplane.fill" }}
              selectedColor={colors.primary}
            />
          ),
          android: (
            <Icon
              src={<VectorIcon family={MaterialIcons} name="explore" />}
              selectedColor={colors.primary}
            />
          ),
          default: (
            <Icon
              src={<VectorIcon family={MaterialIcons} name="explore" />}
              selectedColor={colors.primary}
            />
          ),
        })}
        <Label selectedStyle={{ color: colors.primary }}>Discover</Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="progress">
        {Platform.select({
          ios: (
            <Icon
              sf={{ default: "chart.bar", selected: "chart.bar.fill" }}
              selectedColor={colors.primary}
            />
          ),
          android: (
            <Icon
              src={<VectorIcon family={MaterialIcons} name="bar-chart" />}
              selectedColor={colors.primary}
            />
          ),
          default: (
            <Icon
              src={<VectorIcon family={MaterialIcons} name="bar-chart" />}
              selectedColor={colors.primary}
            />
          ),
        })}
        <Label selectedStyle={{ color: colors.primary }}>Progress</Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="settings">
        {Platform.select({
          ios: (
            <Icon
              sf={{ default: "gearshape", selected: "gearshape.fill" }}
              selectedColor={colors.primary}
            />
          ),
          android: (
            <Icon
              src={<VectorIcon family={MaterialIcons} name="settings" />}
              selectedColor={colors.primary}
            />
          ),
          default: (
            <Icon
              src={<VectorIcon family={MaterialIcons} name="settings" />}
              selectedColor={colors.primary}
            />
          ),
        })}
        <Label selectedStyle={{ color: colors.primary }}>Settings</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
