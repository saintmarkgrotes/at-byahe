import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { fonts, rem } from "../../constants/typography";
import colors from "../../constants/colors";
import { SCREEN_PADDING } from "../../constants/layout";
import { useTrips } from "../../context/TripsContext";
import AppText from "./AppText";
import CarouselArrow from "./CarouselArrow";
import TripSelectorCard from "./TripSelectorCard";

const CARD_WIDTH = rem(13);
const CARD_GAP = rem(0.625);
const ARROW_INSET = 44;

export default function TripSelector({ showArrows = false }) {
  const { trips: allTrips, selectedTrip, selectTrip } = useTrips();
  const trips = useMemo(
    () => allTrips.filter((trip) => trip.status !== "completed"),
    [allTrips],
  );
  const scrollRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [canGoPrevious, setCanGoPrevious] = useState(false);
  const [canGoNext, setCanGoNext] = useState(false);
  const showControls = showArrows && trips.length > 1;
  const inset = showControls ? ARROW_INSET : SCREEN_PADDING;
  const viewport = useRef({
    width: 0,
    contentWidth: 0,
    x: 0,
    initialized: false,
  });
  const selectedIndex = trips.findIndex((trip) => trip.id === selectedTrip?.id);
  const revealSelected = useCallback(() => {
    const view = viewport.current;
    if (!view.width || !view.contentWidth || selectedIndex < 0) return;

    const left = inset + selectedIndex * (CARD_WIDTH + CARD_GAP);
    const right = left + CARD_WIDTH;
    let target = view.x;
    if (left < view.x + inset) {
      target = left - inset;
    } else if (right > view.x + view.width - inset) {
      target = right - view.width + inset;
    }
    target = Math.max(0, Math.min(target, view.contentWidth - view.width));
    if (Math.abs(target - view.x) > 1) {
      scrollRef.current?.scrollTo({ x: target, animated: view.initialized });
    }
    view.initialized = true;
  }, [inset, selectedIndex]);

  const updateArrows = () => {
    if (!showControls) return;
    const { x, width, contentWidth } = viewport.current;
    setCanGoPrevious(x > 1);
    setCanGoNext(width > 0 && x < contentWidth - width - 1);
  };
  // Move the visible row one card without changing the selected packing list.
  const scrollByCard = (direction) => {
    const { x, width, contentWidth } = viewport.current;
    const target = Math.max(0, Math.min(x + direction * (CARD_WIDTH + CARD_GAP), contentWidth - width));
    scrollRef.current?.scrollTo({ x: target, animated: !reduceMotion });
  };

  useEffect(() => {
    revealSelected();
  }, [revealSelected]);

  if (!trips.length) return null;

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View style={styles.heading}>
          <AppText style={styles.headingLabel}>Upcoming trips</AppText>
          <View style={styles.count}>
            <AppText style={styles.countLabel}>{trips.length}</AppText>
          </View>
        </View>
        {trips.length > 1 ? (
          <AppText style={styles.hint}>Tap to switch</AppText>
        ) : null}
      </View>
      <View style={styles.scroll}>
        <ScrollView
          ref={scrollRef}
          horizontal
          directionalLockEnabled
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={16}
          onScroll={(event) => {
            viewport.current.x = event.nativeEvent.contentOffset.x;
            updateArrows();
          }}
          onLayout={(event) => {
            viewport.current.width = event.nativeEvent.layout.width;
            revealSelected();
            updateArrows();
          }}
          onContentSizeChange={(width) => {
            viewport.current.contentWidth = width;
            if (!viewport.current.initialized) revealSelected();
            updateArrows();
          }}
          contentContainerStyle={[styles.content, showControls && styles.contentWithArrows]}
        >
          {trips.map((trip) => (
            <TripSelectorCard
              key={trip.id}
              trip={trip}
              selected={trip.id === selectedTrip?.id}
              single={trips.length === 1}
              width={CARD_WIDTH}
              onPress={() => selectTrip(trip.id)}
            />
          ))}
        </ScrollView>
        {showControls && (
          <>
            <CarouselArrow
              previous
              fadeWidth={ARROW_INSET + 16}
              disabled={!canGoPrevious}
              onPress={() => scrollByCard(-1)}
            />
            <CarouselArrow
              fadeWidth={ARROW_INSET + 16}
              disabled={!canGoNext}
              onPress={() => scrollByCard(1)}
            />
          </>
        )}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  section: {
    marginVertical: rem(1),
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: rem(0.5),
    marginBottom: rem(0.625),
  },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    gap: rem(0.5),
  },
  headingLabel: {
    fontFamily: fonts.semibold,
    fontSize: rem(1.5),
    lineHeight: rem(2),
    includeFontPadding: false,
    color: colors.brand[600],
  },
  count: {
    borderRadius: 999,
    backgroundColor: colors.brand[100],
    paddingHorizontal: rem(0.5),
    minWidth: 24,
    minHeight: rem(1.5),
    alignItems: "center",
    justifyContent: "center",
  },
  countLabel: {
    fontFamily: fonts.semibold,
    fontSize: rem(0.9),
    lineHeight: rem(1.25),
    includeFontPadding: false,
    textAlign: "center",
    color: colors.brand[700],
  },
  hint: {
    fontSize: rem(0.75),
    color: colors.brand[700],
  },
  content: {
    flexGrow: 1,
    gap: CARD_GAP,
    paddingVertical: 2,
    paddingHorizontal: SCREEN_PADDING,
  },
  scroll: {
    marginHorizontal: -SCREEN_PADDING,
  },
  contentWithArrows: { paddingHorizontal: ARROW_INSET },
});
