import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Check, Luggage } from "lucide-react-native";
import { fonts, rem } from "../../constants/typography";
import colors from "../../constants/colors";
import { SCREEN_PADDING } from "../../constants/layout";
import { useTrips } from "../../context/TripsContext";
import AppText from "./AppText";
import { formatDateLabel, formatRange, parseDate } from "../../utils/date";

const CARD_WIDTH = rem(13);
const CARD_GAP = rem(0.625);

function tripDates(trip) {
  const start = parseDate(trip.startDate);
  const end = parseDate(trip.endDate);
  return start.getFullYear() === end.getFullYear()
    ? `${formatRange(trip.startDate, trip.endDate)}, ${end.getFullYear()}`
    : `${formatDateLabel(start)} – ${formatDateLabel(end)}`;
}

export default function TripSelector() {
  const { trips, selectedTrip, selectTrip } = useTrips();
  if (!trips.length) return null;

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View style={styles.heading}>
          <AppText style={styles.headingLabel}>Your trips</AppText>
          <View style={styles.count}>
            <AppText style={styles.countLabel}>{trips.length}</AppText>
          </View>
        </View>
        {trips.length > 1 ? (
          <AppText style={styles.hint}>Tap to switch</AppText>
        ) : null}
      </View>
      <ScrollView
        horizontal
        style={styles.scroll}
        directionalLockEnabled
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        {trips.map((trip) => {
          const selected = trip.id === selectedTrip?.id;
          const dates = tripDates(trip);
          return (
            <Pressable
              key={trip.id}
              accessibilityRole="button"
              accessibilityLabel={`${trip.destination}, ${dates}`}
              accessibilityHint={
                selected ? "Current trip" : "Switch to this trip"
              }
              accessibilityState={{ selected }}
              onPress={() => {
                if (!selected) selectTrip(trip.id);
              }}
              style={({ pressed }) => [
                styles.trip,
                trips.length === 1 && styles.singleTrip,
                selected ? styles.tripSelected : styles.tripDefault,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.cardHeader}>
                <View style={[styles.icon, selected && styles.selectedIcon]}>
                  <Luggage
                    size={18}
                    color={selected ? "#FFFFFF" : colors.brand[700]}
                  />
                </View>
                {selected ? (
                  <View style={styles.selection}>
                    <Check size={13} color="#FFFFFF" strokeWidth={2.5} />
                    <AppText style={styles.selectionLabel}>Selected</AppText>
                  </View>
                ) : null}
              </View>
              <AppText
                numberOfLines={2}
                style={[styles.label, selected && styles.selectedLabel]}
              >
                {trip.destination}
              </AppText>
              <View style={styles.dateRow}>
                <AppText style={[styles.date, selected && styles.selectedDate]}>
                  {dates}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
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
    fontSize: rem(0.875),
    color: colors.ink,
  },
  count: {
    borderRadius: 999,
    backgroundColor: colors.brand[100],
    paddingHorizontal: rem(0.5),
    minWidth: 24,
    alignItems: "center",
  },
  countLabel: {
    fontFamily: fonts.semibold,
    fontSize: rem(0.75),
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
  trip: {
    width: CARD_WIDTH,
    borderRadius: rem(1.125),
    borderWidth: 1,
    padding: rem(0.875),
    gap: rem(0.5),
    minHeight: 48,
  },
  singleTrip: {
    flex: 1,
  },
  tripSelected: {
    borderColor: colors.brand[700],
    backgroundColor: colors.brand[700],
  },
  tripDefault: {
    borderColor: colors.brand[200],
    backgroundColor: colors.brand[50],
  },
  pressed: {
    opacity: 0.82,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: rem(0.375),
  },
  icon: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: colors.brand[100],
  },
  selectedIcon: {
    backgroundColor: colors.brand[600],
  },
  selection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  selectionLabel: {
    fontFamily: fonts.semibold,
    fontSize: rem(0.6875),
    lineHeight: rem(1),
    color: "#FFFFFF",
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: rem(1.125),
    lineHeight: rem(1.5),
    color: colors.ink,
  },
  selectedLabel: {
    color: "#FFFFFF",
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: rem(0.375),
  },
  date: {
    flex: 1,
    fontSize: rem(0.75),
    lineHeight: rem(1.125),
    color: colors.brand[700],
  },
  selectedDate: {
    color: colors.brand[100],
  },
});
