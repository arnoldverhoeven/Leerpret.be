// Kopieert het spel uit ../george/sub-squad naar www/ (de map die in de app komt).
import { cpSync, rmSync, existsSync } from 'node:fs';
if (existsSync('www')) rmSync('www', { recursive: true });
cpSync('../george/sub-squad', 'www', { recursive: true });
console.log('www klaar');
