import { DIMENSIONS } from './state.js';
import {renderKnowledgeAtlas,applyKnowledgeZoom} from './atlas-knowledge.js';
const ATLAS_FONT = '\"Microsoft YaHei\",\"微软雅黑\",\"Microsoft YaHei UI\",\"PingFang SC\",sans-serif';
let atlasChart=null,currentAtlasView='graph',currentGraphZoom=1,spotlight='all';
export function initAtlasChart(){
 switchAtlasView('graph');
 window.addEventListener('resize',()=>atlasChart?.resize());
}
export function switchAtlasView(view){
 if(!['graph','sunburst','radar'].includes(view))return;
 currentAtlasView=view;
 for(const v of ['graph','sunburst','radar']){
  const b=document.getElementById('btn-view-'+v);b?.setAttribute('aria-selected',String(v===view));if(b)b.className='atlas-tab px-3 py-1.5 rounded-lg transition-all cursor-pointer '+(v===view?'bg-white text-cobalt shadow-sm font-semibold':'text-slate-600 hover:text-navy');
 }
 const isGraph=view==='graph';
 document.getElementById('chart-hint').hidden=!isGraph;
 document.getElementById('atlas-spotlights').hidden=!isGraph;
 document.getElementById('atlas-zoom-dock').hidden=!isGraph;
 const box=document.getElementById('atlas-chart');
 if(atlasChart){atlasChart.dispose();atlasChart=null;}
 box.replaceChildren();
 box.classList.toggle('atlas-graph-container',isGraph);
 if(isGraph){renderKnowledgeAtlas(box,spotlight,currentGraphZoom);return;}
 if(typeof echarts==='undefined'){box.textContent='图表组件未加载，请连接网络后重试；全景知识图谱仍可使用。';return;}
 atlasChart=echarts.init(box);
 atlasChart.setOption(view==='sunburst'?getSunburstOption():getRadarOption());
 atlasChart.on('click',p=>{if(p.data?.dimId)window.openDrawer(p.data.dimId,'industry',p.data.subCategory||'全部')});
}
export function setAtlasSpotlight(mode){
 if(!['all','mobile'].includes(mode))return;
 spotlight=mode;for(const v of ['all','mobile']){const b=document.getElementById('spotlight-'+v);b?.setAttribute('aria-pressed',String(v===mode));}
 if(currentAtlasView==='graph')renderKnowledgeAtlas(document.getElementById('atlas-chart'),mode,currentGraphZoom);
}
export function zoomAtlas(factor){
 if(currentAtlasView!=='graph')return;
 currentGraphZoom=Math.min(1.65,Math.max(.65,currentGraphZoom*factor));applyKnowledgeZoom(currentGraphZoom);
}
export function resetAtlasView(){currentGraphZoom=1;applyKnowledgeZoom(1);}
    function getSunburstOption() {
      const palette = ['#0E2A52', '#143D7A', '#1D5BFF', '#0284C7', '#2563EB', '#0369A1', '#1E40AF'];
      const data = DIMENSIONS.map((dim, idx) => ({
        name: dim.name,
        dimId: dim.id,
        itemStyle: { color: palette[idx % palette.length] },
        children: [...new Set(dim.items.map(i=>i.subCategory))].map(sub => ({
          name: sub,
          subCategory: sub,
          dimId: dim.id,
          value: dim.items.filter(i=>i.subCategory===sub).length,
          itemStyle: { color: '#DBEAFE', borderColor: '#FFFFFF' }
        }))
      }));

      return {
        textStyle: { fontFamily: ATLAS_FONT },
        tooltip: {
          trigger: 'item',
          backgroundColor: '#0B1F3A',
          textStyle: { fontFamily: ATLAS_FONT, color: '#F8FAFC', fontSize: 12 }
        },
        series: [{
          type: 'sunburst',
          radius: ['16%', '90%'],
          sort: null,
          emphasis: { focus: 'ancestor' },
          levels: [
            {},
            {
              r0: '16%',
              r: '52%',
              itemStyle: { borderWidth: 2, borderColor: '#FFFFFF' },
              label: { fontFamily: ATLAS_FONT, rotate: 'radial', color: '#FFFFFF', fontSize: 11, fontWeight: 600 }
            },
            {
              r0: '54%',
              r: '90%',
              itemStyle: { borderWidth: 1.5, borderColor: '#FFFFFF' },
              label: { fontFamily: ATLAS_FONT, align: 'right', color: '#1E293B', fontSize: 10 }
            }
          ],
          data: data
        }]
      };
    }

    function getRadarOption() {
      return {
        textStyle: { fontFamily: ATLAS_FONT },
        tooltip: {
          backgroundColor: '#0B1F3A',
          textStyle: { fontFamily: ATLAS_FONT, color: '#F8FAFC', fontSize: 12 }
        },
        legend: {
          bottom: 12,
          data: ['近30日条目占比', '分类覆盖率'],
          textStyle: { fontFamily: ATLAS_FONT, color: '#475569', fontSize: 12 }
        },
        radar: {
          radius: '66%',
          center: ['50%', '46%'],
          indicator: DIMENSIONS.map(d => ({ name: d.name, max: 100 })),
          axisName: { fontFamily: ATLAS_FONT, color: '#0B1F3A', fontSize: 12, fontWeight: 600 },
          splitArea: { areaStyle: { color: ['#F8FBFF', '#FFFFFF'] } },
          splitLine: { lineStyle: { color: '#DCE6F5' } },
          axisLine: { lineStyle: { color: '#CBD5E1' } }
        },
        series: [{
          type: 'radar',
          data: [
            {
              value: DIMENSIONS.map(d => d.velocity),
              name: '近30日条目占比',
              areaStyle: { color: 'rgba(29, 91, 255, 0.20)' },
              lineStyle: { color: '#1D5BFF', width: 2 },
              itemStyle: { color: '#1D5BFF' }
            },
            {
              value: DIMENSIONS.map(d => d.maturity),
              name: '分类覆盖率',
              areaStyle: { color: 'rgba(2, 132, 199, 0.14)' },
              lineStyle: { color: '#0284C7', width: 2, type: 'dashed' },
              itemStyle: { color: '#0284C7' }
            }
          ]
        }]
      };
    }

