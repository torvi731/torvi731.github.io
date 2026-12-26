// Ближайшие 10 времён выдачи: не раньше чем через 15 минут и только в часы работы.
const hours = d => [0, 6].includes(d.getDay()) ? [9, 22] : [8, 21]
export function pickupTimes(now) {
  const out = [], first = now.getTime() + 15 * 6e4
  for (let day = 0; out.length < 10; day++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + day)
    const [open, close] = hours(d)
    for (let m = open * 60 + 10; m <= close * 60 && out.length < 10; m += 10) {
      if (new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, m).getTime() < first) continue
      const t = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
      out.push(day ? `завтра в ${t}` : `в ${t}`)
    }
  }
  return out
}
