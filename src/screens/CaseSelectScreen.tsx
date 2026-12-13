import React, {useCallback, useEffect, useState} from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Lock, Check, Star, Fingerprint, Settings} from 'lucide-react-native';
import {gameService, CaseSummary} from '../api/gameService';
import {useGame} from '../context/GameContext';
import {buildBoard, getSolvedCaseIds, Board, CaseNode, Tier} from '../game/levels';
import {colors, font, radius, space} from '../theme';
import {DetectiveLoader, Skeleton, SkeletonGroup} from '../components/Loaders';

export default function CaseSelectScreen({navigation}: any) {
  const [cases, setCases] = useState<CaseSummary[]>([]);
  const [solved, setSolved] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const {startCase, loading: starting} = useGame();

  const load = useCallback(async () => {
    try {
      const [list, solvedIds] = await Promise.all([
        gameService.listCases(),
        getSolvedCaseIds(),
      ]);
      setCases(list);
      setSolved(solvedIds);
    } catch (e: any) {
      Alert.alert(
        'No se pudo conectar',
        `Asegúrate que el backend esté corriendo.\n\n${e?.message || e}`,
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    // recarga el progreso al volver de una partida (marca resueltos)
    const unsub = navigation.addListener('focus', () => {
      getSolvedCaseIds().then(setSolved);
    });
    return unsub;
  }, [load, navigation]);

  const onSelect = async (node: CaseNode) => {
    if (node.locked) {
      Alert.alert(
        'Expediente clasificado',
        'Resuelve todos los casos del nivel anterior para desbloquear este nivel.',
      );
      return;
    }
    try {
      await startCase(node.data.id);
      navigation.replace('CaseHub');
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'No se pudo iniciar el caso');
    }
  };

  const board: Board = buildBoard(cases, solved);

  return (
    <SafeAreaView style={styles.safe} edges={['top']} testID="case-select-screen">
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={{flex: 1}}>
            <Text style={styles.kicker}>ARCHIVO CRIMINAL</Text>
            <Text style={styles.title}>Expedientes</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Settings')}
            hitSlop={12}
            testID="open-settings">
            <Settings size={24} color={colors.textMuted} />
          </TouchableOpacity>
        </View>
        {loading ? (
          <RankCardSkeleton />
        ) : (
          <View style={styles.rankCard}>
            <Fingerprint size={22} color={colors.gold} />
            <View style={{flex: 1}}>
              <Text style={styles.rankName}>{board.rank}</Text>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${
                        board.total ? (board.solvedTotal / board.total) * 100 : 0
                      }%`,
                    },
                  ]}
                />
              </View>
            </View>
            <Text style={styles.progressTxt}>
              {board.solvedTotal}/{board.total}
            </Text>
          </View>
        )}
      </View>

      {loading ? (
        <CaseListSkeleton />
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          {board.tiers.map(tier => (
            <TierSection
              key={tier.level}
              tier={tier}
              starting={starting}
              onSelect={onSelect}
            />
          ))}
        </ScrollView>
      )}

      {starting && (
        <View style={styles.overlay} testID="case-opening">
          <DetectiveLoader label="ABRIENDO EXPEDIENTE…" />
        </View>
      )}
    </SafeAreaView>
  );
}

function RankCardSkeleton() {
  return (
    <SkeletonGroup>
      <View style={styles.rankCard}>
        <Skeleton width={22} height={22} round />
        <View style={{flex: 1, gap: 8}}>
          <Skeleton width="45%" height={12} />
          <Skeleton height={5} round />
        </View>
        <Skeleton width={28} height={12} />
      </View>
    </SkeletonGroup>
  );
}

/** Misma forma que un nivel con sus tarjetas, para que no "salte" al cargar. */
function CaseListSkeleton() {
  return (
    <SkeletonGroup>
      <View style={styles.scroll} testID="case-list-loading">
        <View style={styles.tierHeader}>
          <Skeleton width={34} height={34} round />
          <View style={{flex: 1, gap: 6}}>
            <Skeleton width={60} height={10} />
            <Skeleton width="50%" height={16} />
          </View>
        </View>
        {[0, 1, 2].map(i => (
          <View key={i} style={styles.nodeRow}>
            <View style={styles.spine}>
              <Skeleton width={PIN} height={PIN} round />
            </View>
            <View style={styles.card}>
              <Skeleton width={50} height={12} style={{marginBottom: space.md}} />
              <Skeleton width="75%" height={20} style={{marginBottom: space.sm}} />
              <Skeleton width="55%" height={12} style={{marginBottom: space.md}} />
              <Skeleton height={12} style={{marginBottom: 6}} />
              <Skeleton width="85%" height={12} />
            </View>
          </View>
        ))}
      </View>
    </SkeletonGroup>
  );
}

function TierSection({
  tier,
  starting,
  onSelect,
}: {
  tier: Tier;
  starting: boolean;
  onSelect: (n: CaseNode) => void;
}) {
  return (
    <View style={styles.tier}>
      <View style={styles.tierHeader}>
        <View style={[styles.levelChip, tier.locked && styles.levelChipLocked]}>
          <Text style={styles.levelChipTxt}>{tier.displayLevel}</Text>
        </View>
        <View style={{flex: 1}}>
          <Text style={styles.tierLabel}>NIVEL {tier.displayLevel}</Text>
          <Text style={[styles.tierName, tier.locked && styles.dim]}>
            {tier.name.toUpperCase()}
          </Text>
        </View>
        {tier.locked ? (
          <Lock size={18} color={colors.textDim} />
        ) : (
          <Text style={styles.tierProgress}>
            {tier.solvedCount}/{tier.cases.length}
          </Text>
        )}
      </View>

      {tier.cases.map((node, i) => (
        <NodeRow
          key={node.data.id}
          node={node}
          first={i === 0}
          last={i === tier.cases.length - 1}
          starting={starting}
          onSelect={onSelect}
        />
      ))}
    </View>
  );
}

function NodeRow({
  node,
  first,
  last,
  starting,
  onSelect,
}: {
  node: CaseNode;
  first: boolean;
  last: boolean;
  starting: boolean;
  onSelect: (n: CaseNode) => void;
}) {
  const {data} = node;
  return (
    <View style={styles.nodeRow}>
      {/* Columna del "hilo" con el pin numerado */}
      <View style={styles.spine}>
        {!first && <View style={styles.threadTop} />}
        {!last && <View style={styles.threadBottom} />}
        <View
          style={[
            styles.pin,
            node.solved && styles.pinSolved,
            node.locked && styles.pinLocked,
          ]}>
          {node.solved ? (
            <Check size={20} color={colors.bg} strokeWidth={3} />
          ) : node.locked ? (
            <Lock size={16} color={colors.textDim} />
          ) : (
            <Text style={styles.pinTxt}>{node.index}</Text>
          )}
        </View>
      </View>

      {/* Tarjeta del caso */}
      <TouchableOpacity
        style={[
          styles.card,
          node.solved && styles.cardSolved,
          node.locked && styles.cardLocked,
        ]}
        activeOpacity={node.locked ? 1 : 0.85}
        disabled={starting}
        onPress={() => onSelect(node)}
        testID={`case-card-${node.index}`}
        accessibilityState={{disabled: node.locked}}>
        <View style={styles.cardTopRow}>
          <Stars count={node.stars} dim={node.locked} />
          {node.solved && (
            <Text style={styles.solvedTag}>RESUELTO ✓</Text>
          )}
        </View>
        <Text style={[styles.cardTitle, node.locked && styles.dim]} numberOfLines={1}>
          {node.locked ? 'Expediente clasificado' : data.title}
        </Text>
        {node.locked ? (
          <Text style={styles.cardLockedMeta}>
            🔒 Bloqueado — resuelve el nivel anterior
          </Text>
        ) : (
          <>
            <Text style={styles.cardMeta} numberOfLines={1}>
              Víctima: {data.victim.name} · {data.suspectsCount} sospechosos
            </Text>
            <Text style={styles.cardSyn} numberOfLines={2}>
              {data.synopsis}
            </Text>
            <Text style={styles.cta}>
              {node.solved ? 'REABRIR EXPEDIENTE →' : 'ABRIR EXPEDIENTE →'}
            </Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

function Stars({count, dim}: {count: number; dim?: boolean}) {
  return (
    <View style={{flexDirection: 'row'}}>
      {[1, 2, 3].map(i => {
        const filled = i <= count;
        return (
          <Star
            key={i}
            size={14}
            color={filled ? (dim ? colors.textDim : colors.gold) : colors.border}
            fill={filled ? (dim ? colors.textDim : colors.gold) : 'none'}
            style={{marginRight: 2}}
          />
        );
      })}
    </View>
  );
}

const PIN = 40;
const SPINE_W = 56;

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.bg},
  header: {paddingHorizontal: space.xl, paddingTop: space.md, paddingBottom: space.md},
  titleRow: {flexDirection: 'row', alignItems: 'center', gap: space.md},
  kicker: {color: colors.accent, fontSize: font.small, letterSpacing: 2, fontWeight: '700'},
  title: {color: colors.text, fontSize: font.title, fontWeight: '700', marginTop: 4},
  rankCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.bgElevated,
    borderRadius: radius.md,
    padding: space.md,
    marginTop: space.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rankName: {color: colors.text, fontSize: font.small, fontWeight: '700', letterSpacing: 0.5},
  progressTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.border,
    marginTop: 6,
    overflow: 'hidden',
  },
  progressFill: {height: 5, borderRadius: 3, backgroundColor: colors.gold},
  progressTxt: {color: colors.gold, fontSize: font.small, fontWeight: '700'},

  scroll: {paddingHorizontal: space.lg, paddingBottom: space.xxl, paddingTop: space.sm},

  tier: {marginBottom: space.lg},
  tierHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    marginBottom: space.md,
    marginTop: space.md,
  },
  levelChip: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelChipLocked: {backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border},
  levelChipTxt: {color: '#fff', fontSize: font.subheading, fontWeight: '800'},
  tierLabel: {color: colors.textMuted, fontSize: font.tiny, letterSpacing: 2, fontWeight: '700'},
  tierName: {color: colors.gold, fontSize: font.subheading, fontWeight: '800', letterSpacing: 1},
  tierProgress: {color: colors.textMuted, fontSize: font.small, fontWeight: '700'},

  nodeRow: {flexDirection: 'row', alignItems: 'stretch'},
  spine: {width: SPINE_W, alignItems: 'center', justifyContent: 'center'},
  threadTop: {
    position: 'absolute',
    top: 0,
    height: '50%',
    width: 0,
    borderLeftWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.goldDim,
  },
  threadBottom: {
    position: 'absolute',
    bottom: 0,
    height: '50%',
    width: 0,
    borderLeftWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.goldDim,
  },
  pin: {
    width: PIN,
    height: PIN,
    borderRadius: PIN / 2,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.bg,
  },
  pinSolved: {backgroundColor: colors.gold},
  pinLocked: {backgroundColor: colors.card, borderColor: colors.border},
  pinTxt: {color: '#fff', fontSize: font.subheading, fontWeight: '800'},

  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space.lg,
    marginVertical: space.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardSolved: {borderColor: colors.goldDim, borderLeftWidth: 3, borderLeftColor: colors.gold},
  cardLocked: {opacity: 0.55, backgroundColor: colors.bgElevated},
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space.sm,
  },
  cardTitle: {color: colors.text, fontSize: font.heading, fontWeight: '700', marginBottom: 4},
  cardMeta: {color: colors.textMuted, fontSize: font.small, marginBottom: space.sm},
  cardSyn: {color: colors.text, fontSize: font.small, lineHeight: 20, opacity: 0.85},
  cardLockedMeta: {color: colors.textDim, fontSize: font.small, fontStyle: 'italic'},
  cta: {color: colors.accent, fontSize: font.small, fontWeight: '700', letterSpacing: 1, marginTop: space.md},
  solvedTag: {color: colors.gold, fontSize: font.tiny, fontWeight: '800', letterSpacing: 1},
  dim: {color: colors.textDim},
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(13, 13, 20, 0.88)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
