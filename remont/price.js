// Расчёт сметы. Цены условные, ₸ за м², если не сказано иное.
export const TYPES = {
  cosmetic: { name: 'Косметический', note: 'Стены, потолок, пол. Планировка и трубы остаются.', work: 15000, stuff: 10000, bath: [150000, 120000], days: 0.6, bathDays: 4 },
  capital: { name: 'Капитальный', note: 'Снимаем старое до бетона, меняем электрику и трубы.', work: 45000, stuff: 30000, bath: [450000, 350000], days: 1.2, bathDays: 12 },
  design: { name: 'По дизайн-проекту', note: 'Капитальный плюс чертежи, свет по сценариям, мебель в размер.', work: 85000, stuff: 65000, bath: [700000, 650000], days: 1.6, bathDays: 16 },
}
export const EXTRAS = {
  warm: { name: 'Тёплый пол на кухне и в ванной', work: 150000, stuff: 130000, days: 3 },
  doors: { name: 'Новые межкомнатные двери', work: 90000, stuff: 260000, days: 2 },
  sound: { name: 'Шумоизоляция спальни', work: 140000, stuff: 160000, days: 4 },
}
const OLD = 1.15 // вторичка: демонтаж и выравнивание кривых стен

export function estimate({ type, area, baths, old, extras }) {
  const t = TYPES[type]
  if (!t || !(area >= 15 && area <= 300) || !(baths >= 1 && baths <= 4)) throw new RangeError('Недопустимые параметры сметы')
  const add = key => extras.reduce((s, id) => s + EXTRAS[id][key], 0)
  const work = (area * t.work + baths * t.bath[0]) * (old ? OLD : 1) + add('work')
  const stuff = area * t.stuff + baths * t.bath[1] + add('stuff')
  const total = work + stuff, round = n => Math.round(n / 10000) * 10000
  return { work: round(work), stuff: round(stuff), low: round(total * 0.93), high: round(total * 1.07), weeks: Math.ceil(((area * t.days + baths * t.bathDays) * (old ? OLD : 1) + add('days')) / 7) }
}
