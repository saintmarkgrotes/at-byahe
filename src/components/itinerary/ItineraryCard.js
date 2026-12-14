import { fonts, rem } from '../../constants/typography';
import { Pressable, View, StyleSheet } from 'react-native';
import { Check } from 'lucide-react-native';
import colors from '../../constants/colors';
import { ActionButton, AppText, Card } from '../common';

const CIRCLE = 24;

// "4:00 AM" -> ["4:00", "AM"] so the clock and the AM/PM can be stacked
const splitTime = (label = '') => {
  const [clock, meridiem] = label.trim().split(/\s+/);
  return [clock, meridiem];
};

// One card per day. Every activity is a row: time on the left, a circle, then the title.
// Circles are joined by short connector lines. A single Edit / Delete pair applies to the whole day.
export default function ItineraryCard({ entries, onToggleActivity, onDelete, onEdit }) {
  // The time is shown on the first activity of each plan only
  const rows = entries.flatMap((entry) =>
    entry.activities.map((activity, index) => ({ entry, activity, showTime: index === 0 }))
  );
  return (
    <Card style={styles.card}>
      {rows.map(({ entry, activity, showTime }, index) => {
        const [clock, meridiem] = splitTime(entry.time);
        const isLast = index === rows.length - 1;
        return (
          <View key={activity.id ?? 'default-activity'} style={styles.row}>
            <View style={styles.timeColumn}>
              {showTime ? (
                <>
                  <AppText style={styles.clock}>{clock}</AppText>
                  {meridiem ? <AppText style={styles.meridiem}>{meridiem}</AppText> : null}
                </>
              ) : null}
            </View>

            <Pressable
              onPress={() => onToggleActivity(entry.id, activity.id)}
              accessibilityRole="checkbox"
              accessibilityState={{
                checked: activity.done,
              }}
              accessibilityLabel={`${entry.time} ${activity.title}`}
              style={styles.activity}
            >
              <View style={styles.circleColumn}>
                <View style={[styles.circle, activity.done && styles.circleDone]}>
                  {activity.done ? <Check size={14} color="#FFFFFF" strokeWidth={3} /> : null}
                </View>
                {!isLast ? <View style={styles.connector} /> : null}
              </View>

              <AppText style={[styles.activityLabel, activity.done && styles.completedLabel]}>
                {activity.title}
              </AppText>
            </Pressable>
          </View>
        );
      })}

      <View style={styles.actions}>
        <ActionButton action="edit" size="sm" onPress={onEdit} accessibilityLabel="Edit day" />
        {onDelete ? (
          <ActionButton action="delete" size="sm" onPress={onDelete} accessibilityLabel="Delete day" />
        ) : null}
      </View>
    </Card>
  );
}
const styles = StyleSheet.create({
  card: {
    marginTop: rem(0.75),
    padding: rem(1.25),
  },
  row: {
    flexDirection: 'row',
    minHeight: rem(3.5),
  },
  timeColumn: {
    width: rem(4.25),
    alignItems: 'flex-end',
    paddingRight: rem(0.75),
  },
  clock: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: CIRCLE,
    color: colors.ink,
  },
  meridiem: {
    marginTop: -2,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 16,
    color: colors.muted,
  },
  activity: {
    flex: 1,
    flexDirection: 'row',
  },
  circleColumn: {
    width: CIRCLE,
    alignItems: 'center',
  },
  circle: {
    height: CIRCLE,
    width: CIRCLE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9999,
    borderWidth: 2,
    borderColor: colors.brand[500],
    backgroundColor: '#FFFFFF',
  },
  circleDone: {
    backgroundColor: colors.brand[500],
  },
  connector: {
    flex: 1,
    width: 2,
    marginVertical: 4,
    borderRadius: 1,
    backgroundColor: '#D1D5DB',
  },
  activityLabel: {
    flex: 1,
    marginLeft: rem(0.75),
    fontFamily: fonts.medium,
    fontSize: 17,
    lineHeight: CIRCLE,
    color: colors.ink,
  },
  completedLabel: {
    color: colors.muted,
    textDecorationLine: 'line-through',
  },
  actions: {
    marginTop: rem(1),
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: rem(0.75),
  },
});
