import {record,pill,value} from './shared.js';
import {esc} from '../state.js';
export default i=>{
 const stage=value(i,'stage','status'),stages=['立项','起草 / 征询','报批公示','正式发布'];
 // A draft or negative statement is not a formal standard milestone.
 const s=String(stage);
 const idx=/未|非正式|个人提交|个人草案|Internet-Draft/i.test(s)?-1:/正式发布|已发布|现行|已批准/.test(s)?3:/报批|公示/.test(s)?2:/起草|征求意见|征询/.test(s)?1:/立项|计划下达/.test(s)?0:-1;
 const extra='<div class="standard-track"><div><span>标准推进阶段</span><b>'+esc(stage||'阶段待核实')+'</b></div><div class="standard-track-steps">'+stages.map((label,j)=>'<div class="'+(idx===j?'active':'')+'"><span></span><small>'+label+'</small></div>').join('')+'</div></div>';
 return record(i,{kind:'standard-card',badges:[pill(i.source,'navy'),pill(i.subCategory),pill(value(i,'standardId'),'muted')],extra,footer:'查看合规映射与研判'});
};
