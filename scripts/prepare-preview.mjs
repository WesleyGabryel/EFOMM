import {cpSync,mkdirSync,copyFileSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
if(!process.argv[2])throw Error('Informe o diretório de saída da prévia.');
const out=resolve(process.argv[2]);
if(out===root||out.startsWith(root+'/public')||out.startsWith(root+'/preview'))throw Error('Diretório de saída inválido');
mkdirSync(out,{recursive:true});
cpSync(resolve(root,'public'),out,{recursive:true});
copyFileSync(resolve(root,'preview/transport.js'),resolve(out,'transport.js'));
// Relative asset URLs also work under /EFOMM/ on GitHub Pages.
const index=resolve(out,'index.html');
let html=readFileSync(index,'utf8').replace('href="/icon.svg"','href="./icon.svg"').replace('href="/style.css"','href="./style.css"').replace('src="/app.js"','src="./app.js"');
html=html.replace('</head>','<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="EFOMM"><link rel="manifest" href="./manifest.webmanifest"></head>');
writeFileSync(index,html);
writeFileSync(resolve(out,'manifest.webmanifest'),JSON.stringify({name:'Wesley Rumo à Aprovação EFOMM',short_name:'EFOMM',start_url:'./',scope:'./',display:'standalone',background_color:'#101a23',theme_color:'#101a23',icons:[{src:'./icon.svg',sizes:'any',type:'image/svg+xml',purpose:'any'}]},null,2));
console.log('Prévia isolada criada: '+out);
