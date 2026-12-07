export const DIMENSIONS=[],ALL_ITEMS_MAP={},LIVE_FEED=[],META={};
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function safeUrl(u){try{const x=new URL(u);return ['https:','http:'].includes(x.protocol)}catch{return false}}
async function get(p){const r=await fetch(p,{cache:'no-store'});if(!r.ok)throw Error(p+' '+r.status);return r.json()}
async function getGzip(p){const r=await fetch(p,{cache:'no-store'});if(!r.ok)throw Error(p+' '+r.status);if(typeof DecompressionStream==='undefined')throw Error('当前浏览器不支持gzip数据解压');return await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()}
async function safeGzip(p){try{return await getGzip(p)}catch(e){console.warn('导入数据暂不可用：'+p,e);return {}}}
function normKey(s){return String(s??'').normalize('NFKC').toLowerCase().replace(/[\p{P}\p{S}\s_]+/gu,'')}
function canonicalize(dimId,item){
 const x={...item};
 if(dimId==='solutions'&&x.subCategory==='历史发展脉络')x.subCategory='方案发展时间线';
 if(dimId==='opensource'){
  const byId={'ope-145e753bf2b415ca':'AI开发与智能体运行时','ope-03edd3c37a90c7c8':'AI安全评测与红队','ope-419fd9eb7cc90e9d':'AI数据隐私保护','ope-f88583af9921af79':'AI安全评测与红队','ope-a420b43a3ea2a8a0':'AI开发与智能体运行时','ope-c8b99543e3c1b2e4':'AI开发与智能体运行时','ope-8f25af76e8b1270f':'AI开发与智能体运行时','ope-f6bbb65a333f0587':'AI安全评测与红队'};
  x.subCategory=byId[x.id]||({'AI开发与智能体工具':'AI开发与智能体运行时','安全评测与护栏工具':'AI安全评测与红队'}[x.subCategory]||x.subCategory);
 }
 if(dimId==='threats')x.subCategory=x.meta?.sourceType||'未注明来源类型';
 return x;
}
function mergeItems(dimId,baseItems,packs){
 let merged=baseItems.map(x=>canonicalize(dimId,x));
 for(const p of packs){
  const categoryMap=p.categoryMap?.[dimId]||{};
  if(Object.keys(categoryMap).length)merged=merged.map(x=>categoryMap[x.subCategory]?{...x,subCategory:categoryMap[x.subCategory]}:x);
  for(const u of p.updates?.[dimId]||[]){
   const idx=merged.findIndex(x=>x.id===u.id);
   if(idx<0){merged.push(canonicalize(dimId,u));continue}
   const b=merged[idx];
   merged[idx]=canonicalize(dimId,{...b,...u,meta:{...(b.meta||{}),...(u.meta||{})},research:{...(b.research||{}),...(u.research||{})},sourceUrls:[...new Set([...(b.sourceUrls||[]),...(u.sourceUrls||[]),b.sourceUrl,u.sourceUrl].filter(Boolean))],relatedIds:[...new Set([...(b.relatedIds||[]),...(u.relatedIds||[])])],tags:[...new Set([...(b.tags||[]),...(u.tags||[])])],attachments:[...(b.attachments||[]),...(u.attachments||[])]});
  }
  merged.push(...(p.additions?.[dimId]||[]).map(x=>canonicalize(dimId,x)));
 }
 const seenIds=new Set(),seenTitles=new Set(),seenUrls=new Set(),out=[];
 for(const raw of merged){
  const item=canonicalize(dimId,raw),titleKey=normKey(item.title);
  const urls=[item.sourceUrl,...(item.sourceUrls||[])].filter(Boolean).map(u=>String(u).toLowerCase().replace(/^https?:\/\//,'').replace(/\/+$/,''));
  if(seenIds.has(item.id)||(titleKey&&seenTitles.has(titleKey))||urls.some(u=>seenUrls.has(u)))continue;
  seenIds.add(item.id);if(titleKey)seenTitles.add(titleKey);urls.forEach(u=>seenUrls.add(u));out.push(item);
 }
 return out;
}
export async function loadState(){
 const [config,meta,papersPack,threatsPack,smallPack]=await Promise.all([get('./config/dimensions.json'),get('./data/meta.json'),safeGzip('./data/imports/papers.json.gz'),safeGzip('./data/imports/threats.json.gz'),safeGzip('./data/imports/small.json.gz')]);
 Object.assign(META,meta);const packs=[papersPack,threatsPack,smallPack],today=new Date();today.setHours(0,0,0,0);const now=today.getTime();
 for(const d of config){
  const baseItems=await get('./data/'+d.id+'.json'),items=mergeItems(d.id,baseItems,packs);
  const recent=items.filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&Date.parse(x.date)<=now&&now-Date.parse(x.date)<=30*86400000).length;
  const counts=new Set(items.map(i=>i.subCategory)),dates=items.map(i=>i.date).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)).sort();
  const dim={...d,items,subNodes:(d.subNodes||d.subCategories).slice(0,4),count:items.length,recent,velocity:items.length?Math.round(recent/items.length*100):0,maturity:Math.round(counts.size/Math.max(1,d.subCategories.length)*100),lastUpdated:dates.at(-1)||'未注明'};
  DIMENSIONS.push(dim);for(const i of items)ALL_ITEMS_MAP[i.id]={...i,dimId:d.id,dimName:d.name,dimCode:d.code};
 }
 const all=Object.values(ALL_ITEMS_MAP);LIVE_FEED.push(...all.filter(x=>x.date).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6));
 META.totalAssets=DIMENSIONS.reduce((a,d)=>a+d.count,0);META.recent30Days=DIMENSIONS.reduce((a,d)=>a+d.recent,0);META.focusItems=all.filter(x=>['重点关注','高危预警','核心标准','必读推荐'].includes(x.priority)).length;
}
