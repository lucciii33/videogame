import client from './client';

export interface CaseSummary {
  id: string;
  title: string;
  language: string;
  difficulty: string;
  synopsis: string;
  setting: {location: string; date: string; context: string};
  victim: {name: string; occupation: string};
  suspectsCount: number;
}

export interface Suspect {
  id: string;
  name: string;
  displayRole: string;
  age: number;
  shortBio: string;
  publicAlibi: string;
}

export interface SceneObject {
  id: string;
  name: string;
}

export interface SceneSummary {
  id: string;
  name: string;
  shortDescription: string;
}

export interface SceneFull extends SceneSummary {
  fullDescription: string;
  objects: SceneObject[];
}

export interface Clue {
  id: string;
  title: string;
  description: string;
}

export interface CaseView {
  id: string;
  title: string;
  language: string;
  difficulty: string;
  synopsis: string;
  setting: {location: string; date: string; context: string};
  victim: {
    name: string;
    age: number;
    occupation: string;
    description: string;
    causeOfDeath: string;
    dateOfDeath?: string;
    timeOfDeath: string;
    discoveredBy: string;
  };
  suspects: Suspect[];
  scenes: SceneSummary[];
}

export interface InterrogationTurn {
  role: 'user' | 'assistant';
  content: string;
  revealedClueIds: string[];
  at?: string;
}

export interface Evidence {
  discoveredKeyClues: number;
  requiredKeyClues: number;
  totalKeyClues: number;
  canAccuse: boolean;
}

export interface SessionState {
  sessionId: string;
  case: CaseView;
  status: 'active' | 'won' | 'lost';
  discoveredClueIds: string[];
  discoveredClues?: Clue[];
  exploredObjectIds: string[];
  interrogations?: Record<string, InterrogationTurn[]>;
  accusedSuspectId?: string | null;
  evidence?: Evidence;
}

export interface InterrogateResponse {
  reply: string;
  revealedClueIds: string[];
  newClues: Clue[];
  discoveredClueIds: string[];
  evidence?: Evidence;
}

export interface ExploreResponse {
  scene?: SceneFull;
  object?: SceneObject;
  observation?: string;
  newClue?: Clue | null;
  discoveredClueIds?: string[];
  evidence?: Evidence;
}

export interface AccuseResponse {
  correct: boolean;
  accusedSuspect: {id: string; name: string};
  killer: {id: string; name: string};
  solution: {
    summary: string;
    motive: string;
    means: string;
    opportunity: string;
    keyClues: string[];
  };
  status: 'won' | 'lost';
}

export const gameService = {
  listCases: async (): Promise<CaseSummary[]> => {
    const res = await client.get('/game/cases');
    return res.data.cases;
  },
  getProgress: async (): Promise<string[]> => {
    const res = await client.get('/game/progress');
    return res.data.solvedCaseIds;
  },
  startSession: async (caseId: string): Promise<SessionState> => {
    const res = await client.post('/game/sessions', {caseId});
    return res.data;
  },
  getSession: async (sessionId: string): Promise<SessionState> => {
    const res = await client.get(`/game/sessions/${sessionId}`);
    return res.data;
  },
  interrogate: async (
    sessionId: string,
    suspectId: string,
    message: string,
  ): Promise<InterrogateResponse> => {
    const res = await client.post(`/game/sessions/${sessionId}/interrogate`, {
      suspectId,
      message,
    });
    return res.data;
  },
  exploreScene: async (
    sessionId: string,
    sceneId: string,
    objectId?: string,
  ): Promise<ExploreResponse> => {
    const res = await client.post(`/game/sessions/${sessionId}/explore`, {
      sceneId,
      objectId,
    });
    return res.data;
  },
  accuse: async (
    sessionId: string,
    suspectId: string,
  ): Promise<AccuseResponse> => {
    const res = await client.post(`/game/sessions/${sessionId}/accuse`, {
      suspectId,
    });
    return res.data;
  },
};
