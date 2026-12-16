import { useState } from 'react'

const desdeItemizado = (itemizado) => {
  const codigos = new Set(itemizado.map((f) => f.item))
  const mapa = {}
  itemizado.forEach((f) => {
    const preds = [...new Set(f.predecesores ?? [])].filter(
      (p) => codigos.has(p) && p !== f.item
    )
    if (preds.length) mapa[f.item] = preds
  })
  return mapa
}

function AsignarPredecesores({ itemizado, onConfirmar }) {
  const [predecesores, setPredecesores] = useState(() => desdeItemizado(itemizado))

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
                    style={{ background: '#e8f0fe', borderRadius: 12, padding: '2px 8px', fontSize: 13 }}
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