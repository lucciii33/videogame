import React, {useState} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAuth} from '../context/AuthContext';
import {colors, font, radius, space} from '../theme';

const slides = [
  {
    kicker: 'INVESTIGA',
    title: 'Explora la escena',
    body: 'Entra en cada lugar, toca objetos importantes y reúne pistas confirmadas.',
  },
  {
    kicker: 'INTERROGA',
    title: 'Presiona a los sospechosos',
    body: 'Pregunta libremente. Cada sospechoso sabe cosas distintas y también oculta secretos.',
  },
  {
    kicker: 'DEDUCE',
    title: 'No toda pista prueba al asesino',
    body: 'Algunas pistas son señuelos. El medidor de evidencia clave te dice si ya tienes base suficiente.',
  },
  {
    kicker: 'ACUSA',
    title: 'Una oportunidad',
    body: 'Cuando tengas pruebas clave suficientes, acusa. Si fallas, el caso queda perdido.',
  },
];

export default function OnboardingScreen() {
  const [index, setIndex] = useState(0);
  const {completeOnboarding} = useAuth();
  const slide = slides[index];
  const isLast = index === slides.length - 1;

  const onNext = () => {
    if (isLast) completeOnboarding();
    else setIndex(prev => prev + 1);
  };

  return (
    <SafeAreaView style={styles.safe} testID="onboarding-screen">
      <View style={styles.wrap}>
        <View style={styles.dots}>
          {slides.map((_, i) => (
            <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>

        <View style={styles.body}>
          <Text style={styles.kicker}>{slide.kicker}</Text>
          <Text style={styles.title} testID="onboarding-title">
            {slide.title}
          </Text>
          <Text style={styles.copy}>{slide.body}</Text>
        </View>

        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={onNext}
          testID="onboarding-cta">
          <Text style={styles.primaryTxt}>{isLast ? 'EMPEZAR' : 'SIGUIENTE'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.bg},
  wrap: {flex: 1, padding: space.xl, justifyContent: 'space-between'},
  dots: {flexDirection: 'row', gap: 8, justifyContent: 'center', marginTop: space.lg},
  dot: {width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border},
  dotActive: {backgroundColor: colors.gold, width: 24},
  body: {flex: 1, justifyContent: 'center'},
  kicker: {color: colors.accent, fontSize: font.small, letterSpacing: 2, fontWeight: '800'},
  title: {color: colors.text, fontSize: 34, fontWeight: '800', marginTop: space.sm},
  copy: {color: colors.textMuted, fontSize: font.body, lineHeight: 24, marginTop: space.md},
  primaryBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    padding: space.lg,
    alignItems: 'center',
  },
  primaryTxt: {color: '#fff', fontSize: font.body, fontWeight: '800', letterSpacing: 1.5},
});
