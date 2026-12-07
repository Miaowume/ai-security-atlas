import {card} from './shared.js';
export default i=>card(i,i.meta?.affiliation?'发表机构':'作者/机构',i.meta?.affiliation?'affiliation':'authors');
