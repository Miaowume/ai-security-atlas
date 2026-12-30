import {ALL_ITEMS_MAP,DIMENSIONS,OPERATOR_NAMES,esc,safeUrl} from './state.js';
import {activeDimId,openDrawer,closeDrawer} from './drawer.js';
export let activeDetailItemId = null;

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
        setTimeout(() => openDrawer(item.dimId,item.operator==='mobile'?'ours':item.operator?'peers':'industry',item.subCategory), 120);
      }
    }

    export function closeAllOverlays() {
      closeDetailModal();
      if (activeDimId) closeDrawer();
    }

function renderDetailModalContent(item){
 const e=esc;document.getElementById('detail-breadcrumb-dim').textContent=item.dimName;
 document.getElementById('detail-header').innerHTML=`<div class="flex flex-wrap gap-2 items-center mb-3"><span class="text-xs text-cobalt font-semibold">${e(item.dimName)} · ${e(item.subCategory)}</span><span class="text-xs text-slate-400 ml-auto">${e(item.date||'日期未注明')}</span></div><h2 class="text-xl sm:text-2xl font-bold text-navy">${e(item.title)}</h2><p class="text-sm text-slate-600 mt-2">${e(item.source)} · ${e(item.provenance||'自动采集候选')}</p>`;
 const operatorMeta=item.operator?'<p class="text-xs text-cobalt mt-2">'+e(OPERATOR_NAMES[item.operator])+' · '+e(item.evidenceType)+' · '+e(item.role)+'</p>':'';if(operatorMeta)document.getElementById('detail-header').insertAdjacentHTML('beforeend',operatorMeta);
 const dim=DIMENSIONS.find(d=>d.id===item.dimId),isPolicy=dim?.id==='policy';
 const fields=(item.operator&&dim?.operatorDetailSchema?dim.operatorDetailSchema:dim?.detailSchema)||{};
 const keys=isPolicy&&!item.operator?dim.policySummaryFields:Object.keys(fields);
 const research=keys.map(k=>[k,item.research?.[k]]).filter(([k,v])=>fields[k]&&typeof v==='string'&&v.trim()&&(!isPolicy||item.operator||v!==item.summary));
 const researchBlock=research.length?`<section class="detail-section"><h3>${isPolicy?(item.operator?'工作进展与治理价值':'政策内容与研判'):'专题结构化研判'}</h3>${research.map(([k,v])=>`<h4 class="text-sm font-semibold text-navy mt-3">${e(fields[k])}</h4><div class="research-text">${e(v)}</div>`).join('')}</section>`:isPolicy&&!item.operator?'<section class="detail-section"><h3>政策内容与研判</h3><p class="text-sm text-slate-500">核心内容见上方摘要；未明确的结构化字段不作推断。</p></section>':'';
 const full=item.fullText||item.summary; const extra=(item.analysis&&item.analysis!==full)?`<section class="detail-section"><h3>AI辅助研判</h3><p>${e(item.analysis)}</p></section>`:'';
 document.getElementById('detail-left-content').innerHTML=`<section class="detail-section"><h3>${item.locked?'原始研究内容':'来源内容摘要'}</h3><div class="research-text">${e(full)}</div></section>${researchBlock}${extra}`;
 const labels={org:'机构',level:'层级',status:'状态',pubDate:'发布时间',effDate:'生效时间',authors:'作者/机构',affiliation:'所属机构',repository:'项目仓库',vendor:'厂商或机构',affiliation:'发表机构',repository:'源码仓库',vendor:'厂商',venue:'发表来源',trackingPeriod:'原表跟踪周期',track:'研究方向',maturity:'原表成熟度',orgType:'主体类型',license:'许可证',stars:'热度及状态',version:'版本',severity:'风险评级',cveId:'漏洞编号',disclosureDate:'披露时间',intelSource:'情报来源',aiType:'AI类型',sourceType:'来源类型'};
 let rows=Object.entries(item.meta||{}).filter(([k,v])=>labels[k]&&v);
 if(isPolicy){
  if(item.operator){Object.assign(labels,{subCategory:'工作类型',role:'参与角色',date:'成果日期',attribution:'归属依据'});rows=[['subCategory',item.subCategory],['role',item.role||'未注明'],['date',item.date||'未注明'],...(item.attribution?[['attribution',item.attribution.basis==='public-source'?'公开来源明确':item.attribution.basis==='project-review'?'项目方标注，待确认':'待确认']]:[])];}
  else {
   const p=item.policyInfo||{};
   Object.assign(labels,{countryOrRegion:'国家 / 地区',issuer:'发布机构',mechanism:'国际组织及机制',subject:'相关主体',documentType:'文件类型',legalStatus:'实施状态',publicationDate:'发布日期',recordDate:'原资料日期',effectiveDate:'生效时间',sourceName:'信息来源',sourceReview:'来源核验状态',basis:'整理依据',stage:'演进阶段',note:'核验备注'});
   rows=[['countryOrRegion',p.countryOrRegion],...(item.subCategory===dim.subCategories[0]?[['mechanism',p.mechanism]]:[]),['issuer',p.issuer],...(p.subject?[['subject',p.subject]]:[]),['documentType',p.documentType],['legalStatus',p.legalStatus],['publicationDate',p.publicationDate||'未确认'],...(p.recordDate&&p.recordDate!==p.publicationDate?[['recordDate',p.recordDate]]:[]),['effectiveDate',p.effectiveDate||(p.legalStatus==='不适用'?'不适用':'未确认')],['sourceName',p.sourceName],['sourceReview',p.sourceReview],['stage',item.stageIds?.length?dim.roadmap.stages.find(s=>s.id===item.stageIds[0])?.label+' · '+item.stageBasis:p.referenceOnly?'研究参考，不计入路线':'待标注'],['basis',p.basis],...(p.note?[['note',p.note]]:[])];
  }
 }

 if(item.operator&&item.otherOperators?.length){labels.coOperators='共同参与单位';rows.push(['coOperators',item.otherOperators.map(o=>OPERATOR_NAMES[o.operator]+'：'+o.role).join('；')]);}
 const links=[...new Set([item.sourceUrl,...(item.sourceUrls||[])])].filter(safeUrl);
 const attachments=(item.attachments||[]).filter(a=>typeof a.path==='string'&&a.path.startsWith('./assets/docs/')&&!a.path.includes('..'));
 document.getElementById('detail-right-meta').innerHTML=`<section class="detail-section"><h3>资料属性</h3><dl>${rows.map(([k,v])=>`<dt class="text-xs text-slate-400 mt-3">${labels[k]}</dt><dd class="text-sm text-navy font-medium research-text">${e(v)}</dd>`).join('')}</dl><p class="text-xs text-slate-500 mt-3">${e(item.reviewState||'待核验')}</p></section><section class="detail-section"><h3>${isPolicy&&!item.operator?'原文与来源':'原文与附件'}</h3>${links.map((u,i)=>`<a class="block text-cobalt text-xs mt-2 break-all" href="${e(u)}" target="_blank" rel="noopener noreferrer">${isPolicy&&!item.operator?(i===0&&item.policyInfo?.sourceReview==='已定位发布原文'?'查看发布原文':'查看相关来源 / 待核验线索'):'查看来源 ' + (i+1)} ↗</a>`).join('')}${attachments.map(a=>`<a class="block text-cobalt text-xs mt-2 break-all" href="${e(a.path)}" target="_blank" rel="noopener noreferrer">${e(a.name)} ↗</a>`).join('')||''}${!links.length&&!attachments.length?'<p class="text-xs text-slate-500">原资料未附独立链接</p>':''}</section>`;
 const related=(item.relatedIds||[]).map(id=>ALL_ITEMS_MAP[id]).filter(Boolean);document.getElementById('detail-related-section').innerHTML=related.length?`<section class="detail-section"><h3>${item.assetId?'同一成果 · 关联专题':'相关主题资料（按共同标签关联，非因果关系）'}</h3><div class="grid grid-cols-1 md:grid-cols-3 gap-3">${related.map(r=>`<button class="p-3 border border-lineblue rounded-xl text-left text-sm hover:border-cobalt" onclick="openDetailModal('${r.id}')"><span class="block text-xs text-cobalt mb-1">${e(r.dimName)}</span>${e(r.title)}</button>`).join('')}</div></section>`:'';
}
