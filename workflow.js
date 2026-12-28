(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.CetvelWorkflow=factory()})(globalThis,function workflowFactory(){
 const demo=c=>c.demo===true||c.name==='Örnek turnuva';
 const same=(a,b)=>a.eventId&&b.eventId?a.eventId===b.eventId:demo(a)||demo(b)?a.id===b.id:a.name.trim().toLocaleLowerCase('tr')===b.name.trim().toLocaleLowerCase('tr')&&a.style===b.style&&a.year===b.year;
 const weight=c=>{const n=parseFloat(String(c.weight).replace(',','.'));return Number.isFinite(n)?n:Infinity};
 const sortCats=(a,b)=>weight(a)-weight(b)||String(a.weight).localeCompare(String(b.weight),'tr',{numeric:true})||a.id.localeCompare(b.id);
 function order(m){if(m.kind==='qualification')return 0;if(m.kind==='group')return 10+Number(m.label.match(/Tur (\d+)/)?.[1]||0);if(m.kind==='repechage')return 300;if(m.kind==='bronze')return 310;if(m.kind==='final'||m.id==='F'||m.id==='E2-1')return 320;if(/^XE4-/.test(m.id))return 198.5;if(/^S[12]$/.test(m.id))return 198;const n=Number(m.id.match(/^E(\d+)-/)?.[1]);return n?200-Math.log2(n):250;}
 // Group by phase, then take one match per weight in ascending weight order.
 function rotate(entries){const rounds=new Map();for(const e of entries){let group=rounds.get(e.p);if(!group){group=new Map();rounds.set(e.p,group)}if(!group.has(e.c.id))group.set(e.c.id,[]);group.get(e.c.id).push(e)}const out=[];for(const phase of [...rounds.keys()].sort((a,b)=>a-b)){const groups=[...rounds.get(phase).values()].sort((a,b)=>sortCats(a[0].c,b[0].c));for(const group of groups)group.sort((a,b)=>a.i-b.i);const max=Math.max(0,...groups.map(g=>g.length));for(let i=0;i<max;i++)for(const group of groups)if(group[i])out.push(group[i])}return out}
 function schedule(categories,current,build){const scope=categories.filter(c=>same(c,current)).sort(sortCats),entries=[];let completed=0,exception=false;for(const c of scope){if(!c.locked)continue;const b=build(c);exception=exception||!!b.exception;b.matches.forEach((m,i)=>{if(m.result)completed++;else entries.push({c,m,i,p:order(m),blocked:!!b.exception||!m.red||!m.blue});});}entries.sort((a,b)=>a.p-b.p||sortCats(a.c,b.c)||a.i-b.i);return {entries,first:entries[0]||null,completed,exception,unlocked:scope.filter(c=>!c.locked&&c.athletes.length>0).length};}
 function overview(categories,current,build){
 const scope=categories.filter(c=>same(c,current)).sort(sortCats), entries=[], builds=[];
 for(const c of scope){const b=build(c);builds.push({c,b});b.matches.forEach((m,i)=>entries.push({c,m,i,p:order(m),blocked:!!b.exception||!m.red||!m.blue,key:c.id+':'+m.id}));}
 const ordered=rotate(entries);
 const eligible=scope.filter(c=>c.athletes.length>=2), single=scope.filter(c=>c.athletes.length===1);
 const started=scope.some(c=>Object.keys(c.results).length>0), confirmed=eligible.length>0&&eligible.every(c=>c.locked);
 const first=ordered.find(e=>!e.m.result)||null;
 return {scope,builds,entries:ordered,eligible,single,started,confirmed,first,completed:ordered.filter(e=>e.m.result).length,exception:builds.some(x=>x.b.exception)};
 }
 return {schedule,sortCats,order,demo,same,overview,rotate};
});
