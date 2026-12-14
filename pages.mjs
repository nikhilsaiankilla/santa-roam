import { mkdirSync, copyFileSync } from 'node:fs'
mkdirSync('demo/dist/dist',{recursive:true})
copyFileSync('dist/santa-roam.js','demo/dist/dist/santa-roam.js')
