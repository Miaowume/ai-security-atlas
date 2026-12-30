import {esc} from '../state.js';
export const value=(i,...keys)=>keys.map(k=>i.meta?.[k]??i.research?.[k]??i[k]).find(v=>v!==undefined&&v!==null&&String(v).trim())||'';
export const pill=(v,kind='blue')=>v?'<span class="record-pill '+kind+'">'+esc(v)+'</span>':'';
export const datum=(label,text,kind='')=>text?'<div class="record-datum '+kind+'"><strong>'+esc(label)+'</strong><p>'+esc(text)+'</p></div>':'';
export function record(i,{kind='default',badges=[],extra='',footer='查看详情',dateTile=false}={}){
 const high=i.priority==='高危预警';
 const date=String(i.date||i.originalPeriod||'日期未注明'),valid=/^\d{4}-\d{2}-\d{2}$/.test(date);
 return '<article class="external-card '+kind+(high?' high':'')+'" onclick="openDetailModal(\''+esc(i.id)+'\')">'+(dateTile?'<div class="record-date-tile"><small>'+(valid?esc(date.slice(0,7).replace('-','.')):'日期')+'</small><strong>'+(valid?esc(date.slice(8)):'—')+'</strong></div>':'')+'<div class="record-content"><div class="record-meta">'+badges.join('')+(i.priority==='必读推荐'?pill(i.priority,'gold'):'')+'<time>'+esc(date)+'</time></div><h4>'+esc(i.title)+'</h4><p class="record-summary">'+esc(i.summary)+'</p>'+extra+'<div class="record-footer"><span>'+esc(i.source||'')+'</span><b>'+footer+' →</b></div></div></article>';
}
