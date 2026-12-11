import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL:
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.BETTER_AUTH_URL || "http://localhost:3001" || "http://192.168.1.8:3000",
});

export const { useSession, signIn, signUp, signOut } = authClient;
