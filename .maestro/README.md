# Tests E2E con Maestro

## Correr

Requiere el backend levantado en `localhost:5000` y la app instalada en un
simulador/emulador abierto.

```bash
maestro test .maestro/flows                      # todo
maestro test .maestro/flows --include-tags=smoke # solo humo (rápido)
maestro test .maestro/flows --include-tags=ia    # solo las pruebas del LLM
maestro test .maestro/flows/03-case-playthrough.yaml
maestro studio                                   # inspeccionar la jerarquía de vistas
```

En iOS hay que saltear `05-interrogation-offline.yaml` (`--exclude-tags=android`):
usa `setAirplaneMode`, que solo existe en Android.

## Cómo están escritos

- **Aserciones por `testID`, nunca por el texto del caso ni por la respuesta de
  la IA.** El contenido lo genera un modelo y cambia en cada corrida; asertar
  sobre la prosa da tests que fallan al azar.
- Los índices de los turnos del chat siguen el patrón `turn-<i>-<role>`: la
  primera respuesta del sospechoso es `turn-1-assistant`, la segunda `turn-3-assistant`.
- Las listas usan índice, no el id del backend (`suspect-row-0`, `scene-card-1`),
  para que los flows no se rompan si cambian los ids de los casos.
- Cada flow arranca con `clearState` y registra un email único
  (`qa+<timestamp>@detective.test`), así ninguna corrida hereda progreso de otra.
- Todo lo que pega contra el LLM usa `extendedWaitUntil` con timeouts de 30-60s.

## Qué cubre cada flow

| Flow | Cubre |
|---|---|
| `01-onboarding` | Los 4 slides y la salida al login |
| `02-auth` | Registro y persistencia de la sesión tras reiniciar la app |
| `03-case-playthrough` | Hub → interrogatorio → escena → progreso de pistas; historial del chat al reentrar |
| `04-interrogation-ia` | Contrato del composer, prompt injection, entrada hostil, avance del contador de evidencia |
| `05-interrogation-offline` | Rollback del turno y del texto cuando falla el envío (Android) |
| `06-accusation` | Candado por evidencia, doble confirmación y veredicto |

## Límite conocido

Maestro no puede juzgar la *calidad* de lo que contesta un sospechoso
(coherencia con su coartada, si filtra la solución de forma sutil, si se
inventa pistas). `04-interrogation-ia` cubre lo grosero con aserciones
negativas por regex; lo fino necesita tests a nivel API sobre
`POST /game/sessions/:id/interrogate`.
