// Kopieert het spel uit ../george/robo-wobble naar www/ (de map die in de app komt).
import { cpSync, rmSync, existsSync } from 'node:fs';
if (existsSync('www')) rmSync('www', { recursive: true });
cpSync('../george/robo-wobble', 'www', { recursive: true });
console.log('www klaar');
