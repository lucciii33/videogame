import {ImageSourcePropType} from 'react-native';

type CaseVisuals = {
  victimPortrait?: ImageSourcePropType;
  suspectPortraits: Record<string, ImageSourcePropType>;
  sceneImages: Record<string, ImageSourcePropType>;
};

export const caseVisuals: Record<string, CaseVisuals> = {
  'villa-rossi': {
    victimPortrait: require('../../assets/cases/villa-rossi/portraits/marco-rossi.png'),
    suspectPortraits: {
      elena: require('../../assets/cases/villa-rossi/portraits/elena-bianchi.png'),
      giorgio: require('../../assets/cases/villa-rossi/portraits/giorgio-conti.png'),
      luca: require('../../assets/cases/villa-rossi/portraits/luca-rossi.png'),
    },
    sceneImages: {
      despacho: require('../../assets/cases/villa-rossi/scenes/despacho.png'),
      cocina: require('../../assets/cases/villa-rossi/scenes/cocina.png'),
      'habitacion-elena': require('../../assets/cases/villa-rossi/scenes/habitacion-elena.png'),
      sotano: require('../../assets/cases/villa-rossi/scenes/sotano.png'),
    },
  },
  'teatro-luna': {
    victimPortrait: require('../../assets/cases/teatro-luna/portraits/valeria-monti.png'),
    suspectPortraits: {
      ines: require('../../assets/cases/teatro-luna/portraits/ines-roldan.png'),
      mateo: require('../../assets/cases/teatro-luna/portraits/mateo-vidal.png'),
      clara: require('../../assets/cases/teatro-luna/portraits/clara-sanz.png'),
    },
    sceneImages: {
      escenario: require('../../assets/cases/teatro-luna/scenes/escenario.png'),
      'camerino-valeria': require('../../assets/cases/teatro-luna/scenes/camerino-valeria.png'),
      'mesa-utileria': require('../../assets/cases/teatro-luna/scenes/mesa-utileria.png'),
      'pasillo-lateral': require('../../assets/cases/teatro-luna/scenes/pasillo-lateral.png'),
      'cabina-luces': require('../../assets/cases/teatro-luna/scenes/cabina-luces.png'),
    },
  },
};

export function getCaseVisuals(caseId?: string) {
  return caseId ? caseVisuals[caseId] : undefined;
}
