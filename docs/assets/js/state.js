export const DIMENSIONS=[],ALL_ITEMS_MAP={},LIVE_FEED=[],META={};
export const OPERATOR_NAMES={mobile:'中国移动',telecom:'中国电信',unicom:'中国联通',industry:'业界参照'};
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function safeUrl(u){try{const x=new URL(u);return ['https:','http:'].includes(x.protocol)}catch{return false}}
async function get(p){const r=await fetch(p,{cache:'no-store'});if(!r.ok)throw Error(p+' '+r.status);return r.json()}
// View-only compatibility: preserve immutable historical records and do not invent missing metadata.
export function normalizePolicy(item,dim){
 const subCategory=dim.categoryAliases?.[item.subCategory]||item.subCategory;
 const p=item.policyProfile||{},regions=p.regions?.length?p.regions:['待核验'],issuers=p.issuers||[];
 const year=(p.publicationDate||p.recordDate||item.date||'').match(/^\d{4}/)?.[0]||'日期未注明';
 const policyInfo={regions,countryOrRegion:regions.join('、'),issuer:issuers.join('、')||'未确认 / 不适用',issuerOptions:issuers.length?issuers:['未确认 / 不适用'],mechanism:p.mechanism||'待核验',documentType:p.documentType||'待核验',legalStatus:p.legalStatus||'待核验',sourceReview:p.sourceReview||'待核验',sourceName:p.sourceName||item.source||'未注明',subject:p.subject||'',publicationDate:p.publicationDate||'',recordDate:p.recordDate||item.date||'',effectiveDate:p.effectiveDate||'',year,basis:p.basis||'待核验',note:p.note||'',referenceOnly:p.referenceOnly===true};
 const stage=!policyInfo.referenceOnly&&dim.roadmap.stages.some(x=>x.id===p.stage)?p.stage:'';
 return {...item,subCategory,policyInfo,stageIds:stage?[stage]:[],stageBasis:stage?'依据已定位来源标注':''};
}
// One canonical asset may be projected into several topics or attributed to several verified operators.
export function projectOperatorViews(rows,config){
 const result=[];
 for(const row of rows){
  const views=[],mappings=[row,...(row.additionalMappings||[])],carriers=[{operator:row.operator,role:row.role},...(row.coOperators||[])];
  for(const m of mappings)for(const c of carriers){
   const d=config.find(x=>x.id===m.dimension);if(!d)continue;
   const id=m===row&&c.operator===row.operator?row.id:row.id+'--'+m.dimension+'--'+c.operator;
   views.push({...row,...m,id,assetId:row.id,operator:c.operator,role:c.role,attribution:c.operator===row.operator?row.attribution:undefined,dimId:d.id,dimName:d.name,dimCode:d.code,provenance:'运营商公开证据',reviewState:row.evidenceType,relatedIds:[],attachments:[],locked:false});
  }
  for(const v of views){v.relatedIds=views.filter(x=>x.id!==v.id&&x.operator===v.operator).map(x=>x.id);v.otherOperators=carriers.filter(x=>x.operator!==v.operator);}
  result.push(...views);
 }
 return result;
}
export async function loadState(){
 const [config,meta,operators,signals]=await Promise.all([get('./config/dimensions.json'),get('./data/meta.json'),get('./data/operator_public.json'),get('./data/operator_signals.json')]);
 const projected=projectOperatorViews(operators,config);
 Object.assign(META,meta);const today=new Date();today.setHours(0,0,0,0);const now=today.getTime();
 for(const d of config){
  const raw=await get('./data/'+d.id+'.json');
  const items=d.id==='policy'?raw.map(x=>normalizePolicy(x,d)):raw;
  const recent=items.filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&Date.parse(x.date)<=now&&now-Date.parse(x.date)<=30*86400000).length;
  const counts=new Set(items.map(i=>i.subCategory)),dates=items.map(i=>i.date).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)).sort();
  const operatorItems=projected.filter(x=>x.dimension===d.id);
  const dim={...d,items,operatorItems,operatorSignals:signals.filter(x=>x.dimension===d.id),subNodes:(d.atlasNodes||[]).map(n=>n.label),count:items.length,recent,velocity:items.length?Math.round(recent/items.length*100):0,maturity:Math.round(counts.size/Math.max(1,d.subCategories.length)*100),lastUpdated:dates.at(-1)||'未注明'};
  DIMENSIONS.push(dim);for(const i of items)ALL_ITEMS_MAP[i.id]={...i,dimId:d.id,dimName:d.name,dimCode:d.code};for(const i of operatorItems)ALL_ITEMS_MAP[i.id]=i;
 }
 // The existing totals and latest feed are industry records only. Supplementary operator records are separately counted in tabs; avoid double-counting reports.
 const all=DIMENSIONS.flatMap(d=>d.items.map(i=>ALL_ITEMS_MAP[i.id]));LIVE_FEED.push(...all.filter(x=>x.date).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6));
 META.totalAssets=DIMENSIONS.reduce((a,d)=>a+d.count,0);META.recent30Days=DIMENSIONS.reduce((a,d)=>a+d.recent,0);META.focusItems=all.filter(x=>['重点关注','高危预警','核心标准','必读推荐'].includes(x.priority)).length;
}
