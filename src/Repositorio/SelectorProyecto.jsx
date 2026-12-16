import { useEffect, useState } from 'react'
import { listarProyectos, crearProyecto } from '../Repositorio/Proyectos'

function SelectorProyecto({ uid, onElegir }) {
  const [proyectos, setProyectos] = useState([])
  const [nombre, setNombre] = useState('')

  useEffect(() => {
    listarProyectos(uid).then(setProyectos).catch(console.error)
  }, [uid])

  const crear = async () => {
    if (!nombre.trim()) return
    try {
      const nuevo = await crearProyecto(nombre, uid)
      onElegir(nuevo)
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div>
      <h2>Proyectos</h2>

      {proyectos.length > 0 && (
        <ul>
          {proyectos.map((p) => (
            <li key={p.id}>
              <button onClick={() => onElegir(p)}>{p.nombre}</button>{' '}
              <small>creado {new Date(p.creadoEn).toLocaleDateString('es-AR')}</small>
            </li>
          ))}
        </ul>
      )}

      <h3>Nuevo proyecto</h3>
      <input
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && crear()}
        placeholder="Nombre del proyecto"
      />{' '}
      <button onClick={crear} disabled={!nombre.trim()}>Crear</button>
    </div>
  )
}

export default SelectorProyecto