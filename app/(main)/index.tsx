import React, { useRef, useState, useCallback, useMemo } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView, Linking, Platform } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AnimatedView } from "../../src/components/ui/AnimatedView";
import { AppMapView, type MapViewRef } from "../../src/components/map/MapView";
import { RestaurantMarker } from "../../src/components/map/RestaurantMarker";
import { UserLocationMarker } from "../../src/components/map/UserLocationMarker";
import { DroppedPinMarker } from "../../src/components/map/DroppedPinMarker";
import { PinDropOverlay } from "../../src/components/map/PinDropOverlay";
import { SearchBar } from "../../src/components/ui/SearchBar";
import { BottomSheet, type BottomSheetRef } from "../../src/components/ui/BottomSheet";
import { LoadingSpinner } from "../../src/components/ui/LoadingSpinner";
import { CuisineRollResult } from "../../src/components/restaurant/CuisineRollResult";
import { RestaurantList } from "../../src/components/restaurant/RestaurantList";
import { useLocation } from "../../src/hooks/useLocation";
import { useRestaurants } from "../../src/hooks/useRestaurants";
import { useRandomCuisine } from "../../src/hooks/useRandomCuisine";
import { useLocationSearch } from "../../src/hooks/useLocationSearch";
import { LocationSuggestionsList } from "../../src/components/ui/LocationSuggestionsList";
import type { GeocodingSuggestion } from "../../src/types/location";
import { Chip } from "../../src/components/ui/Chip";
import { COLORS, SPACING, FONT_SIZES, RADII, SHADOWS, FONT_WEIGHTS } from "../../src/constants/theme";
import type { Coordinates } from "../../src/types/location";
import type { Restaurant } from "../../src/types/restaurant";

const RADIUS_OPTIONS = [
  { value: 500, label: "500 m" },
  { value: 1000, label: "1 km" },
  { value: 2000, label: "2 km" },
  { value: 5000, label: "5 km" },
];

const MIN_RADIUS = 500;
const MAX_RADIUS = 10000;
const RADIUS_STEP = 500;

function formatRadius(meters: number): string {
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toFixed(1).replace(/\.0$/, "")} km`;
}

// zoom 14 ≈ 1 km radius; each doubling of radius steps down by 1
function getZoomForRadius(radiusMeters: number): number {
  return Math.max(10, 14 - Math.log2(radiusMeters / 1000));
}

export default function MainMapScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapViewRef>(null);
  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const { coordinates: userLocation } = useLocation();
  const { restaurants, loading: restaurantsLoading, error: restaurantsError, search, clear } = useRestaurants();
  const { selectedCuisine, roll, poolSize, isRolling, setIsRolling } = useRandomCuisine();

  const [searchQuery, setSearchQuery] = useState("");
  // pendingPin: just long-pressed, awaiting confirmation in overlay
  const [pendingPin, setPendingPin] = useState<Coordinates | null>(null);
  // droppedPin: confirmed custom location used for searching
  const [droppedPin, setDroppedPin] = useState<Coordinates | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [noResultsAnywhere, setNoResultsAnywhere] = useState(false);
  const [searchRadius, setSearchRadius] = useState(2000);
  const [isCustomRadius, setIsCustomRadius] = useState(false);

  const hasFlownToUser = useRef(false);

  // Fly to user location once on first fix
  React.useEffect(() => {
    if (userLocation && !hasFlownToUser.current) {
      hasFlownToUser.current = true;
      mapRef.current?.flyTo(userLocation, getZoomForRadius(searchRadius));
    }
  }, [userLocation]);

  // Zoom to fit the radius circle whenever the radius changes
  React.useEffect(() => {
    if (activeLocation) {
      mapRef.current?.flyTo(activeLocation, getZoomForRadius(searchRadius));
    }
  }, [searchRadius]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeLocation = droppedPin ?? userLocation;
  const { suggestions, loading: searchLoading, hasSearched, clearSuggestions } = useLocationSearch(searchQuery, activeLocation);

  const snapPoints = useMemo(() => ["80%", "95%"], []);

  const rollAndSearch = useCallback(async (): Promise<boolean> => {
    if (!activeLocation) return false;
    const maxRetries = Math.max(poolSize, 3);
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      const cuisine = roll();
      if (!cuisine) return false;
      const results = await search(activeLocation.lat, activeLocation.lng, cuisine.id, cuisine.googlePlacesType, searchRadius);
      if (results && results.length > 0) return true;
    }
    return false;
  }, [roll, poolSize, activeLocation, search, searchRadius]);

  const handleRollDice = useCallback(async () => {
    if (!activeLocation) return;
    setIsRolling(true);
    setShowResults(true);
    setNoResultsAnywhere(false);
    setIsCustomRadius(false);
    bottomSheetRef.current?.snapToIndex(0);
    const found = await rollAndSearch();
    if (!found) setNoResultsAnywhere(true);
    setIsRolling(false);
  }, [activeLocation, rollAndSearch, setIsRolling]);

  const handleRetry = useCallback(async () => {
    if (!activeLocation) return;
    setIsRolling(true);
    setNoResultsAnywhere(false);
    clear();
    const found = await rollAndSearch();
    if (!found) setNoResultsAnywhere(true);
    setIsRolling(false);
  }, [activeLocation, rollAndSearch, clear, setIsRolling]);

  const handleMapPress = useCallback((coords: Coordinates) => {
    setPendingPin(coords);
    mapRef.current?.flyTo(coords, getZoomForRadius(searchRadius));
  }, [searchRadius]);

  // User confirms the pending pin → promote to active dropped pin
  const handleConfirmPin = useCallback(() => {
    if (pendingPin) {
      setDroppedPin(pendingPin);
      setPendingPin(null);
    }
  }, [pendingPin]);

  // User cancels the pending pin overlay
  const handleCancelPendingPin = useCallback(() => {
    setPendingPin(null);
  }, []);

  // User resets back to GPS location
  const handleResetToGPS = useCallback(() => {
    setDroppedPin(null);
    if (userLocation) {
      mapRef.current?.flyTo(userLocation, getZoomForRadius(searchRadius));
    }
  }, [userLocation, searchRadius]);

  const handleSelectRadius = useCallback((value: number) => {
    setSearchRadius(value);
    setIsCustomRadius(false);
  }, []);

  const handleDecrementRadius = useCallback(() => {
    setSearchRadius((r) => Math.max(MIN_RADIUS, r - RADIUS_STEP));
  }, []);

  const handleIncrementRadius = useCallback(() => {
    setSearchRadius((r) => Math.min(MAX_RADIUS, r + RADIUS_STEP));
  }, []);

  const handleRestaurantPress = useCallback((restaurant: Restaurant) => {
    const { lat, lng } = restaurant.location;
    const name = encodeURIComponent(restaurant.name);
    const nativeUrl = Platform.OS === "ios"
      ? `maps://maps.apple.com/?ll=${lat},${lng}&q=${name}`
      : `geo:${lat},${lng}?q=${name}`;
    const fallbackUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

    Linking.canOpenURL(nativeUrl).then((supported) =>
      Linking.openURL(supported ? nativeUrl : fallbackUrl)
    );
  }, []);

  const handleCloseSheet = useCallback(() => {
    setShowResults(false);
  }, []);

  const handleSelectSuggestion = useCallback((suggestion: GeocodingSuggestion) => {
    setSearchQuery(suggestion.placeName);
    setDroppedPin(suggestion.coordinates);
    mapRef.current?.flyTo(suggestion.coordinates, getZoomForRadius(searchRadius));
    clearSuggestions();
  }, [clearSuggestions, searchRadius]);

  const handleSearchClear = useCallback(() => {
    setSearchQuery("");
    clearSuggestions();
  }, [clearSuggestions]);

  const isFixedRadius = RADIUS_OPTIONS.some((o) => o.value === searchRadius) && !isCustomRadius;

  return (
    <View style={styles.container}>
      {/* Map */}
      <AppMapView
        ref={mapRef}
        center={userLocation}
        onPress={handleMapPress}
        radiusCenter={activeLocation}
        radiusMeters={searchRadius}
      >
        {/* User GPS location */}
        {userLocation && <UserLocationMarker coordinates={userLocation} />}

        {/* Pending or confirmed custom pin */}
        {(pendingPin ?? droppedPin) && (
          <DroppedPinMarker coordinates={(pendingPin ?? droppedPin)!} />
        )}

        {/* Restaurant markers */}
        {restaurants.map((restaurant, index) => (
          <RestaurantMarker
            key={restaurant.placeId}
            restaurant={restaurant}
            onPress={handleRestaurantPress}
            index={index}
          />
        ))}
      </AppMapView>

      {/* Search bar + radius selector overlay */}
      <View style={[styles.searchOverlay, { top: insets.top + SPACING.sm }]}>
        <View style={styles.searchRow}>
          <View style={styles.searchBarFlex}>
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search location..."
              onClear={handleSearchClear}
              loading={searchLoading}
            />
            <View style={styles.suggestionsAnchor}>
              <LocationSuggestionsList
                suggestions={suggestions}
                loading={searchLoading}
                hasSearched={hasSearched}
                onSelect={handleSelectSuggestion}
                onDismiss={handleSearchClear}
              />
            </View>
          </View>
          {droppedPin && (
            <AnimatedView
              from={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", damping: 14, stiffness: 260 }}
            >
              <Pressable onPress={handleResetToGPS} style={styles.gpsButton} hitSlop={8}>
                <Text style={styles.gpsButtonEmoji}>{"\ud83d\udccd"}</Text>
                <Text style={styles.gpsButtonLabel}>GPS</Text>
              </Pressable>
            </AnimatedView>
          )}
          <Pressable
            onPress={() => router.push("/(main)/preferences")}
            style={styles.settingsButton}
            hitSlop={8}
          >
            <Text style={styles.settingsEmoji}>{"\u2699\ufe0f"}</Text>
          </Pressable>
        </View>

        {/* Radius chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.radiusRow}
        >
          {RADIUS_OPTIONS.map((option) => (
            <Chip
              key={option.value}
              label={option.label}
              selected={searchRadius === option.value && !isCustomRadius}
              onPress={() => handleSelectRadius(option.value)}
              size="sm"
            />
          ))}
          <Chip
            label="Custom"
            selected={isCustomRadius}
            onPress={() => setIsCustomRadius(true)}
            size="sm"
          />
        </ScrollView>

        {/* Custom radius stepper */}
        {isCustomRadius && (
          <AnimatedView
            from={{ opacity: 0, translateY: -8 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "spring", damping: 18, stiffness: 250 }}
            style={styles.stepperRow}
          >
            <Pressable
              onPress={handleDecrementRadius}
              disabled={searchRadius <= MIN_RADIUS}
              style={[styles.stepperButton, searchRadius <= MIN_RADIUS && styles.stepperButtonDisabled]}
            >
              <Text style={styles.stepperButtonText}>−</Text>
            </Pressable>
            <View style={styles.stepperValueContainer}>
              <Text style={styles.stepperValue}>{formatRadius(searchRadius)}</Text>
            </View>
            <Pressable
              onPress={handleIncrementRadius}
              disabled={searchRadius >= MAX_RADIUS}
              style={[styles.stepperButton, searchRadius >= MAX_RADIUS && styles.stepperButtonDisabled]}
            >
              <Text style={styles.stepperButtonText}>+</Text>
            </Pressable>
          </AnimatedView>
        )}
      </View>

      {/* Pending pin confirmation overlay */}
      {pendingPin && (
        <PinDropOverlay
          coordinates={pendingPin}
          onUseLocation={handleConfirmPin}
          onCancel={handleCancelPendingPin}
        />
      )}

      {/* Roll the Dice FAB */}
      {!showResults && restaurants.length === 0 && (
        <AnimatedView
          from={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", damping: 10, stiffness: 200 }}
          style={[styles.fabContainer, { bottom: insets.bottom + SPACING.lg }]}
        >
          <Pressable onPress={handleRollDice} disabled={!activeLocation || isRolling || restaurantsLoading}>
            {({ pressed }) => (
              <AnimatedView
                animate={{
                  scale: pressed ? 0.9 : 1,
                  rotate: pressed ? "-10deg" : "0deg",
                }}
                transition={{ type: "spring", damping: 12 }}
                style={styles.fab}
              >
                <Text style={styles.fabEmoji}>{"\ud83c\udfb2"}</Text>
                <Text style={styles.fabText}>Roll the Dice!</Text>
              </AnimatedView>
            )}
          </Pressable>
        </AnimatedView>
      )}

      {/* View Results pill when sheet is closed but we have restaurants */}
      {!showResults && restaurants.length > 0 && (
        <AnimatedView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "spring", damping: 15 }}
          style={[styles.viewResultsContainer, { bottom: insets.bottom + SPACING.lg }]}
        >
          <Pressable
            onPress={() => {
              setShowResults(true);
              bottomSheetRef.current?.snapToIndex(0);
            }}
            style={styles.viewResultsButton}
          >
            <Text style={styles.viewResultsText}>
              {"\ud83d\udccd"} View Results ({restaurants.length})
            </Text>
          </Pressable>
        </AnimatedView>
      )}

      {/* Roll Again fixed overlay — sits on top of the sheet */}
      {showResults && !isRolling && !restaurantsLoading && !restaurantsError && !noResultsAnywhere && restaurants.length > 0 && (
        <View style={[styles.rollAgainOverlay, { bottom: insets.bottom + SPACING.md }]} pointerEvents="box-none">
          <Pressable onPress={handleRetry} style={styles.retryButton}>
            <Text style={styles.retryEmoji}>{"\ud83c\udfb2"}</Text>
            <Text style={styles.retryText}>Roll Again!</Text>
          </Pressable>
        </View>
      )}

      {/* Results Bottom Sheet */}
      <BottomSheet
        ref={bottomSheetRef}
        snapPoints={snapPoints}
        onClose={handleCloseSheet}
        index={showResults ? 0 : -1}
      >
        {selectedCuisine && <CuisineRollResult cuisine={selectedCuisine} />}

        {isRolling || restaurantsLoading ? (
          <LoadingSpinner message="Finding restaurants..." />
        ) : restaurantsError ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorEmoji}>{"\ud83d\ude15"}</Text>
            <Text style={styles.errorTitle}>Something went wrong</Text>
            <Text style={styles.errorText}>{restaurantsError}</Text>
            <Pressable onPress={handleRetry} style={styles.retryButton}>
              <Text style={styles.retryEmoji}>{"\ud83c\udfb2"}</Text>
              <Text style={styles.retryText}>Try Again</Text>
            </Pressable>
          </View>
        ) : noResultsAnywhere ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorEmoji}>{"\ud83d\udd0d"}</Text>
            <Text style={styles.errorTitle}>No restaurants nearby</Text>
            <Text style={styles.errorText}>
              None of your preferred cuisines have restaurants in this area. Try a larger radius or update your preferences.
            </Text>
            <Pressable onPress={() => router.push("/(onboarding)/cuisines")} style={styles.retryButton}>
              <Text style={styles.retryText}>Edit Preferences</Text>
            </Pressable>
          </View>
        ) : (
          <RestaurantList
            restaurants={restaurants}
            onPressRestaurant={handleRestaurantPress}
            loading={restaurantsLoading}
            userLat={activeLocation?.lat}
            userLng={activeLocation?.lng}
          />
        )}
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchOverlay: {
    position: "absolute",
    left: SPACING.md,
    right: SPACING.md,
    zIndex: 10,
    gap: SPACING.sm,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  searchBarFlex: {
    flex: 1,
  },
  suggestionsAnchor: {
    position: "absolute",
    top: 52,
    left: 0,
    right: 0,
    zIndex: 20,
  },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    ...SHADOWS.md,
  },
  settingsEmoji: {
    fontSize: 20,
  },
  gpsButton: {
    width: 44,
    height: 44,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: COLORS.accent,
    ...SHADOWS.md,
  },
  gpsButtonEmoji: {
    fontSize: 18,
    textAlign: "center",
    lineHeight: 22,
  },
  gpsButtonLabel: {
    fontSize: 9,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.accent,
    textAlign: "center",
    lineHeight: 11,
  },
  radiusRow: {
    flexDirection: "row",
    gap: SPACING.xs,
    paddingHorizontal: SPACING.xs,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    padding: SPACING.sm,
    gap: SPACING.sm,
    ...SHADOWS.sm,
  },
  stepperButton: {
    width: 36,
    height: 36,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperButtonDisabled: {
    backgroundColor: COLORS.backgroundDark,
  },
  stepperButtonText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.textOnPrimary,
    lineHeight: 20,
  },
  stepperValueContainer: {
    flex: 1,
    alignItems: "center",
  },
  stepperValue: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.text,
  },
  fabContainer: {
    position: "absolute",
    alignSelf: "center",
    zIndex: 10,
  },
  fab: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADII.full,
    gap: SPACING.sm,
    ...SHADOWS.lg,
  },
  fabEmoji: {
    fontSize: 24,
  },
  fabText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: "800",
    color: COLORS.textOnPrimary,
  },
  errorContainer: {
    alignItems: "center",
    paddingVertical: SPACING.xxl,
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  errorEmoji: {
    fontSize: 40,
  },
  errorTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: "700",
    color: COLORS.text,
  },
  errorText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  viewResultsContainer: {
    position: "absolute",
    alignSelf: "center",
    zIndex: 10,
  },
  viewResultsButton: {
    backgroundColor: COLORS.surface,
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADII.full,
    ...SHADOWS.md,
  },
  viewResultsText: {
    fontSize: FONT_SIZES.md,
    fontWeight: "700",
    color: COLORS.text,
  },
  rollAgainOverlay: {
    position: "absolute",
    alignSelf: "center",
    zIndex: 20,
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.secondary,
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADII.full,
    gap: SPACING.xs,
    ...SHADOWS.sm,
  },
  retryEmoji: {
    fontSize: 18,
  },
  retryText: {
    fontSize: FONT_SIZES.md,
    fontWeight: "700",
    color: COLORS.text,
  },
});
