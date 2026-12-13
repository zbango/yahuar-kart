# Yahuar Kart II · La vuelta al lago

Contrarreloj en primera persona ambientada en un trazado ficticio de 1,23 km inspirado en Yahuarcocha, Ibarra. Juego web de escritorio en Godot 4.8, GDScript y WebGL 2. No requiere servicios externos.

## Manejo

Enter inicia tres vueltas. Usa WASD o las flechas para acelerar, frenar y cambiar de trayectoria. La cámara sigue el circuito automáticamente. Mantén espacio al girar y suéltalo cuando se llene la barra para obtener impulso. Cruza las flechas doradas para activar turbo. C cambia la cámara, P pausa, R reinicia y M silencia. Desde la segunda vuelta, un parcial compara tu tiempo con la vuelta más rápida en 120 puntos. Los récords se guardan localmente cuando el navegador admite almacenamiento persistente.

## Generar el juego

Requiere Godot 4.8 estable con la plantilla Web de la misma versión, Bash en Linux, Python 3.11+ con NumPy, SciPy y Pillow. El generador con semilla fija crea el relieve, los árboles, el asfalto y la vegetación antes de la importación. Los mapas se regeneran desde el código.

    python3 -m pip install numpy scipy pillow
    GODOT=godot sh tools/build.sh
    XDG_DATA_HOME="$(mktemp -d)" godot --headless --script tools/test.gd

La carpeta hermana out contiene el sitio estático (index.html y archivos index.*) y el archivo autónomo Yahuar-Kart-II.html para Chrome de escritorio. El archivo autónomo incluye los recursos comprimidos. No necesita servidor ni conexión. Para probar el sitio estático se puede usar python3 -m http.server 8080 --directory ../out.

## Alcance

Una pista, sin bots ni multijugador. Paisaje artístico sin georreferenciación. No hay controles táctiles. Los tiempos de la simulación sin GPU verifican lógica, no miden rendimiento de navegador.
