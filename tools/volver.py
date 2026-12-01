# Inserta (o actualiza) el botón "Volver al portafolio" en un juego.
# Uso: python3 tools-volver.py juegos/<juego>/index.html <slug-del-proyecto>
import sys, re
ruta, slug = sys.argv[1], sys.argv[2]
s = open(ruta, encoding="utf-8").read()
s = re.sub(r"\n?<!-- rw-volver -->.*?<!-- /rw-volver -->\n?", "\n", s, flags=re.S)
boton = f'''<!-- rw-volver -->
<link rel="stylesheet" href="../../assets/css/volver.css">
<a class="rw-volver" href="../../proyectos/{slug}/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>Volver al portafolio</a>
<!-- /rw-volver -->
'''
s = s.replace("</body>", boton + "</body>", 1)
open(ruta, "w", encoding="utf-8").write(s)
print("ok", ruta)
