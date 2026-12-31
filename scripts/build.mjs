import {readFile,mkdir,cp,writeFile,rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const root=path.resolve(fileURLToPath(new URL('../',import.meta.url))),dist=path.join(root,'dist');
await rm(dist,{recursive:true,force:true});await mkdir(dist,{recursive:true});
for(const name of ['index.html','styles.css','src','docs','presets'])await cp(path.join(root,name),path.join(dist,name),{recursive:true});

// Small, deliberately narrow bundler for this repository's acyclic named ESM imports.
// No external packages, eval, network access, CDN dependencies or runtime loaders.
const modules=[],done=new Set(),visiting=new Set();
const imports=/^import\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"];?\s*$/gm;
async function visit(relative){
  if(done.has(relative))return;
  if(visiting.has(relative))throw new Error('Circular import: '+relative);
  visiting.add(relative);let source=await readFile(path.join(root,relative),'utf8');
  const deps=[...source.matchAll(imports)].map(match=>({match:match[0],names:match[1],path:path.posix.normalize(path.posix.join(path.posix.dirname(relative),match[2]))}));
  for(const dep of deps){if(!dep.path.startsWith('src/'))throw new Error('Unsupported module path: '+dep.path);await visit(dep.path);}
  for(const dep of deps)source=source.replace(dep.match,`const {${dep.names}}=__modules[${JSON.stringify(dep.path)}];`);
  const exported=[...source.matchAll(/^export\s+(?:async\s+)?(?:function|class|const|let)\s+([A-Za-z_$][\w$]*)/gm)].map(m=>m[1]);
  source=source.replace(/^export\s+/gm,'').replaceAll('import.meta.url','document.baseURI');
  modules.push(`__modules[${JSON.stringify(relative)}]=(()=>{\n${source}\nreturn {${exported.join(',')}};\n})();`);
  visiting.delete(relative);done.add(relative);
}
await visit('src/main.mjs');
const bundle=`'use strict';\nwindow.FLATLAND_STANDALONE=true;\n(()=>{const __modules=Object.create(null);\n${modules.join('\n')}\n})();`;
await writeFile(path.join(dist,'standalone.js'),bundle);
const css=await readFile(path.join(root,'styles.css'),'utf8');
let html=await readFile(path.join(root,'index.html'),'utf8');
html=html.replace('<link rel="stylesheet" href="./styles.css">',()=>`<style>\n${css}\n</style>`);
html=html.replace('<script type="module" src="./src/main.mjs"></script>',()=>`<script>\n${bundle.replaceAll('</script','<\\/script')}\n</script>`);
// Keep the direct-open edition useful when it travels without the source folder.
html=html.replace('href="./index.html"','href="#"')
  .replace('href="./docs/physics.md"','href="#offline-physics"')
  .replace('href="./docs/series.md"','href="#offline-series"');
const guide=await readFile(path.join(root,'docs/offline-guide.html'),'utf8');
html=html.replace('  </main>',()=>guide+'\n  </main>');
await writeFile(path.join(dist,'leaving-flatland.html'),html);
console.log(`Built ${done.size} modules. Static site: dist/index.html. Direct-open edition: dist/leaving-flatland.html.`);
