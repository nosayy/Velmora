import {gunzipSync} from 'node:zlib';
import {mkdir,cp,rm,writeFile,readFile} from 'node:fs/promises';
import {exportCharacter} from './export-character.mjs';
await rm('dist',{recursive:true,force:true});await mkdir('dist');
for(const p of ['index.html','style.css','src','vendor'])await cp(p,'dist/'+p,{recursive:true});
await mkdir('dist/assets/characters',{recursive:true});
await writeFile('dist/assets/characters/greybox.glb',Buffer.from(await exportCharacter()));


await writeFile('dist/src/assets/characters/hero.glb',gunzipSync(await readFile('assets/characters/hero.glb.gz')));
