# Evaluación del kernel geométrico 3D

Estado: prueba técnica aislada de OCCT-WASM implementada y superada en CI. La compilación de la variante browser/Worker con Vite también está superada. La ejecución real en navegador y la comprobación en despliegue web siguen pendientes. Ningún kernel B-Rep está integrado en el flujo de producción de la aplicación.

## Objetivo

El motor 3D necesita geometría exacta B-Rep, operaciones booleanas, validación topológica, teselación de visualización e intercambio STEP. Las mallas trianguladas actuales son útiles para el visor, pero no sustituyen un kernel CAD de modelado sólido.

## Alternativas evaluadas

| Alternativa | Capacidades relevantes | Riesgo / limitación | Decisión |
|---|---|---|---|
| `occt-wasm` de andymai | OCCT 8.0.1; paquete npm público; TypeScript; booleanas, modelado, validación, teselación, STEP, XCAF y Web Worker. | Requiere navegadores modernos con WASM SIMD y tail calls; el WASM ronda 4,5 MB Brotli; licencia combinada MIT/Apache-2.0 para wrapper y LGPL-2.1 con excepción OCCT para el binario. | Candidato principal; POC técnico superado en CI. |
| `occt-wasm` de moket-io | OCCT 8.0.1 y fachada C++/Embind con booleanas, STEP y ensamblajes. | El paquete declara `private: true` y Node >=24; no es la opción más sencilla para el proyecto actual. | No seleccionado. |
| OpenCascade.js | Port de OCCT a JavaScript/WebAssembly; referencia para comparar API y madurez. | Builds y bindings varían entre versiones; LGPL-2.1. | Alternativa si falla el candidato principal. |
| three-bvh-csg | Operaciones CSG sobre mallas Three.js; licencia MIT. | El propio proyecto advierte de riesgos de resultados no manifold y de limitaciones numéricas. | No usar como autoridad CAD ni para resultados técnicos. |

## Fuentes primarias

- `occt-wasm` seleccionado: https://github.com/andymai/occt-wasm
- Paquete npm: https://www.npmjs.com/package/occt-wasm
- `occt-wasm` alternativo: https://github.com/moket-io/occt-wasm
- OpenCascade.js: https://ocjs.org/docs/about
- OpenCascade.js upstream: https://github.com/donalffons/opencascade.js
- three-bvh-csg: https://github.com/gkjohnson/three-bvh-csg

## Prueba técnica implementada

La prueba se mantiene fuera de la interfaz y del flujo principal. Usa dos prismas de 10 × 10 × 10 mm, con un solape de 5 mm, para obtener resultados analíticos conocidos:

1. Unión: volumen esperado 1.500 mm³.
2. Diferencia A-B: volumen esperado 500 mm³.
3. Intersección: volumen esperado 500 mm³.
4. Validez B-Rep de entradas y resultados.
5. Caja envolvente de la unión: X = 0..15, Y = 0..10, Z = 0..10 mm.
6. Exportación STEP AP242 en mm e importación de vuelta; volumen esperado 1.500 mm³.

Implementación:
- `src/geometry/occtKernelPoc.ts`: ejecuta el escenario de kernel y libera sus recursos.
- `src/geometry/occtKernelPoc.test.ts`: comprueba los resultados analíticos y la ida/vuelta STEP.
- `experiments/occt-wasm-poc/`: página aislada que ejecuta las mismas operaciones desde un Web Worker y comprueba teselación y exportación STEP.
- `occt-wasm@5.31.0`: dependencia de desarrollo, no dependencia de producción.
- CI usa Node 22, versión recomendada por el proyecto upstream para el runtime WASM.

Validación registrada:
- CI de kernel: instalación, typecheck, tests y build completados correctamente.
- CI de navegador: compilación independiente de la página POC y el Web Worker con Vite completada correctamente.
- La página browser POC aún no se ha ejecutado en un navegador real ni desplegado en GitHub Pages; el build no equivale a una prueba de ejecución en navegador.

## Criterios para aceptar el kernel en producción

- [x] CI: ejecución de booleanas, validez B-Rep y STEP round-trip en Node.
- [x] Compilación Vite de la página POC y su módulo Web Worker.
- [ ] Ejecución real en navegador: inicialización WASM, operaciones y descarga STEP.
- [ ] Compatibilidad en navegadores objetivo y capacidades WASM SIMD/tail calls.
- [ ] Geometría: repetir con perfiles C, L y RHS, incluyendo secciones huecas.
- [ ] Rendimiento: medir descarga, inicialización, memoria y operaciones en equipo de recursos modestos.
- [ ] Licencia: conservar avisos y fuentes correspondientes; permitir reemplazar el módulo LGPL cargado como archivo WASM independiente y revisar el modelo de distribución antes de comercializar.

No se añadirá el kernel a la ruta de producción hasta que estos criterios estén comprobados. Si la prueba falla, se retira la dependencia experimental y se evalúa la alternativa sin alterar el visor actual.

## Estado actual del motor

- Mallas trianguladas cerradas para perfiles parametrizados C, L y RHS.
- Envolventes trianguladas genéricas para placas base, anclajes cilíndricos esquemáticos, protecciones y palés.
- Las envolventes genéricas no representan geometría de fabricante.
- No hay todavía operaciones booleanas, topología B-Rep ni exportación STEP en la aplicación.
- Las mallas no se deben utilizar para cálculo resistente ni certificación.
