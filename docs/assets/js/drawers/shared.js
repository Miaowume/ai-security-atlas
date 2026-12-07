import {esc} from '../state.js';
export function card(i,label,field){
 const value=esc(i.meta?.[field]||i.research?.[field]||i[field]||i.subject||'');
 const sourceType=i.meta?.sourceType?'<p class="text-xs text-slate-500 line-clamp-1">信息来源类型：'+esc(i.meta.sourceType)+'</p>':'';
 const mustRead=i.priority==='必读推荐'?'<span class="text-[10px] px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">必读推荐</span>':'';
 const click='onclick="openDetailModal(\''+i.id+'\')"';
 return '<article '+click+' class="p-4 rounded-xl bg-white border border-lineblue hover:border-cobalt/60 hover:shadow-md transition-all shadow-sm cursor-pointer group"><div class="flex flex-wrap items-center gap-2 mb-2"><span class="text-xs text-cobalt font-semibold">'+esc(i.subCategory)+'</span>'+mustRead+'<span class="text-xs text-slate-500">'+esc(i.source)+'</span><span class="font-mono text-xs text-slate-400 ml-auto">'+esc(i.date||i.originalPeriod||'日期未注明')+'</span></div><h4 class="text-sm sm:text-[15px] font-bold text-navy group-hover:text-cobalt leading-snug mb-2">'+esc(i.title)+'</h4><p class="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-3 mb-2">'+esc(i.summary)+'</p>'+(value?'<p class="text-xs text-slate-500 line-clamp-1">'+esc(label)+'：'+value+'</p>':'')+sourceType+'<div class="pt-2 mt-2 border-t border-slate-100 flex justify-between text-xs"><span class="text-slate-400">'+esc(i.reviewState||i.priority)+'</span><span class="text-cobalt font-semibold">查看详情 →</span></div></article>';
}
