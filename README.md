# Rack Engineering Studio (RES)

RES es una aplicación CAD 2D local-first para preparar geometrías preliminares de instalaciones de almacenamiento industrial. El modelo interno trabaja en milímetros y se conserva en un JSON versionado.

## Estado actual — 0.2.0

- Lienzo 2D adaptable con cuadrícula métrica y origen de coordenadas.
- Inserción de pilares, muros, puertas y zonas mediante doble clic.
- Biblioteca geométrica inicial de estantería convencional: vano en planta y bastidor esquemático en alzado.
- Parámetros editables de bastidor: dimensiones, niveles, anchura gráfica de puntales y paneles diagonales.
- Inserción independiente de largueros, diagonales, horizontales, placas base, anclajes simbólicos y protectores.
- Edición individual de posición, dimensiones y espesor gráfico de cada componente.
- Validación de parámetros y dimensiones de las nuevas entidades al importar proyectos JSON.
- Selección y movimiento de entidades mediante arrastre.
- Panel de propiedades para editar nombre, posición y dimensiones de elementos rectangulares.
- Ajuste opcional a retícula de 100 mm.
- Importación y exportación JSON.
- Pruebas unitarias de transformaciones geométricas.
- CI con comprobación TypeScript, pruebas y compilación.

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

## Controles

- Elige **Pilar**, **Muro**, **Puerta**, **Zona**, **Vano convencional**, **Bastidor (alzado)** y los componentes individuales de rack y haz doble clic en el plano para insertar.
- Elige **Seleccionar / mover** para seleccionar y arrastrar entidades.
- Selecciona una entidad en el plano o en la lista para editar sus propiedades.
- Exporta el proyecto como archivo JSON para conservarlo o transferirlo.

## Alcance y límites técnicos

RES es un editor geométrico preliminar. No calcula resistencia, estabilidad, capacidad de carga, acciones sísmicas ni cumplimiento normativo. Las dimensiones iniciales son valores de dibujo, no datos de diseño validados. No debe utilizarse como documento de cálculo, certificación o aprobación de una instalación.

## Arquitectura

- `domain`: entidades y tipos de dominio.
- `geometry`: operaciones geométricas puras en milímetros.
- `cad2d`: interacción y renderizado del lienzo.
- `persistence`: serialización JSON versionada.
- `ui`: interfaz React.
- `engineering`: reservado para futuros motores de cálculo independientes y validados.

## Documentación de continuidad

- [Memoria maestra RES](docs/RES_MASTER_CONTEXT.md): objetivo, arquitectura, sistemas, componentes paramétricos, esquema de datos, trazabilidad, documentación fuente, límites y hoja de ruta.
- [Especificación del proyecto](PROJECT_SPEC.md)
- [Arquitectura](ARCHITECTURE.md)
- [Hoja de ruta](ROADMAP.md)
