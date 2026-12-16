// Optional spoken status, so the user can follow along without watching the panel.
// Uses the operating system's own speech engine: no network, no extra dependency.
// Text is passed on stdin and never placed on a command line.
import { spawn as nodeSpawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { delimiter, join } from 'node:path'

const MAX_CHARS = 200
const SPOKEN_PHASES = new Set(['review', 'done', 'error', 'paused'])

// Remove control characters and cap the length. Nothing else is rewritten.
export function clean(text) {
  return String(text ?? '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_CHARS)
}

// The sentence to speak for a session state, or '' to stay quiet.
export function lineFor(state) {
  if (!state || !SPOKEN_PHASES.has(state.phase)) return ''
  const text = clean(state.text)
  if (state.phase === 'review') return text ? `Please review. ${text}` : 'Please review the next action.'
  if (state.phase === 'paused') return 'Paused.'
  if (state.phase === 'error') return 'Something went wrong.'
  return text || 'Done.'
}

const onPath = (name) => (process.env.PATH || '').split(delimiter).some((d) => d && existsSync(join(d, name)))

// Platform command. Windows reads stdin inside PowerShell; macOS and Linux read it natively.
export function commandFor(platform, rate = 1, has = () => true) {
  if (platform === 'darwin') return { cmd: 'say', args: ['-r', String(Math.round(175 * rate))] }
  if (platform === 'win32') {
    const wpm = Math.max(-10, Math.min(10, Math.round((rate - 1) * 10)))
    const script =
      'Add-Type -AssemblyName System.Speech;' +
      '$s=New-Object System.Speech.Synthesis.SpeechSynthesizer;' +
      `$s.Rate=${wpm};` +
      '$s.Speak([Console]::In.ReadToEnd())'
    return { cmd: 'powershell.exe', args: ['-NoProfile', '-NonInteractive', '-Command', script] }
  }
  const speed = String(Math.round(175 * rate))
  if (has('espeak-ng')) return { cmd: 'espeak-ng', args: ['--stdin', '-s', speed] }
  if (has('espeak')) return { cmd: 'espeak', args: ['--stdin', '-s', speed] }
  if (has('spd-say')) return { cmd: 'spd-say', args: ['-e', '-w'] }
  return null
}

export class Narrator {
  constructor({ platform = process.platform, spawn = nodeSpawn, has, enabled = false, rate = 1 } = {}) {
    this.platform = platform
    this.spawn = spawn
    this.has = has ?? onPath
    this.enabled = enabled
    this.rate = rate
    this.child = null
    this.last = ''
  }

  // Speak a new line, cutting off the previous one. Returns true if speech started.
  say(text) {
    const line = clean(text)
    if (!this.enabled || !line || line === this.last) return false
    const command = commandFor(this.platform, this.rate, this.has)
    if (!command) return false
    this.stop()
    this.last = line
    try {
      const child = this.spawn(command.cmd, command.args, { stdio: ['pipe', 'ignore', 'ignore'] })
      child.on?.('error', () => {
        if (this.child === child) this.child = null
      })
      child.on?.('exit', () => {
        if (this.child === child) this.child = null
      })
      child.stdin?.on?.('error', () => {})
      child.stdin?.end(line)
      this.child = child
      return true
    } catch {
      this.child = null
      return false
    }
  }

  // Speak the line for a session state. Skipped while the microphone is open so the
  // recognizer cannot hear the app talking to itself.
  state(state, micOpen = false) {
    if (micOpen) return false
    const line = lineFor(state)
    // Allow the same sentence again once a new action starts running.
    if (state?.phase === 'running' || state?.phase === 'thinking') this.last = ''
    return line ? this.say(line) : false
  }

  stop() {
    const child = this.child
    this.child = null
    if (!child) return
    try {
      child.kill()
    } catch {
      // Already gone.
    }
  }
}
