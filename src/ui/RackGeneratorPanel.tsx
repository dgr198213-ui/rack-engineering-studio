import { useState } from 'react'
import type { RackSystem } from '../domain/model'
import {
  createConventionalRack,
  createCantileverRack,
  createDriveInRack,
  createPushBackRack,
  createPalletLiveRack,
  createMezzanineRack,
} from '../domain/rackSystem'
import { listTypologies, getDefaultValues, validateTypologyValues, type TypologyId } from '../domain/parametricRegistry'

type Props = {
  onAddSystem: (system: RackSystem) => void
  isLayerLocked: (layerId: string) => boolean
  setStatus: (status: string) => void
}

const TYPOLOGY_LABELS: Record<TypologyId, string> = {
  conventional: 'Convencional',
  cantilever: 'Cantiléver',
  'drive-in': 'Drive-in',
  'push-back': 'Push-back',
  'pallet-live': 'Pallet live',
  mezzanine: 'Entreplanta',
}

const CREATORS = {
  conventional: createConventionalRack,
  cantilever: createCantileverRack,
  'drive-in': createDriveInRack,
  'push-back': createPushBackRack,
  'pallet-live': createPalletLiveRack,
  mezzanine: createMezzanineRack,
} as const

export default function RackGeneratorPanel({ onAddSystem, isLayerLocked, setStatus }: Props) {
  const [typology, setTypology] = useState<TypologyId>('conventional')
  const [values, setValues] = useState<Record<string, number | boolean | string>>(() => getDefaultValues('conventional'))
  const typologies = listTypologies()
  const currentDef = typologies.find(t => t.id === typology)

  function handleTypologyChange(newTypology: TypologyId) {
    setTypology(newTypology)
    setValues(getDefaultValues(newTypology))
  }

  function handleValueChange(key: string, value: number | boolean | string) {
    setValues(current => ({ ...current, [key]: value }))
  }

  function handleAdd() {
    if (isLayerLocked('equipment')) {
      setStatus('No se puede añadir el sistema: la capa Equipamiento está bloqueada.')
      return
    }
    const issues = validateTypologyValues(typology, values)
    if (issues.length) {
      setStatus(issues.map(i => i.message).join(' '))
      return
    }
    const id = crypto.randomUUID()
    const input = { ...values, x: 0, y: 0 } as any
    const creator = CREATORS[typology]
    const system = creator(input, id)
    system.name = `${TYPOLOGY_LABELS[typology]} ${Date.now()}`
    onAddSystem(system)
    setStatus(`${TYPOLOGY_LABELS[typology]} añadido`)
  }

  return (
    <section className="rack-generator-panel">
      <h3>Generador de sistemas</h3>
      <label className="field-label">
        Tipología
        <select
          className="text-input"
          value={typology}
          onChange={e => handleTypologyChange(e.target.value as TypologyId)}
        >
          {typologies.map(t => (
            <option key={t.id} value={t.id}>{TYPOLOGY_LABELS[t.id]}</option>
          ))}
        </select>
      </label>
      {currentDef && (
        <p className="hint">{currentDef.description}</p>
      )}
      <div className="property-grid">
        {currentDef?.parameters.map(param => (
          <label key={param.key}>
            <span>{param.label} {param.unit !== 'boolean' && `(${param.unit})`}</span>
            {param.unit === 'boolean' ? (
              <input
                type="checkbox"
                checked={Boolean(values[param.key])}
                onChange={e => handleValueChange(param.key, e.target.checked)}
              />
            ) : (
              <input
                type="number"
                min={param.min}
                max={param.max}
                step={param.unit === 'count' ? 1 : 10}
                value={Number(values[param.key] ?? param.defaultValue ?? 0)}
                onChange={e => handleValueChange(param.key, Number(e.target.value))}
              />
            )}
          </label>
        ))}
      </div>
      <button className="btn" onClick={handleAdd}>
        ＋ Añadir sistema {TYPOLOGY_LABELS[typology]}
      </button>
    </section>
  )
}
