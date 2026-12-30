import { OcctKernel } from 'occt-wasm'

/**
 * Isolated kernel acceptance probe. It is intentionally not imported by the
 * application workspace and does not replace the current display mesh path.
 */
export async function runOcctBooleanPoc() {
  const kernel = await OcctKernel.init()

  try {
    const first = kernel.makeBox(10, 10, 10)
    const secondOrigin = kernel.makeBox(10, 10, 10)
    const second = kernel.translate(secondOrigin, 5, 0, 0)

    const union = kernel.fuse(first, second)
    const difference = kernel.cut(first, second)
    const intersection = kernel.common(first, second)

    const step = kernel.exportStep(union, { unit: 'mm', schema: 'AP242' })
    const imported = kernel.importStep(step)

    return {
      valid: [first, second, union, difference, intersection, imported].map(shape => kernel.isValid(shape)),
      volumesMm3: {
        first: kernel.getVolume(first),
        union: kernel.getVolume(union),
        difference: kernel.getVolume(difference),
        intersection: kernel.getVolume(intersection),
        stepRoundTrip: kernel.getVolume(imported),
      },
      unionBounds: kernel.getBoundingBox(union),
      stepHeaderValid: step.startsWith('ISO-10303-21;'),
      stepLength: step.length,
    }
  } finally {
    kernel.releaseAll()
  }
}
