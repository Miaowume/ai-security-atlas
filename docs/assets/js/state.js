export const DIMENSIONS=[],ALL_ITEMS_MAP={},LIVE_FEED=[],META={};
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function safeUrl(u){try{const x=new URL(u);return ['https:','http:'].includes(x.protocol)}catch{return false}}
async function get(p){const r=await fetch(p,{cache:'no-store'});if(!r.ok)throw Error(p+' '+r.status);return r.json()}
export async function loadState(){
 const [config,meta]=await Promise.all([get('./config/dimensions.json'),get('./data/meta.json')]);
 Object.assign(META,meta);const today=new Date();today.setHours(0,0,0,0);const now=today.getTime();
 for(const d of config){
  const items=await get('./data/'+d.id+'.json');
  const recent=items.filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&Date.parse(x.date)<=now&&now-Date.parse(x.date)<=30*86400000).length;
  const counts=new Set(items.map(i=>i.subCategory)),dates=items.map(i=>i.date).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)).sort();
  const dim={...d,items,subNodes:(d.subNodes||d.subCategories).slice(0,4),count:items.length,recent,velocity:items.length?Math.round(recent/items.length*100):0,maturity:Math.round(counts.size/Math.max(1,d.subCategories.length)*100),lastUpdated:dates.at(-1)||'未注明'};
  DIMENSIONS.push(dim);for(const i of items)ALL_ITEMS_MAP[i.id]={...i,dimId:d.id,dimName:d.name,dimCode:d.code};
 }
 const all=Object.values(ALL_ITEMS_MAP);LIVE_FEED.push(...all.filter(x=>x.date).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6));
 META.totalAssets=DIMENSIONS.reduce((a,d)=>a+d.count,0);META.recent30Days=DIMENSIONS.reduce((a,d)=>a+d.recent,0);META.focusItems=all.filter(x=>['重点关注','高危预警','核心标准','必读推荐'].includes(x.priority)).length;
}
