// Download only on explicit request. Never extract an unverified model.
import { mkdirSync, mkdtempSync, createReadStream, renameSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import {
  bilingualModel,
  englishModel,
  englishModelName,
  englishModelSha256,
  modelFiles,
  modelName,
  modelSha256,
  voiceHome,
} from '../desktop/speech.mjs'

// English-only is the default (better English accuracy, about 300 MB).
// `--bilingual` installs the Mandarin and English model instead.
const english = !process.argv.includes('--bilingual')
const args = process.argv.slice(2).filter((a) => a !== '--bilingual' && a !== '--en')
const name = english ? englishModelName : modelName
const sha256 = english ? englishModelSha256 : modelSha256
const defaultModel = english ? englishModel : bilingualModel

if (modelFiles(defaultModel)) {
  console.log('本地语音包已就绪', defaultModel)
  process.exit(0)
}
mkdirSync(voiceHome, { recursive: true })
const temp = mkdtempSync(join(voiceHome, 'download-'))
try {
  const file = args[0] ? resolve(args[0]) : join(temp, 'speech.tar.bz2')
  if (!args[0]) {
    execFileSync(
      'curl',
      [
        '-fL',
        '--retry',
        '3',
        '--proto',
        '=https',
        '--proto-redir',
        '=https',
        'https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/' + name + '.tar.bz2',
        '-o',
        file,
      ],
      { stdio: 'inherit' },
    )
  }
  const hash = createHash('sha256')
  for await (const data of createReadStream(file)) hash.update(data)
  if (hash.digest('hex') !== sha256) throw Error('语音模型校验失败')
  execFileSync('tar', ['-xjf', file, '-C', temp])
  const dir = join(temp, name)
  if (!modelFiles(dir)) throw Error('语音包缺少必要文件')
  renameSync(dir, defaultModel)
  console.log('语音包安装完成', defaultModel)
} finally {
  rmSync(temp, { recursive: true, force: true })
}
