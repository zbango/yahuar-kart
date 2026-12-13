# Yahuar Kart · Copa Ibarra
Carreras arcade 3D para un jugador. Tres pistas ficticias inspiradas en Ibarra, cinco rivales, campeonato por puntos, carrera libre y contrarreloj. Los récords se guardan localmente si el navegador lo permite.

## Jugar
WASD o flechas para acelerar, frenar y dirigir. La trayectoria sigue el circuito de forma asistida. Mantén espacio y gira, luego suelta para activar el impulso. C cambia la cámara y P pausa. En pantalla táctil usa los botones en horizontal.

Las fichas doradas dan aceleración inmediata, las moradas prolongan el impulso y las verdes protegen de una penalización por choque. Cada prueba dura tres vueltas. En empate decide el orden de la última carrera.

## Desarrollo
Node 22.12+, npm install, npm run dev. Para compilar usa npm run build. Con Python 3 ejecuta python standalone.py para generar dist/Yahuar-Kart.html sin dependencias de red. node sim.mjs ejecuta las nueve combinaciones de pista y nivel con un piloto automático de prueba sin GPU.

## Box 07
El menú abre el garaje 3D. Selecciona un color y pulsa Ver kart 360°. Arrastra horizontalmente o usa los botones para inspeccionar el vehículo. Volver recupera el selector de carrera. El vehículo del jugador comparte la geometría principal del modelo de exposición, con menos piezas pequeñas y un piloto durante la carrera.

La luz direccional proyecta las sombras estáticas del taller. El hormigón y el horizonte se generan en el navegador. La neblina es una aproximación en shader, sin iluminación global precalculada. Las pistas y rivales conservan la ambientación de la Copa Ibarra.
