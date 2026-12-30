import {record,pill,value,datum} from './shared.js';
export default i=>record(i,{kind:'solution-card',badges:[pill(i.source,'navy'),pill(i.subCategory),pill(value(i,'maturity'),'muted')],extra:datum('赛道定位',value(i,'track')||i.subCategory,'blue'),footer:'架构与适用边界'});
