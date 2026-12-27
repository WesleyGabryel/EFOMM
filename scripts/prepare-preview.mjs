import {cpSync,mkdirSync,copyFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
if(!process.argv[2])throw Error('Informe o diretório de saída da prévia.');
const out=resolve(process.argv[2]);
if(out===root||out.startsWith(root+'/public')||out.startsWith(root+'/preview'))throw Error('Diretório de saída inválido');
mkdirSync(out,{recursive:true});
cpSync(resolve(root,'public'),out,{recursive:true});
copyFileSync(resolve(root,'preview/transport.js'),resolve(out,'transport.js'));
// The same relative URLs and manifest now work on Linux and on any static host.
console.log('Prévia criada: '+out);
