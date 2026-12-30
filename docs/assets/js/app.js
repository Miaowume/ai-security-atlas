import {DIMENSIONS,LIVE_FEED,META,loadState,esc} from './state.js';
import {CARD_BANNERS} from './banners.js';
import {initHeroTechCanvas} from './hero-canvas.js';
import {initAtlasChart,switchAtlasView,zoomAtlas,resetAtlasView,setAtlasSpotlight} from './atlas-chart.js';
import {openDrawer,closeDrawer,selectDrawerFilter,selectDrawerFilterIndex,handleDrawerSearch,activeDimId} from './drawer.js';
import {openDetailModal,closeDetailModal,backToDrawerFromDetail,closeAllOverlays,activeDetailItemId} from './modal-detail.js';
function renderLiveFeed() {
      const container = document.getElementById('live-feed-list');
      container.innerHTML = LIVE_FEED.map(item => {
        const isHigh = item.priority === '高危预警';
        return `
          <div onclick="openDetailModal('${item.id}')" class="py-3.5 px-1.5 hover:bg-[#F4F8FF] rounded-lg transition-colors cursor-pointer group">
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <span class="inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-md ${isHigh ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-icetint text-cobalt border border-blue-100'}">
                ${isHigh ? '<span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>' : ''}
                ${item.dimName}
              </span>
              <span class="font-mono text-[11px] text-slate-400">${esc(item.date || "未注明日期")}</span>
            </div>
            <h3 class="text-xs sm:text-[13px] font-semibold text-navy group-hover:text-cobalt transition-colors leading-snug line-clamp-2">
              ${esc(item.title)}
            </h3>
            <div class="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
              <span class="truncate max-w-[180px]">${esc(item.source)}</span>
              <span class="text-cobalt opacity-0 group-hover:opacity-100 transition-opacity font-medium">深度研判 →</span>
            </div>
          </div>
        `;
      }).join('');
    }

    function renderDimensionCards() {
      const grid = document.getElementById('dimension-cards-grid');
      grid.innerHTML = DIMENSIONS.map(dim => `
        <article
          onclick="openDrawer('${dim.id}')"
          class="group bg-white rounded-2xl border border-lineblue shadow-card hover:shadow-card-hover hover:border-cobalt/60 hover:-translate-y-1 transition-all duration-200 overflow-hidden cursor-pointer flex flex-col justify-between"
        >
          <!-- 顶部专属定制极简蓝调 SVG 配图横幅 + 专题大标题 -->
          <div class="relative h-[118px] shrink-0 w-full overflow-hidden border-b border-lineblue bg-navy">
            <div class="absolute inset-0 w-full h-full">
              ${CARD_BANNERS[dim.id]}
            </div>
            <!-- 左侧渐变压暗遮罩，确保白色标题在科技插画上高对比可读 -->
            <div class="absolute inset-0 bg-gradient-to-r from-[#06152D]/90 via-[#06152D]/55 to-transparent"></div>

            <div class="relative z-10 h-full px-4 py-3.5 flex flex-col justify-between">
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white/15 border border-white/25 text-sky-100 backdrop-blur-sm">
                  ${dim.code}
                </span>
                <span class="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#06152D]/70 border border-white/20 text-blue-100 backdrop-blur-sm">
                  ${dim.count} 条收录
                </span>
              </div>

              <div>
                <h3 class="text-[17px] font-bold text-white group-hover:text-sky-200 transition-colors tracking-tight leading-snug drop-shadow-sm">
                  ${dim.name}
                </h3>
                <div class="text-[11px] font-mono text-sky-200/80 truncate mt-0.5">
                  ${dim.enName}
                </div>
              </div>
            </div>
          </div>

          <!-- 卡片主体信息 -->
          <div class="p-4 sm:p-5 flex-1 flex flex-col justify-between">
            <div>
              <p class="text-xs text-slate-600 leading-relaxed line-clamp-2 mb-3.5">
                ${dim.desc}
              </p>
              <div class="flex flex-wrap gap-1.5 mb-4">
                ${dim.sourcePills.slice(0,4).map(pill => `
                  <span class="text-[10px] px-2 py-0.5 rounded-md bg-[#F4F7FB] text-slate-600 border border-lineblue">
                    ${pill}
                  </span>
                `).join('')}
              </div>
            </div>

            <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <div class="flex items-center gap-2">
                <span class="font-mono text-[11px] text-slate-400">更新: ${esc(dim.lastUpdated)}</span>
                <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-600 font-medium">+${dim.recent} 近30日</span>
              </div>
              <span class="text-cobalt font-semibold inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                进入专题 →
              </span>
            </div>
          </div>
        </article>
      `).join('');
    }

    // -----------------------------------------------------------------------
    // 4.3 ECharts 5 多视图全景图谱（知识图谱 / 旭日全景 / 动态雷达）
    // -----------------------------------------------------------------------
    let toastTimer = null;
    function showToast(msg) {
      const box = document.getElementById('toast-box');
      const msgEl = document.getElementById('toast-msg');
      msgEl.textContent = msg;
      box.classList.remove('hidden');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        box.classList.add('hidden');
      }, 2800);
    }

    // ESC 键优先关闭第三级阅读页，再关闭第二级抽屉
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (activeDetailItemId) {
          closeDetailModal();
        } else if (activeDimId) {
          closeDrawer();
        }
      }
    });

    // -----------------------------------------------------------------------
    // 4.7 顶部 3D 粒子波浪矩阵 + 流光丝绸光带 Canvas 渲染引擎
    // -----------------------------------------------------------------------
    
Object.assign(window,{switchAtlasView,zoomAtlas,resetAtlasView,setAtlasSpotlight,openDrawer,closeDrawer,selectDrawerFilter,selectDrawerFilterIndex,handleDrawerSearch,openDetailModal,closeDetailModal,backToDrawerFromDetail,closeAllOverlays,showToast});
async function boot(){try{initHeroTechCanvas();await loadState();for(const k of ['dimensionCount','totalAssets','recent30Days','focusItems']){document.getElementById('kpi-'+k).textContent=META[k]??'—'}document.getElementById('sync-status').textContent=META.lastSyncTime?'上次同步已完成':'历史资料已导入 · 待首次采集';document.getElementById('sync-time').textContent=META.lastSyncTime||'';const feedStatus=document.getElementById('feed-sync-status');if(feedStatus)feedStatus.textContent=META.lastSyncTime?'每周更新 · 已同步':'每周更新 · 待运行';document.getElementById('source-count').textContent=`${META.sourceCount||0} 个配置来源 · ${META.enabledSourceCount||0} 个已启用`;document.getElementById('sync-caption').textContent=META.lastSyncTime?'同步 '+META.lastSyncTime:'尚未运行自动更新';renderLiveFeed();renderDimensionCards();initAtlasChart();document.getElementById('health-info').textContent=META.health?.length?` · 最近采集 ${META.health.length} 项信源结果（详见 data/meta.json）`:'';}catch(e){document.getElementById('data-notice').textContent='数据加载失败：请用 start_local 启动本地网页服务。';console.error(e);}}
boot();
