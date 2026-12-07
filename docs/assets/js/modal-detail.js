import {ALL_ITEMS_MAP,DIMENSIONS,esc,safeUrl} from './state.js';
import {activeDimId,openDrawer,closeDrawer} from './drawer.js';
let activeDetailItemId = null;

    export function openDetailModal(itemId) {
      const item = ALL_ITEMS_MAP[itemId];
      if (!item) return;

      activeDetailItemId = itemId;
      renderDetailModalContent(item);

      const overlay = document.getElementById('detail-modal-overlay');
      const backdrop = document.getElementById('detail-modal-backdrop');
      const panel = document.getElementById('detail-modal-panel');
      const scrollBox = document.getElementById('detail-modal-scroll');

      if (scrollBox) scrollBox.scrollTop = 0;

      overlay.classList.remove('hidden');
      requestAnimationFrame(() => {
        backdrop.classList.remove('opacity-0');
        panel.classList.remove('scale-95', 'opacity-0');
      });
    }

    export function closeDetailModal() {
      const overlay = document.getElementById('detail-modal-overlay');
      const backdrop = document.getElementById('detail-modal-backdrop');
      const panel = document.getElementById('detail-modal-panel');

      backdrop.classList.add('opacity-0');
      panel.classList.add('scale-95', 'opacity-0');

      setTimeout(() => {
        overlay.classList.add('hidden');
        activeDetailItemId = null;
      }, 220);
    }

    export function backToDrawerFromDetail() {
      const item = activeDetailItemId ? ALL_ITEMS_MAP[activeDetailItemId] : null;
      closeDetailModal();
      if (item && activeDimId !== item.dimId) {
        setTimeout(() => openDrawer(item.dimId), 120);
      }
    }

    export function closeAllOverlays() {
      closeDetailModal();
      if (activeDimId) closeDrawer();
    }

function renderDetailModalContent(item){
 const e=esc;document.getElementById('detail-breadcrumb-dim').textContent=item.dimName;
 document.getElementById('detail-header').innerHTML=`<div class="flex flex-wrap gap-2 items-center mb-3"><span class="text-xs text-cobalt font-semibold">${e(item.dimName)} · ${e(item.subCategory)}</span><span class="text-xs text-slate-400 ml-auto">${e(item.date||'日期未注明')}</span></div><h2 class="text-xl sm:text-2xl font-bold text-navy">${e(item.title)}</h2><p class="text-sm text-slate-600 mt-2">${e(item.source)} · ${e(item.provenance||'自动采集候选')}</p>`;
 const fields=DIMENSIONS.find(d=>d.id===item.dimId)?.detailSchema||{};const research=Object.entries(item.research||{}).filter(([k,v])=>fields[k]&&typeof v==='string'&&v.trim());const researchBlock=research.length?`<section class="detail-section"><h3>专题结构化研判</h3>${research.map(([k,v])=>`<h4 class="text-sm font-semibold text-navy mt-3">${e(fields[k])}</h4><div class="research-text">${e(v)}</div>`).join('')}</section>`:'';
 const full=item.fullText||item.summary; const extra=(item.analysis&&item.analysis!==full)?`<section class="detail-section"><h3>AI辅助研判</h3><p>${e(item.analysis)}</p></section>`:'';
 document.getElementById('detail-left-content').innerHTML=`<section class="detail-section"><h3>${item.locked?'原始研究内容':'来源内容摘要'}</h3><div class="research-text">${e(full)}</div></section>${researchBlock}${extra}`;
 const labels={org:'机构',level:'层级',status:'状态',pubDate:'发布时间',effDate:'生效时间',authors:'作者/机构',affiliation:'所属机构',repository:'项目仓库',vendor:'厂商或机构',affiliation:'发表机构',repository:'源码仓库',vendor:'厂商',venue:'发表来源',trackingPeriod:'原表跟踪周期',track:'研究方向',maturity:'原表成熟度',orgType:'主体类型',license:'许可证',stars:'热度及状态',version:'版本',severity:'风险评级',cveId:'漏洞编号',disclosureDate:'披露时间',intelSource:'情报来源',aiType:'AI类型',sourceType:'来源类型'};
 const rows=Object.entries(item.meta||{}).filter(([k,v])=>labels[k]&&v);
 const links=[...new Set([item.sourceUrl,...(item.sourceUrls||[])])].filter(safeUrl);
 const attachments=(item.attachments||[]).filter(a=>typeof a.path==='string'&&a.path.startsWith('./assets/docs/')&&!a.path.includes('..'));
 document.getElementById('detail-right-meta').innerHTML=`<section class="detail-section"><h3>资料属性</h3><dl>${rows.map(([k,v])=>`<dt class="text-xs text-slate-400 mt-3">${labels[k]}</dt><dd class="text-sm text-navy font-medium research-text">${e(v)}</dd>`).join('')}</dl><p class="text-xs text-slate-500 mt-3">${e(item.reviewState||'待核验')}</p></section><section class="detail-section"><h3>原文与附件</h3>${links.map((u,i)=>`<a class="block text-cobalt text-xs mt-2 break-all" href="${e(u)}" target="_blank" rel="noopener noreferrer">查看来源 ${i+1} ↗</a>`).join('')}${attachments.map(a=>`<a class="block text-cobalt text-xs mt-2 break-all" href="${e(a.path)}" target="_blank" rel="noopener noreferrer">${e(a.name)} ↗</a>`).join('')||''}${!links.length&&!attachments.length?'<p class="text-xs text-slate-500">原资料未附独立链接</p>':''}</section>`;
 const related=(item.relatedIds||[]).map(id=>ALL_ITEMS_MAP[id]).filter(Boolean);document.getElementById('detail-related-section').innerHTML=related.length?`<section class="detail-section"><h3>相关主题资料（按共同标签关联，非因果关系）</h3><div class="grid grid-cols-1 md:grid-cols-3 gap-3">${related.map(r=>`<button class="p-3 border border-lineblue rounded-xl text-left text-sm hover:border-cobalt" onclick="openDetailModal('${r.id}')"><span class="block text-xs text-cobalt mb-1">${e(r.dimName)}</span>${e(r.title)}</button>`).join('')}</div></section>`:'';
}
