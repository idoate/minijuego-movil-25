import { DIAS, FINAL, INICIO } from './contenido.js'

const CLAVE = 'nuestro-camino'
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
  'septiembre', 'octubre', 'noviembre', 'diciembre']

// La fecha de ?fecha=AAAA-MM-DD, para probar cualquier día, o null. Solo en desarrollo (npm run dev):
// en la web publicada este código desaparece.
export function fechaSimulada() {
  if (!import.meta.env.DEV) return null
  const simulada = new URLSearchParams(location.search).get('fecha')
  return /^\d{4}-\d{2}-\d{2}$/.test(simulada ?? '') ? simulada : null
}

// Cada día se abre a las 22:00 del día anterior, no a medianoche.
const ADELANTO_HORAS = 2

// La sorpresa final se adelanta aún más: el 1-dic a las 19:00, hora del móvil.
const APERTURA_FINAL = new Date(2026, 11, 1, 19)

// 'AAAA-MM-DD' en la hora local del móvil (adelantada), salvo que se simule otra.
export function hoy() {
  const simulada = fechaSimulada()
  if (simulada) return simulada
  const d = new Date(Date.now() + ADELANTO_HORAS * 60 * 60 * 1000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function finalAbierta(hoy) {
  return hoy >= FINAL.fecha || (!fechaSimulada() && new Date() >= APERTURA_FINAL)
}

// Minúsculas, sin acentos ni espacios.
export function normalizar(texto) {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '').toLowerCase()
}

const VACIO = { entrada: false, cartaLeida: false, superados: [], fallados: [], enSalida: false, calmando: false }

export function leerProgreso() {
  try {
    const progreso = { ...VACIO, ...JSON.parse(localStorage.getItem(CLAVE)) }
    // Se cerró la web mientras calmaba a Summer: cuenta como fallo.
    if (progreso.calmando) return { ...progreso, calmando: false, enSalida: true }
    return progreso
  } catch {
    return { ...VACIO }
  }
}

export function guardarProgreso(progreso) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(progreso))
  } catch {
    // Sin localStorage el juego sigue funcionando; solo se pierde al recargar.
  }
}

// 'cerrada' | 'abierta' | 'fallada' | 'jugar'
export function estadoEtapa(fecha, hoy, progreso) {
  if (fecha > hoy) return 'cerrada'
  if (fecha < hoy || progreso.superados.includes(fecha)) return 'abierta'
  return progreso.fallados.includes(fecha) ? 'fallada' : 'jugar'
}

// -1 antes del 25, 0..6 del 25 al 1, 7 desde el 2-dic.
export function paradaActual(hoy) {
  if (hoy < INICIO) return -1
  if (hoy >= FINAL.fecha) return DIAS.length
  return DIAS.findIndex(d => d.fecha === hoy)
}

export function fechaLarga(fecha) {
  const [, m, d] = fecha.split('-').map(Number)
  return `${d} de ${MESES[m - 1]}`
}

export function fechaCorta(fecha) {
  const [, m, d] = fecha.split('-').map(Number)
  return `${d} ${MESES[m - 1].slice(0, 3)}`
}
