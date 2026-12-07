export const DIMENSIONS=[],ALL_ITEMS_MAP={},LIVE_FEED=[],META={};
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function safeUrl(u){try{const x=new URL(u);return ['https:','http:'].includes(x.protocol)}catch{return false}}
async function get(p){const r=await fetch(p,{cache:'no-store'});if(!r.ok)throw Error(p+' '+r.status);return r.json()}
async function getGzip(p){const r=await fetch(p,{cache:'no-store'});if(!r.ok)throw Error(p+' '+r.status);if(typeof DecompressionStream==='undefined')throw Error('当前浏览器不支持gzip数据解压');const stream=r.body.pipeThrough(new DecompressionStream('gzip'));return await new Response(stream).json()}
async function safeGzip(p){try{return await getGzip(p)}catch(e){console.warn('Excel导入数据暂不可用：'+p,e);return {}}}
const CATEGORY_MAP={
 policy:{'国际组织与多边机制':'国际组织及多边治理机制','主要国家与地区':'主要国家和地区政策法规','我国国家战略':'我国国家战略与政策导向','国内法规与监管':'我国政策法规与监管体系'},
 standards:{'国际标准(ISO/ITU/3GPP/ETSI)':'国际标准组织（ISO/ITU/IETF/3GPP/W3C/IEEE/GSMA/GTI）','国家标准(TC260/TC28)':'国家标准组织（TC260/TC28）','行业标准(CCSA/MIIT)':'行业标准组织（CCSA/MIIT）'},
 solutions:{'历史发展脉络':'方案发展时间线'},
 opensource:{'AI开发与智能体工具':'AI开发工具及厂商生态','安全评测与护栏工具':'AI安全专项工具'},
 threats:{'开源漏洞库(OSV/CNVD)':'开源漏洞平台','模型官网公告':'模型厂商官方公告'},
 orgs:{'国内核心联盟(AIIA/AII)':'国内产业联盟与协作网络','学术与安全协会(CCF)':'学术科研与安全协会','开源社区与活动':'开源社区与产业活动'}
};
function normKey(s){return String(s??'').normalize('NFKC').toLowerCase().replace(/[\p{P}\p{S}\s_]+/gu,'')}
function mergeItems(dimId,baseItems,packs){
 const categoryMap={...(CATEGORY_MAP[dimId]||{})};
 const updates=new Map();
 const additions=[];
 for(const p of packs){Object.assign(categoryMap,p.categoryMap?.[dimId]||{});for(const u of (p.updates?.[dimId]||[]))updates.set(u.id,u);additions.push(...(p.additions?.[dimId]||[]));}
 const apply=x=>{const u=updates.get(x.id);const y=u?{...x,...u,meta:{...(x.meta||{}),...(u.meta||{})},research:{...(x.research||{}),...(u.research||{})}}:{...x};if(categoryMap[y.subCategory])y.subCategory=categoryMap[y.subCategory];return y};
 const merged=[...baseItems.map(apply),...additions.map(apply)];
 const seenIds=new Set(),seenTitles=new Set(),seenUrls=new Set(),out=[];
 for(const item of merged){const titleKey=normKey(item.title);const urls=[item.sourceUrl,...(item.sourceUrls||[])].filter(Boolean).map(u=>String(u).toLowerCase().replace(/^https?:\/\//,'' ).replace(/\/+$/,''));if(seenIds.has(item.id)||(titleKey&&seenTitles.has(titleKey))||urls.some(u=>seenUrls.has(u)))continue;seenIds.add(item.id);if(titleKey)seenTitles.add(titleKey);urls.forEach(u=>seenUrls.add(u));out.push(item);}
 return out;
}
export async function loadState(){
 const [config,meta,papersPack,threatsPack,smallPack]=await Promise.all([
  get('./config/dimensions.json'),get('./data/meta.json'),
  safeGzip('./data/imports/papers.json.gz'),safeGzip('./data/imports/threats.json.gz'),safeGzip('./data/imports/small.json.gz')
 ]);
 Object.assign(META,meta);
 const packs=[papersPack,threatsPack,smallPack];
 const today=new Date();today.setHours(0,0,0,0);const now=today.getTime();
 for(const d of config){
  const baseItems=await get('./data/'+d.id+'.json');
  const items=mergeItems(d.id,baseItems,packs);
  const recent=items.filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&Date.parse(x.date)<=now&&now-Date.parse(x.date)<=30*86400000).length;
  const counts=new Set(items.map(i=>i.subCategory));
  const dates=items.map(i=>i.date).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)).sort();
  const dim={...d,items,subNodes:(d.subNodes||d.subCategories).slice(0,4),count:items.length,recent,velocity:items.length?Math.round(recent/items.length*100):0,maturity:Math.round(counts.size/Math.max(1,d.subCategories.length)*100),lastUpdated:dates.at(-1)||'未注明'};
  DIMENSIONS.push(dim);
  for(const i of items)ALL_ITEMS_MAP[i.id]={...i,dimId:d.id,dimName:d.name,dimCode:d.code};
 }
 LIVE_FEED.push(...Object.values(ALL_ITEMS_MAP).filter(x=>x.date).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6));
 META.totalAssets=DIMENSIONS.reduce((a,d)=>a+d.count,0);
 META.recent30Days=DIMENSIONS.reduce((a,d)=>a+d.recent,0);
}
