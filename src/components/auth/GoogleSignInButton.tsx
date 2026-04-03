import React from "react";
import { Pressable, Text, View, StyleSheet } from "react-native";
import { AnimatedView } from "../ui/AnimatedView";
import { COLORS, RADII, SPACING, FONT_SIZES, FONT_WEIGHTS, SHADOWS, ANIMATION } from "../../constants/theme";

interface GoogleSignInButtonProps {
  onPress: () => void;
  disabled?: boolean;
}

export function GoogleSignInButton({
  onPress,
  disabled = false,
}: GoogleSignInButtonProps) {
  const [pressed, setPressed] = React.useState(false);

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      disabled={disabled}
      style={{ width: "100%" }}
    >
      <AnimatedView
        animate={{
          scale: pressed ? 0.97 : 1,
          opacity: disabled ? 0.5 : 1,
        }}
        transition={ANIMATION.springSnappy}
        style={styles.button}
      >
        <Text style={styles.icon}>G</Text>
        <Text style={styles.text}>Continue with Google</Text>
      </AnimatedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderWidth: 2,
    borderColor: COLORS.border,
    gap: SPACING.sm,
    ...SHADOWS.sm,
  },
  icon: {
    fontSize: FONT_SIZES.xl,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.googleBlue,
  },
  text: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.text,
  },
});
