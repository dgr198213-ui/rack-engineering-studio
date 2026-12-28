# Rack Engineering Studio (RES)

RES es una aplicación CAD para diseño geométrico preliminar de instalaciones de almacenamiento industrial. El modelo central utiliza milímetros y se conserva en JSON versionado.

## Estado actual — 0.3.0
- Editor 2D con cuadrícula, entidades de edificio, selección y movimiento.
- Generador de sistema completo de estantería convencional: número/ancho de vanos, profundidad, altura, niveles, palets, montantes, arriostramiento, símbolos de anclajes y protectores.
- Tres representaciones coordinadas del mismo sistema: planta, alzado frontal y perfil lateral.
- Edición paramétrica del conjunto seleccionado y persistencia JSON v1 validada.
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
3. Selecciona el sistema en planta o en la lista para modificar sus parámetros.
4. Exporta el proyecto JSON.

## Límites
El generador produce geometría esquemática para diseño preliminar. Las dimensiones iniciales son parámetros de modelado, no datos de fabricante validados. Los símbolos de anclajes y protectores no representan detalles constructivos ni comprobaciones de ingeniería. RES todavía no calcula resistencia, estabilidad, segundo orden, uniones semirrígidas, anclajes, soleras, sismo ni cumplimiento normativo. No debe utilizarse como documento de cálculo, certificación o aprobación.

## Arquitectura
- `domain`: entidades y agregado paramétrico RackSystem.
- `geometry`: operaciones geométricas.
- `cad2d`: interacción y renderizado de vistas.
- `persistence`: serialización JSON versionada.
- `ui`: interfaz React.
- `engineering`: reservado para motores de cálculo independientes y validados.

Documentación: [Memoria maestra](docs/RES_MASTER_CONTEXT.md) · [Especificación](PROJECT_SPEC.md) · [Arquitectura](ARCHITECTURE.md) · [Hoja de ruta](ROADMAP.md)
