import {record,pill,value,datum} from './shared.js';
export default i=>record(i,{kind:'tool-card',badges:[pill(i.source,'navy'),pill(i.subCategory),pill(value(i,'stars')?'★ '+value(i,'stars'):'','gold'),pill(value(i,'version')) ,pill(value(i,'license'),'muted')],extra:datum('适用场景',value(i,'scenarios'),'blue'),footer:'技术特性与仓库'});
