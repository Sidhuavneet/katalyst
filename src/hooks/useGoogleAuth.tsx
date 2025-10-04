import { useState, useEffect } from "react";
import { toast } from "@/hooks/use-toast";

interface GoogleUser {
  email: string;
  name: string;
  picture: string;
}

interface UseGoogleAuthReturn {
  user: GoogleUser | null;
  isLoading: boolean;
  accessToken: string | null;
  signIn: () => void;
  signOut: () => void;
}

// TODO: Replace with your Google OAuth Client ID
const GOOGLE_CLIENT_ID = "YOUR_GOOGLE_CLIENT_ID_HERE";

export function useGoogleAuth(): UseGoogleAuthReturn {
  const [user, setUser] = useState<GoogleUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load Google Identity Services
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);

    script.onload = () => {
      if (window.google) {
        // Initialize Google Identity Services
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleCredentialResponse,
        });

        // Check for existing session
        const savedToken = localStorage.getItem("google_access_token");
        const savedUser = localStorage.getItem("google_user");
        
        if (savedToken && savedUser) {
          setAccessToken(savedToken);
          setUser(JSON.parse(savedUser));
        }
      }
      setIsLoading(false);
    };

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleCredentialResponse = (response: any) => {
    // Decode JWT token to get user info
    const payload = JSON.parse(atob(response.credential.split(".")[1]));
    
    const userData: GoogleUser = {
      email: payload.email,
      name: payload.name,
      picture: payload.picture,
    };

    setUser(userData);
    localStorage.setItem("google_user", JSON.stringify(userData));
    
    // Note: The credential response contains an ID token, not an access token
    // For Calendar API access, you need to implement OAuth 2.0 flow with proper scopes
    // TODO: Implement proper OAuth 2.0 flow to get access token with calendar scope
    
    toast({
      title: "Signed in successfully",
      description: `Welcome, ${userData.name}!`,
    });
  };

  const signIn = () => {
    if (window.google) {
      // TODO: Replace with OAuth 2.0 flow that includes calendar.readonly scope
      // For now, using the sign-in prompt
      window.google.accounts.id.prompt();
      
      toast({
        title: "Authentication Required",
        description: "Please implement OAuth 2.0 flow with calendar.readonly scope for full access.",
        variant: "destructive",
      });
    }
  };

  const signOut = () => {
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem("google_access_token");
    localStorage.removeItem("google_user");
    
    if (window.google) {
      window.google.accounts.id.disableAutoSelect();
    }
    
    toast({
      title: "Signed out",
      description: "You have been signed out successfully.",
    });
  };

  return {
    user,
    isLoading,
    accessToken,
    signIn,
    signOut,
  };
}

// Type declarations for Google Identity Services
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          prompt: () => void;
          disableAutoSelect: () => void;
        };
      };
    };
  }
}
