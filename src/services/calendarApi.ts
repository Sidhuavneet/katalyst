import { supabase } from "@/integrations/supabase/client";

interface ConnectionResponse {
  success: boolean;
  connectionId?: string;
  status?: string;
  error?: string;
  userEmail?: string;
}

/**
 * Establish connection with Composio using Google OAuth token
 * This calls the fetch-calendar function which will establish a Composio connection
 */
export async function establishComposioConnection(accessToken: string, userEmail: string): Promise<ConnectionResponse> {
  console.log("🔗 Establishing Composio connection with token:", accessToken.substring(0, 10) + "...");
  console.log("👤 User email:", userEmail);
  
  try {
    const { data, error } = await supabase.functions.invoke('fetch-calendar', {
      body: { 
        accessToken,
        userEmail 
      }
    });

    if (error) {
      console.error('Supabase function error:', error);
      throw new Error(`Failed to establish connection: ${error.message}`);
    }

    if (!data) {
      throw new Error('No data returned from fetch-calendar function');
    }

    console.log("✅ Connection established successfully:", data);
    return data;
  } catch (error) {
    console.error('Error establishing connection:', error);
    throw error;
  }
}
