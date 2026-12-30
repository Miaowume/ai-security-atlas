import {DIMENSIONS} from './state.js';
const NS='http://www.w3.org/2000/svg';
const make=(tag,attr={},text)=>{const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attr))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;return n};
const CX=460,CY=315;
const xy=(a,r)=>[CX+Math.cos(a)*r,CY+Math.sin(a)*r];
const colors=['#1D5BFF','#0284C7','#2563EB','#0EA5E9','#3B82F6','#0369A1','#4F46E5'];
const mobileCount=(d,node)=>d.operatorItems.filter(x=>x.operator==='mobile'&&(!node||x.nodeIds.includes(node.id))).length;
let viewport=null;
export function applyKnowledgeZoom(zoom){viewport?.setAttribute('transform',`translate(${CX} ${CY}) scale(${zoom}) translate(${-CX} ${-CY})`)}
function interactive(n,label,activate){
 n.setAttribute('tabindex','0');n.setAttribute('role','button');n.setAttribute('aria-label',label);
 n.addEventListener('click',activate);n.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate()}});
}
const star=(x,y)=>[make('circle',{cx:x,cy:y,r:7.8,fill:'#F59E0B',stroke:'#fff','stroke-width':1.5,class:'atlas-star'}),make('text',{x,y:y+.6,'text-anchor':'middle','dominant-baseline':'middle',fill:'#fff','font-size':10,'pointer-events':'none'},'★')];
function arc(start,end,r){return 'M '+xy(start,r).join(' ')+' A '+r+' '+r+' 0 0 1 '+xy(end,r).join(' ')}
export function renderKnowledgeAtlas(container,mode='all',zoom=1){
 const svg=make('svg',{viewBox:'0 0 920 630',class:'atlas-knowledge-svg'+(mode==='mobile'?' atlas-mobile-mode':''),role:'img','aria-label':mode==='mobile'?'中国移动布局知识图谱':'AI安全治理全景知识图谱'});
 const defs=make('defs');const gradient=make('radialGradient',{id:'atlas-hub-grad',cx:'35%',cy:'30%',r:'70%'});
 for(const [offset,color] of [['0%','#1E40AF'],['55%','#0B2447'],['100%','#041024']])gradient.append(make('stop',{offset,'stop-color':color}));
 defs.append(gradient);svg.append(defs);
 viewport=make('g',{class:'atlas-knowledge-viewport'});svg.append(viewport);
 const rings=make('g',{class:'atlas-guide-rings','aria-hidden':'true'});
 for(const [r,dash] of [[127,'3 4'],[220,'none'],[258,'6 8']])rings.append(make('circle',{cx:CX,cy:CY,r,fill:'none',stroke:'#93C5FD','stroke-width':.9,'stroke-opacity':.38,'stroke-dasharray':dash}));
 viewport.append(rings);
 const total=DIMENSIONS.reduce((n,d)=>n+d.atlasNodes.length,0),span=Math.PI*2/DIMENSIONS.length;
 const sectors=DIMENSIONS.map((d,i)=>({d,i,angle:-Math.PI/2+i*span}));
 const lineLayer=make('g',{class:'atlas-line-layer','aria-hidden':'true'}),subLayer=make('g'),dimLayer=make('g');viewport.append(lineLayer,subLayer,dimLayer);
 for(const {d,i,angle} of sectors){
   const c=colors[i%colors.length],p=xy(angle,127),count=mobileCount(d),hit=count>0;
   const start=angle-span*.44,end=angle+span*.44;
   lineLayer.append(make('path',{d:arc(start,end,242),fill:'none',stroke:c,'stroke-width':5,'stroke-linecap':'round','stroke-opacity':.18,'data-dimension':d.id,class:'atlas-arc'+(hit?' has-mobile':'')}));
   if(d.velocity>0)lineLayer.append(make('path',{d:arc(start,start+(end-start)*Math.min(1,d.velocity/100),251),fill:'none',stroke:c,'stroke-width':2.5,'stroke-linecap':'round','stroke-opacity':.8,'data-dimension':d.id,class:'atlas-arc'+(hit?' has-mobile':'')}));
   lineLayer.append(make('line',{x1:CX,y1:CY,x2:p[0],y2:p[1],stroke:c,'stroke-width':1.35,'stroke-opacity':.48,'stroke-dasharray':'3 3','data-dimension':d.id,class:'atlas-link'+(hit?' has-mobile':'')}));
   for(const [j,n] of d.atlasNodes.entries()){
     const a=angle+(j-(d.atlasNodes.length-1)/2)*(span*.82/Math.max(1,d.atlasNodes.length)),q=xy(a,220),label=xy(a,233),left=Math.cos(a)<0,deg=a*180/Math.PI+(left?180:0),marked=mobileCount(d,n)>0;
     lineLayer.append(make('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:marked?'#D97706':c,'stroke-width':marked?1.5:1,'stroke-opacity':.34,'data-dimension':d.id,class:'atlas-link'+(marked?' has-mobile':'')}));
     const g=make('g',{class:'atlas-node atlas-sub'+(marked?' has-mobile':''),'data-dimension':d.id,'data-node':n.id,'data-mobile':marked?'true':'false'});
     g.append(make('title',{},n.category+' · '+(marked?mobileCount(d,n)+' 项中国移动布局':'暂无已收录布局')));
     g.append(make('circle',{cx:q[0],cy:q[1],r:10,fill:'transparent',class:'atlas-node-hit','aria-hidden':'true'}));
     g.append(make('circle',{cx:q[0],cy:q[1],r:marked?5.2:4.2,stroke:marked?'#D97706':c,fill:'#fff','stroke-width':marked?2.2:1.6}));
     g.append(make('text',{x:label[0],y:label[1],transform:'rotate('+deg+' '+label.join(' ')+')','text-anchor':left?'end':'start','dominant-baseline':'middle',class:'atlas-sub-label',fill:marked?'#92400E':'#334155'},n.label));
     interactive(g,n.category+(marked?'（中国移动布局）':''),()=>window.openDrawer(d.id,mode==='mobile'?'ours':'industry',n.category));subLayer.append(g);
   }
   const g=make('g',{class:'atlas-node atlas-dimension'+(hit?' has-mobile':''),'data-dimension':d.id,'data-mobile':hit?'true':'false'});
   g.append(make('title',{},d.name+' · '+d.count+' 条产业记录 · '+count+' 项中国移动布局'));
   if(hit)g.append(make('circle',{cx:p[0],cy:p[1],r:27,fill:'none',stroke:'#F59E0B','stroke-width':2.2,'stroke-dasharray':'4 3',opacity:.95,class:'atlas-dim-ring'}));
   g.append(make('circle',{cx:p[0],cy:p[1],r:22,fill:c,stroke:'#fff','stroke-width':3,class:'atlas-dim-disc'}));
   g.append(make('text',{x:p[0],y:p[1]+.5,'text-anchor':'middle','dominant-baseline':'middle',class:'atlas-dim-count'},mode==='mobile'?count:d.count));
   if(hit)g.append(...star(p[0]+17,p[1]-17));
   const ly=p[1]+(p[1]<CY?-35:36),w=Math.max(86,d.name.length*13+22);
   g.append(make('rect',{x:p[0]-w/2,y:ly-12,width:w,height:24,rx:12,fill:'#fffffff2',stroke:'#DCE6F5','stroke-width':1,class:'atlas-dim-pill'}));
   g.append(make('text',{x:p[0],y:ly+.4,'text-anchor':'middle','dominant-baseline':'middle',class:'atlas-dim-label'},d.name));
   interactive(g,d.name+(hit?'（中国移动布局）':''),()=>window.openDrawer(d.id,mode==='mobile'?'ours':'industry'));dimLayer.append(g);
 }
 const hub=make('g',{class:'atlas-center'});
 if(mode==='mobile')hub.append(make('title',{},'中心总数按唯一成果去重；同一成果可关联多个专题。'));
 hub.append(make('circle',{cx:CX,cy:CY,r:70,fill:'#1D5BFF14',stroke:'#7DD3FC','stroke-width':1,'stroke-opacity':.55}));
 hub.append(make('circle',{cx:CX,cy:CY,r:62,fill:'url(#atlas-hub-grad)',stroke:'#7DD3FC','stroke-width':2,'stroke-opacity':.9}));
 const mobile=new Set(DIMENSIONS.flatMap(d=>d.operatorItems.filter(x=>x.operator==='mobile').map(x=>x.assetId||x.id))).size,covered=DIMENSIONS.filter(d=>mobileCount(d)).length;
 hub.append(make('text',{x:CX,y:CY-15,'text-anchor':'middle',class:'atlas-center-title'},mode==='mobile'?'中国移动布局':'AI安全治理'));
 hub.append(make('text',{x:CX,y:CY+8,'text-anchor':'middle',class:'atlas-center-stat'},mode==='mobile'?mobile+' 项布局':DIMENSIONS.reduce((n,d)=>n+d.count,0)+' 项资产'));
 hub.append(make('text',{x:CX,y:CY+28,'text-anchor':'middle',class:'atlas-center-count'},mode==='mobile'?'已收录 '+covered+' 个治理维度':'7大维度 · '+total+'个细分方向'));
 viewport.append(hub);
 for(const n of viewport.querySelectorAll('.atlas-node')){
   const highlight=()=>{svg.classList.add('atlas-sector-focus');for(const e of viewport.querySelectorAll('[data-dimension]'))e.classList.toggle('sector-active',e.dataset.dimension===n.dataset.dimension)};
   const reset=()=>{svg.classList.remove('atlas-sector-focus');for(const e of viewport.querySelectorAll('.sector-active'))e.classList.remove('sector-active')};
   n.addEventListener('mouseenter',highlight);n.addEventListener('mouseleave',reset);n.addEventListener('focus',highlight);n.addEventListener('blur',reset);
 }
 container.replaceChildren(svg);applyKnowledgeZoom(zoom);
}
