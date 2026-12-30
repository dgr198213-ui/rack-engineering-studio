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
- Generador paramétrico de estantería convencional con piezas geométricas.
- Registro de definiciones paramétricas con 6 tipologías (convencional, cantiléver, drive-in, push-back, pallet-live, entreplanta).
- Herramientas de distribución y alineación de entidades en el lienzo 2D.
- Tres representaciones coordinadas: planta, alzado frontal y perfil lateral.
- Navegación del espacio de modelo: zoom y desplazamiento.
- Presentación A1, A2, A3 y A4 con viewports, escalas, cajetín y salida SVG mediante impresión/PDF.
- Persistencia de proyecto JSON v1 y validación de importación.
- Exportación DXF 2000 (AC1015) con geometría en milímetros.
- Exportación STL ASCII para mallas trianguladas 3D.
- Contrato inicial de catálogo de fabricantes con trazabilidad de fuente y estado de validación.
- Contratos de integración para los cuatro motores.

## Estado por motor
| Motor | Estado |
|---|---|
| 2D | Editor funcional con capas, cotas lineales/angulares/cadenas, deshacer/rehacer, exportación DXF, distribución y alineación de entidades. Pendientes: edición libre de viewports, exportación PDF directa. |
| 3D | Mallas trianguladas cerradas desde perfiles paramétricos, ensamblajes neutros, visor isométrico con giro/zoom/selección, exportación STL. Pendiente: kernel B-Rep, superficies exactas, exportación STEP/IGES. |
| Paramétrico | Generador de sistema convencional + registro de definiciones con 6 tipologías, validación por tipología, valores por defecto. Pendientes: generadores geométricos de nuevas tipologías, biblioteca de fabricantes. |
| Cálculo | Prototipo independiente experimental; pendiente de adaptación y validación. |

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
1. Configura los parámetros del sistema conventional y pulsa **Añadir sistema completo**.
2. Cambia entre **Planta**, **Alzado** y **Perfil** para inspeccionar el conjunto.
3. Selecciona piezas desde el lienzo o el despiece para consultar y editar sus propiedades.
4. Usa las herramientas de **distribución** para alinear o espaciado múltiples sistemas.
5. Abre **Presentación / Lámina** para configurar formato, orientación, escalas y cajetín.
6. Exporta el proyecto JSON, el plano DXF, la lámina en PDF o la geometría 3D en STL.

## Nuevas functionalityes (v0.2.0)
- **Exportación STL**: Exporta mallas trianguladas 3D como archivos STL ASCII (`src/geometry/stlExport.ts`).
- **Registro paramétrico**: Definiciones centralizadas de tipologías con validación y valores por defecto (`src/domain/parametricRegistry.ts`).
- **Distribución y alineación**: Herramientas para distribuir entidades con espaciado configurable y alinearlas por borde o centro (`src/domain/distribution.ts`).

## Límites técnicos
La geometría paramétrica actual es preliminar. Sus perfiles, secciones y dimensiones no son datos comerciales ni detalles constructivos validados. El motor de cálculo no está integrado en la aplicación y no se realizan comprobaciones de ingeniería. RES no acredita cumplimiento normativo y no debe utilizarse como documento de cálculo, certificación o aprobación.

## Documentación
- Arquitectura de motores: docs/ENGINE_ARCHITECTURE.md
- Memoria maestra: docs/RES_MASTER_CONTEXT.md
- Especificación: PROJECT_SPEC.md
- Arquitectura: ARCHITECTURE.md
- Hoja de ruta: ROADMAP.md
