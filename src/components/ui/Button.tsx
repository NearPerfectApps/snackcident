import React from "react";
import { Pressable, Text, StyleSheet, ViewStyle, TextStyle } from "react-native";
import { AnimatedView } from "./AnimatedView";
import { COLORS, RADII, SPACING, FONT_SIZES, FONT_WEIGHTS, SHADOWS, ANIMATION } from "../../constants/theme";

type ButtonVariant = "primary" | "secondary" | "ghost" | "accent";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
}

export function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  disabled = false,
  fullWidth = false,
  style,
}: ButtonProps) {
  const [pressed, setPressed] = React.useState(false);

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      disabled={disabled}
      style={fullWidth ? { width: "100%" } : undefined}
    >
      <AnimatedView
        animate={{
          scale: pressed ? 0.95 : 1,
          opacity: disabled ? 0.5 : 1,
        }}
        transition={ANIMATION.springSnappy}
        style={[
          styles.base,
          sizeStyles[size],
          variantStyles[variant],
          fullWidth && styles.fullWidth,
          style,
        ]}
      >
        <Text
          style={[
            styles.text,
            textSizeStyles[size],
            variantTextStyles[variant],
          ]}
        >
          {title}
        </Text>
      </AnimatedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: RADII.lg,
    ...SHADOWS.md,
  },
  fullWidth: {
    width: "100%",
  },
  text: {
    fontWeight: FONT_WEIGHTS.bold,
  },
});

const sizeStyles: Record<ButtonSize, ViewStyle> = {
  sm: { paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md },
  md: { paddingVertical: SPACING.md, paddingHorizontal: SPACING.lg },
  lg: { paddingVertical: SPACING.lg, paddingHorizontal: SPACING.xl },
};

const textSizeStyles: Record<ButtonSize, TextStyle> = {
  sm: { fontSize: FONT_SIZES.sm },
  md: { fontSize: FONT_SIZES.md },
  lg: { fontSize: FONT_SIZES.lg },
};

const variantStyles: Record<ButtonVariant, ViewStyle> = {
  primary: { backgroundColor: COLORS.primary },
  secondary: { backgroundColor: COLORS.secondary },
  ghost: { backgroundColor: "transparent", shadowOpacity: 0 },
  accent: { backgroundColor: COLORS.accent },
};

const variantTextStyles: Record<ButtonVariant, TextStyle> = {
  primary: { color: COLORS.textOnPrimary },
  secondary: { color: COLORS.text },
  ghost: { color: COLORS.primary },
  accent: { color: COLORS.textOnPrimary },
};
