import AsyncStorage from '@react-native-async-storage/async-storage';
import {CaseSummary, gameService} from '../api/gameService';

/**
 * Progresión por niveles del juego de detectives.
 *
 * Los casos se agrupan en "niveles" (rangos) según su dificultad, de modo que
 * cualquier caso nuevo del backend entra solo en el nivel que le corresponde.
 * Un nivel se DESBLOQUEA cuando todos los casos del nivel anterior están
 * resueltos. El progreso (casos resueltos) se guarda localmente.
 */

const SOLVED_KEY = 'detective:solvedCases:v1';

/** Normaliza dificultad: minúsculas y sin acentos ("Difícil" -> "dificil"). */
function normalize(s: string): string {
  return (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

/** Definición de niveles: qué dificultades caen en cada rango. */
interface TierDef {
  level: number;
  name: string;
  difficulties: string[]; // dificultades normalizadas
}

const TIER_DEFS: TierDef[] = [
  {level: 1, name: 'Aprendiz', difficulties: ['facil', 'media', 'medio']},
  {level: 2, name: 'Detective', difficulties: ['dificil']},
  {level: 3, name: 'Maestro', difficulties: ['experto', 'maestro']},
];

/** Estrellas de dificultad de un caso (1 a 3), para el badge visual. */
export function difficultyStars(difficulty: string): number {
  const d = normalize(difficulty);
  if (d.startsWith('facil')) return 1;
  if (d.startsWith('media') || d.startsWith('medio')) return 2;
  if (d.startsWith('dificil')) return 3;
  if (d.startsWith('experto') || d.startsWith('maestro')) return 3;
  return 2;
}

/** Nivel al que pertenece una dificultad; desconocidas caen al último tier. */
function tierForDifficulty(difficulty: string): number {
  const d = normalize(difficulty);
  for (const def of TIER_DEFS) {
    if (def.difficulties.includes(d)) return def.level;
  }
  return TIER_DEFS[TIER_DEFS.length - 1].level;
}

// --- Persistencia del progreso -------------------------------------------

/** Lee la caché local de casos resueltos (sin tocar la red). */
async function readCache(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(SOLVED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Casos resueltos por el jugador. La fuente de verdad es el backend
 * (GET /game/progress, ligado a la cuenta y multi-dispositivo). Si la red
 * falla, cae a la caché local de AsyncStorage para funcionar offline.
 */
export async function getSolvedCaseIds(): Promise<string[]> {
  try {
    const remote = await gameService.getProgress();
    await AsyncStorage.setItem(SOLVED_KEY, JSON.stringify(remote));
    return remote;
  } catch {
    return readCache();
  }
}

/**
 * Borra la caché local de progreso. Se llama al eliminar la cuenta: el backend
 * ya no tiene las sesiones, y sin esto el siguiente jugador que se registre en
 * este teléfono heredaría los casos resueltos del anterior.
 */
export async function clearSolvedCache(): Promise<void> {
  try {
    await AsyncStorage.removeItem(SOLVED_KEY);
  } catch {}
}

/**
 * Marca un caso como resuelto en la caché local (optimista). El backend ya
 * es la verdad —la sesión quedó con status "won"—, pero esto desbloquea el
 * nivel al instante sin esperar a re-consultar la API.
 */
export async function markCaseSolved(caseId: string): Promise<string[]> {
  const solved = await readCache();
  if (!solved.includes(caseId)) {
    solved.push(caseId);
    await AsyncStorage.setItem(SOLVED_KEY, JSON.stringify(solved));
  }
  return solved;
}

// --- Modelo del tablero ---------------------------------------------------

export interface CaseNode {
  index: number; // número global del nodo (1, 2, 3...) para el pin
  data: CaseSummary;
  stars: number;
  solved: boolean;
  locked: boolean;
}

export interface Tier {
  level: number; // nivel de la definición (puede saltarse si hay tiers vacíos)
  displayLevel: number; // número secuencial mostrado ("NIVEL 1", "NIVEL 2"...)
  name: string;
  cases: CaseNode[];
  locked: boolean;
  solvedCount: number;
}

export interface Board {
  tiers: Tier[];
  solvedTotal: number;
  total: number;
  rank: string;
}

function rankForProgress(solved: number, total: number): string {
  if (total > 0 && solved >= total) return 'Detective Maestro';
  if (solved >= 1) return 'Detective';
  return 'Aprendiz';
}

/**
 * Construye el tablero de niveles a partir de los casos del backend y los
 * casos resueltos guardados localmente. Determina bloqueos y numeración.
 */
export function buildBoard(cases: CaseSummary[], solvedIds: string[]): Board {
  const solvedSet = new Set(solvedIds);

  const byLevel = new Map<number, CaseSummary[]>();
  for (const c of cases) {
    const lvl = tierForDifficulty(c.difficulty);
    if (!byLevel.has(lvl)) byLevel.set(lvl, []);
    byLevel.get(lvl)!.push(c);
  }

  const orderedDefs = TIER_DEFS.filter(d => (byLevel.get(d.level)?.length ?? 0) > 0);

  const tiers: Tier[] = [];
  let globalIndex = 0;
  let prevTierFullySolved = true; // el primer nivel siempre está desbloqueado

  orderedDefs.forEach((def, i) => {
    const list = byLevel.get(def.level)!;
    const tierLocked = !prevTierFullySolved;
    const nodes: CaseNode[] = list.map(data => {
      globalIndex += 1;
      return {
        index: globalIndex,
        data,
        stars: difficultyStars(data.difficulty),
        solved: solvedSet.has(data.id),
        locked: tierLocked,
      };
    });
    const solvedCount = nodes.filter(n => n.solved).length;
    tiers.push({
      level: def.level,
      displayLevel: i + 1,
      name: def.name,
      cases: nodes,
      locked: tierLocked,
      solvedCount,
    });
    prevTierFullySolved = prevTierFullySolved && solvedCount === nodes.length;
  });

  const solvedTotal = cases.filter(c => solvedSet.has(c.id)).length;
  return {
    tiers,
    solvedTotal,
    total: cases.length,
    rank: rankForProgress(solvedTotal, cases.length),
  };
}
