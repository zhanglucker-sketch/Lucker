(function(root,factory){if(typeof module==='object')module.exports=factory();else root.Dashboard=factory()})(globalThis,()=>{
 'use strict';
 const NS='http://www.w3.org/2000/svg';
 const pct=n=>(Number(n)||0).toFixed(1)+'%';
 const date=x=>x?new Date(x).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai'}):'暂无使用';
 function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
 function svgEl(tag,attrs){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n}
 function donut(success,error,size,center,sub){
  const total=success+error,sw=size>=100?12:9,r=(size-sw)/2,c=2*Math.PI*r,mid=size/2;
  const svg=svgEl('svg',{viewBox:'0 0 '+size+' '+size,class:'dash-donut',role:'img','aria-label':'成功 '+success+' 次，失败 '+error+' 次，成功率 '+pct(total?success/total*100:0)});
  svg.append(svgEl('circle',{cx:mid,cy:mid,r,fill:'none',stroke:total?'var(--red)':'var(--line)','stroke-width':sw}));
  if(total&&success>0)svg.append(svgEl('circle',{cx:mid,cy:mid,r,fill:'none',stroke:'var(--green)','stroke-width':sw,'stroke-dasharray':(c*success/total).toFixed(2)+' '+c.toFixed(2),transform:'rotate(-90 '+mid+' '+mid+')','stroke-linecap':'butt'}));
  const v=svgEl('text',{x:mid,y:mid+1,'text-anchor':'middle',class:'donut-value'});v.textContent=center;
  const s=svgEl('text',{x:mid,y:mid+16,'text-anchor':'middle',class:'donut-sub'});s.textContent=sub;
  svg.append(v,s);return svg;
 }
 function renderSummary(box,data){
  box.replaceChildren();
  const chart=el('div','','dash-summary-chart');
  chart.append(donut(data.success,data.error,116,pct(data.successRate),'成功率'));
  const info=el('div','','dash-summary-info'),title=el('h3','整体执行分布'),metrics=el('div','','dash-summary-metrics');
  for(const [label,value,cls] of [['执行次数',data.total+' 次',''],['成功次数',data.success+' 次',''],['失败次数',data.error+' 次','dash-fail'+(data.error?' has-error':'')],['成功率',pct(data.successRate),''],['失败率',pct(data.failureRate),'dash-fail'+(data.error?' has-error':'')]]){
   const m=el('div','','dash-summary-metric');m.append(el('small',label),el('b',value,cls));metrics.append(m);
  }
  const legend=el('div','','trend-legend');
  const ok=el('span'),bad=el('span');
  ok.append(el('i',undefined,'trend-swatch success'),'执行成功');
  bad.append(el('i',undefined,'trend-swatch error'),'执行失败');
  legend.append(ok,bad);
  info.append(title,metrics,legend);
  box.append(chart,info);
 }
 function renderCards(box,devices,selectedId,onSelect){
  box.replaceChildren();
  if(!devices.length){box.append(el('p','当前统计范围内还没有设备数据。','empty'));return}
  for(const d of devices){
   const card=el('article','','device-stat-card'+(d.id===selectedId?' selected':''));
   card.tabIndex=0;card.setAttribute('role','button');
   card.setAttribute('aria-label',d.name+'，执行 '+d.total+' 次，成功 '+d.success+' 次，失败 '+d.error+' 次，成功率 '+pct(d.successRate)+'，失败率 '+pct(d.failureRate));
   const head=el('div','','device-card-head');
   head.append(el('h3',d.name,'device-card-name'),el('span',d.revoked?'已撤销':d.enabled?'记录开启':'记录暂停','badge'+(d.enabled&&!d.revoked?'':' paused')));
   const body=el('div','','device-card-body'),chart=el('div','','device-card-chart');
   chart.append(donut(d.success,d.error,84,pct(d.successRate),'成功率'));
   const stats=el('div','','device-card-stats');
   for(const [label,value,cls] of [['执行次数',d.total+' 次',''],['成功',d.success+' 次',''],['失败',d.error+' 次','dash-fail'+(d.error?' has-error':'')],['成功率',pct(d.successRate),''],['失败率',pct(d.failureRate),'dash-fail'+(d.error?' has-error':'')]]){
    const row=el('div','','device-card-stat');row.append(el('small',label),el('b',value,cls));stats.append(row);
   }
   body.append(chart,stats);
   const foot=el('div','','device-card-foot');
   foot.append(el('small','活跃 '+d.activeDays+' 天'),el('small','最近使用：'+date(d.lastAt)));
   card.append(head,body,foot);
   const pick=()=>onSelect(d.id===selectedId?'':d.id);
   card.onclick=pick;card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}};
   box.append(card);
  }
 }
 function renderTrend(box,data,selectedId){
  box.replaceChildren();
  const rows=selectedId?(data.dailyByDevice?.[selectedId]||[]):(data.daily||[]);
  const max=Math.max(1,...rows.map(r=>r.total));
  if(!rows.length){box.append(el('p','该设备在所选范围内暂无每日记录。','empty'));return}
  const chart=el('div','','trend-chart');
  for(const r of rows){
   const col=el('div','','trend-col');
   const bar=el('div','','trend-bar');
   const fail=el('div','','trend-bar-fail');
   fail.style.height=r.total?(r.error/r.total*100)+'%':'0%';
   bar.style.height=(r.total?Math.max(4,(r.total/max)*100):0)+'%';
   bar.append(fail);
   const val=el('span',String(r.total),'trend-val');
   const day=el('span',r.day.slice(5),'trend-day');
   col.append(val,bar,day);
   col.title=r.day+'：执行 '+r.total+' 次，成功 '+r.success+' 次，失败 '+r.error+' 次，失败率 '+pct(r.failureRate);
   chart.append(col);
  }
  box.append(chart);
  const legend=el('div','','trend-legend');
  const ok=el('span'),bad=el('span');
  ok.append(el('i',undefined,'trend-swatch success'),'执行成功次数');
  bad.append(el('i',undefined,'trend-swatch error'),'执行失败次数（红色部分）');
  legend.append(ok,bad);box.append(legend);
 }
 return {pct,date,renderSummary,renderCards,renderTrend};
});
