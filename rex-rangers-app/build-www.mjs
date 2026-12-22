// Kopieert het spel uit ../george/rex-rangers naar www/ (de map die in de app komt).
import { cpSync, rmSync, existsSync } from 'node:fs';
if (existsSync('www')) rmSync('www', { recursive: true });
cpSync('../george/rex-rangers', 'www', { recursive: true });
console.log('www klaar');
