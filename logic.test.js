import test from 'node:test'
import assert from 'node:assert/strict'
import { pickupTimes } from './coffee/pickup.js'
import { slots, demoBusy, CLOSE } from './barber/slots.js'
import { estimate } from './remont/price.js'

test('кофейня: время выдачи только в часы работы и через 15+ минут', () => {
  assert.equal(pickupTimes(new Date(2026, 11, 28, 12, 0))[0], 'в 12:20')
  assert.equal(pickupTimes(new Date(2026, 11, 28, 3, 0))[0], 'в 8:10')
  const late = pickupTimes(new Date(2026, 11, 28, 20, 40))
  assert.deepEqual(late.slice(0, 2), ['в 21:00', 'завтра в 8:10'])
  assert.equal(late.length, 10)
})

test('барбершоп: услуга не пересекает занятое, закрытие и прошедшее время', () => {
  const free = slots(60, [[720, 750]], 630).filter(s => s.free).map(s => s.t)
  assert.ok(!free.includes(600) && free.includes(630) && free.includes(660))
  assert.ok(!free.includes(690) && !free.includes(720) && free.includes(750))
  assert.equal(Math.max(...free), CLOSE - 60)
  assert.deepEqual(demoBusy('gleb', '2026-12-28'), demoBusy('gleb', '2026-12-28'))
})

test('ремонт: смета считается и отвергает недопустимое', () => {
  const base = { type: 'capital', area: 54, baths: 1, old: false, extras: [] }
  assert.deepEqual(estimate(base), { work: 2880000, stuff: 1970000, low: 4510000, high: 5190000, weeks: 11 })
  assert.ok(estimate({ ...base, old: true }).low > estimate(base).low)
  assert.ok(estimate({ ...base, extras: ['warm'] }).low > estimate(base).low)
  assert.throws(() => estimate({ ...base, area: NaN }), RangeError)
  assert.throws(() => estimate({ ...base, type: 'x' }), RangeError)
})
