// Writes the rendered page into dist/index.html so text shows before any JavaScript runs.
import { readFile, rm, writeFile } from 'node:fs/promises'
import { render } from '../dist-ssr/entry-server.js'

const file = new URL('../dist/index.html', import.meta.url)
const html = await readFile(file, 'utf8')
const marker = '<div id="root"></div>'
if (!html.includes(marker)) throw new Error('prerender: root element not found')
await writeFile(file, html.replace(marker, () => `<div id="root">${render()}</div>`))
await rm(new URL('../dist-ssr', import.meta.url), { recursive: true })
