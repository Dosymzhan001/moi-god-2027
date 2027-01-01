const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const N=+process.argv[2]||12,only=process.argv[3]?process.argv[3].split(','):null;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage();p.on('console',m=>!m.text().includes('GL Driver')&&console.log('>',m.text().slice(0,300)));p.on('pageerror',e=>console.log('ERR',String(e.stack).slice(0,600)));
await p.setContent('<body></body>');await p.addScriptTag({path:'render.bundle.js'});fs.mkdirSync('png',{recursive:true});
for(const [n,sm] of await p.evaluate('names')){if(only&&!only.includes(n))continue;const t=Date.now();const hd=['peak','balloon','sprout','coins','diary'].includes(n);const [w,h]=sm?[240,240]:hd?[440,440]:[640,440];
const d=await p.evaluate(a=>shoot(...a),[n,w,h,N]);fs.writeFileSync('png/'+n+'.png',Buffer.from(d.split(',')[1],'base64'));console.log(n,Date.now()-t,'ms');}
await b.close();})().catch(e=>{console.log(String(e).slice(0,800));process.exit(1)});
