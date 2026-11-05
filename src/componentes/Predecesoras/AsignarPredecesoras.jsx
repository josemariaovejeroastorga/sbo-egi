import { useState } from 'react'

const comoArreglo = (valor) => (Array.isArray(valor) ? valor : valor ? [valor] : [])

// Lee lo guardado (acepta el formato viejo, un solo texto por ítem) y descarta lo que ya no corresponde
const leerGuardado = (clave, itemizado) => {
  try {
    const crudo = localStorage.getItem(clave)
    if (!crudo) return {}
    const guardado = JSON.parse(crudo)
    const codigos = new Set(itemizado.map((f) => f.item))
    const resultado = {}
    Object.entries(guardado).forEach(([item, valor]) => {
      if (!codigos.has(item)) return
      const preds = [...new Set(comoArreglo(valor))].filter(
        (p) => codigos.has(p) && p !== item
      )
      if (preds.length) resultado[item] = preds
    })
    return resultado
  } catch {
    return {}
  }
}

function AsignarPredecesores({ itemizado, onConfirmar, clave = 'sbo-egi:predecesores' }) {
  const [predecesores, setPredecesores] = useState(() => leerGuardado(clave, itemizado))

  const agregar = (item, pred) => {
    if (!pred) return
    setPredecesores((anterior) => {
      const actuales = anterior[item] ?? []
      if (actuales.includes(pred)) return anterior
      return { ...anterior, [item]: [...actuales, pred] }
    })
  }

  const quitar = (item, pred) => {
    setPredecesores((anterior) => {
      const restantes = (anterior[item] ?? []).filter((p) => p !== pred)
      const copia = { ...anterior }
      if (restantes.length) copia[item] = restantes
      else delete copia[item]
      return copia
    })
  }

  const confirmar = () => {
    try {
      localStorage.setItem(clave, JSON.stringify(predecesores))
    } catch (error) {
      console.error('No se pudo guardar en localStorage:', error)
    }
    const itemizadoConPredecesoras = itemizado.map((fila) => ({
      ...fila,
      predecesores: predecesores[fila.item] ?? [],
    }))
    onConfirmar(itemizadoConPredecesoras)
  }

  return (
    <div>
      <h2>Asignar predecesoras</h2>
      {itemizado.map((fila) => {
        const actuales = predecesores[fila.item] ?? []
        return (
          <div key={fila.item} style={{ marginBottom: 12 }}>
            <p>{fila.item} - {fila.designacion}</p>

            {actuales.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 4 }}>
                {actuales.map((p) => (
                  <span
                    key={p}
                    style={{
                      background: '#e8f0fe',
                      borderRadius: 12,
                      padding: '2px 8px',
                      fontSize: 13,
                    }}
                  >
                    {p}{' '}
                    <button
                      type="button"
                      onClick={() => quitar(fila.item, p)}
                      title="Quitar predecesora"
                      style={{ border: 'none', background: 'none', cursor: 'pointer' }}
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            )}

            <select value="" onChange={(e) => agregar(fila.item, e.target.value)}>
              <option value="">
                {actuales.length ? '+ Agregar otra predecesora' : 'Sin predecesora (agregar)'}
              </option>
              {itemizado
                .filter((otro) => otro.item !== fila.item && !actuales.includes(otro.item))
                .map((otro) => (
                  <option key={otro.item} value={otro.item}>
                    {otro.item} - {otro.designacion}
                  </option>
                ))}
            </select>
          </div>
        )
      })}
      <button onClick={confirmar}>Confirmar predecesoras</button>
    </div>
  )
}

export default AsignarPredecesores