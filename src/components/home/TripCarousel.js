import { useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useReducedMotion } from 'react-native-reanimated';
import colors from '../../constants/colors';
import { SCREEN_PADDING } from '../../constants/layout';
import TripCard from './TripCard';

const GAP = 12;
const BOTTOM_PADDING = 16;
const EDGE_FADE = ['#FFFFFF', 'rgba(255, 255, 255, 0)'];

// Center upcoming cards with a peek at their neighbors to invite horizontal swiping.
export default function TripCarousel({ trips, onTripPress, previewAdjacent = false }) {
  const { width } = useWindowDimensions();
  const showPreview = previewAdjacent && trips.length > 1;
  const cardWidth = showPreview ? width * 0.78 : width - SCREEN_PADDING * 2;
  const sidePadding = (width - cardWidth) / 2;

  if (trips.length === 0) return null;
  if (trips.length === 1) {
    return (
      <View style={styles.singleCard}>
        <TripCard trip={trips[0]} width={cardWidth} onPress={() => onTripPress?.(trips[0])} />
      </View>
    );
  }

  return (
    <ScrollableTrips
      key={cardWidth}
      trips={trips}
      cardWidth={cardWidth}
      sidePadding={sidePadding}
      showPreview={showPreview}
      onTripPress={onTripPress}
    />
  );
}

function ScrollableTrips({ trips, cardWidth, sidePadding, showPreview, onTripPress }) {
  const list = useRef(null);
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const interval = cardWidth + GAP;
  const lastIndex = trips.length - 1;
  const visibleIndex = Math.min(activeIndex, lastIndex);

  // Read the nearest snap position so swipes and arrow presses share the same position.
  const handleScroll = ({ nativeEvent }) => {
    const index = Math.round(nativeEvent.contentOffset.x / interval);
    setActiveIndex(Math.max(0, Math.min(index, lastIndex)));
  };
  const move = (direction) => {
    const target = visibleIndex + direction;
    if (target < 0 || target > lastIndex) return;
    list.current?.scrollToOffset({ offset: target * interval, animated: !reduceMotion });
  };

  return (
    <View>
      <FlatList
        ref={list}
        horizontal
        data={trips}
        keyExtractor={(trip) => trip.id}
        showsHorizontalScrollIndicator={false}
        snapToInterval={interval}
        snapToAlignment="start"
        decelerationRate="fast"
        disableIntervalMomentum
        onScroll={showPreview ? handleScroll : undefined}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingHorizontal: sidePadding, paddingBottom: BOTTOM_PADDING }}
        ItemSeparatorComponent={() => <View style={styles.cardGap} />}
        renderItem={({ item }) => (
          <TripCard
            trip={item}
            width={cardWidth}
            compact={showPreview}
            onPress={() => onTripPress?.(item)}
          />
        )}
      />
      {showPreview && (
        <>
          <CarouselArrow previous fadeWidth={sidePadding + 8} disabled={visibleIndex === 0} onPress={() => move(-1)} />
          <CarouselArrow fadeWidth={sidePadding + 8} disabled={visibleIndex === lastIndex} onPress={() => move(1)} />
        </>
      )}
    </View>
  );
}

function CarouselArrow({ previous = false, fadeWidth, disabled, onPress }) {
  const Icon = previous ? ChevronLeft : ChevronRight;
  return (
    <View pointerEvents="box-none" style={[styles.edge, previous ? styles.left : styles.right]}>
      <LinearGradient
        pointerEvents="none"
        colors={EDGE_FADE}
        start={{ x: previous ? 0 : 1, y: 0.5 }}
        end={{ x: previous ? 1 : 0, y: 0.5 }}
        style={[styles.fade, { width: fadeWidth }, previous ? styles.left : styles.right]}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={previous ? 'Previous upcoming trip' : 'Next upcoming trip'}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        style={({ pressed, hovered, focused }) => [
          styles.arrow,
          disabled && styles.arrowDisabled,
          !disabled && (pressed || hovered) && styles.arrowActive,
          focused && styles.arrowFocused,
        ]}
      >
        <Icon size={24} color={disabled ? colors.muted : colors.brand[700]} aria-hidden />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  singleCard: { paddingHorizontal: SCREEN_PADDING, paddingBottom: BOTTOM_PADDING },
  cardGap: { width: GAP },
  edge: { position: 'absolute', top: 0, bottom: BOTTOM_PADDING, justifyContent: 'center', zIndex: 1 },
  left: { left: 0 },
  right: { right: 0 },
  fade: { position: 'absolute', top: 0, bottom: 0 },
  arrow: {
    width: 48,
    height: 48,
    marginHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.brand[200],
    backgroundColor: '#FFFFFF',
  },
  arrowDisabled: { borderColor: '#E3EAE6', backgroundColor: '#F7F9F8' },
  arrowActive: { backgroundColor: colors.brand[100] },
  arrowFocused: { outlineColor: colors.brand[700], outlineStyle: 'solid', outlineWidth: 2 },
});
