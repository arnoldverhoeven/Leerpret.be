// Kopieert het spel uit ../george/wacky naar www/ (de map die in de app komt).
import { cpSync, rmSync, existsSync } from 'node:fs';
if (existsSync('www')) rmSync('www', { recursive: true });
cpSync('../george/wacky', 'www', { recursive: true });
console.log('www klaar');
