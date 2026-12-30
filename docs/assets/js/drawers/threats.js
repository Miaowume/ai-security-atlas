import {record,pill,value,datum} from './shared.js';
export default i=>record(i,{kind:'threat-card',badges:[pill(value(i,'severity')||i.priority,'gold'),pill(value(i,'cveId'),'muted'),pill(i.subCategory)],extra:datum('受影响范围',value(i,'affected'),'muted'),footer:'风险研判与修复建议'});
