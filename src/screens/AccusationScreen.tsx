import React, {useEffect, useState} from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useGame} from '../context/GameContext';
import {AccuseResponse} from '../api/gameService';
import {markCaseSolved} from '../game/levels';
import {colors, font, radius, space} from '../theme';

export default function AccusationScreen({navigation}: any) {
  const {session, accuse, reset} = useGame();
  const [selected, setSelected] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<AccuseResponse | null>(null);

  // Al resolver correctamente, guarda el caso como resuelto (desbloquea niveles).
  useEffect(() => {
    if (result?.correct && session?.case?.id) {
      markCaseSolved(session.case.id);
    }
  }, [result, session?.case?.id]);

  if (!session) return null;

  const evidence = session.evidence;
  const canAccuse = evidence?.canAccuse === true;
  const evidenceLine = evidence
    ? `${evidence.discoveredKeyClues}/${evidence.requiredKeyClues} pruebas clave reunidas`
    : `${session.discoveredClueIds.length} pistas descubiertas`;

  const confirmAndAccuse = () => {
    if (!selected) return;
    if (!canAccuse) {
      Alert.alert(
        'Faltan pruebas',
        'Todavía no tienes evidencia clave suficiente para hacer una acusación justa.',
      );
      return;
    }
    const suspect = session.case.suspects.find(s => s.id === selected);
    Alert.alert(
      '¿Acusación final?',
      `Vas a acusar formalmente a ${suspect?.name}. Solo tienes UNA oportunidad. ¿Estás seguro?`,
      [
        {text: 'Cancelar', style: 'cancel'},
        {
          text: 'Acusar',
          style: 'destructive',
          onPress: async () => {
            setSubmitting(true);
            try {
              const res = await accuse(selected);
              setResult(res);
            } catch (e: any) {
              Alert.alert('Error', e?.message || 'No se pudo acusar');
            } finally {
              setSubmitting(false);
            }
          },
        },
      ],
    );
  };

  if (result) {
    return (
      <SafeAreaView style={styles.safe} testID="verdict-screen">
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text
            testID={result.correct ? 'verdict-win' : 'verdict-lose'}
            style={[styles.outcome, result.correct ? styles.win : styles.lose]}>
            {result.correct ? 'CASO RESUELTO' : 'TE EQUIVOCASTE'}
          </Text>
          <Text style={styles.accusedLine}>
            {result.correct
              ? `${result.accusedSuspect.name} era el asesino.`
              : `Acusaste a ${result.accusedSuspect.name}, pero el asesino era ${result.killer.name}.`}
          </Text>

          <View style={styles.solBox} testID="verdict-solution">
            <Text style={styles.solLabel}>SOLUCIÓN</Text>
            <Text style={styles.solSummary}>{result.solution.summary}</Text>
            <Text style={styles.solHeader}>Motivo</Text>
            <Text style={styles.solText}>{result.solution.motive}</Text>
            <Text style={styles.solHeader}>Medio</Text>
            <Text style={styles.solText}>{result.solution.means}</Text>
            <Text style={styles.solHeader}>Oportunidad</Text>
            <Text style={styles.solText}>{result.solution.opportunity}</Text>
          </View>

          <TouchableOpacity
            testID="verdict-back"
            style={styles.backBtn}
            onPress={() => {
              reset();
              navigation.reset({index: 0, routes: [{name: 'CaseSelect'}]});
            }}>
            <Text style={styles.backTxt}>VOLVER A CASOS</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} testID="accusation-screen">
      <ScrollView contentContainerStyle={styles.scroll}>
        <TouchableOpacity
          testID="accusation-back"
          onPress={() => navigation.goBack()}
          style={{marginBottom: space.md}}>
          <Text style={styles.backLink}>← Hub</Text>
        </TouchableOpacity>
        <Text style={styles.kicker}>ACUSACIÓN FORMAL</Text>
        <Text style={styles.title}>¿Quién mató a {session.case.victim.name}?</Text>
        <View style={styles.warnCard}>
          <Text style={styles.warn}>
            ⚠ Tienes UN solo intento. Asegúrate de tener pruebas suficientes antes de acusar.
          </Text>
          <Text style={styles.cluesCount}>
            {evidenceLine}.
          </Text>
          {!canAccuse && (
            <Text style={styles.lockedTxt}>
              La acusación se desbloquea cuando completes la evidencia mínima.
            </Text>
          )}
        </View>

        {session.case.suspects.map((s, i) => (
          <TouchableOpacity
            key={s.id}
            testID={`accuse-suspect-${i}`}
            style={[styles.suspectRow, selected === s.id && styles.suspectRowSel]}
            onPress={() => setSelected(s.id)}>
            <View style={{flex: 1}}>
              <Text style={styles.suspectName}>{s.name}</Text>
              <Text style={styles.suspectRole}>{s.displayRole}</Text>
            </View>
            <View
              style={[styles.radio, selected === s.id && styles.radioSel]}>
              {selected === s.id && <View style={styles.radioDot} />}
            </View>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={[
            styles.confirmBtn,
            (!selected || submitting || !canAccuse) && styles.confirmDisabled,
          ]}
          testID="accuse-confirm"
          disabled={!selected || submitting || !canAccuse}
          onPress={confirmAndAccuse}>
          <Text style={styles.confirmTxt}>
            {submitting
              ? 'ENVIANDO...'
              : canAccuse
                ? 'ACUSAR FORMALMENTE'
                : 'FALTAN PRUEBAS'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.bg},
  scroll: {padding: space.lg, paddingBottom: space.xxl},
  backLink: {color: colors.gold, fontSize: font.body, fontWeight: '600'},
  kicker: {color: colors.accent, fontSize: font.small, letterSpacing: 2, fontWeight: '700'},
  title: {color: colors.text, fontSize: font.heading, fontWeight: '700', marginTop: 4, marginBottom: space.lg},
  warnCard: {
    backgroundColor: colors.bgElevated,
    borderRadius: radius.md,
    padding: space.md,
    marginBottom: space.lg,
    borderLeftWidth: 2,
    borderLeftColor: colors.accent,
  },
  warn: {color: colors.text, fontSize: font.small, lineHeight: 20},
  cluesCount: {color: colors.gold, fontSize: font.small, marginTop: space.sm, fontWeight: '600'},
  lockedTxt: {color: colors.textMuted, fontSize: font.small, lineHeight: 19, marginTop: space.sm},
  suspectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: space.lg,
    marginBottom: space.sm,
    borderWidth: 2,
    borderColor: colors.border,
  },
  suspectRowSel: {borderColor: colors.accent, backgroundColor: colors.bgElevated},
  suspectName: {color: colors.text, fontSize: font.subheading, fontWeight: '700'},
  suspectRole: {color: colors.textMuted, fontSize: font.small, marginTop: 2},
  radio: {
    width: 24, height: 24, borderRadius: 12,
    borderWidth: 2, borderColor: colors.textMuted,
    alignItems: 'center', justifyContent: 'center',
  },
  radioSel: {borderColor: colors.accent},
  radioDot: {width: 12, height: 12, borderRadius: 6, backgroundColor: colors.accent},
  confirmBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.lg,
    padding: space.lg,
    marginTop: space.xl,
    alignItems: 'center',
  },
  confirmDisabled: {opacity: 0.4},
  confirmTxt: {color: '#fff', fontSize: font.subheading, fontWeight: '700', letterSpacing: 1.5},
  outcome: {fontSize: 36, fontWeight: '800', letterSpacing: 2, textAlign: 'center', marginTop: space.xl},
  win: {color: colors.success},
  lose: {color: colors.accent},
  accusedLine: {color: colors.text, fontSize: font.subheading, textAlign: 'center', marginTop: space.md, lineHeight: 24},
  solBox: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space.lg,
    marginTop: space.xl,
    borderLeftWidth: 3,
    borderLeftColor: colors.gold,
  },
  solLabel: {color: colors.gold, fontSize: font.tiny, letterSpacing: 2, fontWeight: '700'},
  solSummary: {color: colors.text, fontSize: font.body, fontWeight: '600', lineHeight: 22, marginTop: 6},
  solHeader: {color: colors.gold, fontSize: font.small, fontWeight: '700', marginTop: space.md},
  solText: {color: colors.text, fontSize: font.small, lineHeight: 20, marginTop: 4, opacity: 0.9},
  backBtn: {
    backgroundColor: colors.bgElevated,
    borderRadius: radius.lg,
    padding: space.lg,
    marginTop: space.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  backTxt: {color: colors.gold, fontSize: font.body, fontWeight: '700', letterSpacing: 1.5},
});
