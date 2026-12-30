# Especificación funcional y técnica de referencia — RES

**Estado:** especificación de producto derivada de análisis autorizado de un informe de ejemplo de SHELVsoft Europa.  
**Alcance:** definir capacidades y requisitos propios para Rack Engineering Studio (RES). No es una reproducción del software ni una transcripción del informe de referencia.

## 1. Criterio de uso de la referencia

El informe autorizado se utiliza para estudiar estructura funcional, clases de datos, secuencia de análisis, familias de comprobaciones y presentación de resultados. La implementación de RES debe ser independiente: código propio, modelo de datos propio, formulación documentada y pruebas independientes.

La autorización comunicada por el titular del proyecto permite analizar el documento aportado para este desarrollo. No se presupone que cubra código fuente, otros documentos, redistribución del informe, marcas, interfaz, textos, gráficos o explotación comercial de material de terceros. Mantener el documento original fuera del repositorio público salvo autorización expresa para publicarlo.

## 2. Flujo de trabajo objetivo

1. Crear proyecto y definir instalación, cliente, emplazamiento, autor, revisión y unidades.
2. Modelar nave, obstáculos, zonas operativas y condiciones geométricas.
3. Seleccionar tipología de almacenaje y generar configuración paramétrica.
4. Asociar componentes, perfiles, materiales y productos a revisiones concretas de fabricante.
5. Definir unidades de carga, niveles, cargas por posición y distribución.
6. Construir modelo geométrico 3D y comprobar coherencia de ensamblaje.
7. Definir hipótesis, apoyos, acciones, combinaciones y parámetros del análisis.
8. Ejecutar análisis con solver y versión identificados.
9. Ejecutar verificaciones por componente y estado límite, registrando ecuación, entradas, procedencia, resultado y utilización.
10. Revisar desplazamientos, deformaciones, reacciones, holguras e interferencias.
11. Emitir planos, despiece, lista de materiales, tablas de capacidad e informe técnico con límites y advertencias.
12. Congelar la revisión: conservar modelo, entradas, datos de fabricante, solver, resultados y documentos emitidos.

## 3. Requisitos por motor

### M1 — CAD 2D

- Planta de nave y distribución de sistemas, pasillos, zonas, obstáculos y accesos.
- Capas con visibilidad, bloqueo, orden y asignación.
- Cotas asociativas y anotaciones; no convertir cotas gráficas en parámetros resistentes.
- Vistas derivadas de un único modelo paramétrico: planta, alzado, perfil y secciones.
- Composición de láminas A0–A4, cajetín, escala, revisión, leyenda y referencias.
- Exportación comprobada a SVG/PDF y, en fase posterior, DXF; conservar unidades y escala.

**Aceptación:** una modificación geométrica actualiza las vistas derivadas sin duplicar geometría; la lámina exportada conserva escala, cajetín, textos y cotas.

### M2 — Geometría 3D

- Sólidos y perfiles con sistema local, transformaciones y unidades explícitas.
- Ensamblajes jerárquicos: sistema → fila → módulo → bastidor/nivel → componente.
- Uniones representadas como entidades explícitas, no como contacto visual implícito.
- Vistas ortográficas, perspectiva, selección y medición.
- Detección geométrica de colisiones, separación y holguras; diferenciar colisión geométrica de incumplimiento normativo.
- Importación/exportación neutral mediante adaptadores de kernel.

**Aceptación:** las vistas 2D y 3D se derivan de la misma revisión de modelo; las operaciones geométricas fallidas generan incidencias explícitas y no corrompen el proyecto.

### M3 — Paramétrico

- Biblioteca de tipologías y definiciones versionadas.
- Parámetros tipados con unidad, límites, obligatoriedad, valor por defecto y reglas de dependencia.
- Componentes identificados por fabricante, producto y revisión; geometría, material y capacidad son registros separados.
- Generación reproducible de vanos, bastidores, niveles, largueros, diagonales, bases, anclajes, protecciones y accesorios.
- Despiece y cantidades derivados de la instancia generada.
- Validación de configuración, compatibilidad de componentes y rangos geométricos.
- Extensión gradual a convencional, doble profundidad, Drive-In/Through, cantiléver, Push-Back, Pallet Flow, Shuttle, bases móviles, picking, entreplantas y AS/RS.

**Aceptación:** mismos parámetros y versiones de definición producen la misma estructura e identificadores deterministas; cualquier dato ausente o no verificado queda marcado y no se rellena con supuestos silenciosos.

### M4 — Cálculo estructural

El motor recibe un modelo de análisis independiente del dibujo. El informe de referencia muestra la necesidad de un análisis espacial, grados de libertad nodales, rigideces de unión y efectos de segundo orden. Estos son objetivos de capacidad, no funciones que debamos declarar implementadas desde el inicio.

Capacidades objetivo, por etapas:

1. Modelo de barras 2D y 3D, nodos, elementos, secciones, materiales y condiciones de contorno.
2. Acciones, casos y combinaciones con factores y referencias versionadas.
3. Análisis lineal, estabilidad y detección de mecanismos.
4. Rigideces de uniones y apoyos con curvas/leyes documentadas.
5. Segundo orden e imperfecciones, con control de convergencia.
6. Verificaciones separadas por componente: montantes, largueros, diagonales, uniones, placas base, anclajes y soporte/cimentación cuando el alcance y los datos lo permitan.
7. Estados límite últimos y de servicio: resistencia, estabilidad, desplazamientos, flechas, deformaciones y holguras.
8. Registro reproducible de entradas, hipótesis, ecuaciones, unidades, resultados, utilización, estado, solver, versión y advertencias.

**Aceptación:** cada resultado puede reconstruirse desde el modelo congelado; no se muestra «cumple» si faltan datos obligatorios, si la referencia normativa no está identificada o si el método no está validado para ese caso.

## 4. Datos y trazabilidad obligatorios

Cada propiedad técnica debe incluir:

- valor y unidad SI;
- entidad y componente de origen;
- procedencia: usuario, fabricante, ensayo, cálculo, extracción documental o hipótesis;
- documento, página/sección, revisión y fecha, cuando exista;
- estado: `unverified`, `extracted`, `reviewed`, `manufacturer_confirmed` o `engineer_approved`;
- responsable y fecha de revisión;
- alcance y limitaciones de uso.

Los valores de ejemplo del informe de referencia no deben trasladarse como propiedades reales de un fabricante. Una propiedad geométrica verificada no implica que la resistencia esté verificada. Las tablas de capacidad solo se aplican a la configuración, componentes, uniones, hipótesis y revisión exactas a las que pertenecen.

## 5. Informe técnico propio

El generador documental debe producir secciones configurables:

1. Portada y control documental.
2. Objeto, alcance y descripción de la instalación.
3. Tipología y configuración geométrica.
4. Materiales, perfiles, componentes y procedencia de datos.
5. Normativa y ediciones utilizadas.
6. Hipótesis, condiciones de contorno y limitaciones.
7. Modelo de cálculo, discretización y método del solver.
8. Acciones, casos y combinaciones.
9. Resultados globales: desplazamientos, reacciones y estabilidad.
10. Verificaciones por componente y unión.
11. Estado de servicio y holguras.
12. Tablas de capacidad por configuración, solo cuando estén justificadas.
13. Planos, vistas, despiece y lista de materiales.
14. Advertencias, datos pendientes, revisión y aprobación.

Cada tabla y figura debe incluir identificador, unidades, revisión del modelo y referencia a sus datos de origen. El informe debe distinguir claramente resultados calculados, valores declarados por fabricante, datos de ensayo e hipótesis.

## 6. Validación y niveles de confianza

- **V0 — no evaluado:** faltan datos o no se ha ejecutado comprobación.
- **V1 — experimental:** cálculo ejecutado, sin validación independiente suficiente.
- **V2 — verificado numéricamente:** contraste con soluciones analíticas o casos de referencia documentados.
- **V3 — validado para alcance definido:** contraste independiente, revisión técnica y límites de aplicación aprobados.

No usar V3 como estado general del producto: la validación debe asociarse a solver, versión, tipo de elemento, método, comprobación y rango de aplicación. Ningún nivel constituye por sí solo certificación del sistema instalado.

Banco de pruebas mínimo: celosía con solución analítica, viga simplemente apoyada, voladizo, pórtico, columna con pandeo de Euler, sensibilidad de malla, estabilidad de apoyos, equilibrio de fuerzas/reacciones, simetría y casos de regresión. Las comprobaciones de componentes requieren casos independientes y revisión de formulaciones.

## 7. Arquitectura y límites

- La UI coordina; no contiene cálculo estructural ni generación paramétrica crítica.
- El motor paramétrico produce entidades de dominio y solicita geometría a 3D.
- El motor 2D genera vistas y documentos desde el modelo compartido.
- El motor estructural consume una conversión explícita del modelo paramétrico y devuelve resultados vinculados a IDs de origen.
- Ningún motor modifica silenciosamente los datos de otro.
- Todos los intercambios declaran versión de contrato, unidades y revisión.
- El cálculo no debe ejecutarse sobre primitivas de pantalla ni inferir propiedades resistentes desde la forma visual.

## 8. Fuera de alcance de la primera entrega

- Declaración automática de conformidad normativa.
- Certificados, placas de carga aprobadas o firma profesional automática.
- Capacidades resistentes genéricas sin fabricante/configuración/evidencia.
- Cálculo de cimentaciones o losas sin datos y método específico.
- Reproducción de interfaz, textos, gráficos o código propietario de SHELVsoft.
- Importación de valores de ejemplo como catálogo comercial o datos validados.

## 9. Orden de implementación recomendado

1. Consolidar modelo común, procedencia, revisión y contratos.
2. Completar el generador paramétrico convencional y sus pruebas geométricas.
3. Implementar despiece y documento técnico geométrico (sin cálculo).
4. Construir un modelo estructural intermedio y conversor explícito.
5. Ampliar el prototipo estructural: unidades, validación de entradas y pruebas analíticas.
6. Implementar solver de pórticos 2D; después 3D y segundo orden por hitos verificables.
7. Añadir comprobaciones de componentes una a una con casos de contraste.
8. Implementar generador de informes que solo publique resultados disponibles y estados de validación reales.

**Regla de liberación:** una capacidad no se marca como terminada por existir una interfaz o un contrato. Requiere implementación, pruebas automatizadas, evidencia de validación y documentación de límites.
