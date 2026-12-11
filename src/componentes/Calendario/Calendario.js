const MS_DIA = 86400000

const isoADias = (iso) => {
  const [a, m, d] = iso.split('-').map(Number)
  return Math.round(Date.UTC(a, m - 1, d) / MS_DIA)
}

// tipo: 'nacional' | 'cordoba' | 'no_laborable' | 'administrativo'
export const FERIADOS = [
  { fecha: '2026-09-30', nombre: 'San Jerónimo (asueto administrativo, Córdoba capital)', tipo: 'administrativo' },
  { fecha: '2026-10-12', nombre: 'Día del Respeto a la Diversidad Cultural', tipo: 'nacional' },
  { fecha: '2026-11-09', nombre: 'Visita del Papa León XIV (feriado nacional)', tipo: 'nacional' },
  { fecha: '2026-11-10', nombre: 'Visita del Papa León XIV (Córdoba y CABA)', tipo: 'cordoba' },
  { fecha: '2026-11-23', nombre: 'Día de la Soberanía Nacional (trasladado del 20/11)', tipo: 'nacional' },
  { fecha: '2026-12-07', nombre: 'Puente turístico (día no laborable)', tipo: 'no_laborable' },
  { fecha: '2026-12-08', nombre: 'Inmaculada Concepción de María', tipo: 'nacional' },
  { fecha: '2026-12-25', nombre: 'Navidad', tipo: 'nacional' },
  { fecha: '2027-01-01', nombre: 'Año Nuevo', tipo: 'nacional' },
  { fecha: '2027-02-08', nombre: 'Carnaval', tipo: 'nacional' },
  { fecha: '2027-02-09', nombre: 'Carnaval', tipo: 'nacional' },
  { fecha: '2027-03-24', nombre: 'Día de la Memoria por la Verdad y la Justicia', tipo: 'nacional' },
  { fecha: '2027-03-25', nombre: 'Jueves Santo (día no laborable)', tipo: 'no_laborable' },
  { fecha: '2027-03-26', nombre: 'Viernes Santo', tipo: 'nacional' },
  { fecha: '2027-04-02', nombre: 'Día del Veterano y de los Caídos en Malvinas', tipo: 'nacional' },
  { fecha: '2027-05-25', nombre: 'Día de la Revolución de Mayo', tipo: 'nacional' },
]

// Tipos que se descuentan del calendario de obra (editable)
const TIPOS_QUE_DESCUENTAN = ['nacional', 'cordoba', 'no_laborable']

const NO_LABORABLES = new Set(
  FERIADOS.filter((f) => TIPOS_QUE_DESCUENTAN.includes(f.tipo)).map((f) => isoADias(f.fecha))
)

// Día hábil: lunes a viernes y que no sea feriado
export const esHabil = (dias) => {
  const diaSemana = new Date(dias * MS_DIA).getUTCDay() // 0 = domingo, 6 = sábado
  return diaSemana !== 0 && diaSemana !== 6 && !NO_LABORABLES.has(dias)
}

// Cantidad de días hábiles entre dos fechas, ambas incluidas
export const habilesEntre = (ini, fin, habil = esHabil) => {
  let n = 0
  for (let d = ini; d <= fin; d++) if (habil(d)) n++
  return n
}

// Los primeros "cantidad" días hábiles a partir de "desde" (inclusive)
export const listaHabiles = (desde, cantidad, habil = esHabil) => {
  const lista = []
  for (let d = desde; lista.length < cantidad; d++) if (habil(d)) lista.push(d)
  return lista
}