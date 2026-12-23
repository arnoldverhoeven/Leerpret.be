// Kopieert de gebouwde webapp (map web/) naar www/. Bron van de app: zie README.md
import { cpSync, rmSync, existsSync } from 'node:fs';
if (existsSync('www')) rmSync('www', { recursive: true });
cpSync('web', 'www', { recursive: true });
console.log('www klaar');
