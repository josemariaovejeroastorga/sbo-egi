import Encabezado from './componentes/Encabezado/Encabezado'
import CuerpoPosteo from './componentes/CuerpoPosteo/CuerpoPosteo'
import ModuloCarga from './componentes/ModuloCarga/ModuloCarga'
import PieDePosteo from './componentes/PieDePosteo/PieDePosteo'
import ModuloAnalisis from './componentes/ModuloAnalisis/ModuloAnalisis'
import { useEffect, useState } from 'react'
import { useAuth } from './Contexto/AuthContext'
import { salir } from './Servicios/auth'
import Login from './componentes/Login/Login'
import SelectorProyecto from './Repositorio/SelectorProyecto'
import './App.css'


function App() {

  const { usuario, cargando } = useAuth()
  const [proyecto, setProyecto] = useState(null)
  const [itemizadoConPredecesoras, setItemizadoConPredecesoras] = useState([])

 // console.log('APP estado:', itemizadoConPredecesoras, 'esArreglo =', Array.isArray(itemizadoConPredecesoras))
 useEffect(() => {
    setProyecto(null)
    setItemizadoConPredecesoras([])
  }, [usuario?.uid])

  if (cargando) return <p>Cargando…</p>
  if (!usuario) return <Login />
  if (!proyecto) {
    return (
      <>
        <p>{usuario.email} <button onClick={salir}>Salir</button></p>
        <SelectorProyecto uid={usuario.uid} onElegir={setProyecto} />
      </>
    )
  }

  return (
    <>
      <p>{usuario.email} <button onClick={salir}>Salir</button></p>
      <h1>{proyecto.nombre}</h1>
      <button onClick={() => { setProyecto(null); setItemizadoConPredecesoras([]) }}>
        Cambiar de proyecto
      </button>
      <ModuloCarga
        key={proyecto.id}
        proyectoId={proyecto.id}
        onConfirmar={setItemizadoConPredecesoras}
      />
      {itemizadoConPredecesoras.length > 0 && (
        <ModuloAnalisis items={itemizadoConPredecesoras} />
      )}
    </>
  )
}

export default App