(function(root){
'use strict';
function analyzeText(text){
 if(typeof text!=='string'||!text.trim()||text.length>20000)throw new Error('TEXT_INVALID');
 const words=text.trim().split(/\s+/u);const cta=/(اطلب|احجز|اشترك|تواصل|تسوق|جرّب|جرب|سجل|اكتشف|buy|order|book|subscribe|contact|shop|try|register|discover)\b|(?:اطلب|احجز|اشترك|تواصل|تسوق|جرّب|جرب|سجل|اكتشف)/iu.test(text);
 const absolute=/(مضمون|بلا مخاطر|بدون مخاطر|الأفضل|الافضل|guaranteed|risk.free|best|100\s*%)/iu.test(text);
 const urgency=/(اليوم فقط|فرصة أخيرة|فرصة اخيرة|لفترة محدودة|today only|last chance|limited time)/iu.test(text);
 return {method:'deterministic-text-check-v1',wordCount:words.length,characterCount:[...text].length,hasCallToAction:cta,hasNumber:/[0-9٠-٩]/u.test(text),hasAbsoluteClaim:absolute,hasUrgency:urgency,sentenceCount:text.split(/[.!؟?\n]+/u).filter(s=>s.trim()).length,checks:[{key:'cta',pass:cta},{key:'claim',pass:!absolute},{key:'length',pass:words.length<=80}],limitations:'Rule-based editorial checks; no sentiment model, attention prediction or conversion forecast.'};
}
function economics(v){
 for(const k of ['spend','impressions','clicks','conversions','revenue'])if(!Number.isFinite(v[k])||v[k]<0)throw new Error('METRIC_INVALID');
 if(!Number.isInteger(v.impressions)||!Number.isInteger(v.clicks)||!Number.isInteger(v.conversions)||v.clicks>v.impressions||v.conversions>v.clicks)throw new Error('FUNNEL_INVALID');
 const ratio=(n,d,m=1)=>d>0?n/d*m:null;
 return {clickThroughRate:ratio(v.clicks,v.impressions,100),conversionRate:ratio(v.conversions,v.clicks,100),costPerClick:ratio(v.spend,v.clicks),costPerAcquisition:ratio(v.spend,v.conversions),returnOnAdSpend:ratio(v.revenue,v.spend),revenueLessAdSpend:v.revenue-v.spend,advertisingReturnPercent:ratio(v.revenue-v.spend,v.spend,100)};
}
function allocate(rows,budget){
 if(!Number.isFinite(budget)||budget<=0||rows.length<1)throw new Error('BUDGET_INVALID');
 const weighted=rows.map(r=>{economics(r);return {...r,weight:r.spend>0?r.revenue/r.spend:0};});
 const total=weighted.reduce((s,r)=>s+r.weight,0);if(total===0)throw new Error('NO_EVIDENCE');
 const cents=Math.round(budget*100);let used=0;
 return weighted.map((r,i)=>{const amount=i===weighted.length-1?cents-used:Math.floor(cents*r.weight/total);used+=amount;return {name:r.name,allocation:amount/100,weight:r.weight};});
}
const api={analyzeText,economics,allocate};if(typeof module!=='undefined')module.exports=api;else root.AdEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this);
