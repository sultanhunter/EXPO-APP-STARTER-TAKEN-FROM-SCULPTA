import type { DatabaseResponse } from "@/src/types/database";
import React, { createContext, ReactNode, useContext } from "react";
import { supabase } from "../../utils/supabase";

// =====================================================
// Simple Onboarding Repository
// =====================================================

/**
 * Save user's onboarding responses to the database
 */

const saveOnboardingData = async (
  userId: string,
  selectedGoal: string,
  selectedFaceAreas: string[],
  name: string,
  age: string,
  additionalGoals: string[],
  skinType: string,
  skinQualities: string[],
  makeupUsage: string,
  skincareRoutine: string[],
  badHabits: string[],
  beautyRoutineDuration: string,
  faceYogaTime: string,
  reminderTime: string | null
): Promise<DatabaseResponse<any>> => {
  try {
    // Prepare the responses object
    const responses = {
      "What's your top priority for your face journey?": selectedGoal,
      "Which areas concern you the most?": selectedFaceAreas,
      "What is your name?": name,
      "What is your age?": age,
      "What secondary benefits would you love?": additionalGoals,
      "How would you describe your skin condition?": skinType,
      "Do you experience any of the following with your skin?": skinQualities,
      "How often do you apply makeup?": makeupUsage,
      "What's included in your skincare ritual?": skincareRoutine,
      "Bad habits": badHabits,
      "How much time can you realistically give daily?": beautyRoutineDuration,
      "When is a good time for your daily face yoga?": faceYogaTime,
      "When should we nudge you for your session?": reminderTime,
    };

    // Insert onboarding data - the database trigger will automatically
    // set is_onboarding_done to true for the user
    const { data, error } = await supabase
      .from("onboarding_responses")
      .insert({
        user_id: userId,
        responses: responses,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error("Error saving onboarding data:", error);
      return {
        data: null,
        error: error.message,
        success: false,
      };
    }

    return {
      data: data,
      error: null,
      success: true,
    };
  } catch (err) {
    console.error("Unexpected error saving onboarding data:", err);
    return {
      data: null,
      error: "An unexpected error occurred",
      success: false,
    };
  }
};

// =====================================================
// Context Setup
// =====================================================

interface OnboardingRepoContextType {
  saveOnboardingData: (
    userId: string,
    selectedGoal: string,
    selectedFaceAreas: string[],
    name: string,
    age: string,
    additionalGoals: string[],
    skinType: string,
    skinQualities: string[],
    makeupUsage: string,
    skincareRoutine: string[],
    badHabits: string[],
    beautyRoutineDuration: string,
    faceYogaTime: string,
    reminderTime: string | null
  ) => Promise<DatabaseResponse<any>>;
}

const OnboardingRepoContext = createContext<
  OnboardingRepoContextType | undefined
>(undefined);

interface OnboardingRepoProviderProps {
  children: ReactNode;
}

export const OnboardingRepoProvider: React.FC<OnboardingRepoProviderProps> = ({
  children,
}) => {
  const contextValue: OnboardingRepoContextType = {
    saveOnboardingData,
  };

  return (
    <OnboardingRepoContext.Provider value={contextValue}>
      {children}
    </OnboardingRepoContext.Provider>
  );
};

export const useOnboardingRepo = (): OnboardingRepoContextType => {
  const context = useContext(OnboardingRepoContext);
  if (context === undefined) {
    throw new Error(
      "useOnboardingOperations must be used within an OnboardingRepoProvider"
    );
  }
  return context;
};
