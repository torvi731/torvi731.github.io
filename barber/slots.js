// Расписание: 10:00–21:00, шаг 30 минут. Время хранится минутами от полуночи.
export const OPEN = 600, CLOSE = 1260, STEP = 30

// «Занятое» время для демо: постоянное для пары мастер + день.
export function demoBusy(master, day) {
  let h = 7
  for (const c of master + day) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0
  const out = []
  for (let t = OPEN; t < CLOSE; t += STEP) {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0
    if ((h >>> 16) % 10 < 2) out.push([t, t + STEP])
  }
  return out
}

// Все начала записи; free = услуга целиком помещается до закрытия и ни с чем не пересекается.
export function slots(minutes, busy, notBefore = 0) {
  const out = []
  for (let t = OPEN; t < CLOSE; t += STEP)
    out.push({ t, free: t >= notBefore && t + minutes <= CLOSE && !busy.some(([a, b]) => t < b && t + minutes > a) })
  return out
}

export const hhmm = t => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
