import { DIMENSIONS } from './state.js';
const ATLAS_FONT = "\"Microsoft YaHei\",\"微软雅黑\",\"Microsoft YaHei UI\",\"PingFang SC\",\"Noto Sans CJK SC\",\"Noto Sans SC\",sans-serif";
    let atlasChart = null;
    let currentAtlasView = 'graph';
    let currentGraphZoom = 0.86;
    export function initAtlasChart() {
      const chartDom = document.getElementById('atlas-chart');
      if (!chartDom) return;
      if (typeof echarts === 'undefined') {
        chartDom.innerHTML = '<div style="padding:36px;position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;color:#475569;font-size:14px">原版 ECharts 5.5.0 未加载。请连接网络并刷新页面。<br>为保持原版视觉效果，本版不使用替代图谱。</div>';
        return;
      }

      atlasChart = echarts.init(chartDom);
      switchAtlasView('graph');

      atlasChart.on('click', (params) => {
        if (params.data && params.data.dimId) {
          window.openDrawer(params.data.dimId);
        }
      });

      window.addEventListener('resize', () => {
        if (atlasChart) atlasChart.resize();
      });
    }

    export function switchAtlasView(view) {
      currentAtlasView = view;
      ['graph', 'sunburst', 'radar'].forEach(v => {
        const btn = document.getElementById(`btn-view-${v}`);
        if (!btn) return;
        if (v === view) {
          btn.className = 'atlas-tab px-3 py-1.5 rounded-lg transition-all cursor-pointer bg-white text-cobalt shadow-sm font-semibold';
        } else {
          btn.className = 'atlas-tab px-3 py-1.5 rounded-lg transition-all cursor-pointer text-slate-600 hover:text-navy';
        }
      });

      const hint = document.getElementById('chart-hint');
      if (hint) {
        hint.style.display = view === 'graph' ? '' : 'none';
      }

      if (!atlasChart) return;
      atlasChart.clear();

      if (view === 'graph') {
        currentGraphZoom = 0.86;
        atlasChart.setOption(getGraphOption());
      } else if (view === 'sunburst') {
        atlasChart.setOption(getSunburstOption());
      } else {
        atlasChart.setOption(getRadarOption());
      }
    }

    export function zoomAtlas(factor) {
      if (!atlasChart || currentAtlasView !== 'graph') {
        window.showToast('缩放功能仅适用于“全景知识图谱”视图');
        return;
      }
      currentGraphZoom = Math.min(1.8, Math.max(0.5, currentGraphZoom * factor));
      atlasChart.setOption({
        series: [{ zoom: currentGraphZoom }]
      });
    }

    function getGraphOption() {
      const dimColors = [
        ['#1E40AF', '#1D5BFF'],
        ['#0369A1', '#0284C7'],
        ['#1D4ED8', '#3B82F6'],
        ['#0F4C81', '#0EA5E9'],
        ['#1E3A8A', '#2563EB'],
        ['#0C4A6E', '#0284C7'],
        ['#172554', '#1D5BFF']
      ];

      const nodes = [
        {
          id: 'root',
          name: 'AI安全治理\n全景图谱',
          x: 0,
          y: 0,
          symbolSize: 78,
          metaInfo: {
            subtitle: '核心治理枢纽 · 7 大维度全量纳管',
            stat: `${DIMENSIONS.reduce((a,d)=>a+d.count,0)} 条治理资产 · 近 30 日新增 +${DIMENSIONS.reduce((a,d)=>a+d.recent,0)} 条`,
            hint: '点击任意维度或细分节点下钻查看专题详情'
          },
          itemStyle: {
            color: {
              type: 'radial',
              x: 0.38,
              y: 0.32,
              r: 0.82,
              colorStops: [
                { offset: 0, color: '#2563EB' },
                { offset: 0.55, color: '#0B1F3A' },
                { offset: 1, color: '#040D1C' }
              ]
            },
            borderColor: '#7DD3FC',
            borderWidth: 3.5,
            shadowBlur: 28,
            shadowColor: 'rgba(29, 91, 255, 0.45)'
          },
          label: { fontFamily: ATLAS_FONT,
            show: true,
            color: '#FFFFFF',
            fontWeight: 'bold',
            fontSize: 12,
            lineHeight: 16,
            position: 'inside'
          }
        }
      ];
      const links = [];

      // 跨维度协同关系虚线（增强治理网络感）
      const crossLinks = [
        ['policy', 'standards'],
        ['standards', 'solutions'],
        ['papers', 'opensource'],
        ['opensource', 'threats'],
        ['threats', 'policy'],
        ['orgs', 'standards'],
        ['orgs', 'policy']
      ];

      DIMENSIONS.forEach((dim, idx) => {
        const angle = (idx / DIMENSIONS.length) * Math.PI * 2 - Math.PI / 2;
        const r1 = 158;
        const [cDark, cLight] = dimColors[idx % dimColors.length];
        const sizeByCount = Math.min(48, Math.max(38, 32 + Math.round(dim.count * 0.34)));

        nodes.push({
          id: dim.id,
          dimId: dim.id,
          name: dim.name,
          dimCount: dim.count,
          dimRecent: dim.recent,
          x: Math.cos(angle) * r1,
          y: Math.sin(angle) * r1,
          symbolSize: sizeByCount,
          metaInfo: {
            subtitle: `${dim.code} · ${dim.enName}`,
            stat: `已收录 ${dim.count} 条 · 近30日 +${dim.recent} 条`,
            hint: `同步方式：${dim.syncMode.split('（')[0]} · 点击进入专题 →`
          },
          itemStyle: {
            color: {
              type: 'radial',
              x: 0.32,
              y: 0.28,
              r: 0.88,
              colorStops: [
                { offset: 0, color: cLight },
                { offset: 1, color: cDark }
              ]
            },
            borderColor: '#FFFFFF',
            borderWidth: 2.8,
            shadowBlur: 18,
            shadowColor: 'rgba(29, 91, 255, 0.32)'
          },
          label: { fontFamily: ATLAS_FONT,
            show: true,
            position: 'bottom',
            distance: 7,
            formatter: () => `{title|${dim.name}}\n{badge|${dim.count}条 · 近30日+${dim.recent}}`,
            backgroundColor: 'rgba(255, 255, 255, 0.94)',
            borderColor: '#CBDDF6',
            borderWidth: 1,
            borderRadius: 8,
            padding: [4, 8],
            shadowBlur: 8,
            shadowColor: 'rgba(11, 31, 58, 0.08)',
            rich: {
              title: {
                color: '#0B1F3A',
                fontWeight: 700,
                fontSize: 11.5,
                lineHeight: 16,
                align: 'center'
              },
              badge: {
                color: '#1D5BFF',
                fontFamily: ATLAS_FONT,
                fontWeight: 600,
                fontSize: 9.5,
                lineHeight: 13,
                align: 'center'
              }
            }
          }
        });

        links.push({
          source: 'root',
          target: dim.id,
          lineStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 1, y2: 1,
              colorStops: [
                { offset: 0, color: '#1D5BFF' },
                { offset: 1, color: '#38BDF8' }
              ]
            },
            width: 2.6,
            curveness: 0.08,
            opacity: 0.78
          }
        });

        dim.subNodes.forEach((sub, sIdx) => {
          const spread = (sIdx - (dim.subNodes.length - 1) / 2) * 0.235;
          // 交错排布外圈半径，避免相邻细分方向标签拥挤重叠
          const r2 = sIdx % 2 === 0 ? 270 : 304;
          const subAngle = angle + spread;
          const subId = `${dim.id}-sub-${sIdx}`;
          const isLeft = Math.cos(subAngle) < -0.15;

          nodes.push({
            id: subId,
            dimId: dim.id,
            name: sub,
            x: Math.cos(subAngle) * r2,
            y: Math.sin(subAngle) * r2,
            symbolSize: 12,
            metaInfo: {
              subtitle: `所属专题：${dim.name}`,
              stat: `细分监测方向 · 持续跟踪中`,
              hint: '点击直达该专题抽屉进行精准筛选 →'
            },
            itemStyle: {
              color: '#E0F2FE',
              borderColor: '#0284C7',
              borderWidth: 2,
              shadowBlur: 8,
              shadowColor: 'rgba(2, 132, 199, 0.25)'
            },
            label: { fontFamily: ATLAS_FONT,
              show: true,
              color: '#334155',
              fontSize: 10.5,
              fontWeight: 500,
              position: isLeft ? 'left' : 'right',
              distance: 7,
              backgroundColor: 'rgba(255, 255, 255, 0.88)',
              borderColor: '#E2E8F0',
              borderWidth: 0.8,
              borderRadius: 5,
              padding: [2.5, 6]
            }
          });
          links.push({
            source: dim.id,
            target: subId,
            lineStyle: { color: '#94A3B8', width: 1.15, curveness: 0.06, opacity: 0.58 }
          });
        });
      });

      crossLinks.forEach(([s, t]) => {
        links.push({
          source: s,
          target: t,
          lineStyle: {
            color: '#60A5FA',
            width: 1.2,
            type: 'dashed',
            curveness: 0.22,
            opacity: 0.45
          }
        });
      });

      return {
        textStyle: { fontFamily: ATLAS_FONT },
        tooltip: {
          trigger: 'item',
          backgroundColor: 'rgba(6, 19, 38, 0.95)',
          borderColor: '#38BDF8',
          borderWidth: 1,
          padding: [10, 14],
          textStyle: { fontFamily: ATLAS_FONT, color: '#F8FAFC', fontSize: 12 },
          formatter: (p) => {
            if (p.dataType === 'node') {
              const title = (p.data.name || '').replace(/\n/g, '');
              const info = p.data.metaInfo || {};
              return `
                <div style="min-width:190px;">
                  <div style="font-size:10px;color:#7DD3FC;font-family:Microsoft YaHei,微软雅黑,sans-serif;margin-bottom:2px;">${info.subtitle || ''}</div>
                  <div style="font-weight:700;font-size:13px;color:#FFFFFF;margin-bottom:6px;">${title}</div>
                  <div style="font-size:11px;color:#E2E8F0;padding:4px 0;border-top:1px solid rgba(148,163,184,0.22);">${info.stat || ''}</div>
                  <div style="font-size:10.5px;color:#93C5FD;margin-top:4px;">${info.hint || ''}</div>
                </div>
              `;
            }
            return '';
          }
        },
        series: [{
          type: 'graph',
          layout: 'none',
          roam: true,
          zoom: currentGraphZoom,
          center: [0, 0],
          emphasis: {
            focus: 'adjacency',
            scale: 1.14,
            lineStyle: { width: 3.2, color: '#1D5BFF', opacity: 1 }
          },
          data: nodes,
          links: links
        }]
      };
    }

    export function resetAtlasView() {
      switchAtlasView(currentAtlasView);
      window.showToast('已重置图谱视角');
    }

    function getSunburstOption() {
      const palette = ['#0E2A52', '#143D7A', '#1D5BFF', '#0284C7', '#2563EB', '#0369A1', '#1E40AF'];
      const data = DIMENSIONS.map((dim, idx) => ({
        name: dim.name,
        dimId: dim.id,
        itemStyle: { color: palette[idx % palette.length] },
        children: [...new Set(dim.items.map(i=>i.subCategory))].map(sub => ({
          name: sub,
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

