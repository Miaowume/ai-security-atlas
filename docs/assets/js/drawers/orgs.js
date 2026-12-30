import {record,pill,value,datum} from './shared.js';
export default i=>record(i,{kind:'org-card',dateTile:true,badges:[pill(value(i,'activityType')||i.subCategory),pill(i.source,'muted')],extra:datum('活动时间',value(i,'eventDate'),'blue'),footer:'查看报告与活动详情'});
