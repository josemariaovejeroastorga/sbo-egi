// src/contexto/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../../Firestore/config'
import { asegurarUsuario } from '../Servicios/auth'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)


export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(
    () =>
      onAuthStateChanged(auth, (u) => {
        setUsuario(u)
        setCargando(false)
      }),
    []
  )

  useEffect(
  () =>
    onAuthStateChanged(auth, (u) => {
      setUsuario(u)
      setCargando(false)
      if (u) asegurarUsuario(u).catch(console.error)
    }),
  []
)

  return (
    <AuthContext.Provider value={{ usuario, cargando }}>
      {children}
    </AuthContext.Provider>
  )
}