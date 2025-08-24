import React, { useMemo, useState, useEffect } from 'react';
import './styles.css';

const EXS = ["引体","卧推","俯卧撑","深蹲","跑步","提缩耸","拉背","二头","三头","卷腹","仰卧起","侧卧桥","立侧腹","握力"];

const fmt = (d)=> d.toISOString().slice(0,10);
const todayKey = ()=> fmt(new Date());
const parseDate = (s)=> new Date(s+"T00:00:00");

function loadData(){
  try{ return JSON.parse(localStorage.getItem('yrkeepfit.v1')) ?? {days:{}} }catch{ return {days:{}} }
}
function saveData(data){ localStorage.setItem('yrkeepfit.v1', JSON.stringify(data)); }

export default function App(){
  const [db,setDb] = useState(loadData);
  const [activeDate,setActiveDate] = useState(todayKey()); // YYYY-MM-DD

  useEffect(()=> saveData(db), [db]);

  const dayList = db.days[activeDate] ?? []; // array of exercise names for active date

  // toggle mark for active date
  function toggle(ex){
    const set = new Set(dayList);
    if(set.has(ex)) set.delete(ex); else set.add(ex);
    const upd = {...db, days: {...db.days, [activeDate]: Array.from(set)} };
    setDb(upd);
  }

  function clearToday(){
    const upd = {...db, days: {...db.days, [activeDate]: []} };
    setDb(upd);
  }

  // rolling 14-day counters (inclusive of activeDate; window ends at activeDate)
  const rolling14 = useMemo(()=>{
    const end = parseDate(activeDate);
    const start = new Date(end); start.setDate(start.getDate()-13);
    const counts = Object.fromEntries(EXS.map(e=>[e,0]));
    for(let i=0;i<14;i++){
      const d = new Date(start); d.setDate(start.getDate()+i);
      const key = fmt(d);
      const arr = db.days[key] ?? [];
      for(const ex of arr){
        if(counts[ex]!==undefined) counts[ex]++;
      }
    }
    return counts;
  }, [db, activeDate]);

  // lifetime totals (sum across all days)
  const totals = useMemo(()=>{
    const c = Object.fromEntries(EXS.map(e=>[e,0]));
    for(const key of Object.keys(db.days)){
      for(const ex of (db.days[key] ?? [])){
        if(c[ex]!==undefined) c[ex]++;
      }
    }
    return c;
  }, [db]);

  const completedCount = dayList.length;

  // helpers
  function exportJson(){
    const blob = new Blob([JSON.stringify(db,null,2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'YRkeepfit-backup.json'; a.click();
    URL.revokeObjectURL(url);
  }
  function importJson(e){
    const file = e.target.files?.[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = ()=>{
      try{
        const obj = JSON.parse(reader.result);
        if(obj && typeof obj==='object' && obj.days){
          setDb({days: obj.days});
          alert('导入成功');
        } else {
          alert('文件格式不正确');
        }
      }catch{ alert('解析失败'); }
    };
    reader.readAsText(file);
    e.target.value = '';
  }
  function resetAll(){
    if(confirm('确认清空所有历史数据？不可恢复')){
      setDb({days:{}});
    }
  }

  return (
    <div className="app">
      <div className="header">
        <div>
          <div className="h1">YRkeepfit</div>
          <div className="sub">每天打卡 · 两周每项 1–2 次目标 · iPhone 可添加到主屏</div>
        </div>
        <div className="bar">
          <span className="tag">{activeDate}</span>
          <input
            type="date"
            value={activeDate}
            onChange={e=>setActiveDate(e.target.value)}
            style={{padding:'6px 8px', borderRadius:8, border:'1px solid #e5e7eb'}}
          />
        </div>
      </div>

      <div className="kpi">
        <div className="kpill"><span className="kpih">今日完成</span> {completedCount} / {EXS.length}</div>
        <div className="kpill"><span className="kpih">两周目标</span> 每项 ≥1 次（建议 ≥2 次）</div>
      </div>

      <div className="grid">
        {EXS.map(ex=>{
          const doneToday = dayList.includes(ex);
          const c14 = rolling14[ex]||0;
          const tot = totals[ex]||0;
          const status = doneToday ? 'done':'todo';
          const tip14 = c14>=2 ? '14天≥2 ✅' : c14>=1 ? '14天≥1 ✅' : '14天未达标';
          return (
            <div key={ex} className={`card ${status}`} onClick={()=>toggle(ex)}>
              <div className="title">{ex}</div>
              <div className="meta">
                <span>今日：{doneToday ? '已完成' : '未完成'}</span>
                <span>14天：{c14}</span>
                <span>累计：{tot}</span>
                <span className="small">{tip14}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="btnrow">
        <button className="btn" onClick={clearToday}>清空当天</button>
        <label className="btn ghost" style={{cursor:'pointer'}}>
          导入备份
          <input type="file" accept="application/json" onChange={importJson} style={{display:'none'}}/>
        </label>
        <button className="btn ghost" onClick={exportJson}>导出备份</button>
        <button className="btn ghost" onClick={resetAll}>重置所有数据</button>
      </div>

      <div className="footer">
        说明：每个动作每天计 1 次。14 天统计窗口以所选日期为结束日，向前滚动 14 天。PWA 安装：Safari → 分享 → 添加到主屏。
      </div>
    </div>
  );
}
