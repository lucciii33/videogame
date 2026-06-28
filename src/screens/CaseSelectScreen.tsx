import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {gameService, CaseSummary} from '../api/gameService';
import {useGame} from '../context/GameContext';
import {colors, font, radius, space} from '../theme';

export default function CaseSelectScreen({navigation}: any) {
  const [cases, setCases] = useState<CaseSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const {startCase, loading: starting} = useGame();

  useEffect(() => {
    gameService
      .listCases()
      .then(setCases)
      .catch(e =>
        Alert.alert(
          'No se pudo conectar',
          `Asegúrate que el backend esté corriendo.\n\n${e?.message || e}`,
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  const onSelect = async (c: CaseSummary) => {
    try {
      await startCase(c.id);
      navigation.replace('CaseHub');
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'No se pudo iniciar el caso');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.subtitle}>Investigación</Text>
        <Text style={styles.title}>Casos abiertos</Text>
      </View>
      {loading ? (
        <ActivityIndicator color={colors.gold} style={{marginTop: 40}} />
      ) : (
        <FlatList
          data={cases}
          keyExtractor={c => c.id}
          contentContainerStyle={styles.list}
          renderItem={({item}) => (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.85}
              disabled={starting}
              onPress={() => onSelect(item)}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.diff}>{item.difficulty.toUpperCase()}</Text>
                <Text style={styles.diff}>{item.suspectsCount} sospechosos</Text>
              </View>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardMeta}>
                Víctima: {item.victim.name} — {item.victim.occupation}
              </Text>
              <Text style={styles.cardSyn} numberOfLines={4}>
                {item.synopsis}
              </Text>
              <View style={styles.cta}>
                <Text style={styles.ctaTxt}>ABRIR EXPEDIENTE →</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.bg},
  header: {paddingHorizontal: space.xl, paddingTop: space.lg, paddingBottom: space.md},
  subtitle: {color: colors.gold, fontSize: font.small, letterSpacing: 2, fontWeight: '600'},
  title: {color: colors.text, fontSize: font.title, fontWeight: '700', marginTop: 4},
  list: {paddingHorizontal: space.lg, paddingBottom: space.xxl},
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space.lg,
    marginBottom: space.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeaderRow: {flexDirection: 'row', justifyContent: 'space-between', marginBottom: space.sm},
  diff: {color: colors.gold, fontSize: font.tiny, letterSpacing: 1.5, fontWeight: '600'},
  cardTitle: {color: colors.text, fontSize: font.heading, fontWeight: '700', marginBottom: 4},
  cardMeta: {color: colors.textMuted, fontSize: font.small, marginBottom: space.sm},
  cardSyn: {color: colors.text, fontSize: font.body, lineHeight: 21, opacity: 0.85},
  cta: {marginTop: space.md, alignSelf: 'flex-start'},
  ctaTxt: {color: colors.accent, fontSize: font.small, fontWeight: '700', letterSpacing: 1},
});
