# Arquitectura de motores — Rack Engineering Studio

## Objetivo
RES se organiza en cuatro motores especializados que comparten un modelo de proyecto y referencias de entidad estables. La interfaz React coordina los motores; no debe contener reglas geométricas o estructurales críticas.

## Los cuatro motores
| Motor | Responsabilidad | Salidas principales |
|---|---|---|
| 2D | Edición, distribución, capas, cotas y documentación de planos | Entidades 2D, dimensiones, láminas y exportaciones |
| 3D | Sólidos, perfiles, geometría y ensamblajes | Sólidos, perfiles, ensamblajes y formatos neutros |
| Paramétrico | Tipologías, componentes, parámetros y reglas de generación | Instancias configuradas y entidades generadas |
| Cálculo | Modelo de análisis, análisis estructural y comprobaciones trazables | Desplazamientos, reacciones, verificaciones y registros de auditoría |

## Dependencias permitidas
- La interfaz coordina los cuatro motores.
- El motor paramétrico puede solicitar geometría al motor 3D y proyecciones al motor 2D mediante contratos.
- Los motores 2D y 3D consumen entidades generadas por el motor paramétrico.
- El motor de cálculo recibe una representación estructural derivada de entidades seleccionadas; no calcula directamente sobre primitivas de pantalla.
- El motor de cálculo devuelve resultados vinculados a identificadores de origen y no modifica la geometría CAD.
- Ningún motor importa componentes internos de otro motor: la comunicación usa contratos públicos.

## Modelo común y trazabilidad
El proyecto conserva su esquema JSON e identificadores actuales. Los contratos de src/engines/contracts.ts definen el límite inicial de integración. Cada operación recibe proyecto, revisión y unidades. Los datos técnicos deben conservar procedencia y estado de validación. Un dato inferido o extraído no se convierte automáticamente en verificado. Las referencias normativas deben identificar edición y cláusula antes de usarse en una comprobación.

## Estado de implementación
- **Motor 2D:** existe una primera implementación de lienzo, entidades, navegación y composición de láminas. Siguen pendientes cotas CAD completas, edición libre de viewports, deshacer/rehacer y exportación DXF/PDF directa.
- **Motor paramétrico:** existe un generador geométrico preliminar de estantería convencional. Las piezas y dimensiones son representaciones conceptuales, no perfiles ni datos comerciales validados.
- **Motor 3D:** todavía no existe un kernel de sólidos ni un sistema de ensamblajes completo. El modelo conserva coordenadas 3D para proyectar piezas en vistas 2D. La selección de kernel requiere prueba técnica y revisión de licencia.
- **Motor de cálculo:** el prototipo Python motor_calculo_estructural_prototipo_0.1.zip se mantiene como base independiente. Su solver de celosías 2D y sus comprobaciones preliminares no constituyen un motor general de racks ni acreditan cumplimiento normativo.

## Estructura objetivo
```text
src/
  cad2d/       # Motor 2D y adaptadores de presentación
  geometry/    # Geometría neutra y transformaciones
  domain/      # Modelo de proyecto y dominio paramétrico
  engines/
    contracts.ts
    adapters/
  parametric/  # Definiciones y generadores por tipología
  geometry3d/  # Adaptador del kernel 3D
  engineering/ # Adaptador del motor estructural
  persistence/
  ui/
```

## Requisitos funcionales derivados de referencia técnica
La especificación independiente `docs/SHELVsoft_REFERENCE_SPEC.md` concreta el flujo de proyecto, los requisitos de cada motor, el esquema de trazabilidad, el contenido de informes, los niveles de validación y los criterios de liberación. Es una especificación propia basada en análisis autorizado de un informe de ejemplo; no implica que las capacidades avanzadas estén implementadas. En particular, el análisis espacial, las uniones semirrígidas y los efectos de segundo orden son objetivos por validar, no capacidades actuales.

## Secuencia de integración
1. Congelar contratos y reforzar pruebas del modelo existente.
2. Completar capacidades CAD 2D: capas, cotas, historial, distribución y exportación.
3. Separar definiciones paramétricas de la interfaz y ampliar tipologías.
4. Realizar una prueba de concepto del kernel 3D y seleccionar una estrategia de integración.
5. Adaptar el motor estructural Python y construir un banco de validación independiente.
6. Integrar parametrización, geometría, documentación y análisis estructural trazable.

## Restricciones de seguridad técnica
Los resultados estructurales se identificarán como experimentales hasta superar validación independiente y revisión técnica. No se generarán certificados ni declaraciones automáticas de conformidad. Hipótesis, combinaciones, datos de material, referencias normativas y versiones del solver deben quedar registradas.