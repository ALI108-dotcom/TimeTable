'use strict';
// Dependency-free chart renderers (return HTML/SVG strings)
const Charts={
  bars(data,target){
    const max=Math.max(target||0,...data.map(d=>d.v),.5)*1.15;
    return `<div class="bars"><div class="plot">${target?`<div class="tline" style="bottom:${target/max*100}%"><span>Goal ${target}h</span></div>`:''}${data.map(d=>`<div class="bc" title="${d.l}: ${d.v.toFixed(1)}h"><em>${d.v?d.v.toFixed(1):''}</em><i style="height:${d.v/max*100}%"></i><small>${d.l}</small></div>`).join('')}</div></div>`;
  },
  donut(items){
    const tot=items.reduce((a,i)=>a+i.v,0),r=54,c=2*Math.PI*r;let o=0;
    return `<svg viewBox="0 0 140 140" class="donut"><circle cx="70" cy="70" r="${r}" fill="none" stroke="#1c2130" stroke-width="16"/>${items.map(i=>{const l=tot?i.v/tot*c:0,x=`<circle cx="70" cy="70" r="${r}" fill="none" stroke="${i.c}" stroke-width="16" stroke-dasharray="${l} ${c-l}" stroke-dashoffset="${-o}" transform="rotate(-90 70 70)"><title>${i.l}: ${i.v.toFixed(1)}h</title></circle>`;o+=l;return x}).join('')}<text x="70" y="70" text-anchor="middle" class="dv">${tot.toFixed(0)}h</text><text x="70" y="86" text-anchor="middle" class="dl">studied</text></svg>`;
  },
  ring:p=>`<svg class="ring" viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" class="rt"/><circle cx="30" cy="30" r="24" class="rv" stroke-dasharray="${p*1.508} 151" transform="rotate(-90 30 30)"/><text x="30" y="34" text-anchor="middle">${p}%</text></svg>`,
  heat(weeks){
    const dow=(new Date().getDay()+6)%7,start=shift(today(),-(7*(weeks-1)+dow));let h='';
    for(let i=0;i<weeks*7;i++){const d=shift(start,i);if(d>today()){h+='<i style="visibility:hidden"></i>';continue}
      const m=minOn(d),l=!m?'':m<45?'l1':m<90?'l2':m<150?'l3':'l4';
      h+=`<i class="${l} ${d===today()?'td':''}" title="${d}: ${fmtH(m)}"></i>`}
    return `<div class="heat">${h}</div>`;
  }
};
