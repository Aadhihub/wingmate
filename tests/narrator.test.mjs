import test from 'node:test'
import assert from 'node:assert/strict'
import { Narrator, clean, commandFor, lineFor } from '../desktop/narrator.mjs'

function fakeSpawn() {
  const calls = []
  const spawn = (cmd, args, opts) => {
    const child = {
      cmd,
      args,
      opts,
      input: null,
      killed: false,
      stdin: { on() {}, end(text) { child.input = text } },
      on() {},
      kill() { child.killed = true },
    }
    calls.push(child)
    return child
  }
  return { spawn, calls }
}

test('clean strips control characters and caps length', () => {
  assert.equal(clean('a\u0000b\n\tc'), 'a b c')
  assert.equal(clean('x'.repeat(500)).length, 200)
  assert.equal(clean(null), '')
})

test('only review, done, error and paused states are spoken', () => {
  assert.equal(lineFor({ phase: 'thinking', text: 'x' }), '')
  assert.equal(lineFor({ phase: 'running', text: 'x' }), '')
  assert.equal(lineFor({ phase: 'review', text: 'Click Save' }), 'Please review. Click Save')
  assert.equal(lineFor({ phase: 'done', text: '' }), 'Done.')
  assert.equal(lineFor({ phase: 'error', text: 'secret model output' }), 'Something went wrong.')
  assert.equal(lineFor({ phase: 'paused' }), 'Paused.')
})

test('commands per platform keep the text off the command line', () => {
  assert.equal(commandFor('darwin').cmd, 'say')
  const win = commandFor('win32', 1.5)
  assert.equal(win.cmd, 'powershell.exe')
  assert.match(win.args.at(-1), /Rate=5;/)
  assert.match(win.args.at(-1), /ReadToEnd/)
  assert.equal(commandFor('linux', 1, (n) => n === 'espeak').cmd, 'espeak')
  assert.equal(commandFor('linux', 1, () => false), null)
})

test('disabled narrator never spawns', () => {
  const { spawn, calls } = fakeSpawn()
  const n = new Narrator({ platform: 'darwin', spawn })
  assert.equal(n.say('hello'), false)
  assert.equal(calls.length, 0)
})

test('speech goes through stdin, replaces earlier speech and skips repeats', () => {
  const { spawn, calls } = fakeSpawn()
  const n = new Narrator({ platform: 'darwin', spawn, enabled: true })
  assert.equal(n.say('first'), true)
  assert.equal(calls[0].input, 'first')
  assert.deepEqual(calls[0].args.includes('first'), false)
  assert.equal(n.say('first'), false)
  assert.equal(n.say('second'), true)
  assert.equal(calls[0].killed, true)
  n.stop()
  assert.equal(calls[1].killed, true)
})

test('nothing is spoken while the microphone is open', () => {
  const { spawn, calls } = fakeSpawn()
  const n = new Narrator({ platform: 'darwin', spawn, enabled: true })
  assert.equal(n.state({ phase: 'done', text: 'ok' }, true), false)
  assert.equal(calls.length, 0)
  assert.equal(n.state({ phase: 'done', text: 'ok' }, false), true)
})

test('a missing speech engine fails quietly', () => {
  const n = new Narrator({
    platform: 'linux',
    has: () => false,
    enabled: true,
    spawn: () => assert.fail('should not spawn'),
  })
  assert.equal(n.say('hi'), false)
})
