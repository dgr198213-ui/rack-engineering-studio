# Arquitectura

- `domain`: entidades y tipos de dominio independientes de React.
- `geometry`: transformaciones entre coordenadas de modelo (mm) y pantalla.
- `cad2d`: renderizado e interacción con el lienzo.
- `persistence`: serialización JSON con versión de esquema.
- `ui`: interfaz de usuario React.
- `engineering`: reservado para motores técnicos independientes, con entradas, hipótesis y validación documentadas.

El lienzo no es la fuente de verdad: las entidades del dominio son el modelo persistente. El futuro modelo de análisis estructural estará separado de la geometría CAD y enlazado mediante identificadores estables.
