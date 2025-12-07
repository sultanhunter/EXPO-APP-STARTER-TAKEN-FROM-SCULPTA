import { Card } from "@/src/components/Card";
import { ThemedText } from "@/src/components/ThemedText";
import { Colors } from "@/src/constants/Colors";
import type { WorkoutHistory } from "@/src/types/workoutHistory";
import { useRouter } from "expo-router";
import { Clock, Trophy } from "lucide-react-native";
import { useColorScheme } from "nativewind";
import React from "react";
import { Pressable, View } from "react-native";
import Animated, { FadeInRight } from "react-native-reanimated";

interface WorkoutHistorySectionProps {
  workouts: WorkoutHistory[];
}

export const WorkoutHistorySection: React.FC<WorkoutHistorySectionProps> = ({
  workouts,
}) => {
  const { colorScheme } = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const router = useRouter();

  // Group workouts by date
  const groupedWorkouts = React.useMemo(() => {
    const groups: Map<string, WorkoutHistory[]> = new Map();

    workouts.forEach((workout) => {
      const date = new Date(workout.completedAt);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      let dateLabel: string;

      // Reset hours for comparison
      const workoutDate = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate()
      );
      const todayDate = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
      );
      const yesterdayDate = new Date(
        yesterday.getFullYear(),
        yesterday.getMonth(),
        yesterday.getDate()
      );

      if (workoutDate.getTime() === todayDate.getTime()) {
        dateLabel = "Today";
      } else if (workoutDate.getTime() === yesterdayDate.getTime()) {
        dateLabel = "Yesterday";
      } else {
        dateLabel = date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
      }

      if (!groups.has(dateLabel)) {
        groups.set(dateLabel, []);
      }
      groups.get(dateLabel)!.push(workout);
    });

    return Array.from(groups.entries()).map(([date, workouts]) => ({
      date,
      workouts,
    }));
  }, [workouts]);

  const formatTime = (completedAt: string) => {
    const date = new Date(completedAt);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  if (workouts.length === 0) {
    return (
      <View className="mx-6">
        <Card
          padding="large"
          radius="large"
          className="bg-muted items-center justify-center"
          style={{ minHeight: 150 }}
        >
          <Trophy size={48} color={colors["muted-foreground"]} />
          <ThemedText
            variant="body"
            className="text-muted-foreground mt-4 text-center"
          >
            No workout history yet.{"\n"}Complete your first course to start
            tracking!
          </ThemedText>
        </Card>
      </View>
    );
  }

  return (
    <View className="px-6">
      {groupedWorkouts.map((group, groupIndex) => (
        <View key={group.date} className="mb-6">
          {/* Date Header */}
          <View className="mb-3">
            <ThemedText variant="subheading" className="text-foreground">
              {group.date}
            </ThemedText>
          </View>

          {/* Workouts for this date */}
          <View className="gap-3">
            {group.workouts.map((workout, index) => (
              <Animated.View
                key={workout.id}
                entering={FadeInRight.delay(100 * index).springify()}
              >
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname:
                        `/(app)/(setup_complete)/course/${workout.courseId}` as any,
                      params: {
                        isFromUserPlan: workout.isFromUserPlan.toString(),
                        dayNumber: workout.dayNumber?.toString() ?? undefined,
                      },
                    })
                  }
                >
                  <Card
                    padding="medium"
                    radius="large"
                    style={{
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.08,
                      shadowRadius: 8,
                      elevation: 3,
                    }}
                  >
                    {/* Course Info */}
                    <View className="mb-3">
                      <ThemedText
                        variant="subheading"
                        className="text-foreground mb-1"
                      >
                        {workout.courseName}
                      </ThemedText>
                      <ThemedText
                        variant="caption"
                        className="text-muted-foreground"
                      >
                        {formatTime(workout.completedAt)}
                      </ThemedText>
                    </View>

                    {/* Metadata */}
                    <View className="flex-row items-center justify-between">
                      <View className="flex-row items-center">
                        <Clock size={14} color={colors["muted-foreground"]} />
                        <ThemedText
                          variant="caption"
                          className="text-muted-foreground ml-1"
                        >
                          {workout.duration}
                        </ThemedText>
                      </View>

                      {workout.isFromUserPlan && workout.dayNumber && (
                        <View className="bg-primary/10 px-2 py-1 rounded-full">
                          <ThemedText
                            variant="caption"
                            className="text-primary font-sans-semibold"
                          >
                            Day {workout.dayNumber}
                          </ThemedText>
                        </View>
                      )}
                    </View>

                    {/* Completion Badge */}
                    <View className="mt-3 flex-row items-center">
                      <View className="w-5 h-5 rounded-full bg-primary items-center justify-center mr-2">
                        <Trophy size={12} color="#fff" />
                      </View>
                      <ThemedText
                        variant="caption"
                        className="text-primary font-sans-semibold"
                      >
                        Completed
                      </ThemedText>
                    </View>
                  </Card>
                </Pressable>
              </Animated.View>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
};
