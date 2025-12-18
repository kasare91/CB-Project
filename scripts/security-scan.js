#!/usr/bin/env node
import fs from 'fs'
import path from 'path'
import process from 'process'

const ROOT = process.argv[2] || process.cwd()
const IGNORED_DIRS = new Set(['node_modules', 'dist', '.git'])
const WATCH_EXTENSIONS = new Set(['.js', '.jsx'])

const forbiddenPatterns = [
  { pattern: /dangerouslySetInnerHTML/, message: 'Avoid dangerouslySetInnerHTML for XSS safety.' },
  { pattern: /\beval\s*\(/, message: 'eval is disallowed.' },
  { pattern: /new Function\s*\(/, message: 'new Function is disallowed.' },
]

const failures = []

const scanFile = (filePath) => {
  const content = fs.readFileSync(filePath, 'utf8')
  forbiddenPatterns.forEach(({ pattern, message }) => {
    if (pattern.test(content)) {
      failures.push(`${filePath}: ${message}`)
    }
  })
}

const walk = (target) => {
  const entries = fs.readdirSync(target, { withFileTypes: true })
  entries.forEach((entry) => {
    if (IGNORED_DIRS.has(entry.name)) {
      return
    }
    const entryPath = path.join(target, entry.name)
    if (entry.isDirectory()) {
      walk(entryPath)
      return
    }
    if (WATCH_EXTENSIONS.has(path.extname(entry.name))) {
      scanFile(entryPath)
    }
  })
}

walk(ROOT)

if (failures.length) {
  console.error('Security scan failed. Remove unsafe patterns before committing.')
  failures.forEach((failure) => console.error(` - ${failure}`))
  process.exit(1)
}

console.log('Security scan passed. No unsafe patterns detected.')
