// src/repositorio/proyectos.js
import { collection, doc, setDoc, getDocs, query, where } from 'firebase/firestore'
import { db } from '../../Firestore/config'

export const listarProyectos = async (uid) => {
  // Las reglas no filtran: la consulta tiene que incluir el mismo where
  const q = query(collection(db, 'proyectos'), where('propietarioUid', '==', uid))
  const snap = await getDocs(q)
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => b.creadoEn.localeCompare(a.creadoEn))
}

export const crearProyecto = async (nombre, uid) => {
  const ref = doc(collection(db, 'proyectos')) // genera el id
  const proyecto = {
    id: ref.id,
    nombre: nombre.trim(),
    propietarioUid: uid,
    creadoEn: new Date().toISOString(),
  }
  await setDoc(ref, proyecto)
  return proyecto
}