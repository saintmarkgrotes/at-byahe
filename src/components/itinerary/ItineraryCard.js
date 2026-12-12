import { fonts, rem } from '../../constants/typography';
import { Pressable, View, StyleSheet } from 'react-native';
import { MapPin } from 'lucide-react-native';
import colors from '../../constants/colors';
import { ActionButton, AppText, Card } from '../common';

// One time block: time + location on top, the activity timeline, then Edit / Delete
export default function ItineraryCard({ entry, onToggleActivity, onDelete, onEdit }) {
  return (
    <View>
      <Card style={styles.card}>
        <View style={styles.header}>
          <AppText style={styles.time}>{entry.time}</AppText>

          <View style={styles.locationBadge}>
            <MapPin size={14} color={colors.brand[600]} strokeWidth={1.75} />
            <AppText style={styles.locationLabel} numberOfLines={1}>
              {entry.location}
            </AppText>
          </View>
        </View>

        {/* Timeline: a soft strip and a thin line sit behind the dots */}
        <View style={styles.timeline}>
          <View style={styles.timelineTrack} />
          <View style={styles.timelineLine} />

          {entry.activities.map((activity) => (
            <Pressable
              key={activity.id}
              onPress={() => onToggleActivity(entry.id, activity.id)}
              accessibilityRole="checkbox"
              accessibilityState={{
                checked: activity.done,
              }}
              style={styles.activity}
            >
              <View style={styles.dotColumn}>
                {activity.done ? (
                  <View style={styles.completedDot} />
                ) : (
                  <View style={styles.pendingDot} />
                )}
              </View>

              <AppText style={[styles.activityLabel, activity.done && styles.completedLabel]}>
                {activity.title}
              </AppText>
            </Pressable>
          ))}
        </View>
      </Card>

      <View style={styles.actions}>
        <ActionButton action="edit" onPress={onEdit} accessibilityLabel="Edit plan" />
        <ActionButton action="delete" onPress={onDelete} accessibilityLabel="Delete plan" />
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    marginTop: rem(0.75),
    padding: rem(1.25),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: rem(0.75),
  },
  time: {
    fontFamily: fonts.semibold,
    fontSize: rem(1.125),
    lineHeight: rem(1.75),
    color: colors.brand[600],
  },
  locationBadge: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: rem(0.375),
    borderRadius: rem(0.5),
    backgroundColor: colors.brand[100],
    paddingHorizontal: rem(0.625),
    paddingVertical: rem(0.375),
  },
  locationLabel: {
    flexShrink: 1,
    fontSize: rem(0.75),
    lineHeight: rem(1),
    color: colors.brand[700],
  },
  timeline: {
    position: 'relative',
    marginLeft: rem(2),
    marginTop: rem(1),
  },
  timelineTrack: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    top: 0,
    width: rem(1.25),
    borderRadius: 9999,
    backgroundColor: 'rgba(221, 247, 234, 0.5)',
  },
  timelineLine: {
    position: 'absolute',
    bottom: rem(1.25),
    left: 9.5,
    top: rem(1.25),
    width: 1,
    backgroundColor: colors.brand[200],
  },
  activity: {
    flexDirection: 'row',
    alignItems: 'center',
    height: rem(2.5),
  },
  dotColumn: {
    width: rem(1.25),
    alignItems: 'center',
  },
  completedDot: {
    height: rem(1),
    width: rem(1),
    borderRadius: 9999,
    backgroundColor: colors.brand[500],
  },
  pendingDot: {
    height: rem(1),
    width: rem(1),
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: colors.brand[500],
    backgroundColor: '#FFFFFF',
  },
  activityLabel: {
    marginLeft: rem(1),
    flexShrink: 1,
    fontFamily: fonts.medium,
    fontSize: 17,
    lineHeight: undefined,
  },
  completedLabel: {
    color: colors.brand[600],
    textDecorationLine: 'line-through',
  },
  actions: {
    marginTop: rem(0.75),
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: rem(0.75),
  },
});
