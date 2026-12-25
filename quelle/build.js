const {chromium}=require('playwright'),fs=require('fs');
let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
function tree(){ // Tannenbaum aus dem Purgo-Netzmuster: 60er Raster, 45°-Linien, Ringe
  const g=44,rows=17,N=new Map(),L=[],cx=540,top=150;
  for(let r=0;r<rows;r++){const half=Math.floor((r%6===0&&r?r-1:r)*0.5+0.5);
    const tier=Math.floor(r/6), w=Math.max(0,Math.round((r-tier*2.2)*0.72));
    for(let c=-w;c<=w;c++) N.set(c+','+r,{x:cx+c*g,y:top+r*g,edge:Math.abs(c)==w,c,r});}
  for(const n of N.values()) for(const [dc,dr,p] of [[0,1,.42],[1,0,.30],[1,1,.5],[-1,1,.5]]){
    const m=N.get((n.c+dc)+','+(n.r+dr)); if(!m)continue;
    const outer=n.edge&&m.edge; if(outer||R()<p) L.push([n,m,outer]);}
  let o='';
  for(const[a,b,u]of L)o+=`<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#fff" stroke-width="${u?2.6:1.6}" opacity="${u?.8:.38}"/>`;
  const pal=['#FF5FC0','#FFB3E1','#FFFFFF','#E0299B'];
  for(const n of N.values()){ if(n.r==0)continue; const q=R();
    if(q<.24){const rr=12+R()*6;o+=`<circle cx="${n.x}" cy="${n.y}" r="${rr+16}" fill="url(#gl)"/><circle cx="${n.x}" cy="${n.y}" r="${rr}" fill="#7F1768" stroke="${pal[Math.floor(R()*3)]}" stroke-width="5"/><circle cx="${n.x}" cy="${n.y}" r="3.6" fill="#fff"/>`}
    else if(q<.5)o+=`<circle cx="${n.x}" cy="${n.y}" r="22" fill="url(#gl)"/><circle cx="${n.x}" cy="${n.y}" r="${7+R()*4}" fill="${pal[Math.floor(R()*4)]}"/>`;
    else o+=`<circle cx="${n.x}" cy="${n.y}" r="4" fill="#fff" opacity=".85"/>`;}
  const by=top+(rows-1)*g;
  o+=`<path d="M${cx-g/2} ${by}V${by+66}M${cx+g/2} ${by}V${by+66}M${cx} ${by}V${by+66}" stroke="#fff" stroke-width="2.6" opacity=".8"/>`;
  for(const d of[-g/2,0,g/2])o+=`<circle cx="${cx+d}" cy="${by+70}" r="5" fill="#fff"/>`;
  let st='';for(let i=0;i<8;i++){const a=i*Math.PI/4,l=i%2?30:54,x=cx+Math.cos(a)*l,y=top+Math.sin(a)*l;st+=`<path d="M${cx} ${top}L${x} ${y}" stroke="#fff" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${i%2?5:7}" fill="#fff"/>`}
  o+=`<circle cx="${cx}" cy="${top}" r="150" fill="url(#gl)"/>${st}<circle cx="${cx}" cy="${top}" r="14" fill="#B6127F" stroke="#fff" stroke-width="6"/>`;
  return `<svg viewBox="100 0 880 980" class="tree"><defs><radialGradient id="gl"><stop offset="0" stop-color="#FF8AD3" stop-opacity=".75"/><stop offset="1" stop-color="#FF8AD3" stop-opacity="0"/></radialGradient></defs>${o}</svg>`}
function snow(H){let o='';for(let i=0;i<110;i++){const r=1+R()*3.2;o+=`<circle cx="${R()*1080}" cy="${R()*H}" r="${r}" fill="#fff" opacity="${.15+R()*.5}"/>`}return `<svg class="snow" viewBox="0 0 1080 ${H}">${o}</svg>`}
const NAMEN={pink:'1_Pink',white:'2_Weiss',tooth:'3_Zahn',tree:'4_Netzwerkbaum'},FORMATE={story:'Story_9x16',feed:'Feed_4x5'},ZIEL='../Purgo_Weihnachten';
fs.mkdirSync(ZIEL,{recursive:true});
const D={
 pink:{bg:'pink',logo:'b',story:[600,215],feed:[300,180]},
 white:{bg:'white',logo:'a',story:[790,165],feed:[440,140]},
 tooth:{bg:'tooth',logo:'b',story:[1255,138],feed:[838,128]},
 tree:{logo:'b',story:[1215,138],feed:[850,128]}};
(async()=>{const b=await chromium.launch();
for(const [k,d] of Object.entries(D)) for(const f of ['story','feed']){
 const H=f=='story'?1920:1350,[y,fs1]=d[f],st=f=='story';s=k=='tree'?11:7;
 const two=(k=='pink')||(k=='white');
 const html=`<meta charset=utf-8><link rel=stylesheet href=fonts.css><style>
 *{margin:0;box-sizing:border-box}body{width:1080px;height:${H}px;position:relative;overflow:hidden;color:#fff;background:${k=='tree'?'radial-gradient(90% 60% at 50% 34%,#B6127F 0%,#7F1768 48%,#3B0836 100%)':`url(${d.bg}_${f}.png)`}}
 .t{position:absolute;left:0;right:0;top:${y}px;display:flex;flex-direction:column;align-items:center;text-align:center}
 h1{font-weight:400;font-size:${fs1}px;line-height:${two?.92:1};white-space:nowrap}
 .s{font-family:'Great Vibes'} 
 .white h1{color:#B6127F}.white .t::before{content:'';position:absolute;z-index:-1;left:${st?130:235}px;right:${st?130:235}px;top:-10px;height:${st?420:510}px;background:#fdfdfd;filter:blur(28px);border-radius:120px}.white .t{z-index:1}.white .w{color:#5b4a58}
 .pink h1,.tooth h1,.tree h1{text-shadow:0 4px 30px rgba(75,11,69,.45)}
 .w{font-family:Poppins;font-weight:400;font-size:${st?40:33}px;letter-spacing:.06em;margin-top:${st?(two?52:22):(two?30:12)}px}
 img.l{width:${st?600:(k=='tooth'||k=='tree'?430:470)}px;margin-top:${st?40:26}px;}
 .tooth::before,.x{content:'';}
 .shade{position:absolute;inset:auto 0 0 0;height:55%;background:linear-gradient(180deg,rgba(127,23,104,0),rgba(127,23,104,.62))}
 .tree{position:absolute;left:50%;transform:translateX(-50%);top:${st?215:20}px;height:${st?960:810}px}
 .snow{position:absolute;inset:0;width:1080px;height:${H}px}
 </style><body class="${k}x">${k=='tree'?snow(H)+tree():''}${k=='tooth'?'<div class=shade></div>':''}
 <div class="${k}" style="position:absolute;inset:0;left:0;transform:none;height:auto;top:0"><div class=t><h1 class=s>${two?'Frohe<br>Weihnachten':'Frohe Weihnachten'}</h1><div class=w>wünscht</div><img class=l src=logo_${d.logo}.png></div></div>`;
 fs.writeFileSync(`_${k}_${f}.html`,html);
 if(d.bg&&!fs.existsSync(`${d.bg}_${f}.png`)){console.log('no bg',k,f);continue}
 const p=await b.newPage({viewport:{width:1080,height:H}});await p.goto('file://'+process.cwd()+`/_${k}_${f}.html`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);
 await p.screenshot({path:`${ZIEL}/${NAMEN[k]}_${FORMATE[f]}.png`});await p.close()}
await b.close()})()
