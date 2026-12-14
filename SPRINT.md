# Yahuar Kart II · La curva de la laguna

Trabaja en la rama v2 del proyecto actual. Haz los cambios y valida el juego. Usa el tiempo disponible en iteraciones con evidencia. El usuario quiere jugar en Chrome sin instalación, con presupuesto adicional cero. No uses API de pago, compras, servicios de pago, publicación ni despliegues. Conserva el trabajo existente del usuario. Trabaja en una rama local propia. No hagas push. Si se reanuda una sesión, lee primero .review/avance.md y comprueba git status y el último diff.

## Resultado que buscamos

En una vuelta al atardecer se reconoce Ibarra sin leer el HUD. El piloto ve cómo el agua refleja el cielo y cómo cambia el relieve al girar. Puede anticipar la curva por sus marcas y por la luz aunque esté acelerando. Prioriza la experiencia de conducir y la coherencia visual del circuito completo. Mantén Godot 4.8, GL Compatibility, el modo contrarreloj, los controles, los récords y la exportación web autónoma.

Referencias públicas para evaluar, sin copiar recursos ni atribuir implementaciones no documentadas.

- https://x.com/skirano/status/2131468244158726622 — Linea GT, cámara, sensación de velocidad y materiales del vehículo.
- https://afterlight-piscine-des-ormes.openai.chatgpt.site/ — iluminación, sombras de contacto, desgaste localizado.
- https://github.com/YoussefZayed/whiteout — paisaje, profundidad y pruebas de rendimiento en Godot Web.

## Cómo trabajar

1. Inspecciona el equipo, git, versiones y README. En Mac puedes usar /Applications/Godot.app/Contents/MacOS/Godot. Si hace falta usa un entorno Python aislado fuera del proyecto con numpy, scipy y pillow. Genera art con python3 tools/art.py si falta. Fija GODOT al ejecutable correcto. Comprueba las plantillas Web 4.8 antes de exportar. El archivo tools/build.sh escribe en ../out. Si hay archivos ajenos usa una copia de trabajo en un directorio aislado.
2. Genera el punto de comparación antes de editar. Ejecuta sh tools/build.sh y "$GODOT" --resolution 1280x720 --script tools/review.gd -- base con pantalla gráfica. Abre las ocho imágenes de .review/base. Comprueba también el HTML en Chrome. Sin pantalla, --headless solo valida las posiciones. Registra las limitaciones.
3. Identifica el mayor defecto visible y corrígelo. Repite las capturas con otra etiqueta, abre los pares y conserva los avances. Examina los árboles planos, las uniones del horizonte, las sombras desconectadas, la repetición del suelo, los reflejos, la geometría de manos y volante y las piezas del kart. Cuida escala y visibilidad a máxima velocidad. Mantén materiales y geometría originales o con licencias verificadas para uso comercial. Evita añadir circuitos o modos hasta que la vuelta sea convincente.
4. Prueba una vuelta real en la exportación web. Comprueba ambos modos de cámara, controles, derrape, turbos, pausa, meta y reinicio. Mide a 1280×720 en el mismo equipo antes y después, con calentamiento y al menos 60 s de conducción. Registra navegador, GPU, mediana y p95 de intervalos de cuadros, tirones y peso de descarga. Objetivo orientativo de 60 FPS en RTX 4070 y 30 en M1 Pro. Solo informa datos del hardware disponible. Aísla las pruebas de guardado de la partida del usuario. Ejecuta tools/test.gd con --headless y un directorio de datos temporal.
5. Actualiza .review/avance.md en cada iteración con archivos, pruebas, capturas, problemas pendientes y próximo experimento. Si falla un método intenta una alternativa gratuita. No confundas una compilación correcta con calidad gráfica. No afirmes equivalencia con las referencias sin evidencia. Al cerrar entrega el HTML jugable, una comparación antes/después de la misma curva y el informe de rendimiento. Si se agota la cuota, al volver retoma el último experimento pendiente.
