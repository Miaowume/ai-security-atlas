import {record,pill,value,datum} from './shared.js';
export default i=>record(i,{kind:'paper-card',badges:[pill(i.subCategory,'navy'),pill(value(i,'venue')||i.source)],extra:datum('作者',value(i,'authors'))+'<div class="record-abstract">'+datum('核心贡献',value(i,'contribution'),'blue')+datum('关键结论',value(i,'evaluation'),'green')+'</div>',footer:'四段式 AI 精读'});
