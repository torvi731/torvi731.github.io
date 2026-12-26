import { slots, demoBusy, hhmm } from './slots.js'
const $ = id => document.getElementById(id)
const SERVICES = [
  { id: 'cut', name: 'Стрижка', min: 60, price: 7000 },
  { id: 'beard', name: 'Борода', min: 30, price: 4000 },
  { id: 'both', name: 'Стрижка и борода', min: 90, price: 10000 },
  { id: 'kid', name: 'Детская, до 12 лет', min: 30, price: 5000 },
]
// hair, beard: контуры для портрета
const MASTERS = [
  { id: 'timur', name: 'Тимур', about: 'Фейды и короткие', skin: '#e2a47c', hair: '<path d="M27 46c-3-26 14-34 34-32 18-4 34 8 31 32l-6-12c-16 4-36 2-50-4z" fill="#1b1310"/>', beard: '<path d="M30 58c2 30 14 38 30 38s28-8 30-38c-6 10-14 10-30 10s-24 0-30-10z" fill="#1b1310"/>' },
  { id: 'gleb', name: 'Глеб', about: 'Классика, ножницы', skin: '#f3c6a5', hair: '<path d="M28 50C20 22 40 8 62 10c26 0 34 20 30 40-4-12-10-18-20-20-16 6-34 2-38-2-4 6-4 14-6 22z" fill="#c4682a"/>', beard: '<path d="M44 72c6-5 26-5 32 0-6 3-10 1-16 1s-10 2-16-1z" fill="#c4682a"/>' },
  { id: 'artur', name: 'Артур', about: 'Бороды, опасная бритва', skin: '#c98a62', hair: '<path d="M30 40c2-18 14-26 30-26s28 8 30 26c-10-8-50-8-60 0z" fill="#5d5a66"/>', beard: '<path d="M29 54c0 44 14 58 31 58s31-14 31-58c-6 12-12 14-31 14s-25-2-31-14z" fill="#5d5a66"/>' },
]
const face = m => `<svg viewBox="0 0 120 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M8 130c4-24 24-30 52-30s48 6 52 30z" fill="#1f3fe0"/><path d="M48 84h24v24q-12 8-24 0z" fill="${m.skin}"/><path d="M48 92q12 10 24 0v8q-12 8-24 0z" fill="#0b1a63" opacity=".25"/><rect x="30" y="20" width="60" height="74" rx="30" fill="${m.skin}"/>${m.beard}${m.hair}<g fill="#0b1a63"><circle cx="48" cy="54" r="3"/><circle cx="72" cy="54" r="3"/></g><path d="M41 46h13M66 46h13" stroke="#0b1a63" stroke-width="3"/><path d="M53 80q7 4 14 0" stroke="#fff" stroke-width="3" fill="none"/></svg>`

const pad = n => String(n).padStart(2, '0')
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const dateOf = (day, t = 0) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d, 0, t) }
const week = () => { const n = new Date(); return Array.from({ length: 7 }, (_, i) => iso(new Date(n.getFullYear(), n.getMonth(), n.getDate() + i))) }
const find = (list, id) => list.find(x => x.id === id)

// записи: из localStorage берём только корректные и ещё не прошедшие
let mine = []
try {
  mine = JSON.parse(localStorage.getItem('probor')).filter(b => find(SERVICES, b.service) && find(MASTERS, b.master) && /^\d{4}-\d\d-\d\d$/.test(b.day) && Number.isInteger(b.t) && dateOf(b.day, b.t) > new Date())
    .map(({ service, master, day, t }) => ({ service, master, day, t }))
} catch { /* пусто или повреждено */ }
const save = () => { try { localStorage.setItem('probor', JSON.stringify(mine)) } catch { /* приватный режим */ } }

const pick = { service: 'cut', master: 'timur', day: week()[0], t: null }

function free() {
  const now = new Date()
  const busy = demoBusy(pick.master, pick.day)
  for (const b of mine) if (b.day === pick.day) busy.push([b.t, b.t + find(SERVICES, b.service).min]) // клиент тоже не может быть в двух местах
  return slots(find(SERVICES, pick.service).min, busy, pick.day === iso(now) ? now.getHours() * 60 + now.getMinutes() + 30 : 0)
}
const label = (day, t) => dateOf(day).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' }) + ` в ${hhmm(t)}`
const opt = (key, id, html) => `<button type="button" class="opt" data-key="${key}" data-id="${id}" aria-pressed="${pick[key] === id}">${html}</button>`

function draw() {
  const list = free()
  if (!list.some(s => s.t === pick.t && s.free)) pick.t = null
  $('services').innerHTML = SERVICES.map(s => opt('service', s.id, `<span>${s.name}</span><span>${s.min} мин</span><b>${s.price.toLocaleString('ru-RU')} ₸</b>`)).join('')
  $('masters').innerHTML = MASTERS.map(m => opt('master', m.id, `${face(m)}<b>${m.name}</b><small>${m.about}</small>`)).join('')
  $('days').innerHTML = week().map((d, i) => { const x = dateOf(d); return opt('day', d, `${i ? x.toLocaleDateString('ru-RU', { weekday: 'short' }) : 'сегодня'}<b>${x.getDate()}</b>`) }).join('')
  $('comb').innerHTML = list.map(s => `<button type="button" data-key="t" data-id="${s.t}" aria-pressed="${s.t === pick.t}" ${s.free ? '' : 'disabled'} aria-label="${hhmm(s.t)}${s.free ? '' : ', занято'}">${hhmm(s.t)}</button>`).join('')
  $('none').hidden = list.some(s => s.free)
  const s = find(SERVICES, pick.service)
  $('summary').textContent = `${s.name}, ${find(MASTERS, pick.master).name}, ` + (pick.t === null ? 'время пока не выбрано' : label(pick.day, pick.t))
  $('mine').hidden = !mine.length
  $('list').innerHTML = mine.map((b, i) => `<li><span>${find(SERVICES, b.service).name}, ${find(MASTERS, b.master).name}, ${label(b.day, b.t)}</span><button type="button" data-ics="${i}">В календарь</button><button type="button" data-cancel="${i}">Отменить</button></li>`).join('')
}

$('book').onclick = e => {
  const b = e.target.closest('[data-key]')
  if (!b) return
  const { key, id } = b.dataset
  pick[key] = key === 't' ? +id : id
  $('err').textContent = ''
  draw()
  $('book').querySelector(`[data-key="${key}"][data-id="${id}"]`).focus({ preventScroll: true })
}

$('book').onsubmit = e => {
  e.preventDefault()
  draw() // время могло пройти, пока форма была открыта
  const digits = $('tel').value.replace(/\D/g, '').length
  const problem = pick.t === null ? ['Выберите время на расчёске.', $('comb').querySelector('button:enabled')]
    : !$('name').value.trim() ? ['Напишите имя.', $('name')]
    : digits < 10 || digits > 15 ? ['Проверьте телефон: нужно от 10 до 15 цифр.', $('tel')] : null
  $('err').textContent = problem ? problem[0] : ''
  if (problem) { problem[1]?.focus(); return }
  mine.push({ ...pick })
  mine.sort((a, b) => dateOf(a.day, a.t) - dateOf(b.day, b.t))
  pick.t = null
  save(); draw()
  $('mine').scrollIntoView({ block: 'center' }); $('mine').focus({ preventScroll: true })
}

$('list').onclick = e => {
  const { cancel, ics } = e.target.dataset
  if (cancel) { mine.splice(+cancel, 1); save(); draw(); $('book').scrollIntoView() }
  if (ics) {
    const b = mine[+ics], s = find(SERVICES, b.service), z = d => d.toISOString().replace(/[-:]|\.\d+/g, '')
    const file = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Probor demo//RU', 'BEGIN:VEVENT', `UID:${b.day}-${b.t}@probor.example`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(dateOf(b.day, b.t))}`, `DTEND:${z(dateOf(b.day, b.t + s.min))}`, `SUMMARY:Барбершоп «Пробор»: ${s.name}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([file], { type: 'text/calendar' })); a.download = 'probor.ics'; a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
}

$('stripes').innerHTML = `<g class="stripe">${Array.from({ length: 8 }, (_, i) => `<path d="M70 ${i * 120}l160-100v36L70 ${i * 120 + 36}z" fill="#e0202f"/><path d="M70 ${i * 120 + 60}l160-100v36L70 ${i * 120 + 96}z" fill="#1f3fe0"/>`).join('')}</g>`
draw()
