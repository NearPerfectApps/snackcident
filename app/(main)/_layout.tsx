import { Stack } from "expo-router";
import { COLORS } from "../../src/constants/theme";

export default function MainLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen
        name="preferences"
        options={{
          headerShown: false,
          animation: "slide_from_bottom",
        }}
      />
      <Stack.Screen
        name="restaurant/[id]"
        options={{
          headerShown: true,
          headerTitle: "Restaurant",
          headerTintColor: COLORS.text,
          headerStyle: { backgroundColor: COLORS.background },
          animation: "slide_from_right",
        }}
      />
    </Stack>
  );
}
