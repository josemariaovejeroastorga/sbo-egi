import { deDias } from '../CaminoCritico/CaminoCritico'
import { useState } from 'react'
import { esHabil } from '../Calendario/Calendario'

const PX_DIA = 14
const ALTO_FILA = 26
const ANCHO_ETIQUETA = 260
const ROJO = '#d62828'
const GRIS = '#8a8f98'

function DiagramaGantt({ resultado, duracionTotal, calendario, diasHabiles }) {
  
  const [verFlechas, setVerFlechas] = useState('todas')
  const filas = [...resultado].sort((a, b) => a.posicion - b.posicion)
  const porItem = new Map(filas.map((f) => [f.item, f]))
  const indice = new Map(filas.map((f, i) => [f.item, i]))

  const marcas = []
  const paso = diasHabiles ? 5 : 7   // una marca por semana
  for (let d = 0; d <= duracionTotal; d += paso) marcas.push(d)
  

  const yCentro = (item) => (indice.get(item) + 1) * ALTO_FILA + ALTO_FILA / 2

  // Una flecha por cada relación predecesora → sucesora
  const flechas = []
  filas.forEach((f) => {
    ;(f.predecesores ?? []).forEach((id) => {
      const p = porItem.get(id)
      if (!p) return
      const x1 = (p.es + p.duracion) * PX_DIA
      const x2 = f.es * PX_DIA
      // Crítica: ambas son críticas y el fin de la predecesora marca el inicio de la sucesora
      const critica = p.critica && f.critica && p.es + p.duracion === f.es
      flechas.push({
        clave: `${id}->${f.item}`,
        x1,
        y1: yCentro(p.item),
        x2,
        y2: yCentro(f.item),
        critica,
      })
    })
  })
  flechas.sort((a, b) => a.critica - b.critica) // las críticas se dibujan al final, encima
 //console.log(
  //'flechas:', flechas.length,
  //'| campo predecesores presente:', 'predecesores' in filas[0],
 // '| ítems con predecesoras:', filas.filter((f) => f.predecesores?.length).length
//)

  const visibles = flechas.filter((fl) =>
    verFlechas === 'todas' ? true : verFlechas === 'criticas' ? fl.critica : false
  )

  const camino = ({ x1, y1, x2, y2 }) => {
    const xm = x2 - x1 >= 12 ? x1 + 6 : x2 - 6
    return `M${x1},${y1} H${xm} V${y2} H${x2}`
  }

  return (
    <div>
      <h3>Diagrama de Gantt</h3>
      <p style={{ fontSize: 13 }}>
        <span style={{ color: ROJO }}>■</span> Crítico{' '}
        <span style={{ color: '#2a6fdb' }}>■</span> No crítico{' '}
        <span style={{ color: '#bcd3f7' }}>■</span> Holgura{' '}
        &nbsp;|&nbsp; Dependencias:{' '}
        <select value={verFlechas} onChange={(e) => setVerFlechas(e.target.value)}>
          <option value="todas">Todas</option>
          <option value="criticas">Solo críticas</option>
          <option value="ninguna">Ocultar</option>
        </select>
      </p>

      <div style={{ display: 'flex', overflowX: 'auto', border: '1px solid #ccc' }}>
        <div
          style={{
            width: ANCHO_ETIQUETA,
            flexShrink: 0,
            position: 'sticky',
            left: 0,
            background: '#fff',
            zIndex: 2,
          }}
        >
          <div style={{ height: ALTO_FILA }} />
          {filas.map((f) => (
            <div
              key={f.item}
              style={{
                height: ALTO_FILA,
                lineHeight: `${ALTO_FILA}px`,
                fontSize: 12,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                fontWeight: f.critica ? 600 : 400,
              }}
              title={`${f.item} - ${f.designacion}`}
            >
              {f.item} - {f.designacion}
            </div>
          ))}
        </div>

        <div
          style={{
            position: 'relative',
            width: duracionTotal * PX_DIA,
            height: ALTO_FILA * (filas.length + 1),
          }}
        >
          {marcas.map((d) => (
            <div
              key={d}
              style={{
                position: 'absolute',
                left: d * PX_DIA,
                top: 0,
                bottom: 0,
                borderLeft: '1px solid #e5e5e5',
                fontSize: 10,
                paddingLeft: 2,
              }}
            >
              {deDias(calendario[d]).slice(0, 5)}
            </div>
          ))}

          {!diasHabiles &&
  Array.from({ length: duracionTotal }, (_, d) => d)
    .filter((d) => !esHabil(calendario[d]))
    .map((d) => (
      <div
        key={`nolab-${d}`}
        title="Día no laborable"
        style={{
          position: 'absolute',
          left: d * PX_DIA,
          width: PX_DIA,
          top: ALTO_FILA,
          bottom: 0,
          background: '#f0f0f0',
        }}
      />
    ))}

          {filas.map((f, i) => {
            const top = (i + 1) * ALTO_FILA + 5
            return (
              <div key={f.item}>
                {f.holgura > 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      top,
                      height: ALTO_FILA - 10,
                      left: (f.es + f.duracion) * PX_DIA,
                      width: f.holgura * PX_DIA,
                      background: '#bcd3f7',
                    }}
                  />
                )}
                <div
                  title={`${f.item}: ${f.inicioTemprano} → ${f.finTemprano} (${f.duracion} d, holgura ${f.holgura})`}
                  style={{
                    position: 'absolute',
                    top,
                    height: ALTO_FILA - 10,
                    left: f.es * PX_DIA,
                    width: f.duracion * PX_DIA,
                    background: f.critica ? ROJO : '#2a6fdb',
                    borderRadius: 2,
                  }}
                />
              </div>
            )
          })}

          {/* Capa de flechas encima de las barras */}
          <svg
            width={duracionTotal * PX_DIA}
            height={ALTO_FILA * (filas.length + 1)}
            style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
          >
            <defs>
              <marker
                id="punta-roja"
                markerUnits="userSpaceOnUse"
                markerWidth="8"
                markerHeight="8"
                refX="8"
                refY="4"
                orient="auto"
              >
                <path d="M0,0 L8,4 L0,8 z" fill={ROJO} />
              </marker>
              <marker
                id="punta-gris"
                markerUnits="userSpaceOnUse"
                markerWidth="8"
                markerHeight="8"
                refX="8"
                refY="4"
                orient="auto"
              >
                <path d="M0,0 L8,4 L0,8 z" fill={GRIS} />
              </marker>
            </defs>
            {visibles.map((fl) => (
              <path
                key={fl.clave}
                d={camino(fl)}
                fill="none"
                stroke={fl.critica ? ROJO : GRIS}
                strokeWidth={fl.critica ? 1.8 : 1}
                opacity={fl.critica ? 1 : 0.75}
                markerEnd={`url(#${fl.critica ? 'punta-roja' : 'punta-gris'})`}
              />
            ))}
          </svg>
        </div>
      </div>
    </div>
  )
}

export default DiagramaGantt