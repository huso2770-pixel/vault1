(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./engine'));else root.Cetvel=factory(root.Gures)})(globalThis,function(E){'use strict';
const normal=['points','superiority','fall','caution','injury','forfeit','dq'];const exclusionTypes=['forfeit','dq'];
const stage=n=>n===2?'Final':n===4?'1/2 · Yarı final':n===8?'1/4 · Çeyrek final':'1/'+(n/2)+' final';
function validate(c){if(!c||!['FS','GR','WW'].includes(c.style)||![2026,2027].includes(c.year)||!Array.isArray(c.athletes)||c.athletes.length>511||!c.results||typeof c.results!=='object')throw Error('Geçersiz sıklet verisi.');let ids=new Set(),draws=new Set();for(const a of c.athletes){if(typeof a.id!=='string'||!a.id||ids.has(a.id)||typeof a.name!=='string'||!a.name.trim()||typeof a.club!=='string'||!Number.isSafeInteger(a.draw)||a.draw<1||draws.has(a.draw))throw Error('Sporcu veya kura numarası geçersiz/tekrarlı.');ids.add(a.id);draws.add(a.draw)}return c;}
function rank(ids,matches,athletes,head=true){let rows=ids.map(id=>({id,w:0,l:0,p:0,f:0,s:0,tf:0,ta:0,draw:athletes.find(a=>a.id===id).draw}));let map=new Map(rows.map(x=>[x.id,x]));for(const m of matches){if(!m.result)continue;for(const side of ['red','blue']){const a=map.get(m[side]);if(!a)continue;const other=side==='red'?'blue':'red',r=m.result;const won=r.winner===(side==='red'?'R':'B');if(won)a.w++;else if(r.winner)a.l++;a.p+=r.positive[side];a.tf+=r[side];a.ta+=r[other];if(won&&r.type==='fall')a.f++;if(won&&r.type==='superiority')a.s++;}}
const cmp=(a,b)=>b.p-a.p||b.f-a.f||b.s-a.s||b.tf-a.tf||a.ta-b.ta||a.draw-b.draw;
if(!head)return rows.sort(cmp);let out=[];for(const w of [...new Set(rows.map(x=>x.w))].sort((a,b)=>b-a)){let g=rows.filter(x=>x.w===w);if(g.length===2){const m=matches.find(m=>m.result&&g.some(x=>x.id===m.red)&&g.some(x=>x.id===m.blue));if(m&&m.result.winner){const win=m.result.winner==='R'?m.red:m.blue;g.sort((a,b)=>a.id===win?-1:b.id===win?1:0)}else g.sort(cmp)}else g.sort(cmp);out.push(...g)}return out;}
// Unseeded qualification positions; beyond 16 this placement is explicitly provisional.
function qualificationSlots(k){if(k===8)return [1,6,5,2,3,4,7,0];let seq=[];for(let i=Math.floor(k/8);i<k/2;i+=2){for(const j of [i,k-1-i,k-2-i,i+1])if(j>=0&&j<k&&!seq.includes(j))seq.push(j)}for(let j=0;j<k;j++)if(!seq.includes(j))seq.push(j);return seq;}
function build(c){if(c.rulesVersion===2)return buildModern(c);return buildLegacy(c)}
function buildLegacy(c){validate(c);let athletes=[...c.athletes].sort((a,b)=>a.draw-b.draw),ids=athletes.map(a=>a.id),n=ids.length,matches=[],groups=[],warnings=[],used=new Set(),exception=false;const blocked=()=>exception;const excluded=new Map();
function add(id,label,red,blue,kind='main'){let m={id,label,red:red||null,blue:blue||null,kind,result:null};const r=c.results[id];if(r&&red&&blue&&r.a===red&&r.b===blue){try{const positive=E.score({style:c.style,year:c.year,red:r.red,blue:r.blue,type:r.type,winner:r.winner});m.result={...r,positive};used.add(id);if(!normal.includes(r.type))exception=true;if(exclusionTypes.includes(r.type)&&r.winner)excluded.set(r.winner==='R'?blue:red,r.type);}catch(e){warnings.push(id+': '+e.message)}}matches.push(m);return m;}
const win=m=>m&&m.result?(m.result.winner==='R'?m.red:m.result.winner==='B'?m.blue:null):null,lose=m=>m&&m.result?(m.result.winner==='R'?m.blue:m.result.winner==='B'?m.red:null):null;
const done=ms=>ms.every(m=>!!m.result);let finalRanks=null,stats=[];if(n<2)return {matches,groups,warnings:['En az iki sporcu gerekli.'],finalRanks,stats,used:[],system:'Hazırlık'};
if(n<=7){let lists=n<=5?[ids]:[ids.filter((_,i)=>i%2===0),ids.filter((_,i)=>i%2===1)];for(let i=0;i<lists.length;i++){let g=lists[i],prefix=String.fromCharCode(65+i),ms=E.roundRobin(g).map(m=>add(prefix+'-'+m.id,'Grup '+prefix+' · Tur '+m.round,m.red,m.blue,'group'));groups.push({name:prefix,rows:rank(g,ms,athletes),complete:done(ms)});}if(!blocked()&&groups.every(g=>g.complete)){if(n<=5)finalRanks=groups[0].rows.map((r,i)=>({id:r.id,rank:i+1}));else{let [a,b]=groups.map(g=>g.rows.filter(r=>!excluded.has(r.id)));if(a.length<2||b.length<2){exception=true;}else{let s1=add('S1','Yarı final',a[0].id,b[1].id),s2=add('S2','Yarı final',b[0].id,a[1].id);if(!blocked()&&done([s1,s2])){let br=add('BR','3–4 finali',lose(s1),lose(s2),'bronze'),f=add('F','Final',win(s1),win(s2),'final');if(!blocked()&&done([br,f])){let others=rank([...a.slice(2),...b.slice(2)].map(x=>x.id),matches,athletes,false);finalRanks=[win(f),lose(f),win(br),lose(br),...others.map(x=>x.id)].map((id,i)=>({id,rank:i+1}));}}}}}
}else{let k=2**Math.floor(Math.log2(n)),q=n-k;const qs=new Set(qualificationSlots(k).slice(0,q));let slots=[],at=0;for(let i=0;i<k;i++){if(qs.has(i)){let m=add('Q'+(i+1),'Ön eleme',ids[at++],ids[at++],'qualification');slots.push(win(m));}else slots.push(ids[at++]);}if(q&&k>8)warnings.push('17+ düzensiz sayıda ön eleme yerleşimi geçici algoritmadır; resmî cetvelle karşılaştırılmalıdır.');let round=slots,semis=[];for(let size=k;size>=2;size/=2){let next=[];for(let i=0;i<size;i+=2){const m=add('E'+size+'-'+(i/2+1),stage(size),round[i],round[i+1],size===2?'final':'main');next.push(win(m));if(size===4)semis.push(m)}round=next;}let f=matches.find(m=>m.id==='E2-1'),bronzes=[];if(!blocked()&&semis.length===2&&done(semis)){for(let h=0;h<2;h++){const finalist=win(semis[h]);const opponents=matches.filter(m=>['qualification','main'].includes(m.kind)&&win(m)===finalist).map(lose);let survivor=opponents[0];for(let i=1;i<opponents.length;i++){const last=i===opponents.length-1;const m=add('R'+h+'-'+i,(last?'3–5 finali':'Repesaj')+' · '+(h===0?'Üst':'Alt')+' kol',blocked()?null:survivor,blocked()?null:opponents[i],last?'bronze':'repechage');survivor=win(m);if(last)bronzes.push(m);}}}if(!blocked()&&f.result&&bronzes.length===2&&done(bronzes)){let medals=[{id:win(f),rank:1},{id:lose(f),rank:2},...bronzes.map(m=>({id:win(m),rank:3})),...bronzes.map(m=>({id:lose(m),rank:5}))];let excluded=new Set(medals.map(x=>x.id));let rest=rank(ids.filter(x=>!excluded.has(x)),matches,athletes,false).map((x,i)=>({id:x.id,rank:i+7}));finalRanks=[...medals,...rest];}}
if(exception){warnings.push('Çift sonuç veya eksik uygun sporcu: Bu sıklet teknik delege incelemesi bekliyor. Diğer sıkletler devam eder.');finalRanks=null;}if(excluded.size){warnings.push('Hükmen/diskalifiye: elenen sporcuların sonraki eşleşmeleri hakem onayı gerektirir; resmî klasman kontrolü bekliyor.');finalRanks=null;}
stats=rank(ids,matches,athletes,false);return {matches,groups,warnings,finalRanks,stats,used:[...used],system:E.format(n).system,exception,excluded:Object.fromEntries(excluded),rankingReview:excluded.size>0};}

// UWW published unseeded sheets: qualification starting draw positions, top to bottom.
const qStarts={17:[3],18:[3,15],19:[3,12,16],20:[3,7,13,17],21:[3,7,9,14,18],22:[3,7,9,13,15,19],23:[3,7,9,13,15,19,21],24:[2,4,8,10,14,16,20,22],25:[2,4,6,9,11,15,17,21,23],26:[2,4,6,9,11,15,17,20,22,24],27:[2,4,6,9,11,15,17,19,21,23,25],28:[2,4,6,8,10,12,16,18,20,22,24,26],29:[2,4,6,8,10,12,14,17,19,21,23,25,27],30:[2,4,6,8,10,12,14,16,18,20,22,24,26,28],31:[2,4,6,8,10,12,14,16,18,20,22,24,26,28,30]};
function modernSlots(k,q){const starts=qStarts[k+q];return starts?starts.map((s,i)=>s-1-i):qualificationSlots(k).slice(0,q)}
function buildModern(c){
 validate(c);const athletes=[...c.athletes].sort((a,b)=>a.draw-b.draw),ids=athletes.map(a=>a.id),n=ids.length,matches=[],groups=[],warnings=[],used=new Set(),excluded=new Map();let exception=false,finalRanks=null;
 const dq=r=>r?.type==='doubleDq',won=m=>m?.result?(m.result.winner==='R'?m.red:m.result.winner==='B'?m.blue:null):null,lost=m=>m?.result?(m.result.winner==='R'?m.blue:m.result.winner==='B'?m.red:null):null;
 // An excluded slot is represented by one excluded participant only so the
 // judge can explicitly enter a forfeit. This is NOT a declared winner.
 const advance=m=>won(m)||(dq(m?.result)?m.red:null);
 const done=ms=>ms.every(m=>!!m.result);
 function add(id,label,red,blue,kind='main'){
  const disqRed=!!red&&excluded.has(red),disqBlue=!!blue&&excluded.has(blue);
  const manual=!!red&&!!blue&&(disqRed||disqBlue);
  const m={id,label:label+(manual?' · '+(disqRed&&disqBlue?'İki taraf elendi':disqRed?'Kırmızı elendi':'Mavi elendi')+' · Hakem kararı gerekli':''),red:red||null,blue:blue||null,kind,result:null};
  const r=c.results[id];
  if(r&&red&&blue&&r.a===red&&r.b===blue){try{const positive=E.score({style:c.style,year:c.year,...r});m.result={...r,positive};used.add(id);
   if(dq(r)){excluded.set(red,'dq');excluded.set(blue,'dq');}
   else if(!normal.includes(r.type))exception=true;
   else if(exclusionTypes.includes(r.type)&&r.winner&&!excluded.has(lost(m)))excluded.set(lost(m),r.type);
  }catch(err){warnings.push(id+': '+err.message)}}
  matches.push(m);return m;
 }
 const classify=list=>rank(list.filter(id=>!excluded.has(id)),matches,athletes,false);
 const rankNordic=(list,ms)=>rank(list.filter(id=>!excluded.has(id)),ms,athletes);
 const noRank=()=>[...excluded.keys()].map(id=>({id,rank:null,status:excluded.get(id)==='dq'?'DSQ':'VFO'}));
 if(n<2)return {matches,groups,warnings:[n?'Tek sporcu · Derece organizasyon talimatına göre belirlenir.':'Henüz sporcu yok.'],finalRanks,stats:[],used:[],system:'Hazırlık',exception:false,excluded:{}};
 if(n<=7){
  const lists=n<=5?[ids]:[ids.filter((_,i)=>i%2===0),ids.filter((_,i)=>i%2===1)];
  const grouped=lists.map((g,i)=>{const prefix=String.fromCharCode(65+i),ms=E.nordic(g).map(m=>add(prefix+'-'+m.id,'Grup '+prefix+' · Tur '+m.round,m.red,m.blue,'group'));return {g,prefix,ms}});
  for(const {g,prefix,ms} of grouped)groups.push({name:prefix,rows:rankNordic(g,ms),complete:done(ms)});
  if(!exception&&groups.every(g=>g.complete)){
   if(n<=5)finalRanks=groups[0].rows.map((r,i)=>({id:r.id,rank:i+1})).concat(noRank());
   else{
    const [a,b]=groups.map(g=>g.rows);
    if(a.length<2||b.length<2){exception=true;warnings.push('Nordic grubunda iki uygun sporcu kalmadı; teknik delege kararı gerekiyor.');}
    else{const s1=add('S1','Yarı final',a[0].id,b[1].id),s2=add('S2','Yarı final',b[0].id,a[1].id);
     if(dq(s1.result)||dq(s2.result)){exception=true;warnings.push('Nordic yarı finalinde çift diskalifiye: madalya eşleşmesi için teknik delege kararı gerekli.');}
     if(!exception&&done([s1,s2])){const br=add('BR','3–4 finali',lost(s1),lost(s2),'bronze'),f=add('F','Final',won(s1),won(s2),'final');if(!exception&&done([br,f])){
      const medalIds=[won(f),lost(f),won(br),lost(br)];
      if(medalIds.some(id=>!id||excluded.has(id))){exception=true;warnings.push('Nordic madalya maçında ihraç veya diskalifiye: klasman hakem incelemesine alınmalı.');}
      else{const others=classify([...a.slice(2),...b.slice(2)].map(x=>x.id));finalRanks=medalIds.concat(others.map(x=>x.id)).map((id,i)=>({id,rank:i+1})).concat(noRank());}
     }}
    }
   }
  }
 }else{
  const k=2**Math.floor(Math.log2(n)),q=n-k,qs=new Set(modernSlots(k,q));let slots=[],at=0;
  for(let i=0;i<k;i++)if(qs.has(i)){const m=add('Q'+(i+1),'Ön eleme',ids[at++],ids[at++],'qualification');slots.push(advance(m))}else slots.push(ids[at++]);
  if(q&&k>16)warnings.push('33+ düzensiz sporcu sayısında ön eleme yerleşimi geçici; resmî şablonla karşılaştırın.');
  let round=slots,previous=[],semis=[];
  for(let size=k;size>=2;size/=2){const next=[],current=[];
   for(let i=0;i<size;i+=2){const id='E'+size+'-'+(i/2+1),m=add(id,stage(size),round[i],round[i+1],size===2?'final':'main');let effective=m;
    if(size===4&&dq(m.result)){const r=lost(previous[i]),b=lost(previous[i+1]);if(!r||!b||excluded.has(r)||excluded.has(b)){exception=true;warnings.push('Çift diskalifiye yarı finalinde uygun çeyrek final mağlubu bulunamadı; teknik delege kararı gerekli.');}
     else effective=add('X'+id,'Yarı final · 2DSQ tekrar maçı',r,b,'main');if(dq(effective.result)){exception=true;warnings.push('Tekrar yarı finalinde çift diskalifiye: teknik delege kararı gerekli.');}}
    if(size===4)semis.push(effective);
    next.push(advance(effective));current.push(effective);
   }round=next;previous=current;
  }
  const f=matches.find(m=>m.id==='E2-1'),bronzes=[];
  if(!exception&&semis.length===2&&done(semis)){for(let h=0;h<2;h++){
   const finalist=won(semis[h]);if(!finalist){warnings.push('Finalist belirlenemedi; teknik delege kararı gerekli.');continue}
   const opponents=matches.filter(m=>['qualification','main'].includes(m.kind)&&won(m)===finalist).map(lost);
   if(opponents.length<2){warnings.push('Repesaj kolunda tek veya eksik aday; madalya için teknik delege kararı gerekli.');continue}
   let survivor=opponents[0];for(let i=1;i<opponents.length;i++){const last=i===opponents.length-1,m=add('R'+h+'-'+i,(last?'3–5 finali':'Repesaj')+' · '+(h===0?'Üst':'Alt')+' kol',survivor,opponents[i],last?'bronze':'repechage');survivor=advance(m);if(last)bronzes.push(m)}
  }}
  if(!exception&&f.result&&bronzes.length===2&&done(bronzes)){
   if(dq(f.result)){
    const r=won(bronzes[0]),b=won(bronzes[1]);
    if(!r||!b||excluded.has(r)||excluded.has(b)){exception=true;warnings.push('Yeni final için iki uygun bronz galibi bulunamadı; teknik delege kararı gerekli.');}
    else{const replacement=add('XF','Final · 2DSQ tekrar maçı',r,b,'final');if(replacement.result){if(dq(replacement.result)){exception=true;warnings.push('Tekrar finali çift diskalifiye: teknik delege kararı gerekli.');}else if([won(replacement),lost(replacement),...bronzes.map(lost)].every(id=>id&&!excluded.has(id))){const medals=[{id:won(replacement),rank:1},{id:lost(replacement),rank:2},...bronzes.map(m=>({id:lost(m),rank:3}))],medalIds=new Set(medals.map(x=>x.id));finalRanks=medals.concat(classify(ids.filter(id=>!medalIds.has(id))).map((r,i)=>({id:r.id,rank:i+5})),noRank());}else{exception=true;warnings.push('Yeni final klasmanı teknik delege kontrolü gerektiriyor.');}}}
   }else if(!excluded.size){const medals=[{id:won(f),rank:1},{id:lost(f),rank:2},...bronzes.map(m=>({id:won(m),rank:3})),...bronzes.map(m=>({id:lost(m),rank:5}))];const medalIds=new Set(medals.map(x=>x.id));if(medals.every(m=>m.id)&&medalIds.size===6)finalRanks=medals.concat(classify(ids.filter(id=>!medalIds.has(id))).map((r,i)=>({id:r.id,rank:i+7})));else exception=true;}
   else{warnings.push('İhraçlı eleme klasmanı için teknik delege onayı gerekli; hatalı derece otomatik yayımlanmadı.');}
  }
 }
 if(exception){warnings.push('Bu sıklet teknik delege incelemesi bekliyor. Diğer sıkletler devam eder.');finalRanks=null;}
 if(excluded.size)warnings.push('Diskalifiye/hükmen: kalan sonuçları hakem elle girer; otomatik hükmen sonuç yazılmaz.');
 return {matches,groups,warnings,finalRanks,stats:rank(ids,matches,athletes,false),used:[...used],system:E.format(n).system,exception,excluded:Object.fromEntries(excluded),rankingReview:!!excluded.size&&!finalRanks};
}
const loseSide=m=>m.result?.winner==='R'?m.blue:m.result?.winner==='B'?m.red:null;
function apply(c,id,input){const before=build(c),m=before.matches.find(x=>x.id===id);if(!m||!m.red||!m.blue)throw Error('Eşleşme hazır değil.');if(before.exception&&!m.result)throw Error('Bu sıklet çift sonuç incelemesi bekliyor. Diğer sıkletler devam edebilir.');let copy=JSON.parse(JSON.stringify(c));if(input===null)delete copy.results[id];else{E.score({style:c.style,year:c.year,...input});const withdrawn=new Map();for(const prior of before.matches){if(prior.id===id)break;if(prior.result&&exclusionTypes.includes(prior.result.type))withdrawn.set(loseSide(prior),prior.result.type)}if(c.rulesVersion===2){for(const prior of before.matches){if(prior.id===id)break;if(prior.result?.type==='doubleDq'){withdrawn.set(prior.red,'dq');withdrawn.set(prior.blue,'dq');}}}if(!m.result||c.rulesVersion===2){const r=withdrawn.has(m.red),b=withdrawn.has(m.blue);if(r&&b&&!['doubleForfeit','doubleDq'].includes(input.type))throw Error('İki sporcu da elendi. Çift hükmen/diskalifiye kararı gerekli.');if(r!==b&&(input.winner!==(r?'B':'R')||!exclusionTypes.includes(input.type)))throw Error('Elenmiş sporcu tekrar güreşemez. Hakem hükmen/diskalifiye kararını girin.');}copy.results[id]={...input,a:m.red,b:m.blue};} // Invalidate any stale result; and any downstream result on a change, even if same participants, when it depends on altered seeding.
let after=build(copy);for(const key of Object.keys(copy.results))if(!after.used.includes(key))delete copy.results[key];return copy;}
return {build,apply,rank,validate,qualificationSlots,modernSlots,normal};});
