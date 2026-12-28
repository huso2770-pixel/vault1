(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.Gures=factory()})(globalThis,function(){'use strict';
const types=['points','superiority','fall','injury','caution','forfeit','dq','doubleDq','doubleInjury','doubleForfeit'];
const styles=['FS','GR','WW'];
const superiorityLimit=style=>style==='GR'?8:10;
function score({style,year,red,blue,type,winner}){
 if(!styles.includes(style)||![2026,2027].includes(year)||!types.includes(type))throw Error('Geçersiz kural, stil veya sonuç türü.');
 if(![red,blue].every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('Skorlar sıfır veya pozitif tam sayı olmalıdır.');
 const codes={fall:'VFA',injury:'VIN',caution:'VCA',forfeit:'VFO',dq:year===2027?'VDSQ':'DSQ',doubleDq:'2DSQ',doubleInjury:year===2027?'2INJ':'2VIN',doubleForfeit:year===2027?'2FOR':'2VFO'};
 if(type.startsWith('double')){if(winner!==null)throw Error('Çift sonuçta galip seçilemez.');return {red:0,blue:0,code:codes[type],winner:null};}
 if(!['R','B'].includes(winner))throw Error('Hakemin onayladığı galibi seçin.');
 const w=winner==='R'?red:blue,l=winner==='R'?blue:red,limit=superiorityLimit(style);
 let wp=5,lp=0,code=codes[type];
 if(type==='points'||type==='superiority'){
  if(w<l)throw Error('Seçilen galip daha az puana sahip.');
  if(type==='points'){
   if(w===0&&l===0)throw Error('0-0 sayıyla sonuç doğrulanamıyor; hakem kararını kontrol edin.');
   if(w-l>=limit)throw Error('Teknik üstünlük farkına ulaşıldı.');
   wp=3;lp=l>0?1:0;code=lp?'VPO1':'VPO';
  }else{if(w-l<limit)throw Error('Teknik üstünlük için en az '+limit+' fark gerekir.');wp=4;lp=l>0?1:0;code=lp?'VSU1':'VSU';}
 }
 return {red:winner==='R'?wp:lp,blue:winner==='B'?wp:lp,code,winner,manualTie:type==='points'&&red===blue};
}
function format(n){if(!Number.isSafeInteger(n)||n<1||n>511)throw Error('Bu sürümde 1–511 sporcu girin.');if(n===1)return {system:'Talimat gerekli',qualification:null,byes:null};if(n<=5)return {system:'Tek grup Nordic',groupSizes:[n],groupMatches:n*(n-1)/2,total:n*(n-1)/2};if(n<=7){const a=Math.ceil(n/2),b=n-a,g=a*(a-1)/2+b*(b-1)/2;return {system:'İki grup Nordic',groupSizes:[a,b],groupMatches:g,total:g+4};}let ideal=2**Math.floor(Math.log2(n)),q=n-ideal;return {system:'Eleme + repesaj',ideal,qualification:q,byes:q===0?0:n-2*q,mainMatches:ideal-1,eliminationMatches:n-1};}
function teamPoints(rank,nordic=false,singleFifth=false){const t={1:25,2:20,3:15,5:10,7:8,8:6,9:4,10:2};if(rank===4&&nordic)return 12;if(rank===6&&(nordic||singleFifth))return 9;if(rank===4||rank===6)throw Error('Bu derece için özel klasman kuralı gerekir.');if(!Number.isSafeInteger(rank)||rank<1)throw Error('Geçersiz derece.');return t[rank]||0;}
function roundRobin(ids){if(!Array.isArray(ids)||ids.length<2||ids.length>5||new Set(ids).size!==ids.length)throw Error('Tek grup için 2–5 benzersiz sporcu gerekli.');let a=[...ids];if(a.length%2)a.push(null);let matches=[];for(let r=0;r<a.length-1;r++){for(let i=0;i<a.length/2;i++){const x=a[i],y=a[a.length-1-i];if(x!==null&&y!==null)matches.push({id:'M'+(matches.length+1),round:r+1,red:r%2?y:x,blue:r%2?x:y});}a.splice(1,0,a.pop());}return matches;}
// UWW unseeded Nordic round sheets, including Antalya 2026 WW68.
function nordic(ids){const patterns={2:[[[1,2]]],3:[[[1,2]],[[3,1]],[[2,3]]],4:[[[1,2],[3,4]],[[3,1],[2,4]],[[4,1],[2,3]]],5:[[[1,2],[3,4]],[[2,3],[5,1]],[[5,2],[4,1]],[[4,5],[3,1]],[[2,4],[3,5]]]};if(!patterns[ids.length]||new Set(ids).size!==ids.length)throw Error('Nordic sporcu sayısı geçersiz.');let out=[];patterns[ids.length].forEach((round,i)=>round.forEach(([r,b])=>out.push({id:'M'+(out.length+1),round:i+1,red:ids[r-1],blue:ids[b-1]})));return out}
return {score,format,teamPoints,roundRobin,nordic,types,superiorityLimit};});
