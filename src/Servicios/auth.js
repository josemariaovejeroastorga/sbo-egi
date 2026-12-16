// src/servicios/auth.js
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
} from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from '../../Firestore/config'

export const registrar = async (email, clave) => {
  const cred = await createUserWithEmailAndPassword(auth, email, clave)
  await setDoc(doc(db, 'usuarios', cred.user.uid), {
    email,
    plan: 'demo',
    creadoEn: new Date().toISOString(),
  })
  await sendEmailVerification(cred.user)
  return cred.user
}
export const asegurarUsuario = async (user) => {
  const ref = doc(db, 'usuarios', user.uid)
  const snap = await getDoc(ref)
  if (!snap.exists()) {
    await setDoc(ref, {
      email: user.email,
      plan: 'demo',
      creadoEn: new Date().toISOString(),
    })
  }
}

export const ingresar = (email, clave) => signInWithEmailAndPassword(auth, email, clave)
export const salir = () => signOut(auth)
export const recuperarClave = (email) => sendPasswordResetEmail(auth, email)