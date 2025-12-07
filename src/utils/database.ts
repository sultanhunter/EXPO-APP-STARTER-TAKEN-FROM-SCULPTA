import type { DatabaseResponse } from "@/src/types/database";
import { supabase } from "./supabase";

// Generic database operations
export class DatabaseUtils {
  /**
   * Generic function to insert data into any table
   */
  static async insert<T>(
    table: string,
    data: Partial<T>,
  ): Promise<DatabaseResponse<T>> {
    try {
      const { data: result, error } = await supabase
        .from(table)
        .insert(data)
        .select()
        .single();

      if (error) {
        console.error(`Error inserting into ${table}:`, error);
        return {
          data: null,
          error: error.message,
          success: false,
        };
      }

      return {
        data: result,
        error: null,
        success: true,
      };
    } catch (err) {
      console.error(`Unexpected error inserting into ${table}:`, err);
      return {
        data: null,
        error: "An unexpected error occurred",
        success: false,
      };
    }
  }

  /**
   * Generic function to update data in any table
   */
  static async update<T>(
    table: string,
    id: string,
    data: Partial<T>,
  ): Promise<DatabaseResponse<T>> {
    try {
      const { data: result, error } = await supabase
        .from(table)
        .update(data)
        .eq("id", id)
        .select()
        .single();

      if (error) {
        console.error(`Error updating ${table}:`, error);
        return {
          data: null,
          error: error.message,
          success: false,
        };
      }

      return {
        data: result,
        error: null,
        success: true,
      };
    } catch (err) {
      console.error(`Unexpected error updating ${table}:`, err);
      return {
        data: null,
        error: "An unexpected error occurred",
        success: false,
      };
    }
  }

  /**
   * Generic function to fetch data from any table by ID
   */
  static async getById<T>(
    table: string,
    id: string,
  ): Promise<DatabaseResponse<T>> {
    try {
      const { data, error } = await supabase
        .from(table)
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        console.error(`Error fetching from ${table}:`, error);
        return {
          data: null,
          error: error.message,
          success: false,
        };
      }

      return {
        data,
        error: null,
        success: true,
      };
    } catch (err) {
      console.error(`Unexpected error fetching from ${table}:`, err);
      return {
        data: null,
        error: "An unexpected error occurred",
        success: false,
      };
    }
  }

  /**
   * Generic function to fetch all data from any table with optional filters
   */
  static async getAll<T>(
    table: string,
    filters?: Record<string, any>,
    limit?: number,
  ): Promise<DatabaseResponse<T[]>> {
    try {
      let query = supabase.from(table).select("*");

      // Apply filters if provided
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          query = query.eq(key, value);
        });
      }

      // Apply limit if provided
      if (limit) {
        query = query.limit(limit);
      }

      const { data, error } = await query;

      if (error) {
        console.error(`Error fetching all from ${table}:`, error);
        return {
          data: null,
          error: error.message,
          success: false,
        };
      }

      return {
        data: data || [],
        error: null,
        success: true,
      };
    } catch (err) {
      console.error(`Unexpected error fetching all from ${table}:`, err);
      return {
        data: null,
        error: "An unexpected error occurred",
        success: false,
      };
    }
  }

  /**
   * Generic function to fetch multiple records by IDs
   */
  static async getByIds<T>(
    table: string,
    ids: (string | number)[],
    idColumn: string = "id",
  ): Promise<DatabaseResponse<T[]>> {
    try {
      // Convert all IDs to strings and validate UUID format if needed
      const stringIds = ids.map((id) => String(id));

      const { data, error } = await supabase
        .from(table)
        .select("*")
        .in(idColumn, stringIds);

      if (error) {
        console.error(`Error fetching records by IDs from ${table}:`, error);
        return {
          data: null,
          error: error.message,
          success: false,
        };
      }

      return {
        data: data || [],
        error: null,
        success: true,
      };
    } catch (err) {
      console.error(
        `Unexpected error fetching records by IDs from ${table}:`,
        err,
      );
      return {
        data: null,
        error: "An unexpected error occurred",
        success: false,
      };
    }
  }

  /**
   * Generic function to delete data from any table
   */
  static async delete(
    table: string,
    id: string,
  ): Promise<DatabaseResponse<void>> {
    try {
      const { error } = await supabase.from(table).delete().eq("id", id);

      if (error) {
        console.error(`Error deleting from ${table}:`, error);
        return {
          data: null,
          error: error.message,
          success: false,
        };
      }

      return {
        data: null,
        error: null,
        success: true,
      };
    } catch (err) {
      console.error(`Unexpected error deleting from ${table}:`, err);
      return {
        data: null,
        error: "An unexpected error occurred",
        success: false,
      };
    }
  }
}

// Specific functions for common operations

// Auth utilities
export class AuthOperations {
  /**
   * Get current user session
   */
  static async getCurrentUser() {
    try {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error) {
        console.error("Error getting current user:", error);
        return {
          user: null,
          error: error.message,
          success: false,
        };
      }

      return {
        user,
        error: null,
        success: true,
      };
    } catch (err) {
      console.error("Unexpected error getting current user:", err);
      return {
        user: null,
        error: "An unexpected error occurred",
        success: false,
      };
    }
  }

  /**
   * Sign out user
   */
  static async signOut() {
    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error("Error signing out:", error);
        return {
          data: null,
          error: error.message,
          success: false,
        };
      }

      return {
        data: null,
        error: null,
        success: true,
      };
    } catch (err) {
      console.error("Unexpected error signing out:", err);
      return {
        data: null,
        error: "An unexpected error occurred",
        success: false,
      };
    }
  }
}

// Real-time subscriptions
