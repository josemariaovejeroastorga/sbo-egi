// src/componentes/Login/Login.jsx
import { useState } from 'react'
import { registrar, ingresar, recuperarClave } from '../../Servicios/auth'

const MENSAJES = {
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/email-already-in-use': 'Ya existe una cuenta con ese correo.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/invalid-email': 'El correo no es válido.',
  'auth/too-many-requests': 'Demasiados intentos. Probá de nuevo en unos minutos.',
}

function Login() {
  const [modo, setModo] = useState('ingresar') // 'ingresar' | 'crear' | 'recuperar'
  const [email, setEmail] = useState('')
  const [clave, setClave] = useState('')
  const [mensaje, setMensaje] = useState('')

  const enviar = async () => {
    setMensaje('')
    try {
      if (modo === 'ingresar') await ingresar(email, clave)
      if (modo === 'crear') await registrar(email, clave)
      if (modo === 'recuperar') {
        await recuperarClave(email)
        setMensaje('Si el correo existe, te enviamos un enlace para restablecer la contraseña.')
      }
    } catch (error) {
      setMensaje(MENSAJES[error.code] ?? 'No se pudo completar la operación.')
      console.error(error)
    }
  }

  const titulos = { ingresar: 'Ingresar', crear: 'Crear cuenta', recuperar: 'Recuperar contraseña' }

  return (
    <div>
      <h2>{titulos[modo]}</h2>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Correo" />
      {modo !== 'recuperar' && (
        <input
          type="password"
          value={clave}
          onChange={(e) => setClave(e.target.value)}
          placeholder="Contraseña"
          onKeyDown={(e) => e.key === 'Enter' && enviar()}
        />
      )}
      <button onClick={enviar}>{titulos[modo]}</button>
      {mensaje && <p>{mensaje}</p>}

      <p>
        {modo !== 'ingresar' && <button onClick={() => setModo('ingresar')}>Ya tengo cuenta</button>}
        {modo !== 'crear' && <button onClick={() => setModo('crear')}>Crear cuenta</button>}
        {modo !== 'recuperar' && <button onClick={() => setModo('recuperar')}>Olvidé mi contraseña</button>}
      </p>
    </div>
  )
}

export default Login