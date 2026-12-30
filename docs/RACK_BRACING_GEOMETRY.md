# Rack bracing geometry

All coordinates are expressed in millimetres.

## Transverse frame lattice

Each transverse frame is represented in the local Y-Z plane. The two uprights define the depth limits. Diagonals span between the uprights and alternate their connection side as they advance up the frame, producing a continuous zigzag. Upper and lower horizontal ties are represented as separate members.

## Longitudinal plan bracing

The schematic plan set is represented in the X-Y plane at the upper rack elevation. One diagonal is generated per bay; consecutive members share a node and alternate across rack depth, producing a continuous zigzag along the row. These members are separately named `Diagonal horizontal planta ...`, so plan rendering and hit-testing do not confuse them with the transverse frame lattice.

## Representation limits

The plan and frame bracing sets are geometric representations only. Actual bracing layouts, member sections, fasteners, anchorage, clearances and load paths depend on the selected manufacturer's system and project design. The generated sections and connector assemblies marked `generic-illustrative` are not manufacturer-specific details and must not be used as verified resistance or stiffness inputs.