import { useState } from 'react'
import type { RackSystem } from '../domain/model'
import {
  getDefaultSpecification,
  validateSpecification,
  generateSpecificationReport,
} from '../engineering/specificationUNE15629'
import {
  getRequiredValidations,
  isValidForUse,
  generateCertificateContent,
  type ValidationRecord,
  type LifecycleState,
} from '../engineering/validationUNE58014'
import { analyzeStructuralModelEN15512 } from '../engineering/structuralAnalysisEN15512'
import { buildStructuralModelFromRack } from '../engineering/structuralModel'

type Props = {
  system: RackSystem
  projectId: string
  setStatus: (status: string) => void
}

type Tab = 'especificacion' | 'validacion' | 'analisis'

export default function NormativaPanel({ system, projectId, setStatus }: Props) {
  const [tab, setTab] = useState<Tab>('especificacion')
  const [lifecycleState, setLifecycleState] = useState<LifecycleState>('original')
  const [analysisResult, setAnalysisResult] = useState<any>(null)
  
  const spec = getDefaultSpecification(system)
  const specValidation = validateSpecification(spec)
  const requiredValidations = getRequiredValidations(lifecycleState)
  
  // Mock validation records for demonstration
  const mockRecords: ValidationRecord[] = []
  const validityCheck = isValidForUse(mockRecords, [], new Date().toISOString())
  
  function handleRunAnalysis() {
    setStatus('Ejecutando análisis EN 15512...')
    const context = { projectId, projectRevision: 'current', units: 'mm' as const }
    const { model } = buildStructuralModelFromRack(system, context)
    const { result } = analyzeStructuralModelEN15512(model)
    setAnalysisResult(result)
    setStatus(`Análisis EN 15512 completado: ${result.checks.length} verificaciones`)
  }

  function downloadReport() {
    let content = ''
    let filename = ''
    if (tab === 'especificacion') {
      content = generateSpecificationReport(spec, system)
      filename = `${system.name}-especificacion.txt`
    } else if (tab === 'validacion') {
      content = generateCertificateContent(
        { id: 'temp', systemId: system.id, validationType: 'uso', status: 'pendiente', validator: { id: 'v', name: 'Validador', type: 'persona-competente', qualifications: [] } },
        system,
      )
      filename = `${system.name}-certificado.txt`
    }
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
    setStatus('Informe descargado')
  }

  return (
    <section className="normativa-panel">
      <h3>Cumplimiento Normativo</h3>
      <div className="normativa-tabs">
        <button className={tab === 'especificacion' ? 'active' : ''} onClick={() => setTab('especificacion')}>
          Especificación
        </button>
        <button className={tab === 'validacion' ? 'active' : ''} onClick={() => setTab('validacion')}>
          Validación
        </button>
        <button className={tab === 'analisis' ? 'active' : ''} onClick={() => setTab('analisis')}>
          Análisis EN 15512
        </button>
      </div>

      {tab === 'especificacion' && (
        <div className="tab-content">
          <h4>UNE-EN 15629:2009</h4>
          <div className="spec-summary">
            <p><b>Suelo:</b> {spec.floor.type} ({spec.floor.compressiveStrengthMPa} MPa)</p>
            <p><b>Anclaje:</b> {spec.anchoring.anchorType} Ø{spec.anchoring.anchorDiameterMm}mm</p>
            <p><b>Unidades de carga:</b> {spec.loadUnits.length} palets de {spec.loadUnits[0]?.weightKg}kg</p>
            <p><b>Vida útil:</b> {spec.designLifeYears} años</p>
          </div>
          <div className={`validation-status ${specValidation.valid ? 'valid' : 'invalid'}`}>
            {specValidation.valid ? '✓ Especificación válida' : `✗ ${specValidation.issues.length} problema(s)`}
          </div>
          {specValidation.issues.length > 0 && (
            <ul className="issues-list">
              {specValidation.issues.map((issue, i) => <li key={i}>{issue}</li>)}
            </ul>
          )}
          <button className="btn muted" onClick={downloadReport}>Descargar especificación</button>
        </div>
      )}

      {tab === 'validacion' && (
        <div className="tab-content">
          <h4>UNE 58014:2025</h4>
          <label className="field-label">
            Estado del ciclo de vida
            <select value={lifecycleState} onChange={e => setLifecycleState(e.target.value as LifecycleState)}>
              <option value="original">Estado original</option>
              <option value="cambio-unidad-carga">Cambio de unidad de carga</option>
              <option value="cambio-entorno">Cambio del entorno</option>
              <option value="cambio-configuracion-niveles">Cambio de configuración</option>
              <option value="cambio-ampliacion">Ampliación/reducción</option>
              <option value="cambio-ubicacion">Cambio de ubicación</option>
              <option value="reemplazo-componentes-no-identicos">Reemplazo no idénticos</option>
              <option value="reemplazo-componentes-identicos">Reemplazo idénticos</option>
              <option value="reparacion-componentes">Reparación</option>
              <option value="adicion-eliminacion-componentes">Adición/eliminación</option>
              <option value="combinacion">Combinación</option>
            </select>
          </label>
          <div className="required-validations">
            <b>Validaciones requerida:</b>
            <ul>
              {requiredValidations.map(v => <li key={v}>{v}</li>)}
            </ul>
          </div>
          <div className={`validation-status ${validityCheck.valid ? 'valid' : 'invalid'}`}>
            {validityCheck.valid ? '✓ Válido para uso' : `✗ Faltan: ${validityCheck.missingValidations.join(', ')}`}
          </div>
          {validityCheck.missingInspections.length > 0 && (
            <div className="warning">
              <b>Inspecciones pendientes:</b>
              <ul>{validityCheck.missingInspections.map((m, i) => <li key={i}>{m}</li>)}</ul>
            </div>
          )}
          <button className="btn muted" onClick={downloadReport}>Generar certificado</button>
        </div>
      )}

      {tab === 'analisis' && (
        <div className="tab-content">
          <h4>UNE-EN 15512:2021+A1:2024</h4>
          <p className="hint">Análisis estructural con coeficientes de seguridad parciales.</p>
          <button className="btn" onClick={handleRunAnalysis}>▶ Ejecutar análisis EN 15512</button>
          {analysisResult && (
            <div className="analysis-results">
              <h5>Resultados ({analysisResult.checks.length} verificaciones)</h5>
              <div className="checks-list">
                {analysisResult.checks.slice(0, 10).map((check: any) => (
                  <div key={check.id} className={`check-item check-${check.status}`}>
                    <span>{check.status === 'pass' ? '✓' : check.status === 'fail' ? '✗' : '⚠'}</span>
                    <span>{check.title}</span>
                    <span>{check.result.toFixed(2)} {check.unit}</span>
                  </div>
                ))}
              </div>
              {analysisResult.warnings.length > 0 && (
                <div className="warnings">
                  {analysisResult.warnings.map((w: string, i: number) => <p key={i} className="hint">{w}</p>)}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
