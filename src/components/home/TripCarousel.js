import { useRef, useState } from 'react';
import { FlatList, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import CarouselArrow from '../common/CarouselArrow';
import { SCREEN_PADDING } from '../../constants/layout';
import TripCard from './TripCard';

const GAP = 12;
const BOTTOM_PADDING = 16;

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
          <CarouselArrow previous fadeWidth={sidePadding + 8} bottomInset={BOTTOM_PADDING} disabled={visibleIndex === 0} onPress={() => move(-1)} />
          <CarouselArrow fadeWidth={sidePadding + 8} bottomInset={BOTTOM_PADDING} disabled={visibleIndex === lastIndex} onPress={() => move(1)} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  singleCard: { paddingHorizontal: SCREEN_PADDING, paddingBottom: BOTTOM_PADDING },
  cardGap: { width: GAP },
});
