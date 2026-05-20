import { useEffect } from "react";
import { Stack } from "expo-router";
import * as Linking from "expo-linking";
import { CartProvider } from "../src/context/CartContext";
import { MenuProvider } from "../src/context/MenuContext";
import { AuthProvider } from "../src/context/AuthContext";
import { supabase } from "../src/config/supabase";
import { StatusBar } from "expo-status-bar";

function DeepLinkHandler() {
  useEffect(() => {
    // Handle magic link when app is already open
    const sub = Linking.addEventListener("url", ({ url }) => {
      if (url.includes("access_token") || url.includes("refresh_token")) {
        supabase.auth.getSessionFromUrl({ url });
      }
    });
    // Handle magic link that cold-launched the app
    Linking.getInitialURL().then((url) => {
      if (url && (url.includes("access_token") || url.includes("refresh_token"))) {
        supabase.auth.getSessionFromUrl({ url });
      }
    });
    return () => sub.remove();
  }, []);
  return null;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <MenuProvider>
        <CartProvider>
          <DeepLinkHandler />
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
          </Stack>
        </CartProvider>
      </MenuProvider>
    </AuthProvider>
  );
}
