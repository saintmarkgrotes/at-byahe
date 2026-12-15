import { Pressable, StyleSheet, View } from "react-native";
import { Check, Luggage } from "lucide-react-native";
import { fonts, rem } from "../../constants/typography";
import colors from "../../constants/colors";
import AppText from "./AppText";
import { formatDateLabel, formatRange, parseDate } from "../../utils/date";

function tripDates(trip) {
  const start = parseDate(trip.startDate);
  const end = parseDate(trip.endDate);
  return start.getFullYear() === end.getFullYear()
    ? `${formatRange(trip.startDate, trip.endDate)}, ${end.getFullYear()}`
    : `${formatDateLabel(start)} – ${formatDateLabel(end)}`;
}

export default function TripSelectorCard({ trip, selected, single, width, onPress }) {
  const dates = tripDates(trip);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${trip.destination}, ${dates}`}
      accessibilityHint={
        selected ? "Current trip" : "Switch to this trip"
      }
      accessibilityState={{ selected }}
      onPress={() => {
        if (!selected) onPress();
      }}
      style={({ pressed }) => [
        styles.trip,
        { width },
        single && styles.singleTrip,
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
}

const styles = StyleSheet.create({
  trip: {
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
    backgroundColor: colors.brand[600],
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
