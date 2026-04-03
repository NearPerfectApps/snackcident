import React, { useEffect, useRef } from "react";
import { Animated, StyleProp, ViewStyle } from "react-native";

/**
 * Lightweight animated view using React Native's built-in Animated API.
 * Works in Expo Go without native modules.
 * Supports: opacity, scale, translateX, translateY, rotate, backgroundColor.
 */

type TransitionConfig = {
  type?: "spring" | "timing";
  damping?: number;
  stiffness?: number;
  duration?: number;
  delay?: number;
  loop?: boolean;
  repeatReverse?: boolean;
};

type AnimatableValues = {
  opacity?: number;
  scale?: number;
  translateX?: number;
  translateY?: number;
  rotate?: string;
  backgroundColor?: string;
};

interface AnimatedViewProps {
  from?: AnimatableValues;
  animate?: AnimatableValues;
  transition?: TransitionConfig;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

function parseRotation(val: string | undefined): number {
  if (!val) return 0;
  const match = val.match(/^(-?\d+(?:\.\d+)?)deg$/);
  return match ? parseFloat(match[1]) : 0;
}

export function AnimatedView({
  from,
  animate,
  transition = {},
  style,
  children,
}: AnimatedViewProps) {
  const opacity = useRef(
    new Animated.Value(from?.opacity ?? animate?.opacity ?? 1)
  ).current;
  const scale = useRef(
    new Animated.Value(from?.scale ?? animate?.scale ?? 1)
  ).current;
  const translateX = useRef(
    new Animated.Value(from?.translateX ?? animate?.translateX ?? 0)
  ).current;
  const translateY = useRef(
    new Animated.Value(from?.translateY ?? animate?.translateY ?? 0)
  ).current;
  const rotate = useRef(
    new Animated.Value(parseRotation(from?.rotate ?? animate?.rotate))
  ).current;
  const bgProgress = useRef(
    new Animated.Value(from?.backgroundColor ? 0 : 1)
  ).current;

  useEffect(() => {
    if (!animate) return;

    const animations: Animated.CompositeAnimation[] = [];

    const createAnim = (
      target: Animated.Value,
      toValue: number
    ): Animated.CompositeAnimation => {
      const anim =
        transition.type === "timing"
          ? Animated.timing(target, {
              toValue,
              duration: transition.duration ?? 300,
              useNativeDriver: false,
            })
          : Animated.spring(target, {
              toValue,
              damping: transition.damping ?? 15,
              stiffness: transition.stiffness ?? 150,
              useNativeDriver: false,
            });

      if (transition.delay) {
        return Animated.sequence([
          Animated.delay(transition.delay),
          anim,
        ]);
      }
      return anim;
    };

    if (animate.opacity !== undefined) {
      animations.push(createAnim(opacity, animate.opacity));
    }
    if (animate.scale !== undefined) {
      animations.push(createAnim(scale, animate.scale));
    }
    if (animate.translateX !== undefined) {
      animations.push(createAnim(translateX, animate.translateX));
    }
    if (animate.translateY !== undefined) {
      animations.push(createAnim(translateY, animate.translateY));
    }
    if (animate.rotate !== undefined) {
      animations.push(
        createAnim(rotate, parseRotation(animate.rotate))
      );
    }
    if (animate.backgroundColor !== undefined) {
      animations.push(createAnim(bgProgress, 1));
    }

    const composite = Animated.parallel(animations);

    if (transition.loop) {
      Animated.loop(composite, {
        resetBeforeIteration: !transition.repeatReverse,
      }).start();
    } else {
      composite.start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    animate?.opacity,
    animate?.scale,
    animate?.translateX,
    animate?.translateY,
    animate?.rotate,
    animate?.backgroundColor,
  ]);

  const rotateStr = rotate.interpolate({
    inputRange: [-360, 360],
    outputRange: ["-360deg", "360deg"],
  });

  const fromBg =
    from?.backgroundColor ?? animate?.backgroundColor ?? "transparent";
  const toBg = animate?.backgroundColor ?? fromBg;

  const animStyle: Animated.WithAnimatedObject<ViewStyle> = {
    opacity,
    transform: [
      { scale },
      { translateX },
      { translateY },
      { rotate: rotateStr },
    ],
  };

  if (fromBg !== toBg) {
    animStyle.backgroundColor = bgProgress.interpolate({
      inputRange: [0, 1],
      outputRange: [fromBg, toBg],
    });
  }

  return (
    <Animated.View style={[style, animStyle]}>{children}</Animated.View>
  );
}
