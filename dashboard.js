(function(root,factory){if(typeof module==='object')module.exports=factory();else root.Dashboard=factory()})(globalThis,()=>{
 'use strict';
 const pct=n=>(Number(n)||0).toFixed(1)+'%';
 const date=x=>x?new Date(x).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai'}):'暂无使用';
 function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
 function renderBars(box,devices,selectedId,onSelect){
  box.replaceChildren();
  if(!devices.length){box.append(el('p','当前统计范围内还没有设备数据。','empty'));return}
  const max=Math.max(1,...devices.map(d=>d.total));
  for(const d of devices){
   const row=el('div','','dash-bar-row'+(d.id===selectedId?' selected':''));
   row.tabIndex=0;row.setAttribute('role','button');
   row.setAttribute('aria-label',d.name+'，执行'+d.total+'次，成功'+d.success+'次，失败'+d.error+'次，成功率'+pct(d.successRate)+'，失败率'+pct(d.failureRate));
   const label=el('div','','dash-bar-label');
   label.append(el('span',d.name,'dash-bar-name'),el('span',d.revoked?'已撤销':d.enabled?'记录开启':'记录暂停','badge'+(d.enabled&&!d.revoked?'':' paused')));
   const track=el('div','','dash-bar-track');
   const bar=el('div','','dash-bar');
   const fail=el('div','','dash-bar-fail');
   bar.style.width=(d.total?Math.max(2,(d.total/max)*100):0)+'%';
   fail.style.width=d.total?(d.error/d.total*100)+'%':'0%';
   bar.append(fail);track.append(bar);
   const meta=el('div','','dash-bar-meta');
   meta.append(el('b','执行 '+d.total+' 次'),el('span','成功 '+d.success),el('span','失败 '+d.error,'dash-fail'+(d.error?' has-error':'')),el('span','成功率 '+pct(d.successRate)),el('span','失败率 '+pct(d.failureRate),'dash-fail'+(d.error?' has-error':'')));
   row.append(label,track,meta);
   const pick=()=>onSelect(d.id===selectedId?'':d.id);
   row.onclick=pick;row.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}};
   box.append(row);
  }
 }
 function renderTable(box,devices,selectedId,onSelect){
  box.replaceChildren();
  for(const d of devices){
   const tr=el('tr',undefined,d.id===selectedId?'selected':'');
   const name=el('td',d.name);name.append(el('small',d.revoked?'已撤销':d.enabled?'记录已开启':'记录已暂停'));
   const count=el('td',String(d.total));count.append(el('small','活跃 '+d.activeDays+' 天'));
   const success=el('td',String(d.success));
   const error=el('td',String(d.error),'dash-fail'+(d.error?' has-error':''));
   const rate=el('td'),track=el('div',undefined,'dash-mini-track'),fill=el('div',undefined,'dash-mini-fill');
   fill.style.width=Math.min(100,Number(d.successRate)||0)+'%';
   track.append(fill);rate.append(el('span',pct(d.successRate)),track);
   const fail=el('td',pct(d.failureRate),'dash-fail'+(d.error?' has-error':''));
   const last=el('td',date(d.lastAt));
   tr.append(name,count,success,error,rate,fail,last);
   tr.onclick=()=>onSelect(d.id===selectedId?'':d.id);
   box.append(tr);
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
 return {pct,date,renderBars,renderTable,renderTrend};
});
