// The information site and the game have independent entry points.
import {readFileSync, mkdirSync, writeFileSync} from 'node:fs';
const shell = readFileSync('game.html', 'utf8');
if (!shell.includes('src="phone-entry.js"') || !shell.includes('<template id="game">')) {
  throw new Error('Mobile game must start via phone-entry.js');
}
mkdirSync('docs/mobile', {recursive:true});
writeFileSync('docs/mobile/index.html',shell);
