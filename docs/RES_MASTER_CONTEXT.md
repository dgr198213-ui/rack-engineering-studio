# RES — Memoria maestra de contexto y continuidad

**Corte:** 28-12-2026  
**Repositorio:** https://github.com/dgr198213-ui/rack-engineering-studio  
**Estado:** memoria de proyecto; no constituye validación técnica ni certificación.

## 1. Propósito y límites

Rack Engineering Studio (RES) es un proyecto independiente de CAD/ingeniería para diseño geométrico de instalaciones de almacenamiento industrial. Objetivos: modelar naves, implantar sistemas de almacenaje, parametrizar componentes, producir planta/alzados/secciones/despieces y, en fases futuras, enlazar información de fabricantes y procesos de ingeniería estructural trazables.

Separar siempre tres dominios:
1. CAD geométrico: representación, dimensiones y relaciones espaciales.
2. Biblioteca de productos: geometría y datos de fabricante asociados a referencia/revisión.
3. Ingeniería estructural: acciones, modelos, análisis y verificaciones independientes.

Una geometría dibujada no acredita resistencia. Un catálogo comercial no sustituye memoria de cálculo, ensayo ni ficha técnica del modelo exacto. Una tabla de cargas solo se aplica dentro de su fabricante, familia, configuración, revisión, hipótesis y condiciones declaradas.

**Separación empresarial:** RES es un proyecto personal independiente. No mezclar repositorios, credenciales, datos, documentación, marca, clientes, costes ni propiedad intelectual de GSA ni de VerificaRacks Pro. No incorporar documentación propietaria de terceros o del empleador sin autorización y derechos suficientes.

## 2. Estado del repositorio (confirmado en este corte)

- Repositorio privado: `dgr198213-ui/rack-engineering-studio`, rama `main`.
- Último commit consultado: `82d88f0180b2c280ec186e45192e20f93811d41e`.
- GitHub Actions CI run 9: **success** para ese commit.
- Stack: React 18, TypeScript, Vite, Vitest.
- Editor CAD 2D inicial: cuadrícula, coordenadas internas mm, pilares/muros/puertas/zonas, selección y arrastre, propiedades básicas, snap 100 mm, import/export JSON, modelo versionado y responsive básico.
- No está desplegado ni verificado como producto completo. No declarar DXF/DWG/PDF funcionales hasta implementar y probar importación/exportación real.
- No existe todavía motor estructural validado ni biblioteca paramétrica completa.

## 3. Módulos objetivo

- **M0 Gestión de proyecto:** metadatos, cliente, ubicación, autor, revisión, unidades, coordenadas, autosave e integridad.
- **M1 CAD 2D:** planta de nave, muros, pilares, puertas, muelles, obstáculos, zonas, circulación, capas, cotas, textos, mediciones y distribución de filas.
- **M2 Sistemas paramétricos:** filas, módulos, vanos, niveles, bastidores, largueros, brazos, carriles, rodillos, palés, tolerancias, holguras y despieces.
- **M3 3D:** ensamblaje por componentes, vistas ortográficas/perspectiva, selección, interferencias geométricas y sincronización 2D/3D.
- **M4 Biblioteca fabricante:** fabricante, producto, revisión, dimensiones, geometría, material, propiedades, uniones, límites, evidencia documental y estado de validación.
- **M5 Ingeniería estructural (futuro separado):** acciones, combinaciones, imperfecciones, apoyos, modelo, análisis, verificaciones y registro reproducible de solver/entradas/resultados.
- **M6 Inspección (futuro):** instalación, componente, daño, ubicación, fotografías, clasificación, recomendaciones y seguimiento.
- **M7 Documentación:** planta, alzados, secciones, despiece, memoria de hipótesis, cálculo cuando proceda, materiales, placa y revisiones.

## 4. Taxonomía de sistemas

El catálogo de alcance debe incluir tipologías independientes (no implica que todas tengan cálculo implementado):
1. Paletización convencional/selectiva APR.
2. Doble profundidad.
3. Drive-In.
4. Drive-Through.
5. Push-Back.
6. Pallet Flow FIFO.
7. Carton Flow.
8. Cantilever unilateral.
9. Cantilever bilateral.
10. Pallet Shuttle/radio-shuttle.
11. Bases móviles para palés.
12. Archivo móvil/compactus.
13. Picking, shelving y longspan.
14. Entreplantas y multinivel.
15. VNA/pasillo muy estrecho.
16. Autoportante/silo.
17. AS/RS, transelevadores y miniload.
18. Transportadores, transferencias y equipos auxiliares.
19. Portabobinas, portaneumáticos, portabidones y soportes especiales.
20. Estanterías para cargas largas, barras y perfiles.
21. Sistemas verticales automáticos/elevadores de bandejas.
22. Almacenamiento APQ (armarios, contenedores, cubetos) como dominio aparte.
23. Jaulas y almacenamiento de botellas de gases como dominio especializado.
24. Palés, contenedores, muelles y niveladores como auxiliares logísticos.

## 5. Componentes paramétricos por familia

**Convencional/doble profundidad:** bastidor, puntal, diagonal, horizontal, pie/placa base, anclaje, larguero, conector, seguro, protector, malla, panel, estante, soporte de palé, nivel de carga, módulo/vano, fila simple/doble, separador y arriostramiento. Parámetros geométricos: altura, fondo, ancho de vano, paso de puntales, número de vanos, niveles, cotas, sección, espesores, orientación y holguras.

**Cantilever:** columna, base, brazo, ménsula, arriostramiento longitudinal/transversal, tirante, tope, soporte de brazo, placa y anclaje; unilateral/bilateral. Parámetros: altura, profundidad de base, longitud e inclinación del brazo, paso vertical, separación de columnas, módulos, niveles y distribución de carga.

**Drive-In/Drive-Through:** bastidores, carriles de apoyo, ménsulas, guías, topes, arriostramientos superiores/traseros, entradas, niveles y calles. Parámetros: profundidad de calle, niveles, carriles, palés por profundidad, anchura, altura y sentido de carga/descarga.

**Push-Back:** bastidores, canales, carros, ruedas, carriles inclinados, topes, frenos, separadores y niveles. Parámetros: profundidad del canal, palés/canal, pendiente, ancho de palé y número de canales/niveles.

**Pallet Flow/Carton Flow:** canales, rodillos, ruedas, carriles, frenos, reguladores de velocidad, separadores, guías y topes. Parámetros: longitud, pendiente, ancho útil, carga por unidad, tipo/paso de rodillo, velocidad y capacidad de frenado.

**Shuttle:** bastidores, raíles, canales, carros, topes, interfaces, estaciones, sensores, protecciones y zonas de seguridad. Parámetros: sección de canal, longitud, número de palés, gálibos, holguras y modelo de carro.

**Bases móviles:** bases rodantes, carriles, ruedas, accionamiento, transmisión, sensores, enclavamientos, topes, control y estructura rack. Parámetros: longitud, número de filas, carga, velocidad, separación y recorrido.

**Picking/shelving/longspan:** montantes, largueros, estantes, bandejas, refuerzos, diagonales, soportes, cajones, separadores y mallas. Parámetros: ancho, fondo, altura, paso de niveles, material, espesor y carga declarada.

**Entreplantas/multinivel:** pilares, vigas principales/secundarias, correas, forjado, placas, escaleras, barandillas, rodapiés, puertas de carga, cerramientos y anclajes. Parámetros: luces, retícula de pilares, cotas, cargas distribuidas/puntuales y huecos.

**Autoportante/silo:** bastidores, arriostramientos, vigas, correas, cubierta, fachada, cerramientos, portones, carriles, apoyos y cimentación. Acciones ambientales/edificio requieren dominio de cálculo específico.

**AS/RS/miniload/transportadores:** estructuras rack, carriles guía, raíles, mástil, carro, horquillas, transportadores, elevadores, transferencias, sensores y resguardos. Separar rack y máquina automática.

**Soportes especiales/logística:** cunas, ejes, soportes de bobina, brazos, retenciones, portaneumáticos, portabidones, jaulas, contenedores, palés, niveladores y muelles. Registrar carga, centro de gravedad y restricciones solo con evidencia.

## 6. Esquema común de datos

Cada componente/producto debe almacenar:
- Identidad: `id`, `family`, `systemType`, `componentType`, `name`, `manufacturerId`, `productId`, `productRevisionId`.
- Geometría: `widthMm`, `heightMm`, `depthMm`, `thicknessMm`, `lengthMm`, `sectionId`, `holePattern`, `connectionGeometry`, `clearancesMm`, `tolerancesMm`.
- Material: `materialId`, `grade`, `finish`, densidad y propiedades elásticas solo si documentadas.
- Parámetros: nombre, valor, unidad, dominio, restricciones, valor por defecto y editable/no editable.
- Evidencia: `sourceDocumentId`, página/sección, URL, revisión de fuente, método de extracción y nota.
- Validación: `dataStatus` (`unverified`, `extracted`, `reviewed`, `manufacturer_confirmed`, `engineer_approved`), revisor, fecha, alcance y limitaciones.
- Resistencia: tablas/capacidades/rigideces por separado, con unidades, condiciones, configuración, método, fabricante, revisión y evidencia.
- CAD: geometría 2D/3D, formato nativo, capas, nombre de bloque, unidades, origen, orientación y comprobación de escala.

**Regla:** ningún dato resistente se copiará a una geometría genérica. Geometría y capacidad tienen estados de validación independientes.

## 7. Niveles de evidencia

- **G0 conceptual:** forma visual aproximada, no dimensional.
- **G1 dimensional de referencia:** dimensiones publicadas/extraídas, pendientes de contraste con modelo real.
- **F1 fabricante documentado:** fuente oficial de fabricante y producto/revisión exactos.
- **V1 verificado:** dimensiones revisadas contra plano/ficha oficial o medición fiable, con revisión registrada.
- **E1 ingeniería aprobada:** datos y uso aprobados por profesional competente para alcance/proyecto concretos.

No asignar niveles por intuición. Una referencia web o dibujo genérico no son F1.

## 8. Normativa detectada en NORMATIVA.zip

Referencias presentes, entre otras:
- UNE-EN 15512:2021+A1:2024 (archivo incluido; verificar edición oficial vigente, alcance y condición de copia).
- UNE-EN 15629:2009.
- UNE-EN 15635:2010.
- UNE-EN ISO/IEC 17020:2012.
- UNE 58013:2016.
- UNE 58014:2012 y UNE 58014:2025.
- UNE 58018:2022.
- NTP 298, NTP 618, NTP 713 y NTP 852.
- DIN 931, boletín FEM/ERF y documentos de base legal/validación de uso seguro.

No asumir vigencia, equivalencia ni aplicabilidad por el nombre del archivo. Verificar edición oficial vigente, ámbito, modificaciones, disposiciones nacionales y requisitos contractuales. Los extractos no sustituyen la norma original. Respetar licencias y derechos de acceso; no redistribuir normas protegidas.

## 9. Documentación técnica del archivo

NORMATIVA.zip contiene 57 entradas: 52 ficheros, 33 PDF, 18 DOC y 1 MSG (más carpetas). El inventario automatizado registró 52 documentos y extrajo texto de 50: 32 PDF con texto, 1 PDF con extracción escasa/posible escaneo, 18 DOC y 1 MSG pendiente de conversión especializada. Incluye normas/NTP, catálogos Mecalux, Esnova, Record y Kimer, manuales convencionales, cantilever, compacta, dinámica y móviles, tablas de carga y compendios.

La extracción automática facilita búsqueda, pero no equivale a revisión técnica; las tablas/figuras deben contrastarse visualmente. Los DOC antiguos pueden perder formato. El MSG requiere conversión especializada. Consultar el paquete de continuidad adjunto para el registro por ruta, tamaño, hash y texto extraído.

## 10. Biblioteca CAD externa — estado real

El ZIP `Biblioteca_CAD_Industrial_Indice_y_Enlaces.zip` contiene inventario CSV, enlaces y advertencias, **no los binarios DWG/DXF**. La descarga de binarios no se completó y no se validaron archivos.

Enlaces recopilados de Indutorial:
- Estantería selectiva: vano simple y fila de tres vanos, DWG/DXF.
- Cantilever unilateral de tres columnas, DWG/DXF.
- Palé europeo, industrial y GMA, DWG/DXF.
- Nivelador de muelle hidráulico, DWG/DXF.
- Contenedores ISO 20 ft, 40 ft y 40 ft High Cube, DWG/DXF.

Las dimensiones son representativas y deben comprobarse en el archivo real y frente al fabricante. La fuente declara uso personal/comercial, pero no se debe inferir permiso de redistribución de binarios. Mantener enlace a la fuente y registro de licencia. El inventario CSV contiene 20 filas (formatos DWG/DXF duplican cada elemento).

## 11. Fabricantes de referencia a investigar

Mecalux, Estanterías Record, ATOX, AR Racking, SSI Schäfer, Dexion, stow, BITO, Esnova, Polypal, Permar, OHRA, Jungheinrich, Provost, Esmena, Tecny Stand, Gonvarri Material Handling, Logisprix, Noega Systems, Kimer y Ramada Storax. La mención identifica posibles fuentes de gama; no certifica que un modelo concreto esté documentado ni que sus datos se puedan reutilizar.

## 12. Modelo de dominio recomendado

Entidades: `Project`, `Site`, `Building`, `Level`, `Grid`, `Zone`, `Obstacle`, `AccessOpening`, `StorageSystem`, `RackRow`, `RackBay`, `Frame`, `Upright`, `Beam`, `Bracing`, `Connector`, `BasePlate`, `Anchor`, `Deck`, `StoredUnitLoad`, `Material`, `Section`, `Manufacturer`, `Product`, `ProductRevision`, `TestEvidence`, `LoadCase`, `LoadCombination`, `SupportCondition`, `AnalysisModel`, `AnalysisRun`, `Verification`, `Inspection`, `DamageRecord`, `RepairRecord`, `Document`, `Revision`, `AuditEvent`.

`Product`, `ProductRevision` y `TestEvidence` deben permanecer separados. Una nueva revisión no sobrescribe la revisión histórica usada en un proyecto existente. Registrar autor, fecha, fuente y motivo de los cambios.

## 13. CAD y formatos

Prioridad: JSON nativo versionado → SVG → DXF → PDF → formatos 3D/IFC tras definir mapeo. No declarar compatibilidad DWG sin librería/servicio y pruebas reales. Mantener unidades explícitas (mm), origen, escala, orientación, capas, IDs estables y transformaciones reproducibles. Importar siempre a una copia; nunca modificar originales.

## 14. Hoja de ruta recomendada

1. Consolidar modelo de dominio y persistencia.
2. Mejorar CAD 2D: línea/rectángulo, cotas, zoom/pan, capas, undo/redo y selección múltiple.
3. Biblioteca paramétrica genérica: palés, vano convencional, fila convencional y cantilever.
4. Generar planta/alzado/sección desde un único modelo.
5. Despiece y listado de componentes.
6. Importador DXF con validación de unidades/entidades; exportador DXF probado externamente.
7. Biblioteca de fabricantes con revisiones y evidencia.
8. Módulos Drive-In, Push-Back, Flow, Shuttle, bases móviles, picking y entreplantas.
9. Visualización 3D sincronizada.
10. Definir motor de cálculo separado solo tras fijar métodos, referencias, pruebas numéricas y revisión independiente.

## 15. Pendientes críticos

- Confirmar vigencia y aplicabilidad de normas; distinguir ediciones presentes.
- Revisar visualmente tablas/anexos y aplicar OCR a escaneos.
- Contrastar conversiones de DOC antiguos con originales.
- Resolver el MSG de UNE 58014.
- Asociar cada tabla de cargas a fabricante, familia, revisión, configuración e hipótesis exactas.
- Descargar y verificar binarios CAD; validar licencia, unidades y escala.
- Solicitar fichas CAD/BIM oficiales por fabricante y referencia.
- Definir límites de uso: preliminar, oferta, fabricación, inspección y cálculo.
- Añadir pruebas geométricas y pruebas de import/export con software CAD externo.

## 16. Reglas de continuidad

1. Antes de programar, leer esta memoria y `PROJECT_SPEC.md`.
2. Consultar el estado real de `main`, commits y CI.
3. No duplicar documentación ni sobrescribir datos sin comparar revisiones.
4. Mantener fuente, versión, unidad, tolerancia y estado de validación en cada dato técnico.
5. No tratar datos de fabricantes distintos como intercambiables.
6. No mezclar RES con GSA ni VerificaRacks Pro.
7. No convertir dibujos conceptuales en datos de cálculo.
8. Agrupar cambios en commits coherentes; ejecutar typecheck, tests y build.
9. No declarar una función terminada sin pruebas y verificación real.
10. Si falta información, marcarla como pendiente; no inventar.

## 17. Prompt de reanudación

> Continúa Rack Engineering Studio (RES) usando `docs/RES_MASTER_CONTEXT.md`, `PROJECT_SPEC.md` y el paquete de continuidad documental. Primero consulta GitHub y CI. Respeta la separación entre CAD, biblioteca de fabricantes y cálculo estructural; conserva procedencia, revisión, unidades y estado de validación. No mezcles RES con GSA ni VerificaRacks Pro. Prioriza catálogo paramétrico y trazabilidad, sin presentar geometría orientativa como capacidad resistente.


## Implementación 0.3 — sistema convencional paramétrico
- El modelo incorpora `RackSystem` como agregado paramétrico. Su huella en planta se almacena en `bounds`; longitud = `bayCount × bayWidthMm` y profundidad = `depthMm`.
- Parámetros persistidos: número/ancho de vanos, profundidad, altura, niveles, palets por nivel y dimensiones de palet, anchura gráfica de montante, paneles de arriostramiento y opciones de símbolos de anclajes/protectores.
- Planta, Alzado y Perfil se proyectan desde el mismo agregado; no son dibujos independientes. El movimiento del conjunto se realiza en planta; alzado y perfil son vistas de inspección.
- El renderizado es esquemático y no representa un detalle constructivo ni acredita dimensiones de fabricante. Los símbolos no son comprobaciones de ingeniería.
- El JSON sigue en schemaVersion 1 y el parser valida el nuevo tipo.
- Siguiente: despiece derivado, biblioteca de perfiles/componentes trazable, duplicación de filas y distribución en nave.
