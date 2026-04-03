import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Platform, Alert } from "react-native";
import { useConvexAuth } from "convex/react";
import { AnimatedView } from "../../src/components/ui/AnimatedView";
import { useAuthActions, useAuthToken } from "@convex-dev/auth/react";
import { useRouter } from "expo-router";
import * as AppleAuthentication from "expo-apple-authentication";
import * as AuthSession from "expo-auth-session";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import { GoogleSignInButton } from "../../src/components/auth/GoogleSignInButton";
import { AppleSignInButton } from "../../src/components/auth/AppleSignInButton";
import { COLORS, SPACING, FONT_SIZES } from "../../src/constants/theme";

WebBrowser.maybeCompleteAuthSession();

export default function SignIn() {
  const { signIn } = useAuthActions();
  const token = useAuthToken();
  const { isAuthenticated } = useConvexAuth();
  const router = useRouter();
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [loadingApple, setLoadingApple] = useState(false);

  const [_request, response, promptAsync] = Google.useAuthRequest({
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? "missing",
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    redirectUri: AuthSession.makeRedirectUri({
      native: `com.googleusercontent.apps.652285520029-igdujb1aa2sb6m7rbc5hpj871sftk1uo:/`,
    }),
  });

  useEffect(() => {
    if (token !== null && isAuthenticated) {
      router.replace("/");
    }
  }, [token, isAuthenticated, router]);

  useEffect(() => {
    if (response?.type !== "success") return;
    const idToken = response.authentication?.idToken;
    if (!idToken) {
      Alert.alert("Sign in failed", "No ID token received from Google.");
      return;
    }
    setLoadingGoogle(true);
    signIn("google", { id_token: idToken })
      .catch(() => Alert.alert("Sign in failed", "Could not sign in with Google. Please try again."))
      .finally(() => setLoadingGoogle(false));
  }, [response]);

  const handleGoogleSignIn = async () => {
    if (!process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID) {
      Alert.alert("Configuration error", "Google Sign-In is not configured.");
      return;
    }
    setLoadingGoogle(true);
    try {
      await promptAsync();
    } catch {
      Alert.alert("Sign in failed", "Could not sign in with Google. Please try again.");
      setLoadingGoogle(false);
    }
  };

  const handleAppleSignIn = async () => {
    setLoadingApple(true);
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      if (!credential.identityToken) throw new Error("No identity token received.");
      await signIn("apple", { id_token: credential.identityToken });
    } catch (e: any) {
      if (e?.code === "ERR_REQUEST_CANCELED") return;
      Alert.alert("Sign in failed", "Could not sign in with Apple. Please try again.");
    } finally {
      setLoadingApple(false);
    }
  };

  return (
    <View style={styles.container}>
      <AnimatedView
        from={{ opacity: 0, translateY: -30 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "spring", damping: 15, delay: 100 }}
        style={styles.header}
      >
        <Text style={styles.emoji}>{"\ud83c\udf55"}</Text>
        <Text style={styles.title}>Snackcident</Text>
        <Text style={styles.subtitle}>
          Oops, you&apos;re about to find the best food nearby
        </Text>
      </AnimatedView>

      <AnimatedView
        from={{ opacity: 0, translateY: 20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "spring", damping: 20, delay: 300 }}
        style={styles.buttons}
      >
        <GoogleSignInButton onPress={handleGoogleSignIn} disabled={loadingGoogle} />
        {Platform.OS === "ios" && (
          <AppleSignInButton onPress={handleAppleSignIn} disabled={loadingApple} />
        )}
      </AnimatedView>

      <Text style={styles.terms}>
        By continuing, you agree to our Terms & Privacy Policy
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: SPACING.xxl,
  },
  emoji: {
    fontSize: 80,
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONT_SIZES.hero,
    fontWeight: "900",
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: "center",
    maxWidth: 280,
  },
  buttons: {
    width: "100%",
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  terms: {
    position: "absolute",
    bottom: SPACING.xxl,
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
    textAlign: "center",
  },
});
