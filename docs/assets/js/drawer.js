import {DIMENSIONS,esc} from './state.js';
import {CARD_BANNERS} from './banners.js';
import policy from './drawers/policy.js';
import standards from './drawers/standards.js';
import papers from './drawers/papers.js';
import solutions from './drawers/solutions.js';
import opensource from './drawers/opensource.js';
import threats from './drawers/threats.js';
import orgs from './drawers/orgs.js';
const renderers={policy,standards,papers,solutions,opensource,threats,orgs};
export let activeDimId = null;
    let activeSubCategory = '全部';
    let drawerSearchQuery = '';
let limit=30;

    export function openDrawer(dimId) {
      const dim = DIMENSIONS.find(d => d.id === dimId);
      if (!dim) return;

      activeDimId = dimId;
      activeSubCategory = '全部';
      limit=30;
      drawerSearchQuery = '';

      document.getElementById('drawer-banner-svg').innerHTML = CARD_BANNERS[dim.id] || '';
      document.getElementById('drawer-code').textContent = `${dim.code} · ${dim.enName}`;
      document.getElementById('drawer-title').textContent = dim.name;
      document.getElementById('drawer-desc').textContent = dim.desc;
      document.getElementById('drawer-search').value = '';
      document.getElementById('drawer-footer').innerHTML = `
        <span>同步方式：${dim.syncMode}</span>
        <span class="font-mono text-cobalt">最近更新：${dim.lastUpdated}</span>
      `;

      renderDrawerFilters(dim);
      renderDrawerItems();

      const overlay = document.getElementById('drawer-overlay');
      const backdrop = document.getElementById('drawer-backdrop');
      const panel = document.getElementById('drawer-panel');

      overlay.classList.remove('hidden');
      requestAnimationFrame(() => {
        backdrop.classList.remove('opacity-0');
        panel.classList.remove('translate-x-full');
      });
    }

    export function closeDrawer() {
      const overlay = document.getElementById('drawer-overlay');
      const backdrop = document.getElementById('drawer-backdrop');
      const panel = document.getElementById('drawer-panel');

      backdrop.classList.add('opacity-0');
      panel.classList.add('translate-x-full');

      setTimeout(() => {
        overlay.classList.add('hidden');
        activeDimId = null;
      }, 280);
    }

    function renderDrawerFilters(dim) {
      const filtersEl = document.getElementById('drawer-filters');
      const cats = ['全部', ...dim.subCategories.filter(c=>dim.items.some(i=>i.subCategory===c))];
      filtersEl.innerHTML = cats.map(cat => {
        const active = cat === activeSubCategory;
        return `
          <button
            onclick="selectDrawerFilterIndex(${cats.indexOf(cat)})"
            class="px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
              active
                ? 'bg-cobalt text-white shadow-sm'
                : 'bg-white text-slate-600 border border-lineblue hover:border-cobalt hover:text-cobalt'
            }"
          >
            ${esc(cat)}
          </button>
        `;
      }).join('');
    }

    export function selectDrawerFilter(cat) {
      activeSubCategory = cat; limit=30;
      const dim = DIMENSIONS.find(d => d.id === activeDimId);
      if (dim) {
        renderDrawerFilters(dim);
        renderDrawerItems();
      }
    }

    export function handleDrawerSearch(val) {
      drawerSearchQuery = (val || '').trim().toLowerCase(); limit=30;
      renderDrawerItems();
    }

    function renderDrawerItems() {
      const dim = DIMENSIONS.find(d => d.id === activeDimId);
      const listEl = document.getElementById('drawer-items');
      if (!dim || !listEl) return;

      const filtered = dim.items.filter(item => {
        const matchCat = activeSubCategory === '全部' || item.subCategory === activeSubCategory;
        const matchQuery = !drawerSearchQuery ||
          item.title.toLowerCase().includes(drawerSearchQuery) ||
          item.summary.toLowerCase().includes(drawerSearchQuery) ||
          item.source.toLowerCase().includes(drawerSearchQuery) ||
          item.subCategory.toLowerCase().includes(drawerSearchQuery) || (item.fullText||'').toLowerCase().includes(drawerSearchQuery);
        return matchCat && matchQuery;
      });

      const referenceHtml = dim.referenceTable?.length ? `
        <details open class="mb-5 rounded-xl border border-lineblue bg-slate-50/70 p-3">
          <summary class="cursor-pointer text-sm font-semibold text-navy">方案分类与成熟度参考</summary>
          <div class="overflow-x-auto mt-3">
            <table class="w-full min-w-[720px] text-xs text-left">
              <thead><tr class="text-slate-500 border-b border-lineblue"><th class="p-2">方案类别</th><th class="p-2">国际代表厂商</th><th class="p-2">国内代表厂商</th><th class="p-2">成熟度</th></tr></thead>
              <tbody>${dim.referenceTable.map(r=>`<tr class="border-b border-slate-100 align-top"><td class="p-2 font-semibold text-navy">${esc(r.category)}</td><td class="p-2">${esc(r.international)}</td><td class="p-2">${esc(r.domestic)}</td><td class="p-2 whitespace-nowrap">${esc(r.maturity)}</td></tr>`).join('')}</tbody>
            </table>
          </div>
        </details>` : '';
      if (filtered.length === 0) {
        listEl.innerHTML = referenceHtml + `
          <div class="py-12 text-center text-sm text-slate-400">
            未找到符合条件的记录，请尝试切换分类或清空搜索关键词。
          </div>
        `;
        return;
      }

      const render = renderers[dim.id];
      listEl.innerHTML = referenceHtml + `<div class="text-xs text-slate-500 mb-2">${filtered.length} 条记录 · 显示 ${Math.min(limit,filtered.length)} 条</div>`+filtered.slice(0,limit).map(render).join('')+(filtered.length>limit?'<button id="load-more" class="w-full p-3 border border-lineblue rounded-xl text-cobalt text-sm">加载更多记录</button>':'');
      document.getElementById('load-more')?.addEventListener('click',()=>{limit+=30;renderDrawerItems()});
    }
export function selectDrawerFilterIndex(i){const dim=DIMENSIONS.find(d=>d.id===activeDimId);if(dim)selectDrawerFilter(['全部',...dim.subCategories.filter(c=>dim.items.some(x=>x.subCategory===c))][i]);}
