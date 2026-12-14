import { fonts, rem } from '../../constants/typography';
import colors from '../../constants/colors';
import { ActivityIndicator, Linking, Platform, StyleSheet, View } from 'react-native';
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  MapPinOff,
  Moon,
  Sun,
} from 'lucide-react-native';
import useCurrentLocation from '../../hooks/useCurrentLocation';
import useWeather from '../../hooks/useWeather';
import { formatTemperature } from '../../utils/weather';
import { AppText, Card } from '../common';

const ICONS = {
  sun: Sun,
  moon: Moon,
  'cloud-sun': CloudSun,
  'cloud-moon': CloudMoon,
  cloud: Cloud,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  snow: CloudSnow,
  storm: CloudLightning,
};

function Message({ icon: Icon = Cloud, text, onPress, style }) {
  return (
    <Card
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={text}
      style={[styles.card, styles.center, style]}
    >
      <Icon size={24} color={colors.inactive} strokeWidth={1.75} />
      <AppText variant="caption" style={styles.message}>
        {text}
      </AppText>
    </Card>
  );
}

// Current conditions where the device is (Open-Meteo, no API key). Tap to retry after an error.
export default function WeatherCard({ style }) {
  const location = useCurrentLocation();
  const weather = useWeather(location.place);

  if (location.status === 'denied') {
    return (
      <Message
        icon={MapPinOff}
        text="Allow location to see weather"
        // Native apps can't re-prompt after a denial, so send people to Settings.
        onPress={Platform.OS === 'web' ? location.retry : () => Linking.openSettings()}
        style={style}
      />
    );
  }
  if (location.status === 'error') {
    return <Message text="Location unavailable. Tap to retry" onPress={location.retry} style={style} />;
  }
  if (location.status === 'loading' || weather.status === 'loading' || weather.status === 'idle') {
    return (
      <Card style={[styles.card, styles.center, style]}>
        <ActivityIndicator color={colors.brand[500]} />
      </Card>
    );
  }
  if (weather.status === 'error') {
    return <Message text="Weather unavailable. Tap to retry" onPress={weather.retry} style={style} />;
  }

  const { data } = weather;
  const Icon = ICONS[data.icon] ?? Cloud;
  const range =
    data.high !== null && data.low !== null
      ? `H ${formatTemperature(data.high)}  L ${formatTemperature(data.low)}`
      : null;
  return (
    <Card
      style={[styles.card, style]}
      accessible
      accessibilityLabel={`Weather in ${data.place}: ${formatTemperature(data.temperature)}, ${data.label}`}
    >
      <View style={styles.row}>
        <Icon size={28} color={colors.brand[500]} strokeWidth={1.75} />
        <AppText style={styles.temperature}>{formatTemperature(data.temperature)}</AppText>
      </View>
      <AppText variant="muted" numberOfLines={1} style={styles.label}>
        {data.label}
      </AppText>
      {range ? <AppText variant="caption">{range}</AppText> : null}
      <AppText variant="caption" numberOfLines={1}>
        {data.place}
      </AppText>
    </Card>
  );
}
const styles = StyleSheet.create({
  card: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: rem(0.75),
    paddingVertical: rem(0.75),
    gap: rem(0.125),
  },
  center: {
    alignItems: 'center',
    gap: rem(0.5),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rem(0.5),
  },
  temperature: {
    fontFamily: fonts.extrabold,
    fontSize: rem(1.75),
    lineHeight: rem(2.25),
    color: colors.ink,
  },
  label: {
    color: colors.ink,
  },
  message: {
    textAlign: 'center',
  },
});