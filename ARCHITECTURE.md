# Arquitectura

Rack Engineering Studio se estructura en cuatro motores independientes coordinados por la aplicación principal:
1. **Motor 2D:** edición, distribución, capas, cotas, planos y exportación.
2. **Motor 3D:** geometría, sólidos, perfiles y ensamblajes.
3. **Motor paramétrico:** tipologías, componentes, configuraciones y reglas de generación.
4. **Motor de cálculo:** análisis estructural y comprobaciones trazables, mediante un modelo de análisis separado del CAD.

## Principios
- El modelo de dominio persistente es la fuente de verdad; el lienzo no lo es.
- El modelo común usa milímetros para geometría.
- Las entidades mantienen identificadores estables y referencias de revisión.
- Los motores se comunican mediante contratos públicos en src/engines/contracts.ts.
- El motor de cálculo no opera directamente sobre primitivas de pantalla.
- La interfaz coordina motores, pero no sustituye sus reglas internas.
- La procedencia y el estado de validación de datos técnicos se conservan.

## Módulos actuales
- domain: entidades, proyecto y agregado paramétrico convencional.
- geometry: operaciones geométricas y transformaciones.
- cad2d: interacción y renderizado de vistas.
- persistence: serialización JSON versionada.
- ui: interfaz React y composición de láminas SVG.
- engines: contratos de integración de los cuatro motores.
- engineering: reservado para adaptadores y motor de cálculo independiente.

## Estado
El motor 2D y el generador paramétrico convencional tienen implementación inicial. El motor 3D aún no dispone de kernel de sólidos integrado. El motor de cálculo se mantiene independiente y experimental hasta completar su adaptación y validación.
Detalle: docs/ENGINE_ARCHITECTURE.md.