// Kopieert de gebouwde webapp (map web/) naar www/. Bron van de app: zie README.md
// node build-www.mjs [android|ios]: zet meldingen aan als dat platform er klaar voor is
import { cpSync, rmSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
if (existsSync('www')) rmSync('www', { recursive: true });
cpSync('web', 'www', { recursive: true });
const p = process.argv[2], push = p === 'ios' || (p === 'android' && existsSync('android/app/google-services.json'));
const meet = p === 'ios' ? existsSync('ios/App/App/GoogleService-Info.plist') : push; // Google Analytics, na toestemming
if (push || meet) writeFileSync('www/instellingen.js', readFileSync('www/instellingen.js', 'utf8') + (push ? 'window.WISSELWEEK.push=true;\n' : '') + (meet ? 'window.WISSELWEEK.meet=true;\n' : ''));
console.log('www klaar', p ?? '', push ? 'met meldingen' : 'zonder meldingen');
