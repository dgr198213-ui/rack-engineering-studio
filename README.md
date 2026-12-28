# Rack Engineering Studio (RES)

RES es una aplicación CAD para diseño geométrico preliminar de instalaciones de almacenamiento industrial. El modelo central utiliza milímetros y se conserva en JSON versionado.

## Estado actual — 0.3.0
- Editor 2D con cuadrícula, entidades de edificio, selección y movimiento.
- Generador de ensamblaje convencional que crea piezas geométricas individuales: montantes, largueros delanteros/traseros por nivel, diagonales y travesaños de bastidor, placas base, anclajes, protectores y palets.
- Despiece geométrico con recuento por tipología; los componentes se proyectan desde coordenadas locales 3D del ensamblaje en planta, alzado y perfil.
- Al cambiar los parámetros principales se regenera la geometría de todas las piezas del conjunto.
- Tres representaciones coordinadas del mismo sistema: planta, alzado frontal y perfil lateral.
- Navegación del espacio de modelo: zoom con rueda centrado en cursor, desplazamiento con botón central/derecho o Mayús + arrastre, zoom incremental y encuadre del dibujo.
- Espacio de presentación independiente del zoom del modelo, con láminas A1, A2, A3 y A4 en horizontal/vertical, tres viewports (planta, alzado y perfil), escalas nominales independientes, cajetín y salida vectorial SVG mediante impresión / PDF.
- Vista previa de composición con distribución fija de viewports; la edición libre de su posición/tamaño, cotas automáticas y exportación DXF/PDF directa siguen pendientes.
- Selección directa de piezas desde el lienzo en planta, alzado y perfil; resaltado de la pieza y edición de sus propiedades desde el panel lateral.
- Edición paramétrica del conjunto seleccionado y persistencia JSON v1 validada.
- Contrato inicial de biblioteca de fabricantes con trazabilidad de documento, revisión, página y estado de validación (`inferred`, `extracted`, `verified`); catálogo vacío, sin medidas comerciales inventadas.
- Componentes geométricos independientes conservados.
- CI con TypeScript, pruebas y compilación.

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

## Flujo de trabajo
1. Configura los parámetros del sistema convencional y pulsa **Añadir sistema completo**.
2. Cambia entre **Planta**, **Alzado** y **Perfil** para inspeccionar el mismo conjunto.
3. Selecciona una pieza directamente en cualquiera de las vistas o desde el despiece lateral para editar sus propiedades. Selecciona el contorno del conjunto o su nombre para modificar parámetros globales.
4. Cambia a **Presentación / Lámina**, configura formato, orientación, escalas y datos del cajetín, y utiliza **Imprimir / Guardar PDF**.
5. Exporta el proyecto JSON.

## Límites
El generador produce geometría paramétrica preliminar de piezas; no son perfiles constructivos ni datos de fabricante validados. Las secciones y dimensiones de largueros, montantes, placas y anclajes son hipótesis gráficas iniciales, no especificaciones comerciales ni detalles constructivos. No realiza comprobaciones de ingeniería. RES todavía no calcula resistencia, estabilidad, segundo orden, uniones semirrígidas, anclajes, soleras, sismo ni cumplimiento normativo. No debe utilizarse como documento de cálculo, certificación o aprobación.

## Arquitectura
- `domain`: entidades, agregado paramétrico RackSystem y contrato de catálogo de componentes de fabricante.
- `geometry`: operaciones geométricas.
- `cad2d`: interacción y renderizado de vistas.
- `persistence`: serialización JSON versionada.
- `ui`: interfaz React y composición de láminas técnicas en SVG.
- `engineering`: reservado para motores de cálculo independientes y validados.

Documentación: [Memoria maestra](docs/RES_MASTER_CONTEXT.md) · [Especificación](PROJECT_SPEC.md) · [Arquitectura](ARCHITECTURE.md) · [Hoja de ruta](ROADMAP.md)
