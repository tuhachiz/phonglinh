import {readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const files=readdirSync('.').filter(s=>/^test(-[a-z-]+)?\.mjs$/.test(s)).sort();
for(const file of files){
  console.log('\n'+file);
  execFileSync(process.execPath,[file],{stdio:'inherit'});
}
console.log('\nĐã vượt qua '+files.length+' bộ kiểm thử.');
