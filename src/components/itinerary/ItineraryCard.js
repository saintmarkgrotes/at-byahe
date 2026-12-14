import { fonts, rem } from '../../constants/typography';
import { Pressable, View, StyleSheet } from 'react-native';
import { Check, MapPin } from 'lucide-react-native';
import colors from '../../constants/colors';
import { ActionButton, AppText } from '../common';

// Each stop has one time and location, followed by its activities.
export default function ItineraryCard({ entries, onToggleActivity, onDelete, onEdit }) {
  const activities = entries.flatMap((entry) => entry.activities);
  const completed = activities.filter((activity) => activity.done).length;

  return (
    <View style={styles.body}>
      {entries.map((entry, index) => (
        <View key={entry.id} style={styles.stop}>
          {/* The line connects the times, even when an activity wraps */}
          <View style={styles.timeline} aria-hidden>
            <View style={styles.dot} />
            {index < entries.length - 1 ? <View style={styles.line} /> : null}
          </View>

          <View style={styles.details}>
            <View style={styles.stopHeader}>
              <AppText style={styles.time}>{entry.time}</AppText>
              {entry.location ? (
                <View style={styles.location}>
                  <MapPin size={15} color="#52645B" strokeWidth={1.75} aria-hidden />
                  <AppText style={styles.place}>{entry.location}</AppText>
                </View>
              ) : null}
            </View>

            {entry.activities.map((activity) => (
              <Pressable
                key={activity.id}
                onPress={() => onToggleActivity(entry.id, activity.id)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: activity.done }}
                accessibilityLabel={`${entry.time} ${activity.title}`}
                style={({ pressed }) => [styles.activity, pressed && styles.pressed]}
              >
                <AppText style={[styles.title, activity.done && styles.completed]}>
                  {activity.title}
                </AppText>
                <View style={[styles.circle, activity.done && styles.checked]} aria-hidden>
                  {activity.done ? <Check size={15} color="#FFFFFF" strokeWidth={3} /> : null}
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      ))}

      {/* Progress and actions for the whole day */}
      <View style={styles.footer}>
        <AppText style={styles.count}>
          {completed}/{activities.length} done
        </AppText>
        <View style={styles.actions}>
          <ActionButton action="edit" onPress={onEdit} accessibilityLabel="Edit day" />
          <ActionButton action="delete" onPress={onDelete} accessibilityLabel="Delete day" />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: 16,
    paddingTop: 18,
  },
  stop: {
    flexDirection: 'row',
    gap: 12,
  },
  timeline: {
    alignItems: 'center',
    paddingTop: 5,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.brand[600],
    borderWidth: 3,
    borderColor: colors.brand[200],
  },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: colors.brand[200],
    marginBottom: -5,
  },
  details: {
    flex: 1,
    paddingBottom: 14,
  },
  stopHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    columnGap: 12,
  },
  time: {
    fontFamily: fonts.extrabold,
    fontVariant: ['tabular-nums'],
    color: colors.brand[700],
    fontSize: rem(0.9375),
    lineHeight: 22,
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    gap: 4,
  },
  place: {
    flexShrink: 1,
    color: '#52645B',
    fontSize: rem(0.875),
    lineHeight: 22,
  },
  activity: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    gap: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  pressed: {
    backgroundColor: colors.brand[50],
  },
  title: {
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: rem(1.0625),
    lineHeight: rem(1.5),
  },
  completed: {
    fontFamily: fonts.semibold,
    color: '#586B61',
    textDecorationLine: 'line-through',
  },
  circle: {
    height: 24,
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.brand[600],
  },
  checked: {
    backgroundColor: colors.brand[600],
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#DFEAE4',
  },
  count: {
    fontFamily: fonts.semibold,
    color: '#52645B',
    fontSize: rem(0.875),
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
});
