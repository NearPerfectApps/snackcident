import React, {
  forwardRef,
  useImperativeHandle,
  useState,
  useRef,
  useCallback,
} from "react";
import {
  StyleSheet,
  View,
  Modal,
  Pressable,
  Animated,
  Dimensions,
  PanResponder,
  ScrollView,
} from "react-native";
import { COLORS, RADII, SHADOWS, SPACING } from "../../constants/theme";

const SCREEN_HEIGHT = Dimensions.get("window").height;

export interface BottomSheetRef {
  snapToIndex: (index: number) => void;
  close: () => void;
}

interface BottomSheetProps {
  snapPoints: (string | number)[];
  children: React.ReactNode;
  onClose?: () => void;
  enablePanDownToClose?: boolean;
  index?: number;
}

function parseSnapPoint(snap: string | number): number {
  if (typeof snap === "number") return snap;
  const pct = parseFloat(snap) / 100;
  return SCREEN_HEIGHT * pct;
}

export const BottomSheet = forwardRef<BottomSheetRef, BottomSheetProps>(
  function BottomSheet(
    { snapPoints, children, onClose, index = -1 },
    ref
  ) {
    const [visible, setVisible] = useState(index >= 0);
    const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const currentSnap = useRef(index);

    const snapTo = useCallback(
      (snapIndex: number) => {
        if (snapIndex < 0) {
          Animated.spring(translateY, {
            toValue: SCREEN_HEIGHT,
            damping: 20,
            stiffness: 150,
            useNativeDriver: true,
          }).start(() => {
            setVisible(false);
            onClose?.();
          });
          currentSnap.current = -1;
          return;
        }

        const height = parseSnapPoint(snapPoints[snapIndex] ?? snapPoints[0]);
        setVisible(true);
        Animated.spring(translateY, {
          toValue: SCREEN_HEIGHT - height,
          damping: 20,
          stiffness: 150,
          useNativeDriver: true,
        }).start();
        currentSnap.current = snapIndex;
      },
      [snapPoints, translateY, onClose]
    );

    useImperativeHandle(ref, () => ({
      snapToIndex: snapTo,
      close: () => snapTo(-1),
    }));

    // Update when index prop changes
    React.useEffect(() => {
      snapTo(index);
    }, [index, snapTo]);

    const panResponder = useRef(
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dy) > 5,
        onPanResponderMove: (_, gesture) => {
          if (gesture.dy > 0) {
            const currentHeight =
              currentSnap.current >= 0
                ? parseSnapPoint(
                    snapPoints[currentSnap.current] ?? snapPoints[0]
                  )
                : 0;
            translateY.setValue(
              SCREEN_HEIGHT - currentHeight + gesture.dy
            );
          }
        },
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dy > 100) {
            snapTo(-1);
          } else {
            snapTo(currentSnap.current);
          }
        },
      })
    ).current;

    if (!visible) return null;

    return (
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        {/* Backdrop */}
        <Pressable
          style={styles.backdrop}
          onPress={() => snapTo(-1)}
        />

        {/* Sheet */}
        <Animated.View
          style={[
            styles.sheet,
            { transform: [{ translateY }] },
          ]}
        >
          <View style={styles.sheetInner}>
            <View {...panResponder.panHandlers}>
              <View style={styles.handleContainer}>
                <View style={styles.handle} />
              </View>
            </View>
            <ScrollView
              style={styles.content}
              contentContainerStyle={styles.contentContainer}
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
          </View>
        </Animated.View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.overlay,
  },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT,
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    ...SHADOWS.lg,
  },
  sheetInner: {
    flex: 1,
  },
  handleContainer: {
    alignItems: "center",
    paddingVertical: SPACING.sm + 4,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.md,
  },
  contentContainer: {
    paddingBottom: 80,
  },
});
