// Run "node release.mjs" after editing the unbundled game. Keep old script
// URLs valid for returning players with a cached copy of the original HTML.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const dist=fileURLToPath(new URL('./dist/',import.meta.url));
const get=name=>readFileSync(dist+name,'utf8');
function asset(name,ext,content){
 const hash=createHash('sha256').update(content).digest('hex').slice(0,12);
 const path=name+'-'+hash+'.'+ext;
 writeFileSync(dist+path,content);
 return path
}
const engine=asset('world','js',get('engine.js'));
const sheet=asset('horizon','css',get('style.css'));
const bundle=asset('campaign','js',[get('lore.js'),get('story.js'),get('ui.js').replace(/engine\.js(\?v=[\w-]+)?/,engine)].join(';\n'));
const html=get('index.html').replace(/<link rel="stylesheet" href="[^"]+">/,'<link rel="stylesheet" href="'+sheet+'">').replace(/<script src="[^"]+"><\/script>.*?(?=\n<\/body>)/s,'<script src="'+bundle+'"></script>');
writeFileSync(dist+'index.html',html);
writeFileSync(dist+'release-3.html',html);
writeFileSync(dist+'release-4.html',html);
writeFileSync(dist+'release-5.html',html);
writeFileSync(dist+'release-6.html',html);
writeFileSync(dist+'release-7.html',html);
writeFileSync(dist+'release-8.html',html);
writeFileSync(dist+'release-9.html',html);
writeFileSync(dist+'release-10.html',html);
writeFileSync(dist+'release-11.html',html);

writeFileSync(dist+'release-12.html',html);
