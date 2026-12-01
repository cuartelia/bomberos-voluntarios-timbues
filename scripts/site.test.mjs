import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
test('páginas institucionales y escudo',()=>{for(const path of ['index.html','autoridades/index.html','historia/index.html','novedades/index.html','assets/images/escudo.jpg'])assert.ok(existsSync('dist/'+path),path);const home=readFileSync('dist/index.html','utf8');assert.match(home,/Una vocación/);assert.match(home,/Ser socio es ser parte/);assert.match(home,/noindex,nofollow/);assert.ok(!home.includes('Pagar mi cuota'));const base=(process.env.BASE_PATH||'/').replace(/\/?$/,'/');for(const path of ['autoridades/','historia/','novedades/','assets/images/escudo.jpg'])assert.ok(home.includes(base+path),path);});
test('no publicar el ejemplo',()=>assert.ok(!existsSync('dist/novedades/ejemplo/index.html')));
