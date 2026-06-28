import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import {
  gameService,
  SessionState,
  Clue,
  InterrogateResponse,
  ExploreResponse,
  AccuseResponse,
} from '../api/gameService';

interface GameContextValue {
  session: SessionState | null;
  loading: boolean;
  error: string | null;
  startCase: (caseId: string) => Promise<SessionState>;
  refreshSession: () => Promise<SessionState | null>;
  interrogate: (suspectId: string, message: string) => Promise<InterrogateResponse>;
  explore: (sceneId: string, objectId?: string) => Promise<ExploreResponse>;
  accuse: (suspectId: string) => Promise<AccuseResponse>;
  reset: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({children}: {children: React.ReactNode}) {
  const [session, setSession] = useState<SessionState | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startCase = useCallback(async (caseId: string) => {
    setLoading(true);
    setError(null);
    try {
      const s = await gameService.startSession(caseId);
      setSession(s);
      return s;
    } catch (e: any) {
      setError(e?.message || 'Error');
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshSession = useCallback(async () => {
    if (!session?.sessionId) return null;
    const fresh = await gameService.getSession(session.sessionId);
    setSession(fresh);
    return fresh;
  }, [session?.sessionId]);

  const interrogate = useCallback(
    async (suspectId: string, message: string) => {
      if (!session?.sessionId) throw new Error('No active session');
      const res = await gameService.interrogate(session.sessionId, suspectId, message);
      setSession(prev =>
        prev
          ? {
              ...prev,
              discoveredClueIds: res.discoveredClueIds,
              discoveredClues: mergeClues(prev.discoveredClues, res.newClues),
              evidence: res.evidence ?? prev.evidence,
            }
          : prev,
      );
      return res;
    },
    [session?.sessionId],
  );

  const explore = useCallback(
    async (sceneId: string, objectId?: string) => {
      if (!session?.sessionId) throw new Error('No active session');
      const res = await gameService.exploreScene(session.sessionId, sceneId, objectId);
      if (res.discoveredClueIds) {
        setSession(prev =>
          prev
            ? {
                ...prev,
                discoveredClueIds: res.discoveredClueIds!,
                discoveredClues: res.newClue
                  ? mergeClues(prev.discoveredClues, [res.newClue])
                  : prev.discoveredClues,
                evidence: res.evidence ?? prev.evidence,
              }
            : prev,
        );
      }
      return res;
    },
    [session?.sessionId],
  );

  const accuse = useCallback(
    async (suspectId: string) => {
      if (!session?.sessionId) throw new Error('No active session');
      const res = await gameService.accuse(session.sessionId, suspectId);
      setSession(prev =>
        prev ? {...prev, status: res.status, accusedSuspectId: suspectId} : prev,
      );
      return res;
    },
    [session?.sessionId],
  );

  const reset = useCallback(() => {
    setSession(null);
    setError(null);
  }, []);

  const value = useMemo(
    () => ({session, loading, error, startCase, refreshSession, interrogate, explore, accuse, reset}),
    [session, loading, error, startCase, refreshSession, interrogate, explore, accuse, reset],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

function mergeClues(existing: Clue[] | undefined, incoming: Clue[]): Clue[] {
  const seen = new Set((existing || []).map(c => c.id));
  const merged = [...(existing || [])];
  for (const c of incoming) {
    if (!seen.has(c.id)) {
      merged.push(c);
      seen.add(c.id);
    }
  }
  return merged;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
