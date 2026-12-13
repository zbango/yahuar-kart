# Yahuar Kart · Copa Ibarra
Carreras arcade 3D para un jugador. Tres pistas ficticias inspiradas en Ibarra, cinco rivales, campeonato por puntos, carrera libre y contrarreloj. Los récords se guardan localmente si el navegador lo permite.

## Jugar
WASD o flechas para acelerar, frenar y dirigir. La trayectoria sigue el circuito de forma asistida. Mantén espacio y gira, luego suelta para activar el impulso. C cambia la cámara y P pausa. En pantalla táctil usa los botones en horizontal.

Las fichas doradas dan aceleración inmediata, las moradas prolongan el impulso y las verdes protegen de una penalización por choque. Cada prueba dura tres vueltas. En empate decide el orden de la última carrera.

## Desarrollo
Node 22.12+, npm install, npm run dev. Para compilar usa npm run build. Con Python 3 ejecuta python standalone.py para generar dist/Yahuar-Kart.html sin dependencias de red. node sim.mjs ejecuta las nueve combinaciones de pista y nivel con un piloto automático de prueba sin GPU.
