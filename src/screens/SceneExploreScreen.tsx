import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useGame} from '../context/GameContext';
import {SceneFull} from '../api/gameService';
import {getCaseVisuals} from '../assets/caseAssets';
import {colors, font, radius, space} from '../theme';
import {Skeleton, SkeletonGroup} from '../components/Loaders';

export default function SceneExploreScreen({route, navigation}: any) {
  const {sceneId} = route.params;
  const {session, explore} = useGame();
  const [scene, setScene] = useState<SceneFull | null>(null);
  const [observations, setObservations] = useState<Record<string, string>>({});
  const [revealedHere, setRevealedHere] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    explore(sceneId)
      .then(res => res.scene && setScene(res.scene))
      .catch(e => Alert.alert('Error', e?.message || 'No se pudo cargar'));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onObject = async (objectId: string) => {
    if (observations[objectId]) return;
    setBusy(objectId);
    try {
      const res = await explore(sceneId, objectId);
      if (res.observation) {
        setObservations(prev => ({...prev, [objectId]: res.observation!}));
        if (res.newClue) {
          setRevealedHere(prev => ({...prev, [objectId]: res.newClue!.title}));
        }
      }
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'No se pudo inspeccionar');
    } finally {
      setBusy(null);
    }
  };

  if (!scene) {
    return (
      <SafeAreaView style={styles.safe} testID="scene-loading">
        <SkeletonGroup>
          <View style={styles.scroll}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={{marginBottom: space.md}}>
              <Text style={styles.backLink}>← Hub</Text>
            </TouchableOpacity>
            <Text style={styles.kicker}>ESCENA</Text>
            <Skeleton width="65%" height={26} style={{marginTop: 8}} />
            <View style={styles.sceneImageFrame}>
              <Skeleton height="100%" />
            </View>
            <View style={styles.descCard}>
              <Text style={styles.cardLabel}>INFORME DE ESCENA</Text>
              <Skeleton height={13} style={{marginBottom: 8}} />
              <Skeleton height={13} style={{marginBottom: 8}} />
              <Skeleton width="70%" height={13} />
            </View>
            <Text style={styles.sectionTitle}>INSPECCIONAR</Text>
            {[0, 1, 2].map(i => (
              <View key={i} style={[styles.objCard, styles.objHeader]}>
                <Skeleton width={`${55 - i * 10}%`} height={15} />
              </View>
            ))}
          </View>
        </SkeletonGroup>
      </SafeAreaView>
    );
  }

  const sceneImage = getCaseVisuals(session?.case.id)?.sceneImages[sceneId];

  return (
    <SafeAreaView style={styles.safe} testID="scene-screen">
      <ScrollView contentContainerStyle={styles.scroll}>
        <TouchableOpacity
          testID="scene-back"
          onPress={() => navigation.goBack()}
          style={{marginBottom: space.md}}>
          <Text style={styles.backLink}>← Hub</Text>
        </TouchableOpacity>
        <Text style={styles.kicker}>ESCENA</Text>
        <Text style={styles.title}>{scene.name}</Text>
        {sceneImage && (
          <View style={styles.sceneImageFrame}>
            <Image source={sceneImage} style={styles.sceneImage} resizeMode="contain" />
          </View>
        )}
        <View style={styles.descCard}>
          <Text style={styles.cardLabel}>INFORME DE ESCENA</Text>
          <Text style={styles.desc}>{scene.fullDescription}</Text>
        </View>

        <Text style={styles.sectionTitle}>INSPECCIONAR</Text>
        {scene.objects.map((o, i) => {
          const obs = observations[o.id];
          const newClueTitle = revealedHere[o.id];
          return (
            <View key={o.id} style={styles.objCard}>
              <TouchableOpacity
                testID={`object-${i}`}
                style={styles.objHeader}
                disabled={!!obs}
                onPress={() => onObject(o.id)}>
                <Text style={[styles.objName, obs && styles.objNameDone]}>
                  {obs ? '✓ ' : '◯ '}
                  {o.name}
                </Text>
                {busy === o.id && <ActivityIndicator color={colors.gold} size="small" />}
              </TouchableOpacity>
              {obs && (
                <View style={styles.obsBox} testID={`observation-${i}`}>
                  <Text style={styles.obsText}>{obs}</Text>
                  {newClueTitle && (
                    <Text style={styles.newClue} testID={`scene-clue-${i}`}>
                      🔍 Nueva pista: {newClueTitle}
                    </Text>
                  )}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.bg},
  scroll: {padding: space.lg, paddingBottom: space.xxl},
  backLink: {color: colors.gold, fontSize: font.body, fontWeight: '600'},
  kicker: {color: colors.accent, fontSize: font.tiny, letterSpacing: 2, fontWeight: '700'},
  title: {color: colors.text, fontSize: font.title, fontWeight: '700', marginTop: 4},
  sceneImage: {
    width: '100%',
    height: '100%',
  },
  sceneImageFrame: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: radius.md,
    marginTop: space.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgElevated,
    overflow: 'hidden',
  },
  descCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: space.lg,
    marginTop: space.md,
    borderLeftWidth: 2,
    borderLeftColor: colors.textMuted,
  },
  cardLabel: {
    color: colors.gold,
    fontSize: font.tiny,
    letterSpacing: 1.5,
    fontWeight: '700',
    marginBottom: space.sm,
  },
  desc: {color: colors.text, fontSize: font.body, lineHeight: 23, opacity: 0.92},
  sectionTitle: {
    color: colors.gold,
    fontSize: font.tiny,
    letterSpacing: 2,
    fontWeight: '700',
    marginTop: space.xl,
    marginBottom: space.sm,
  },
  objCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    marginBottom: space.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  objHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: space.md,
  },
  objName: {color: colors.text, fontSize: font.body, fontWeight: '600'},
  objNameDone: {color: colors.gold},
  obsBox: {
    padding: space.md,
    paddingTop: 0,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  obsText: {color: colors.text, fontSize: font.small, lineHeight: 20, marginTop: space.sm},
  newClue: {
    color: colors.gold,
    fontSize: font.small,
    fontWeight: '700',
    marginTop: space.sm,
  },
});
