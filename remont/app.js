import { TYPES, EXTRAS, estimate } from './price.js'
const $ = id => document.getElementById(id)
const mln = n => (n / 1e6).toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const tenge = n => n.toLocaleString('ru-RU') + ' ₸'
const plural = (n, one, few, many) => { const a = n % 100, b = n % 10; return `${n} ${a > 10 && a < 15 ? many : b === 1 ? one : b > 1 && b < 5 ? few : many}` }
const weeksText = n => plural(n, 'неделя', 'недели', 'недель')

// доля срока на этап: [косметический, капитальный и дизайн]
const STAGES = [
  ['Подготовка', 'Укрываем лифт и окна, снимаем старые покрытия', .15, .14],
  ['Электрика и трубы', 'Фотографируем всё до закрытия стен', .1, .22],
  ['Стены и полы', 'Выравниваем по маякам, ровность проверяем двухметровой рейкой', .3, .3],
  ['Чистовая отделка', 'Плитка, покраска, ламинат', .35, .24],
  ['Сдача', 'Обходим квартиру вместе и закрываем список замечаний', .1, .1],
]

$('types').innerHTML = Object.entries(TYPES).map(([id, t]) => `<label><input type="radio" name="type" value="${id}" ${id === 'capital' ? 'checked' : ''}><span><b>${t.name}</b>${t.note}</span></label>`).join('')
$('extras').innerHTML = Object.entries(EXTRAS).map(([id, x]) => `<label><input type="checkbox" name="extras" value="${id}"><span>${x.name}</span></label>`).join('')

function draw() {
  const f = new FormData($('form'))
  const type = f.get('type'), area = +$('area').value
  const r = estimate({ type, area, baths: +f.get('baths'), old: !!f.get('old'), extras: f.getAll('extras') })
  $('area-out').textContent = `${area} м²`
  $('sum').textContent = `${mln(r.low)}–${mln(r.high)}\u00a0млн\u00a0₸`
  $('work').textContent = tenge(r.work); $('stuff').textContent = tenge(r.stuff)
  $('weeks').textContent = 'около ' + plural(r.weeks, 'недели', 'недель', 'недель')
  $('bar').style.width = `${r.work / (r.work + r.stuff) * 100}%`
  $('attached').textContent = `${TYPES[type].name}, ${area} м², ${$('sum').textContent}`
  let from = 0
  $('plan').replaceChildren(...STAGES.map(([name, text, a, b]) => {
    const part = type === 'cosmetic' ? a : b
    const li = document.createElement('li')
    li.innerHTML = `<div><b>${name}</b><small>${text}</small></div><div class="track"><i></i></div>`
    const bar = li.querySelector('i'), days = Math.max(1, Math.round(part * r.weeks * 7))
    bar.textContent = plural(days, 'день', 'дня', 'дней')
    bar.style.width = `${part * 100}%`
    bar.style.marginLeft = `min(${from * 100}%, 100% - 84px)`
    from += part
    return li
  }))
}
$('form').oninput = draw
$('form').onsubmit = e => e.preventDefault()

$('ask').onsubmit = e => {
  e.preventDefault()
  const name = $('name').value.trim(), digits = $('tel').value.replace(/\D/g, '').length
  const problem = !name ? ['Напишите имя.', $('name')] : digits < 10 || digits > 15 ? ['Проверьте телефон: нужно от 10 до 15 цифр.', $('tel')] : null
  $('err').textContent = problem ? problem[0] : ''
  if (problem) { problem[1].focus(); return }
  $('done').textContent = `${name}, расчёт приложен к заявке. Это демо: на настоящем сайте она ушла бы менеджеру в CRM или Telegram.`
  $('ask').hidden = true; $('done').hidden = false; $('done').focus()
}
draw()
