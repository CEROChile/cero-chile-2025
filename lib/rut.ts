// /lib/rut.ts
export function cleanRut(rut: string) {
  return rut.replace(/\./g, '').replace(/-/g, '').toUpperCase()
}

export function dvRut(num: number) {
  let M = 0, S = 1
  while (num > 0) {
    S = (S + (num % 10) * (9 - (M++ % 6))) % 11
    num = Math.floor(num / 10)
  }
  return S ? String(S - 1) : 'K'
}

export function validateRut(rut: string) {
  const c = cleanRut(rut)
  if (!/^\d{7,8}[0-9K]$/.test(c)) return false
  const cuerpo = parseInt(c.slice(0, -1), 10)
  const dv = c.slice(-1)
  return dvRut(cuerpo) === dv
}

export function formatRut(rut: string) {
  const c = cleanRut(rut)
  if (c.length < 2) return rut.toUpperCase()
  const cuerpo = c.slice(0, -1)
  const dv = c.slice(-1)
  const withDots = cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `${withDots}-${dv}`
}
