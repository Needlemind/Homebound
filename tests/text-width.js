const path=require('path'), fs=require('fs'); const OUT=path.join(__dirname,'out'); fs.mkdirSync(OUT,{recursive:true});
const GAME='file://'+path.resolve(__dirname,'..','index.html');
const {chromium}=require('playwright'); 
(async()=>{const b=await chromium.launch();const p=await b.newPage(); await p.goto(GAME+'?nolog');await p.waitForTimeout(600);
const src=fs.readFileSync(path.resolve(__dirname,'..','game','levelq.js'),'utf8'); const strs=[...src.matchAll(/(?:showToast|qHint\(Q,'[a-z0-9]+',|qSay\([a-z]+,)\s*'((?:[^'\\]|\\.)*)'/g)].map(m=>m[1].replace(/\\'/g,"'"));
const r=await p.evaluate(a=>a.map(s=>[textW(s)+8,s]).filter(x=>x[0]>316),strs); console.log(strs.length,'checked; too wide:',r); await b.close(); })();
