import React, {createContext, useContext, useEffect, useRef} from 'react';
import {Animated, Easing, StyleProp, StyleSheet, Text, View, ViewStyle} from 'react-native';
import {Fingerprint} from 'lucide-react-native';
import {colors, font, radius, space} from '../theme';

/**
 * Un solo loop de pulso compartido por todos los <Skeleton> de un grupo, así
 * laten sincronizados en vez de cada uno a su ritmo.
 */
const PulseContext = createContext<Animated.Value | null>(null);

function usePulse() {
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(value, {
          toValue: 1,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(value, {
          toValue: 0,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [value]);
  return value;
}

export function SkeletonGroup({children}: {children: React.ReactNode}) {
  const pulse = usePulse();
  return <PulseContext.Provider value={pulse}>{children}</PulseContext.Provider>;
}

/** Bloque gris que late. Va dentro de un <SkeletonGroup>. */
export function Skeleton({
  width = '100%',
  height = 14,
  round,
  style,
}: {
  width?: number | `${number}%`;
  height?: number | `${number}%`;
  round?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const pulse = useContext(PulseContext)!;
  const opacity = pulse.interpolate({inputRange: [0, 1], outputRange: [0.35, 0.8]});
  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius: round && typeof height === 'number' ? height / 2 : radius.sm,
          backgroundColor: colors.cardHover,
          opacity,
        },
        style,
      ]}
    />
  );
}

/** Huella que late con un anillo que se expande, y un texto opcional debajo. */
export function DetectiveLoader({label}: {label?: string}) {
  const pulse = usePulse();
  const scale = pulse.interpolate({inputRange: [0, 1], outputRange: [0.92, 1.06]});
  const ringScale = pulse.interpolate({inputRange: [0, 1], outputRange: [1, 1.6]});
  const ringOpacity = pulse.interpolate({inputRange: [0, 1], outputRange: [0.5, 0]});

  return (
    <View style={styles.center} testID="detective-loader">
      <View style={styles.badgeWrap}>
        <Animated.View
          style={[styles.ring, {opacity: ringOpacity, transform: [{scale: ringScale}]}]}
        />
        <Animated.View style={[styles.badge, {transform: [{scale}]}]}>
          <Fingerprint size={34} color={colors.gold} />
        </Animated.View>
      </View>
      {label && <Text style={styles.label}>{label}</Text>}
    </View>
  );
}

const BADGE = 72;

const styles = StyleSheet.create({
  center: {alignItems: 'center', justifyContent: 'center'},
  badgeWrap: {width: BADGE, height: BADGE, alignItems: 'center', justifyContent: 'center'},
  ring: {
    position: 'absolute',
    width: BADGE,
    height: BADGE,
    borderRadius: BADGE / 2,
    borderWidth: 2,
    borderColor: colors.gold,
  },
  badge: {
    width: BADGE,
    height: BADGE,
    borderRadius: BADGE / 2,
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderColor: colors.goldDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: colors.textMuted,
    fontSize: font.small,
    letterSpacing: 2,
    fontWeight: '700',
    marginTop: space.lg,
  },
});
