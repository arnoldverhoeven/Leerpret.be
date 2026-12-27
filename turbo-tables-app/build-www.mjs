// Kopieert het spel uit ../george/turbo-tables naar www/ (de map die in de app komt).
import { cpSync, rmSync, existsSync } from 'node:fs';
if (existsSync('www')) rmSync('www', { recursive: true });
cpSync('../george/turbo-tables', 'www', { recursive: true });
// only for the website (link previews): keeps the app small
for (const f of ['og.jpg', 'icon-512.png']) rmSync('www/' + f, { force: true });
console.log('www klaar');
