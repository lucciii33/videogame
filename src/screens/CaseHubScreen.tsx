import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useGame} from '../context/GameContext';
import {getCaseVisuals} from '../assets/caseAssets';
import {colors, font, radius, space} from '../theme';

export default function CaseHubScreen({navigation}: any) {
  const {session, reset} = useGame();
  if (!session) {
    return (
      <SafeAreaView style={styles.safe} testID="case-hub-empty">
        <Text style={styles.dim}>No hay caso activo.</Text>
      </SafeAreaView>
    );
  }
  const {case: c, discoveredClues = [], evidence} = session;
  const visuals = getCaseVisuals(c.id);
  const evidenceLabel = evidence
    ? `${evidence.discoveredKeyClues}/${evidence.requiredKeyClues}`
    : `${discoveredClues.length}`;
  const evidenceProgress = evidence
    ? Math.min(1, evidence.discoveredKeyClues / evidence.requiredKeyClues)
    : 0;
  const canAccuse = session.status !== 'active' || evidence?.canAccuse === true;

  return (
    <SafeAreaView style={styles.safe} testID="case-hub-screen">
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.topBar}>
          <TouchableOpacity
            testID="case-hub-back"
            onPress={() => {
              reset();
              navigation.replace('CaseSelect');
            }}>
            <Text style={styles.backLink}>← Casos</Text>
          </TouchableOpacity>
          <Text style={styles.diff}>{c.difficulty.toUpperCase()}</Text>
        </View>

        <Text style={styles.kicker}>EXPEDIENTE</Text>
        <Text style={styles.title}>{c.title}</Text>
        <Text style={styles.location}>
          {c.setting.location} · {c.setting.date}
        </Text>

        <View style={styles.victimCard}>
          <View style={styles.victimHeader}>
            {visuals?.victimPortrait && (
              <Image source={visuals.victimPortrait} style={styles.victimPortrait} />
            )}
            <View style={{flex: 1}}>
              <Text style={styles.sectionLbl}>VÍCTIMA</Text>
              <Text style={styles.victimName}>{c.victim.name}</Text>
              <Text style={styles.victimMeta}>
                {c.victim.age} años · {c.victim.occupation}
              </Text>
            </View>
          </View>
          <Text style={styles.victimLine}>{c.victim.description}</Text>
          <View style={styles.divider} />
          <Text style={styles.victimDetail}>
            <Text style={styles.lbl}>Causa: </Text>
            {c.victim.causeOfDeath}
          </Text>
          {c.victim.dateOfDeath && (
            <Text style={styles.victimDetail}>
              <Text style={styles.lbl}>Día: </Text>
              {c.victim.dateOfDeath}
            </Text>
          )}
          <Text style={styles.victimDetail}>
            <Text style={styles.lbl}>Hora: </Text>
            {c.victim.timeOfDeath}
          </Text>
          <Text style={styles.victimDetail}>
            <Text style={styles.lbl}>Encontrado por: </Text>
            {c.victim.discoveredBy}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>SOSPECHOSOS ({c.suspects.length})</Text>
        {c.suspects.map((s, i) => (
          <TouchableOpacity
            key={s.id}
            style={styles.row}
            testID={`suspect-row-${i}`}
            onPress={() =>
              navigation.navigate('Interrogation', {suspectId: s.id})
            }>
            {visuals?.suspectPortraits[s.id] && (
              <Image
                source={visuals.suspectPortraits[s.id]}
                style={styles.suspectPortrait}
              />
            )}
            <View style={styles.rowMain}>
              <Text style={styles.rowTitle}>{s.name}</Text>
              <Text style={styles.rowMeta}>
                {s.displayRole} · {s.age}
              </Text>
              <Text style={styles.rowBio} numberOfLines={2}>
                {s.shortBio}
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        ))}

        <Text style={styles.sectionTitle}>ESCENAS ({c.scenes.length})</Text>
        {c.scenes.map((sc, i) => (
          <TouchableOpacity
            key={sc.id}
            style={styles.sceneCard}
            testID={`scene-card-${i}`}
            onPress={() => navigation.navigate('SceneExplore', {sceneId: sc.id})}>
            {visuals?.sceneImages[sc.id] && (
              <View style={styles.sceneImageFrame}>
                <Image
                  source={visuals.sceneImages[sc.id]}
                  style={styles.sceneImage}
                  resizeMode="contain"
                />
              </View>
            )}
            <View style={styles.sceneBody}>
              <Text style={styles.sceneLabel}>ESCENA</Text>
              <Text style={styles.rowTitle}>{sc.name}</Text>
              <Text style={styles.rowBio} numberOfLines={3}>
                {sc.shortDescription}
              </Text>
            </View>
            <Text style={styles.sceneChevron}>›</Text>
          </TouchableOpacity>
        ))}

        <Text style={styles.sectionTitle}>
          PISTAS ({discoveredClues.length})
        </Text>
        {discoveredClues.length === 0 ? (
          <Text style={styles.dim} testID="clues-empty">
            Aún no has descubierto ninguna pista. Interroga a los sospechosos e inspecciona las escenas.
          </Text>
        ) : (
          discoveredClues.map((cl, i) => (
            <View key={cl.id} style={styles.clueCard} testID={`clue-card-${i}`}>
              <Text style={styles.clueTitle}>{cl.title}</Text>
              <Text style={styles.clueDesc}>{cl.description}</Text>
            </View>
          ))
        )}

        <View style={styles.evidenceCard}>
          <View style={styles.evidenceTop}>
            <Text style={styles.evidenceLabel}>EVIDENCIA CLAVE</Text>
            <Text style={styles.evidenceCount} testID="evidence-counter">
              {evidenceLabel}
            </Text>
          </View>
          <View style={styles.evidenceTrack}>
            <View
              style={[
                styles.evidenceFill,
                {width: `${Math.max(8, evidenceProgress * 100)}%`},
                canAccuse && styles.evidenceReady,
              ]}
            />
          </View>
          <Text style={styles.evidenceHint} testID="evidence-hint">
            {canAccuse
              ? 'Ya puedes presentar una acusación formal.'
              : 'Reúne más pruebas clave antes de acusar.'}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.accuseBtn,
            !canAccuse && styles.accuseBtnWarn,
          ]}
          testID="accuse-btn"
          disabled={!canAccuse}
          onPress={() => navigation.navigate('Accusation')}>
          <Text style={styles.accuseTxt}>
            {session.status === 'active' ? 'ACUSAR AL ASESINO' : 'VER RESULTADO'}
          </Text>
          {session.status === 'active' && (
            <Text style={styles.accuseSub}>
              ⚠ Solo tienes UNA oportunidad
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.bg},
  scroll: {padding: space.lg, paddingBottom: space.xxl},
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: space.md,
  },
  backLink: {color: colors.gold, fontSize: font.body, fontWeight: '600'},
  diff: {color: colors.gold, fontSize: font.tiny, letterSpacing: 1.5, fontWeight: '600'},
  kicker: {color: colors.accent, fontSize: font.small, letterSpacing: 2, fontWeight: '700'},
  title: {color: colors.text, fontSize: font.title, fontWeight: '700', marginTop: 4},
  location: {color: colors.textMuted, fontSize: font.small, marginTop: 2, marginBottom: space.lg},
  victimCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space.lg,
    marginBottom: space.lg,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
  },
  victimHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    marginBottom: space.sm,
  },
  victimPortrait: {
    width: 88,
    height: 112,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgElevated,
  },
  sectionLbl: {color: colors.accent, fontSize: font.tiny, letterSpacing: 2, fontWeight: '700'},
  victimName: {color: colors.text, fontSize: font.heading, fontWeight: '700', marginTop: 4},
  victimMeta: {color: colors.textMuted, fontSize: font.small, marginBottom: space.sm},
  victimLine: {color: colors.text, fontSize: font.body, lineHeight: 21, opacity: 0.85},
  divider: {height: 1, backgroundColor: colors.border, marginVertical: space.md},
  victimDetail: {color: colors.text, fontSize: font.small, lineHeight: 20, marginBottom: 2},
  lbl: {color: colors.gold, fontWeight: '700'},
  sectionTitle: {
    color: colors.gold,
    fontSize: font.tiny,
    letterSpacing: 2,
    fontWeight: '700',
    marginTop: space.xl,
    marginBottom: space.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: space.md,
    marginBottom: space.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  suspectPortrait: {
    width: 58,
    height: 72,
    borderRadius: radius.sm,
    marginRight: space.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgElevated,
  },
  sceneCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    marginBottom: space.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  sceneImageFrame: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: colors.bgElevated,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sceneImage: {
    width: '100%',
    height: '100%',
  },
  sceneBody: {padding: space.md, paddingRight: 42},
  sceneLabel: {
    color: colors.gold,
    fontSize: font.tiny,
    letterSpacing: 1.5,
    fontWeight: '700',
    marginBottom: 3,
  },
  sceneChevron: {
    position: 'absolute',
    right: space.md,
    bottom: space.md,
    marginTop: -16,
    color: colors.gold,
    fontSize: 30,
  },
  rowMain: {flex: 1},
  rowTitle: {color: colors.text, fontSize: font.subheading, fontWeight: '600'},
  rowMeta: {color: colors.textMuted, fontSize: font.small, marginTop: 2},
  rowBio: {color: colors.text, fontSize: font.small, lineHeight: 19, opacity: 0.7, marginTop: 2},
  chevron: {color: colors.gold, fontSize: 28, marginLeft: space.sm},
  clueCard: {
    backgroundColor: colors.bgElevated,
    borderRadius: radius.md,
    padding: space.md,
    marginBottom: space.sm,
    borderLeftWidth: 2,
    borderLeftColor: colors.gold,
  },
  clueTitle: {color: colors.gold, fontSize: font.body, fontWeight: '700'},
  clueDesc: {color: colors.text, fontSize: font.small, lineHeight: 19, marginTop: 4, opacity: 0.9},
  dim: {color: colors.textMuted, fontSize: font.small, lineHeight: 20, fontStyle: 'italic'},
  evidenceCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: space.md,
    marginTop: space.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  evidenceTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  evidenceLabel: {color: colors.gold, fontSize: font.tiny, letterSpacing: 2, fontWeight: '700'},
  evidenceCount: {color: colors.text, fontSize: font.body, fontWeight: '700'},
  evidenceTrack: {
    height: 8,
    backgroundColor: colors.bgElevated,
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: space.sm,
  },
  evidenceFill: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: 4,
  },
  evidenceReady: {backgroundColor: colors.success},
  evidenceHint: {color: colors.textMuted, fontSize: font.small, marginTop: space.sm},
  accuseBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.lg,
    padding: space.lg,
    marginTop: space.xl,
    alignItems: 'center',
  },
  accuseBtnWarn: {opacity: 0.7},
  accuseTxt: {color: '#fff', fontSize: font.subheading, fontWeight: '700', letterSpacing: 1.5},
  accuseSub: {color: '#fff', fontSize: font.tiny, marginTop: 4, opacity: 0.8},
});
