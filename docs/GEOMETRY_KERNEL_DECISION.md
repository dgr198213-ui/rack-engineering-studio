# Evaluación del kernel geométrico 3D

Estado: decisión técnica preliminar; no se ha integrado todavía ningún kernel B-Rep externo.

## Objetivo

El motor 3D necesita geometría exacta B-Rep, operaciones booleanas robustas, validación topológica, teselación de visualización e intercambio STEP. Las mallas trianguladas actuales son útiles para el visor, pero no sustituyen un kernel CAD de modelado sólido.

## Alternativas evaluadas

| Alternativa | Capacidades relevantes | Riesgo / limitación | Decisión |
|---|---|---|---|
| OCCT compilado a WebAssembly mediante `occt-wasm` | OCCT 8.0.1; construcción de perfiles y sólidos; extrusión; booleanas; filetes/chaflanes; validación; teselación; STEP y ensamblajes. | Proyecto de integración relativamente nuevo; hay que verificar API, tamaño WASM, rendimiento móvil, mantenimiento y obligaciones de LGPL 2.1 + excepción OCCT. | Candidato preferente para prueba técnica aislada. |
| OpenCascade.js | Port de OCCT a JavaScript/WebAssembly; ejecución en navegador, servidor y otros entornos. | La documentación distingue versión estable 1.1.1 de una línea beta; bindings y builds pueden variar. LGPL-2.1. | Alternativa de referencia para comparar API y madurez. |
| three-bvh-csg | Operaciones CSG rápidas sobre mallas Three.js; licencia MIT. | El propio proyecto se declara experimental y advierte que errores numéricos pueden dejar resultados no manifold; requiere sólidos de entrada cerrados y sin interpenetración. | No usar como autoridad CAD ni para resultados técnicos; solo podría servir para edición visual no crítica. |

## Fuentes primarias

- `occt-wasm`: https://github.com/moket-io/occt-wasm
- OpenCascade.js: https://ocjs.org/docs/about
- OpenCascade.js upstream: https://github.com/donalffons/opencascade.js
- three-bvh-csg: https://github.com/gkjohnson/three-bvh-csg
- Paquete y advertencias de three-bvh-csg: https://www.npmjs.com/package/three-bvh-csg

## Decisión provisional

Realizar una prueba técnica con `occt-wasm` antes de incorporarlo a la aplicación. La prueba debe ejecutarse fuera del flujo principal y comprobar:

1. Carga del módulo WASM bajo Vite y en el despliegue web.
2. Creación de prismas y perfiles C, L y RHS desde parámetros en milímetros.
3. Unión, diferencia e intersección entre sólidos con casos conocidos.
4. Validez B-Rep antes y después de cada operación.
5. Teselación reproducible para el visor actual.
6. Exportación STEP e importación de vuelta con comprobación dimensional.
7. Tiempo, memoria y tamaño de descarga en un equipo de recursos modestos.
8. Licencia exacta del código, binario WASM, modificaciones y forma de distribución.

No se añadirá el paquete a dependencias de producción hasta que esta prueba pase y se haya revisado la compatibilidad de licencia para el modelo de distribución previsto.

## Estado actual del motor

- Mallas trianguladas cerradas para perfiles parametrizados C, L y RHS.
- Envolventes trianguladas genéricas para placas base, anclajes cilíndricos esquemáticos, protecciones y palés.
- Las envolventes genéricas no representan geometría de fabricante.
- No hay todavía operaciones booleanas, topología B-Rep ni exportación STEP.
- Las mallas no se deben utilizar para cálculo resistente ni certificación.
