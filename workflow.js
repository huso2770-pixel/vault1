(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.CetvelWorkflow=factory()})(globalThis,function workflowFactory(){
 const demo=c=>c.demo===true||c.name==='Örnek turnuva';
 const same=(a,b)=>demo(a)||demo(b)?a.id===b.id:a.name.trim().toLocaleLowerCase('tr')===b.name.trim().toLocaleLowerCase('tr')&&a.style===b.style&&a.year===b.year;
 const weight=c=>{const n=parseFloat(String(c.weight).replace(',','.'));return Number.isFinite(n)?n:Infinity};
 const sortCats=(a,b)=>weight(a)-weight(b)||String(a.weight).localeCompare(String(b.weight),'tr',{numeric:true})||a.id.localeCompare(b.id);
 function order(m){if(m.kind==='qualification')return 0;if(m.kind==='group')return 10+Number(m.label.match(/Tur (\d+)/)?.[1]||0);if(m.kind==='repechage')return 300;if(m.kind==='bronze')return 310;if(m.kind==='final'||m.id==='F'||m.id==='E2-1')return 320;if(/^S[12]$/.test(m.id))return 198;const n=Number(m.id.match(/^E(\d+)-/)?.[1]);return n?200-Math.log2(n):250;}
 function schedule(categories,current,build){const scope=categories.filter(c=>same(c,current)).sort(sortCats),entries=[];let completed=0,exception=false;for(const c of scope){if(!c.locked)continue;const b=build(c);exception=exception||!!b.exception;b.matches.forEach((m,i)=>{if(m.result)completed++;else entries.push({c,m,i,p:order(m),blocked:!!b.exception||!m.red||!m.blue});});}entries.sort((a,b)=>a.p-b.p||sortCats(a.c,b.c)||a.i-b.i);return {entries,first:entries[0]||null,completed,exception,unlocked:scope.filter(c=>!c.locked&&c.athletes.length>0).length};}
 return {schedule,sortCats,order,demo,same};
});
