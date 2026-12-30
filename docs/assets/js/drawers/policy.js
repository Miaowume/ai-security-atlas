import {record,pill,datum} from './shared.js';
export default i=>{
 const p=i.policyInfo||{},status=p.sourceReview||'待核验';
 return record(i,{kind:'policy-card',badges:[pill(i.subCategory,'navy'),pill(p.countryOrRegion),pill(p.documentType),pill(p.legalStatus==='不适用'?'':p.legalStatus),pill(p.referenceOnly?'研究参考':''),pill(status==='已定位发布原文'?'':status)],extra:datum('发布机构',p.issuer==='未确认 / 不适用'?(p.subject?'相关主体：'+p.subject:'未确认 / 不适用'):p.issuer),footer:'政策详情与研判'});
};
