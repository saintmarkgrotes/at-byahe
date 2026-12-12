import { rem } from '../../constants/typography';
import { StyleSheet } from 'react-native';
import AppText from './AppText';
import Card from './Card';
import Pill from './Pill';

// Friendly box shown when a screen has no data yet. The button is optional.
export default function EmptyState({ title, message, actionLabel, onActionPress, style }) {
  return (
    <Card style={[styles.card, style]}>
      <AppText variant="heading" style={styles.title}>
        {title}
      </AppText>
      <AppText variant="muted" style={styles.message}>
        {message}
      </AppText>
      {actionLabel ? (
        <Pill
          label={actionLabel}
          tone="brand"
          size="md"
          onPress={onActionPress}
          style={styles.action}
        />
      ) : null}
    </Card>
  );
}
const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    paddingHorizontal: rem(1.5),
    paddingVertical: rem(2),
  },
  title: {
    textAlign: 'center',
  },
  message: {
    marginTop: rem(0.25),
    textAlign: 'center',
  },
  action: {
    marginTop: rem(1),
    alignSelf: 'center',
  },
});
