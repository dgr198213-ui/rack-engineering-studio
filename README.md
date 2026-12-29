# Rack Engineering Studio (RES)

Aplicación CAD especializada en el diseño geométrico y la documentación de instalaciones de almacenamiento industrial.

## Arquitectura
RES evoluciona hacia cuatro motores especializados coordinados por una aplicación principal:
1. **Motor 2D:** edición, distribución, capas, cotas, planos y exportaciones.
2. **Motor 3D:** sólidos, perfiles, geometría y ensamblajes.
3. **Motor paramétrico:** tipologías, componentes, configuraciones y generación de sistemas.
4. **Motor de cálculo:** análisis estructural y comprobaciones con trazabilidad.
Los motores comparten referencias de entidades y contexto de revisión, pero mantienen responsabilidades independientes. Sus contratos iniciales están definidos en src/engines/contracts.ts.

## Estado actual
- Editor 2D con cuadrícula, entidades de edificio, selección, movimiento y navegación.
- Generador paramétrico preliminar de estantería convencional con piezas geométricas.
- Tres representaciones coordinadas: planta, alzado frontal y perfil lateral.
- Navegación del espacio de modelo: zoom y desplazamiento.
- Presentación A1, A2, A3 y A4 con viewports, escalas, cajetín y salida SVG mediante impresión/PDF.
- Persistencia de proyecto JSON v1 y validación de importación.
- Contrato inicial de catálogo de fabricantes con trazabilidad de fuente y estado de validación.
- Contratos de integración para los cuatro motores.

## Estado por motor
| Motor | Estado |
|---|---|
| 2D | Primera implementación; faltan capas completas, cotas CAD, historial y exportación DXF/PDF directa |
| 3D | Pendiente de integrar un kernel de sólidos |
| Paramétrico | Generador preliminar de sistema convencional; otras tipologías pendientes |
| Cálculo | Prototipo independiente experimental; pendiente de adaptación y validación |

## Inicio local
Requisitos: Node.js 20+ y npm.
```bash
npm install
npm run dev
```

## Verificación
```bash
npm run typecheck
npm run test
npm run build
```

## Flujo actual
1. Configura los parámetros del sistema convencional y pulsa **Añadir sistema completo**.
2. Cambia entre **Planta**, **Alzado** y **Perfil** para inspeccionar el conjunto.
3. Selecciona piezas desde el lienzo o el despiece para consultar y editar sus propiedades.
4. Abre **Presentación / Lámina** para configurar formato, orientación, escalas y cajetín.
5. Exporta el proyecto JSON o imprime/guarda la lámina en PDF.

## Límites técnicos
La geometría paramétrica actual es preliminar. Sus perfiles, secciones y dimensiones no son datos comerciales ni detalles constructivos validados. El motor de cálculo no está integrado en la aplicación y no se realizan comprobaciones de ingeniería. RES no acredita cumplimiento normativo y no debe utilizarse como documento de cálculo, certificación o aprobación.

## Documentación
- Arquitectura de motores: docs/ENGINE_ARCHITECTURE.md
- Memoria maestra: docs/RES_MASTER_CONTEXT.md
- Especificación: PROJECT_SPEC.md
- Arquitectura: ARCHITECTURE.md
- Hoja de ruta: ROADMAP.md