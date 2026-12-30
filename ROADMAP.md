# Hoja de ruta

## 0.3 — Base CAD y sistema convencional
- [x] Cuadrícula, coordenadas en milímetros, entidades de edificio y selección/movimiento.
- [x] Generador preliminar de conjunto convencional y piezas geométricas.
- [x] Planta, alzado frontal y perfil lateral desde el mismo agregado.
- [x] Navegación básica y composición de láminas A1–A4.
- [x] Contratos iniciales de integración de los cuatro motores.
- [ ] Pruebas de regresión y robustez del modelo y del editor.

## Especificación de referencia SHELVsoft
- [x] Analizar el informe autorizado como referencia funcional, sin copiar implementación propietaria.
- [x] Definir requisitos por motor, trazabilidad, informe técnico y niveles de validación en `docs/SHELVsoft_REFERENCE_SPEC.md`.
- [ ] Convertir los requisitos en casos de uso y pruebas de aceptación incrementales.

## 0.4 — Motor 2D
- [x] Capas operativas: visibilidad, bloqueo, creación, renombrado, asignación de entidades y orden de apilado.
- [x] Selección múltiple, movimiento conjunto, duplicación y eliminación con protección de capas bloqueadas.
- [x] Deshacer/rehacer con historial acotado, botones y atajos Ctrl/Cmd+Z, Ctrl/Cmd+Y y Ctrl/Cmd+Shift+Z.
- [x] Cotas lineales/alineadas por dos puntos en planta, persistentes, editables y visibles en láminas.
- [x] Cotas angulares con arco y cadenas de cotas por puntos consecutivos, editables y persistentes.
- [ ] Edición libre de viewports, escalas y cajetines.
- [x] Exportación DXF 2000 (AC1015), geometría 2D en milímetros, capas visibles, cotas lineales, angulares y cadenas.\n- [ ] Exportación PDF directa y opciones avanzadas de intercambio DXF (bloques, estilos de cota y referencias externas).
- [ ] Distribución de filas, pasillos y zonas con reglas configurables.

## 0.5 — Motor paramétrico
- [ ] Separar definiciones, parámetros y generadores de la interfaz.
- [x] Definiciones paramétricas iniciales de secciones C, tubo rectangular y angular L, con contornos 2D y procedencia genérica explícita.
- [ ] Biblioteca trazable de perfiles y componentes de fabricante.
- [x] Definición tipada inicial del convencional y validación de parámetros geométricos.
- [x] Despiece agrupado por tipo y dimensiones con exportación CSV.
- [x] Geometría explícita de diagonales alternas mediante extremos 3D y representación coherente en perfil y lámina.
- [ ] Convencional robusto y probado: reglas de fabricante, tolerancias y regresión geométrica pendientes.
- [x] Relaciones topológicas genéricas larguero-montante con referencias de piezas; geometría real de conectores aún no definida.
- [ ] Cantiléver, compactación, dinámica, picking y entreplantas.
- [ ] Reglas de configuración y validación geométrica por tipología.

## 0.6 — Motor 3D
- [x] Evaluación documental preliminar de kernels en `docs/GEOMETRY_KERNEL_DECISION.md`.
- [x] Prueba técnica aislada OCCT-WASM: booleanas, validez B-Rep, STEP round-trip y build Vite del Web Worker; ejecución en navegador y comparación de alternativas pendientes.
- [x] Conversión inicial de piezas paramétricas a primitivas 3D neutras e independientes del renderizador.
- [x] Extrusión alámbrica de secciones paramétricas genéricas a lo largo de ejes de miembros; selección y cotas de perfil en propiedades.
- [x] Generación de mallas trianguladas cerradas desde perfiles C, L y tubo rectangular, con tapas y caras laterales.
- [x] Validación de mallas: índices, vértices finitos, triángulos no degenerados y aristas manifold.
- [ ] Kernel B-Rep, superficies exactas, operaciones booleanas y exportación CAD sólida.
- [x] Mallas de envolvente para placas base, anclajes cilíndricos esquemáticos, protecciones y palés; identificadas como aproximaciones genéricas.
- [x] Ensamblaje 3D neutro inicial con componentes, identidad y límites globales.
- [x] Orientación normalizada de miembros a partir de sus ejes, con cuaterniones.
- [x] Visor isométrico inicial integrado en el espacio de modelo, con giro, zoom, selección y sombreado de caras trianguladas.
- [ ] Vistas y exportaciones 3D neutras.
- [ ] Revisión de licencias y estrategia web/servidor/desktop.

## 0.7 — Motor de cálculo
- [ ] Adaptar el prototipo Python como motor independiente.
- [ ] Robustez numérica, unidades, validaciones y auditoría.
- [ ] Solver de pórticos 2D y banco de casos analíticos.
- [ ] Secciones, estabilidad, segundo orden y uniones por etapas.
- [ ] Combinaciones, referencias normativas versionadas y trazabilidad.
- [ ] Validación independiente y revisión técnica.

## 0.8 — Integración
- [ ] Derivar modelos 3D y estructurales desde instancias paramétricas.
- [ ] Vincular resultados con entidades y componentes de origen.
- [ ] Informes y planos coordinados.
- [ ] Pruebas integrales y control de versiones de los motores.

Los hitos no implican validación normativa ni aptitud para uso profesional hasta que existan pruebas independientes y revisión técnica documentada.