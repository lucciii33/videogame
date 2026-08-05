// Preflight: verifica que el backend esté vivo ANTES de lanzar la app.
//
// Sin esto, si te olvidaste de levantar el server el flow muere 40 segundos
// después con "case-select-screen no visible" y parece un bug de UI.
//
// Ojo: esto NO lo corre Node. Lo corre el motor JS de Maestro, así que no hay
// require, ni npm, ni async/await.
var HOST = 'http://localhost:5000';

// Cualquier respuesta HTTP significa que hay alguien escuchando, incluso un 401
// (de hecho /api/game/cases pide token, así que 401 es lo esperado). Solo nos
// importa distinguir "backend levantado" de "no hay nadie en el puerto", y eso
// es justamente lo que hace fallar a http.get: no miramos res.status para no
// depender de la forma exacta del objeto que devuelve Maestro.
var alive = true;
try {
  http.get(HOST + '/api/game/cases');
} catch (e) {
  alive = false;
}

if (!alive) {
  throw new Error(
    'Backend no responde en ' + HOST + '. Levantalo antes de correr los tests.'
  );
}
