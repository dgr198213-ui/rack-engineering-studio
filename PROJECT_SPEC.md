# Rack Engineering Studio — Especificación inicial

RES es un entorno CAD orientado a la preparación geométrica de instalaciones de almacenamiento industrial. La primera etapa prioriza el dibujo 2D, la persistencia local y un modelo de datos explícito.

## Principios
- Local-first; el usuario controla sus archivos de proyecto.
- Unidades internas en milímetros.
- Geometría y cálculo estructural separados.
- Entidades persistentes con identificadores estables.
- Datos técnicos con fuente, versión, autoría y estado de validación.
- Ningún dato pendiente se presenta como validado.

## Alcance inicial
Editor de planta 2D, cuadrícula, entidades básicas (muro, pilar, puerta, zona), selección, movimiento, edición básica, JSON versionado y pruebas geométricas.

## Fuera de alcance en esta fase
Cálculo estructural, certificación, verificación normativa, catálogo comercial validado, colaboración multiusuario y almacenamiento cloud.

## Evolución
La hoja de ruta de `ROADMAP.md` gobierna las fases posteriores. Antes de incorporar un sistema de almacenamiento paramétrico se definirán sus parámetros geométricos, restricciones y representación técnica. Antes de incorporar cálculo se definirán hipótesis, métodos, referencias normativas, casos de validación y revisión independiente.
