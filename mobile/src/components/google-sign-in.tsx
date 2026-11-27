import { useEffect, useState, type ComponentType } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { colors, fonts } from '@/constants/theme';

const clientIds = {
  web: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  ios: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  android: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
};

interface GoogleProviderProps {
  clientId: string;
}

export function GoogleSignIn() {
  const clientId = Platform.select({
    ios: clientIds.ios,
    android: clientIds.android,
    default: clientIds.web,
  });
  const [Provider, setProvider] =
    useState<ComponentType<GoogleProviderProps> | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    if (!clientId) return;

    let active = true;
    import('./google-sign-in-provider')
      .then(({ GoogleSignInProvider }) => {
        if (active) setProvider(() => GoogleSignInProvider);
      })
      .catch(() => {
        if (active) setUnavailable(true);
      });

    return () => {
      active = false;
    };
  }, [clientId]);

  if (!clientId) return null;
  if (Provider) return <Provider clientId={clientId} />;
  if (unavailable) {
    return (
      <Text style={styles.error} accessibilityLiveRegion="polite">
        Google sign-in is unavailable in this Expo Go runtime. You can still sign in
        with your email and password.
      </Text>
    );
  }

  return (
    <View style={styles.loading} accessibilityLabel="Loading Google sign-in">
      <ActivityIndicator color={colors.teal} />
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.coral,
    textAlign: 'center',
  },
});
