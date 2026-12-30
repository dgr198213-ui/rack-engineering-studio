import { useState } from 'react'
import { importRackLookupWorkbook, type LookupImportResult } from '../domain/excelLookupImport'

export default function CatalogImportPanel() {
  const [result, setResult] = useState<LookupImportResult | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function load(file?: File) {
    if (!file) return
    setBusy(true); setError('')
    try {
      const imported = importRackLookupWorkbook(await file.arrayBuffer(), file.name)
      setResult(imported)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo leer el libro Excel.')
      setResult(null)
    } finally { setBusy(false) }
  }

  return <section className="selection-tools" aria-label="Biblioteca paramétrica">
    <div><b>Biblioteca paramétrica</b><span>Excel · Lookup Tables</span></div>
    <label className="btn muted" style={{ display: 'inline-block', marginTop: 8, cursor: 'pointer' }}>
      {busy ? 'Leyendo Excel…' : 'Importar catálogo Excel'}
      <input type="file" accept=".xlsx,.xls" hidden disabled={busy} onChange={event => { void load(event.target.files?.[0]); event.currentTarget.value = '' }}/>
    </label>
    {error && <p role="alert" className="meta">{error}</p>}
    {result && <div className="meta" aria-live="polite">
      <p><b>{result.rows.length}</b> registros leídos de {result.rows.filter(row => row.manufacturer).length} con fabricante indicado.</p>
      {Object.entries(result.sheets).map(([name, count]) => <p key={name}>{name.replace('Lookup_', '')}: {count}</p>)}
      <p>Estado: extraído, pendiente de verificación. Los valores de carga se conservan como texto de origen y no alimentan cálculos.</p>
      {result.warnings.map(warning => <p key={warning}>Aviso: {warning}</p>)}
    </div>}
  </section>
}
