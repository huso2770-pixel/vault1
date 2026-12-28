(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.CetvelBracket=factory()})(globalThis,function bracketFactory(){
 const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
 const win=m=>m?.result?(m.result.winner==='R'?m.red:m.result.winner==='B'?m.blue:null):null;
 const lose=m=>m?.result?(m.result.winner==='R'?m.blue:m.result.winner==='B'?m.red:null):null;
 const W=216,H=92,G=52,TOP=42,STEP=116,HALF=100;
 const x=col=>12+col*(W+G);
 const title=n=>n===2?'Final':n===4?'1/2 · Yarı final':n===8?'1/4 · Çeyrek final':'1/'+(n/2)+' final';
 function layout(c,b){if(b.matches.some(m=>m.id.startsWith('X')||m.result?.type==='doubleDq'))return null;
   const nodes=[],edges=[],headers=[];const map=new Map(b.matches.map(m=>[m.id,m]));
   const put=(id,col,cy,m,labels=[],kind='match')=>{let node={id,col,x:x(col),y:cy-H/2,cy,m,labels,kind};nodes.push(node);return node};
   const edge=(from,to,side,ready)=>edges.push({from:from.id,to:to.id,side,ready:!!ready});
   const n=c.athletes.length;if(n<8)return null;
   const k=2**Math.floor(Math.log2(n)),q=n-k,offset=q?1:0;
   const a=[...c.athletes].sort((a,b)=>a.draw-b.draw);let at=0,prev=[];
   if(q){headers.push({col:0,label:'Ön eleme / Bay'});for(let i=0;i<k;i++){
     const qm=map.get('Q'+(i+1)),cy=TOP+H/2+i*HALF;
     if(qm){prev.push(put(qm.id,0,cy,qm));at+=2;}else{const athlete=a[at++];prev.push(put('BY'+(i+1),0,cy,null,[athlete?.id],'bye'));}
   }}
   let col=offset;
   for(let size=k;size>=2;size/=2,col++){
     headers.push({col,label:title(size)});const next=[];
     for(let i=0;i<size/2;i++){
       const m=map.get('E'+size+'-'+(i+1));if(!m)throw Error('Eksik ana cetvel: '+size+'-'+(i+1));
       const left=prev[i*2],right=prev[i*2+1],cy=left?(left.cy+right.cy)/2:TOP+H/2+i*STEP;
       const labels=left?[left.kind==='bye'?'Bay geçen sporcu':left.id+' galibi',right.kind==='bye'?'Bay geçen sporcu':right.id+' galibi']:[];
       const v=put(m.id,col,cy,m,labels);if(left){edge(left,v,0,left.kind==='bye'||win(left.m));edge(right,v,1,right.kind==='bye'||win(right.m));}next.push(v);
     }prev=next;
   }
   const final=prev[0];headers.push({col,label:'Şampiyon'});
   const winner=put('CH',col,final.cy,null,[win(final.m)],'champion');edge(final,winner,-1,win(final.m));
   const height=Math.ceil(Math.max(...nodes.map(n=>n.y+H))+15);
   return {nodes,edges,headers,width:x(col)+W+12,height};
 }
 function person(c,id,fallback='Bekleniyor'){const a=c.athletes.find(a=>a.id===id);return a?{name:a.name,detail:(a.club?a.club+' · ':'')+'Kura '+a.draw}:{name:fallback||'Bekleniyor',detail:''}}
 function row(c,id,side,m,fallback){const a=person(c,id,fallback),r=m?.result,won=r?.winner===(side==='red'?'R':'B');return `<div class="br-person ${side} ${won?'br-won':''}"><span class="br-names"><strong>${won?'✓ ':''}${esc(a.name)}</strong><small>${esc(a.detail)}</small></span><span class="br-number">${r?r[side]:'–'}</span><span class="br-number br-pp">${r?r.positive[side]:'–'}</span></div>`}
 function match(c,m,labels,plan,extra=''){labels=(labels||[]).map(label=>String(label??'').replace(/^([A-Z][A-Z0-9-]*) (galibi|mağlubu)$/,(all,id,kind)=>{const e=plan.entries.find(x=>x.key===c.id+':'+id),v=e&&plan.info?plan.info(e):null;return v?.no?'Maç '+(v.provisional?'~':'')+v.no+' '+kind:'Önceki maç '+kind}));const key=c.id+':'+m.id,entry=plan.entries.find(e=>e.key===key),info=entry&&plan.info?plan.info(entry):null,enabled=!!m.red&&!!m.blue&&(plan.canEdit?!!entry&&plan.canEdit(entry):!!m.result||(plan.confirmed&&plan.first?.key===key&&!plan.first.blocked));const next=enabled&&!m.result;const status=m.result?m.result.positive.code:next?'SIRADAKİ':!m.red||!m.blue?'Bekliyor':plan.ready?'Sıra bekliyor':'Hazırlık';return `<button type="button" class="br-match ${next?'br-next':''} ${m.result?'br-done':''} ${extra}" data-edit="${esc(key)}" ${enabled?'':'disabled'} aria-label="${esc(c.weight+' kg '+m.label+' Maç '+(info?.no||'bekleniyor')+' '+status)}"><span class="br-top"><span>${info?.no?'#'+(info.provisional?'~':'')+info.no:'Bekleniyor'} · ${esc(status)}</span><span class="br-cols">TP&nbsp;&nbsp; PP</span></span>${row(c,m.red,'red',m,labels?.[0])}${row(c,m.blue,'blue',m,labels?.[1])}</button>`}
 function board(c,graph,plan,scrollId){const by=new Map(graph.nodes.map(n=>[n.id,n]));
 const lines=graph.edges.map(e=>{const a=by.get(e.from),b=by.get(e.to),y2=e.side===0?b.y+42:e.side===1?b.y+72:b.cy;const start=a.x+W,end=b.x,mid=(start+end)/2;return `<path d="M ${start} ${a.cy} H ${mid} V ${y2} H ${end}" class="${e.ready?'br-line-done':'br-line'}"/>`}).join('');
 return `<div class="br-scroll" data-scroll-key="${esc(scrollId)}" tabindex="0" aria-label="Yatay kaydırılabilir cetvel"><div class="br-board" style="width:${graph.width}px;height:${graph.height}px;--print-scale:${Math.min(1,1000/graph.width,650/graph.height).toFixed(4)}"><svg class="br-lines" width="${graph.width}" height="${graph.height}" aria-hidden="true">${lines}</svg>${graph.headers.map(h=>`<div class="br-round" style="left:${x(h.col)}px;width:${W}px">${esc(h.label)}</div>`).join('')}${graph.nodes.map(n=>{const a=person(c,n.labels[0],n.kind==='champion'?'Final galibi bekleniyor':'Bay');const content=n.kind==='match'?match(c,n.m,n.labels,plan):`<div class="br-special ${n.kind}"><small>${n.kind==='bye'?'BAY · Doğrudan ana cetvel':'ŞAMPİYON'}</small><strong>${esc(a.name)}</strong><small>${esc(a.detail)}</small></div>`;return `<div class="br-node" style="left:${n.x}px;top:${n.y}px;width:${W}px;height:${H}px">${content}</div>`}).join('')}</div></div>`;
 }
 function repechage(c,b,plan){const branches=[0,1].map(h=>b.matches.filter(m=>m.id.startsWith('R'+h+'-')).sort((a,z)=>Number(a.id.split('-')[1])-Number(z.id.split('-')[1])));
 if(!branches.some(a=>a.length))return '<div class="br-note">Finalistler belli olduğunda repesaj eşleşmeleri oluşur.</div>';
 return branches.map((ms,h)=>{if(!ms.length)return '';const nodes=ms.map((m,i)=>({id:m.id,col:i,x:x(i),y:TOP,cy:TOP+H/2,m,labels:[i?ms[i-1].id+' galibi':'Finaliste yenilen sporcu','Finaliste yenilen sporcu'],kind:'match'}));const edges=nodes.slice(1).map((n,i)=>({from:nodes[i].id,to:n.id,side:0,ready:!!win(nodes[i].m)}));return `<h4>${h===0?'Üst':'Alt'} kol</h4>`+board(c,{nodes,edges,headers:nodes.map((n,i)=>({col:i,label:n.m.kind==='bronze'?'3–5 finali':'Repesaj '+(i+1)})),width:x(nodes.length-1)+W+12,height:TOP+H+15},plan,c.id+'-rep-'+h)}).join('');
 }
 function nordic(c,b,plan){return b.groups.map(g=>`<h4>Grup ${esc(g.name)}</h4><div class="tablewrap"><table class="br-nordic"><thead><tr><th>Sporcu</th><th>G</th><th>M</th><th>PP</th><th>TP+</th><th>TP−</th></tr></thead><tbody>${g.rows.map(r=>`<tr><td>${esc(person(c,r.id).name)}</td><td>${r.w}</td><td>${r.l}</td><td>${r.p}</td><td>${r.tf}</td><td>${r.ta}</td></tr>`).join('')}</tbody></table></div><div class="br-group-matches">${b.matches.filter(m=>m.kind==='group'&&m.id.startsWith(g.name+'-')).map(m=>`<div class="br-group-item"><small>${esc(m.label)}</small>${match(c,m,[],plan)}</div>`).join('')}</div>`).join('')+(c.athletes.length>=6?`<h4>Yarı final / madalya maçları</h4>${b.matches.some(m=>m.id==='S1')?medals(c,b,plan):'<div class="br-note">Gruplar tamamlandığında yarı finaller oluşur.</div>'}`:'')}
 function medals(c,b,plan){const by=new Map(b.matches.map(m=>[m.id,m])),s1=by.get('S1'),s2=by.get('S2');if(!s1||!s2)return '';const nodes=[{id:'S1',col:0,x:x(0),y:TOP,cy:TOP+H/2,m:s1,labels:[],kind:'match'},{id:'S2',col:0,x:x(0),y:TOP+STEP*2,cy:TOP+STEP*2+H/2,m:s2,labels:[],kind:'match'}];const edges=[];
 for(const [id,label,dy,qual] of [['F','Final',STEP/2,'galibi'],['BR','3–4 finali',STEP*1.5,'mağlubu']]){let m=by.get(id)||{id,label,red:null,blue:null,result:null};let node={id,col:1,x:x(1),y:TOP+dy,cy:TOP+dy+H/2,m,labels:['S1 '+qual,'S2 '+qual],kind:'match'};nodes.push(node);for(let i=0;i<2;i++)edges.push({from:'S'+(i+1),to:id,side:i,ready:!!nodes[i].m.result});}
 // For the Nordic medal pairs, separate winner and loser paths visually.
 return board(c,{nodes,edges,headers:[{col:0,label:'Yarı final'},{col:1,label:'Final / 3–4 finali'}],width:x(1)+W+12,height:TOP+STEP*2+H+15},plan,c.id+'-medals')}
 function printTable(c,b,plan){return '<div class="br-print-table"><h4>'+esc(c.weight)+' kg · Okunabilir müsabaka listesi</h4><table><thead><tr><th>Maç / tur</th><th>Kırmızı</th><th>Mavi</th><th>TP</th><th>PP</th></tr></thead><tbody>'+b.matches.map(m=>{const e=plan.entries.find(x=>x.key===c.id+':'+m.id),n=e&&plan.info?plan.info(e):null,r=m.result;return '<tr><td>'+esc((n?.no?'#'+n.no+' · ':'')+m.label)+'</td><td>'+esc(person(c,m.red).name)+'</td><td>'+esc(person(c,m.blue).name)+'</td><td>'+(r?r.red+'–'+r.blue:'–')+'</td><td>'+(r?r.positive.red+'–'+r.positive.blue:'–')+'</td></tr>'}).join('')+'</tbody></table></div>'}
 function render(plan){return `<p class="br-legend"><b>TP</b> Teknik puan · <b>PP</b> Pozitif puan · ✓ Galip</p>${plan.builds.map(({c,b})=>{const g=layout(c,b),done=b.matches.filter(m=>m.result).length;return `<section class="br-category" data-cetvel-weight="${esc(c.id)}" data-cetvel-mode="bracket"><div class="br-category-head"><h3>${esc(c.weight)} kg</h3><small>${c.athletes.length} sporcu · ${done}/${b.matches.length} oluşan maç</small></div>${c.athletes.length<2?'<p class="br-note">'+(c.athletes.length===1?'Tek sporcu · Eşleşme yok.':'Henüz sporcu eklenmedi.')+'</p>':g?board(c,g,plan,c.id+'-main')+`<h4>Repesaj / üçüncülük</h4>${repechage(c,b,plan)}`:(c.athletes.length>=8?'<p class="br-note">Çifte diskalifiye nedeniyle özel eşleşmeler · hakem sonuçları elle girer.</p><div class="br-group-matches">'+b.matches.map(m=>'<div class="br-group-item"><small>'+esc(m.label)+'</small>'+match(c,m,[],plan)+'</div>').join('')+'</div>':nordic(c,b,plan))}${g&&Math.min(1000/g.width,650/g.height)<0.65?printTable(c,b,plan):''}</section>`}).join('')||'<p class="br-note">En az iki sporcu olan sıkletler burada otomatik görünür.</p>'}`;}
 return {layout,render,win,lose};
});
