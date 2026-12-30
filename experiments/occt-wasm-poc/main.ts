import { OcctWorker } from 'occt-wasm/worker'
import wasmUrl from 'occt-wasm/dist/occt-wasm.wasm?url'

const button = document.querySelector<HTMLButtonElement>('#run')
const output = document.querySelector<HTMLElement>('#result')

if (!button || !output) throw new Error('POC page elements are missing')

button.addEventListener('click', async () => {
  button.disabled = true
  output.textContent = 'Cargando OCCT-WASM y ejecutando operaciones…'

  let worker: OcctWorker | undefined
  try {
    worker = await OcctWorker.spawn({ wasm: wasmUrl })
    const a = await worker.makeBox(10, 10, 10)
    const b0 = await worker.makeBox(10, 10, 10)
    const b = await worker.translate(b0, 5, 0, 0)
    const union = await worker.fuse(a, b)
    const difference = await worker.cut(a, b)
    const intersection = await worker.common(a, b)

    const kernel = worker.kernel
    const shapes = [a, b, union, difference, intersection]
    const validity = await Promise.all(shapes.map(shape => kernel.isValid(shape)))
    const volumes = {
      union: await worker.getVolume(union),
      difference: await worker.getVolume(difference),
      intersection: await worker.getVolume(intersection),
    }
    const bounds = await worker.getBoundingBox(union)
    const step = await worker.exportStep(union, { unit: 'mm', schema: 'AP242' })
    const imported = await worker.importStep(step)
    const stepRoundTripVolume = await worker.getVolume(imported)
    const mesh = await worker.tessellate(union)

    const passed =
      validity.every(Boolean) &&
      Math.abs(volumes.union - 1500) < 1e-5 &&
      Math.abs(volumes.difference - 500) < 1e-5 &&
      Math.abs(volumes.intersection - 500) < 1e-5 &&
      Math.abs(stepRoundTripVolume - 1500) < 1e-5 &&
      Math.abs(bounds.xmax - 15) < 1e-6 &&
      mesh.triangleCount > 0 &&
      step.startsWith('ISO-10303-21;')

    output.textContent = JSON.stringify({
      status: passed ? 'PASS' : 'FAIL',
      runtime: 'Web Worker',
      validity,
      volumesMm3: volumes,
      stepRoundTripVolumeMm3: stepRoundTripVolume,
      unionBoundsMm: bounds,
      triangleCount: mesh.triangleCount,
      stepLength: step.length,
    }, null, 2)
  } catch (error) {
    output.textContent = error instanceof Error ? error.stack ?? error.message : String(error)
  } finally {
    if (worker) {
      await worker.releaseAll().catch(() => undefined)
      worker.terminate()
    }
    button.disabled = false
  }
})
