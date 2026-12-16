import * as XLSX from 'xlsx'
import TablaItemizado from '../TablaItemizado/TablaItemizado'
import { useEffect, useState } from 'react'
import AsignarPredecesoras from '../Predecesoras/AsignarPredecesoras'
import { leerItemizado, guardarItemizado, guardarPredecesores } from '../../Repositorio/Items'

// Acepta número de serie de Excel o texto d/m/a, devuelve dd/mm/aaaa
const aFechaTexto = (valor) => {
  if (valor === undefined || valor === null || valor === '') return ''

  if (typeof valor === 'number') {
    const f = new Date((Math.floor(valor) - 25569) * 86400000)
    const dd = String(f.getUTCDate()).padStart(2, '0')
    const mm = String(f.getUTCMonth() + 1).padStart(2, '0')
    return `${dd}/${mm}/${f.getUTCFullYear()}`
  }

  const partes = String(valor).trim().split(/[/\-.]/).map(Number)
  if (partes.length !== 3 || partes.some(Number.isNaN)) return ''
  let [d, m, a] = partes
  if (a < 100) a += 2000
  return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${a}`
}

const aNumero = (valor) => {
  if (!valor) return 0
  const limpio = String(valor)
    .replace(/[$%]/g, '')
    .replace(/\./g, '')
    .replace(',', '.')
    .trim()
  const n = Number(limpio)
  return Number.isNaN(n) ? 0 : n
}

function ModuloCarga({ proyectoId, onConfirmar }) {
  const [archivo, setArchivo] = useState(null)
  const [itemizado, setItemizado] = useState([])
  const [descartadas, setDescartadas] = useState(0)
  const [aviso, setAviso] = useState('')
  const [cargando, setCargando] = useState(true)
  const [version, setVersion] = useState(0) // reinicia el asignador cuando cambia el itemizado

  // Al abrir el proyecto, trae lo que ya estaba guardado
  useEffect(() => {
    let activo = true
    leerItemizado(proyectoId)
      .then((items) => {
        if (!activo) return
        setItemizado(items)
        setVersion((v) => v + 1)
        if (items.some((f) => f.predecesores?.length)) onConfirmar(items)
      })
      .catch((error) => {
        console.error(error)
        if (activo) setAviso('No se pudo leer el itemizado guardado.')
      })
      .finally(() => {
        if (activo) setCargando(false)
      })
    return () => {
      activo = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proyectoId])

  const manejarSeleccion = (evento) => {
    const archivoSeleccionado = evento.target.files[0]
    if (!archivoSeleccionado) return
    setArchivo(archivoSeleccionado)
    setAviso('')

    // Conserva las predecesoras de los ítems que mantienen su código
    const previos = new Map(itemizado.map((f) => [String(f.item), f.predecesores ?? []]))

    const lector = new FileReader()
    lector.onload = (e) => {
      const datos = new Uint8Array(e.target.result)
      const libro = XLSX.read(datos, { type: 'array' })
      const hoja = libro.Sheets[libro.SheetNames[0]]
      const filas = XLSX.utils.sheet_to_json(hoja, {
        raw: false,
        dateNF: 'dd/mm/yyyy',
        range: 2,
      })
      const filasCrudas = XLSX.utils.sheet_to_json(hoja, { raw: true, range: 2 })

      const itemizadoLeido = filas
        .map((fila, i) => ({
          rubro: fila.RUBRO,
          item: fila['ITEM'],
          designacion: fila['DESIGNACION'],
          unidad: fila.UNIDAD,
          cantidad: aNumero(fila.CANTIDAD),
          precioUnitario: aNumero(fila['PRECIO UNITARIO']),
          incidencia: aNumero(fila['PORCENTAJE DE INCIDENCIA']),
          fechaInicio: aFechaTexto(filasCrudas[i]['FECHA DE INICIO']),
          fechaFin: aFechaTexto(filasCrudas[i]['FECHA DE FIN']),
        }))
        .filter((it) => it.item && it.fechaInicio && it.fechaFin)
        .map((it) => ({ ...it, predecesores: previos.get(String(it.item)) ?? [] }))

      setDescartadas(filas.length - itemizadoLeido.length)
      setItemizado(itemizadoLeido)
      setVersion((v) => v + 1)
      onConfirmar([]) // oculta el análisis anterior hasta volver a confirmar

      guardarItemizado(proyectoId, itemizadoLeido).catch((error) => {
        console.error(error)
        setAviso('No se pudo guardar el itemizado en la nube.')
      })
    }
    lector.readAsArrayBuffer(archivoSeleccionado)
  }

  const confirmar = async (resultado) => {
    setAviso('')
    try {
      await guardarPredecesores(proyectoId, resultado)
    } catch (error) {
      console.error(error)
      setAviso('No se pudieron guardar las predecesoras en la nube.')
    }
    setItemizado(resultado)
    onConfirmar(resultado)
  }

  return (
    <div>
      <h2>Cargar itemizado</h2>
      <input type="file" accept=".xlsx, .xls" onChange={manejarSeleccion} />
      {archivo && <p>Archivo seleccionado: {archivo.name}</p>}
      {cargando && <p>Cargando itemizado guardado…</p>}
      {aviso && <p style={{ color: 'crimson' }}>{aviso}</p>}
      {itemizado.length > 0 && <p>Filas cargadas: {itemizado.length}</p>}
      {descartadas > 0 && (
        <p>Filas descartadas por falta de código o fechas: {descartadas}</p>
      )}
      {itemizado.length > 0 && <TablaItemizado datos={itemizado} />}
      {itemizado.length > 0 && (
        <AsignarPredecesoras key={version} itemizado={itemizado} onConfirmar={confirmar} />
      )}
    </div>
  )
}

export default ModuloCarga