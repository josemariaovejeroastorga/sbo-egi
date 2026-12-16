import { collection, doc, getDocs, query, orderBy, writeBatch } from 'firebase/firestore'
import { db } from '../../Firestore/config'

// Los códigos de ítem son los ids de los documentos; la barra no está permitida en un id
const idDoc = (item) => String(item).replaceAll('/', '_')

// Firestore rechaza valores undefined: los saca antes de guardar
const limpio = (obj) => JSON.parse(JSON.stringify(obj))

const enLotes = (lista, tamano = 400) => {
  const lotes = []
  for (let i = 0; i < lista.length; i += tamano) lotes.push(lista.slice(i, i + tamano))
  return lotes
}

export const leerItemizado = async (proyectoId) => {
  const q = query(collection(db, 'proyectos', proyectoId, 'items'), orderBy('posicion'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => d.data())
}

// Reemplaza el itemizado del proyecto: borra lo que ya no está y escribe todo lo nuevo
export const guardarItemizado = async (proyectoId, itemizado) => {
  const col = collection(db, 'proyectos', proyectoId, 'items')
  const existentes = await getDocs(col)
  const nuevosIds = new Set(itemizado.map((it) => idDoc(it.item)))

  const operaciones = [
    ...existentes.docs
      .filter((d) => !nuevosIds.has(d.id))
      .map((d) => ({ tipo: 'borrar', ref: d.ref })),
    ...itemizado.map((it, i) => ({
      tipo: 'escribir',
      ref: doc(col, idDoc(it.item)),
      datos: limpio({ ...it, posicion: i }),
    })),
  ]

  for (const lote of enLotes(operaciones)) {
    const batch = writeBatch(db)
    lote.forEach((op) =>
      op.tipo === 'borrar' ? batch.delete(op.ref) : batch.set(op.ref, op.datos)
    )
    await batch.commit()
  }
}

export const guardarPredecesores = async (proyectoId, itemizado) => {
  const col = collection(db, 'proyectos', proyectoId, 'items')
  for (const lote of enLotes(itemizado)) {
    const batch = writeBatch(db)
    lote.forEach((it) =>
      batch.update(doc(col, idDoc(it.item)), { predecesores: it.predecesores ?? [] })
    )
    await batch.commit()
  }
}