#!/usr/bin/env node
import { readFile, writeFile, mkdir, access } from 'fs/promises'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { spawn } from 'child_process'
import { homedir } from 'os'
import readline from 'readline'

const CONFIG_DIR  = join(homedir(), '.galaxy-dsa')
const CONFIG_FILE = join(CONFIG_DIR, 'config.json')

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  return new Promise(resolve => rl.question(question, ans => { rl.close(); resolve(ans.trim()) }))
}

async function getConfig() {
  try {
    return JSON.parse(await readFile(CONFIG_FILE, 'utf-8'))
  } catch {
    console.log('\n  Welcome to Galaxy DSA!\n')
    const defaultPath = join(homedir(), 'galaxy-dsa-saves')
    const answer = await ask(`  Where should game saves be stored? [${defaultPath}] `)
    const savePath = answer || defaultPath

    await mkdir(CONFIG_DIR,  { recursive: true })
    await mkdir(savePath,    { recursive: true })
    const config = { savePath }
    await writeFile(CONFIG_FILE, JSON.stringify(config, null, 2))
    console.log(`\n  Saves will go to: ${savePath}\n`)
    return config
  }
}

async function main() {
  const { savePath } = await getConfig()
  const SAVE_PATH    = join(savePath, 'progress.json')
  const serverEntry  = join(dirname(fileURLToPath(import.meta.url)), '..', 'server', 'index.js')

  const server = spawn(process.execPath, [serverEntry], {
    env:   { ...process.env, SAVE_PATH, PORT: '3000' },
    stdio: 'inherit',
  })

  server.on('exit', code => process.exit(code ?? 0))

  // Give the server a moment, then open the browser.
  await new Promise(r => setTimeout(r, 1200))
  const { default: open } = await import('open')
  await open('http://localhost:3000')
}

main().catch(err => { console.error(err); process.exit(1) })
