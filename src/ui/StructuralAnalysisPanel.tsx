import { useState } from 'react'
import type { RackSystem } from '../domain/model'
import { buildStructuralModelFromRack } from '../engineering/structuralModel'
import { analyzeStructuralModel, verifyStructuralAnalysis } from '../engineering/structuralAnalysis'
import type { StructuralAnalysisResult, StructuralCheck } from '../engines/contracts'

type Props = {
  system: RackSystem
  projectId: string
  setStatus: (status: string) => void
}

export default function StructuralAnalysisPanel({ system, projectId, setStatus }: Props) {
  const [analysis, setAnalysis] = useState<StructuralAnalysisResult | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  function handleAnalyze() {
    setIsAnalyzing(true)
    setStatus('Construyendo modelo estructural...')
    
    setTimeout(() => {
      try {
        const context = { projectId, projectRevision: 'current', units: 'mm' as const }
        const { model, issues: modelIssues } = buildStructuralModelFromRack(system, context)
        
        if (modelIssues.some(i => i.severity === 'error')) {
          setStatus(modelIssues.map(i => i.message).join(' '))
          setIsAnalyzing(false)
          return
        }
        
        setStatus('Analizando estructura...')
        const { result, issues } = analyzeStructuralModel(model)
        const { issues: verifyIssues } = verifyStructuralAnalysis(result)
        
        setAnalysis(result)
        const allIssues = [...issues, ...verifyIssues]
        if (allIssues.length > 0) {
          setStatus(allIssues.map(i => i.message).join(' '))
        } else {
          setStatus(`Análisis completado: ${result.checks.length} verificaciones`)
        }
      } catch (error) {
        setStatus(error instanceof Error ? error.message : 'Error en el análisis')
      }
      setIsAnalyzing(false)
    }, 100)
  }

  function getStatusClass(status: StructuralCheck['status']): string {
    switch (status) {
      case 'pass': return 'check-pass'
      case 'fail': return 'check-fail'
      case 'review-required': return 'check-review'
      default: return 'check-pending'
    }
  }

  function getStatusIcon(status: StructuralCheck['status']): string {
    switch (status) {
      case 'pass': return '✓'
      case 'fail': return '✗'
      case 'review-required': return '⚠'
      default: return '○'
    }
  }

  return (
    <section className="structural-panel">
      <h3>Análisis estructural</h3>
      <p className="hint">
        Modelo simplificado basado en geometría paramétrica. No sustituye cálculo validado.
      </p>
      <button
        className="btn"
        onClick={handleAnalyze}
        disabled={isAnalyzing}
      >
        {isAnalyzing ? 'Analizando...' : '▶ Analizar estructura'}
      </button>
      {analysis && (
        <div className="analysis-results">
          <h4>Resultados</h4>
          <div className="analysis-summary">
            <span>Solver: {analysis.solver}</span>
            <span>Verificaciones: {analysis.checks.length}</span>
          </div>
          <div className="checks-list">
            {analysis.checks.map(check => (
              <div key={check.id} className={`check-item ${getStatusClass(check.status)}`}>
                <span className="check-icon">{getStatusIcon(check.status)}</span>
                <span className="check-title">{check.title}</span>
                <span className="check-result">
                  {check.result.toFixed(2)} {check.unit}
                  {check.utilization !== undefined && ` (${(check.utilization * 100).toFixed(0)}%)`}
                </span>
              </div>
            ))}
          </div>
          {analysis.warnings.length > 0 && (
            <div className="analysis-warnings">
              <h5>Advertencias</h5>
              {analysis.warnings.map((w, i) => <p key={i} className="hint">{w}</p>)}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
