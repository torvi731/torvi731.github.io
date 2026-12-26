import { pickupTimes } from './pickup.js'

const $ = id => document.getElementById(id)
const tenge = n => n.toLocaleString('ru-RU') + ' ₸'
// layers: доли стакана снизу вверх, [цвет, высота в %]
const ESP = '#5a1f16', MILK = '#ffdcbd', FOAM = '#fff', WATER = '#a9dcea', AMER = '#7a3a26'
const MENU = [
  { id: 'esp', cat: 'Горячее', name: 'Эспрессо', text: '40 мл, плотный и сладкий', price: 800, layers: [[ESP, 24]] },
  { id: 'cap', cat: 'Горячее', name: 'Капучино', text: '250 мл, пена в два пальца', price: 1300, layers: [[ESP, 24], [MILK, 34], [FOAM, 32]] },
  { id: 'lat', cat: 'Горячее', name: 'Латте', text: '350 мл, много молока', price: 1400, layers: [[ESP, 18], [MILK, 62], [FOAM, 12]] },
  { id: 'fla', cat: 'Горячее', name: 'Флэт уайт', text: '200 мл, двойной эспрессо', price: 1350, layers: [[ESP, 40], [MILK, 40], [FOAM, 6]] },
  { id: 'ame', cat: 'Горячее', name: 'Американо', text: '250 мл, вода отдельно, если попросите', price: 1000, layers: [[ESP, 28], [WATER, 58]] },
  { id: 'fil', cat: 'Горячее', name: 'Фильтр', text: '300 мл, зерно меняем по понедельникам', price: 1200, layers: [[AMER, 86]] },
  { id: 'ton', cat: 'Холодное', name: 'Эспрессо-тоник', text: '300 мл, со льдом и лаймом', price: 1600, layers: [[WATER, 64], [ESP, 24]] },
  { id: 'ice', cat: 'Холодное', name: 'Айс-латте', text: '350 мл, на обычном или овсяном', price: 1500, layers: [[MILK, 64], [ESP, 24]] },
  { id: 'cro', cat: 'Выпечка', name: 'Круассан', text: 'Масляный, из печи к открытию и к 13 часам', price: 1000, art: '<path d="M14 92C12 46 42 22 70 22s58 24 56 70c-14 6-24-2-28-18-6-14-16-20-28-20s-22 6-28 20c-4 16-14 24-28 18z" fill="#e08a2c"/><path d="M42 74C36 54 40 36 50 27M70 54V22M98 74c6-20 2-38-8-47" fill="none" stroke="#a9541a" stroke-width="6" stroke-linecap="round"/>' },
  { id: 'che', cat: 'Выпечка', name: 'Чизкейк', text: 'С подпалённой коркой', price: 1700, art: '<path d="M12 64 104 26c16 4 24 18 24 34L12 78z" fill="#7a3216"/><path d="M12 74 128 56v44L12 118z" fill="#fff0c9"/><path d="M12 108l116-18v12L12 120z" fill="#c9812f"/>' },
  { id: 'coo', cat: 'Выпечка', name: 'Печенье', text: 'Тёмный шоколад и соль', price: 700, art: '<circle cx="70" cy="70" r="52" fill="#d98a3a"/><path d="M107 33a52 52 0 0 1-74 74 58 58 0 0 0 74-74z" fill="#b2632060"/><g fill="#4a1712"><circle cx="52" cy="50" r="9"/><circle cx="88" cy="58" r="11"/><circle cx="62" cy="86" r="10"/><circle cx="93" cy="92" r="7"/><circle cx="36" cy="74" r="6"/></g>' },
  { id: 'cin', cat: 'Выпечка', name: 'Булочка с корицей', text: 'С кремом, подогреем', price: 1100, art: '<circle cx="70" cy="70" r="52" fill="#e39a47"/><path d="M107 33a52 52 0 0 1-74 74 58 58 0 0 0 74-74z" fill="#bd6c25"/><path d="M70 70c8-8 18 2 12 12-10 14-34 6-34-14 0-26 34-34 50-14 18 24 2 56-28 56" fill="none" stroke="#7a3216" stroke-width="8" stroke-linecap="round"/><path d="M34 46c14-22 46-28 64-12" fill="none" stroke="#fff3e6" stroke-width="10" stroke-linecap="round"/>' },
]
const byId = Object.fromEntries(MENU.map(m => [m.id, m]))

function cup(m) {
  if (m.art) return `<svg viewBox="0 0 140 140" aria-hidden="true">${m.art}</svg>`
  let y = 130
  const fill = m.layers.map(([c, h]) => { y -= h * 1.1; return `<rect x="0" y="${y}" width="140" height="${h * 1.1 + 1}" fill="${c}"/>` }).join('')
  return `<svg viewBox="0 0 140 140" aria-hidden="true"><clipPath id="c-${m.id}"><path d="M26 10h88l-10 112q-1 8-9 8H45q-8 0-9-8z"/></clipPath><g clip-path="url(#c-${m.id})"><rect width="140" height="140" fill="#ffffff70"/>${fill}<path d="M88 0h30l-12 140H78z" fill="#3a0f22" opacity=".12"/></g><path d="M26 10h88l-10 112q-1 8-9 8H45q-8 0-9-8z" fill="none" stroke="#3a0f22" stroke-width="4" stroke-linejoin="round"/></svg>`
}

// корзина: {id: количество}; из localStorage берём только известные позиции
let cart = {}
try {
  for (const [id, n] of Object.entries(JSON.parse(localStorage.getItem('polden-cart')) || {}))
    if (Object.hasOwn(byId, id) && Number.isInteger(n) && n > 0) cart[id] = Math.min(n, 20)
} catch { /* повреждённые данные: начинаем с пустой корзины */ }

function change(id, d) {
  const n = Math.min((cart[id] || 0) + d, 20)
  if (n > 0) cart[id] = n; else delete cart[id]
  try { localStorage.setItem('polden-cart', JSON.stringify(cart)) } catch { /* приватный режим */ }
  $('done').hidden = true
  drawCart()
}

function drawCart() {
  const rows = Object.entries(cart)
  $('count').textContent = rows.reduce((s, [, n]) => s + n, 0)
  $('total').textContent = tenge(rows.reduce((s, [id, n]) => s + n * byId[id].price, 0))
  $('empty').hidden = rows.length > 0 || !$('done').hidden
  $('order').hidden = !rows.length
  $('lines').innerHTML = rows.map(([id, n]) => `<li><span>${byId[id].name}</span><span class="qty"><button type="button" data-id="${id}" data-d="-1" aria-label="Убрать: ${byId[id].name}">−</button><span>${n}</span><button type="button" data-id="${id}" data-d="1" aria-label="Добавить: ${byId[id].name}">+</button></span><b>${tenge(n * byId[id].price)}</b></li>`).join('')
}

let cat = 'Всё'
function drawMenu() {
  $('tabs').innerHTML = ['Всё', ...new Set(MENU.map(m => m.cat))].map(c => `<button type="button" data-cat="${c}" aria-pressed="${c === cat}">${c}</button>`).join('')
  $('items').innerHTML = MENU.filter(m => cat === 'Всё' || m.cat === cat).map(m => `<li>${cup(m)}<h3>${m.name}</h3><p>${m.text}</p><div class="buy"><span>${tenge(m.price)}</span><button type="button" data-id="${m.id}" aria-label="В корзину: ${m.name}">+</button></div></li>`).join('')
}

$('tabs').onclick = e => {
  const c = e.target.dataset.cat
  if (!c) return
  cat = c; drawMenu()
  $('tabs').querySelector(`[data-cat="${c}"]`).focus()
}
$('items').onclick = e => { if (e.target.dataset.id) change(e.target.dataset.id, 1) }
$('lines').onclick = e => {
  const { id, d } = e.target.dataset
  if (!id) return
  change(id, +d)
  ;($('lines').querySelector(`[data-id="${id}"][data-d="${d}"]`) || $('close-cart')).focus()
}

$('open-cart').onclick = () => {
  $('when').replaceChildren(...pickupTimes(new Date()).map(t => new Option(t)))
  $('done').hidden = true; $('err').textContent = ''
  drawCart(); $('cart').showModal()
}
$('close-cart').onclick = () => $('cart').close()
$('cart').onclick = e => { if (e.target === $('cart') && e.clientX < $('cart').getBoundingClientRect().left) $('cart').close() }

$('order').onsubmit = e => {
  e.preventDefault()
  const name = $('name').value.trim()
  if (!name) { $('err').textContent = 'Напишите имя, чтобы бариста вас позвал.'; $('name').focus(); return }
  const h = document.createElement('h3'), p = document.createElement('p')
  h.textContent = `${name}, ждём вас ${$('when').value}`
  p.textContent = `Заказ на ${$('total').textContent} собран. Это демо: на настоящем сайте он ушёл бы на стойку и в Telegram.`
  $('done').replaceChildren(h, p)
  for (const id in cart) change(id, -20)
  $('done').hidden = false; $('err').textContent = ''
  drawCart(); $('done').focus()
}

$('rays').innerHTML = Array.from({ length: 24 }, (_, i) => `<path d="M297 40 315-60 333 40z" transform="rotate(${i * 15} 315 290)"/>`).join('')
drawMenu(); drawCart()
