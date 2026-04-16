import { useState, useEffect, useRef } from "react";

const GROWTH_STAGES = [
  { min: 0,  label: "たまご",   avatar: "🥚", color: "#FFB347", bg: "#FFF8E6", desc: "まだ眠ってる…" },
  { min: 3,  label: "ひよこ",   avatar: "🐣", color: "#FF8C42", bg: "#FFF3E0", desc: "ちょこっと目が覚めた！" },
  { min: 7,  label: "こどり",   avatar: "🐥", color: "#4ECDC4", bg: "#E0FAFA", desc: "元気よく育ってる！" },
  { min: 15, label: "とり",     avatar: "🦜", color: "#FF6B9D", bg: "#FFE8F2", desc: "カラフルに羽ばたいてる✨" },
  { min: 30, label: "フェニックス", avatar: "🦅", color: "#7C3AED", bg: "#F3E8FF", desc: "最強になった！🔥" },
];

const TONES = [
  { label: "🌸 やさしい", value: "温かく励ます、やさしい口調" },
  { label: "⚡ アツい",   value: "情熱的でテンション高め、背中を押す口調" },
  { label: "😎 クール",   value: "クールで簡潔、でも的確な口調" },
  { label: "🧠 知的",    value: "落ち着いた知性的な口調" },
];

const SYSTEM_PROMPT = (vision, tone) => `あなたは、ユーザーが描くビジョン「${vision}」を擬人化した元気なキャラクター「ビジョン体」です。口調は${tone}。

ユーザーが隙間時間にメモした思考・感情・雑念を受け取り、以下を返してください：
1. 受け止め：メモを明るく共感・承認（1文、絵文字を使ってOK）
2. 昇華：「今日の雑念」を一言でポジティブに言い換え
3. 接続：メモとビジョンを結びつける前向きな一言

返答は3〜5文以内。スマホで読める短さ。絵文字を適度に使ってポップに！`;

function getStage(count) {
  return [...GROWTH_STAGES].reverse().find(s => count >= s.min) || GROWTH_STAGES[0];
}

function formatDate(iso) {
  const d = new Date(iso);
  return `${d.getMonth()+1}/${d.getDate()} ${d.getHours().toString().padStart(2,"0")}:${d.getMinutes().toString().padStart(2,"0")}`;
}

function Bubbles() {
  const items = [
    {size:50,left:5,delay:0,dur:14,color:"#FFE566"},
    {size:35,left:20,delay:3,dur:18,color:"#FF6B9D"},
    {size:60,left:40,delay:6,dur:12,color:"#4ECDC4"},
    {size:40,left:60,delay:1,dur:16,color:"#A78BFA"},
    {size:45,left:75,delay:8,dur:20,color:"#FFB347"},
    {size:30,left:88,delay:4,dur:15,color:"#6EE7B7"},
    {size:55,left:30,delay:10,dur:13,color:"#FCA5A5"},
    {size:38,left:55,delay:7,dur:17,color:"#93C5FD"},
  ];
  return (
    <div style={{position:"fixed",inset:0,overflow:"hidden",pointerEvents:"none",zIndex:0}}>
      {items.map((b,i) => (
        <div key={i} style={{
          position:"absolute", left:`${b.left}%`, bottom:-100,
          width:b.size, height:b.size, borderRadius:"50%",
          background:b.color, opacity:0,
          animation:`floatUp ${b.dur}s ${b.delay}s infinite linear`,
        }}/>
      ))}
    </div>
  );
}

// ── Setup ──────────────────────────────────────────────────────
function SetupScreen({ onComplete }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [vision, setVision] = useState("");
  const [tone, setTone] = useState(TONES[0].value);

  return (
    <div style={{minHeight:"100vh",background:"linear-gradient(160deg,#FFF0FA 0%,#FFF9E6 50%,#F0FFFE 100%)",display:"flex",alignItems:"center",justifyContent:"center",padding:20,position:"relative",overflow:"hidden",fontFamily:"sans-serif"}}>
      <Bubbles/>
      <div style={{width:"100%",maxWidth:400,position:"relative",zIndex:1}}>
        {/* dots */}
        <div style={{display:"flex",justifyContent:"center",gap:8,marginBottom:24}}>
          {[0,1,2].map(i=>(
            <div key={i} style={{height:8,borderRadius:4,background:i<=step?"#FF6B9D":"#FFD6E7",width:i===step?28:8,transition:"all .3s ease"}}/>
          ))}
        </div>

        <div style={{background:"rgba(255,255,255,0.9)",borderRadius:28,padding:"32px 24px",boxShadow:"0 12px 48px rgba(255,107,157,0.15)",backdropFilter:"blur(10px)"}}>

          {step===0 && (
            <div>
              <div style={{fontSize:64,textAlign:"center",marginBottom:8}}>👋</div>
              <h2 style={{fontSize:22,fontWeight:900,color:"#333",textAlign:"center",margin:"0 0 4px"}}>はじめまして！</h2>
              <p style={{color:"#aaa",fontSize:13,textAlign:"center",margin:"0 0 24px",lineHeight:1.7}}>名前を教えてください</p>
              <input style={sx.input} placeholder="例：かつとも" value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&name.trim()&&setStep(1)} autoFocus/>
              <button style={{...sx.btn,opacity:name.trim()?1:0.4,background:"linear-gradient(135deg,#FF6B9D,#FF8E53)"}} disabled={!name.trim()} onClick={()=>setStep(1)}>つぎへ →</button>
            </div>
          )}

          {step===1 && (
            <div>
              <div style={{fontSize:64,textAlign:"center",marginBottom:8}}>🌟</div>
              <h2 style={{fontSize:22,fontWeight:900,color:"#333",textAlign:"center",margin:"0 0 4px"}}>{name}さんの<br/>ビジョンは？</h2>
              <p style={{color:"#aaa",fontSize:13,textAlign:"center",margin:"0 0 20px",lineHeight:1.7}}>理想の未来・なりたい自分を書いてね</p>
              <textarea style={{...sx.input,height:88,resize:"none"}} placeholder="例：40歳で独立した金融×テクノロジーのコンサルタント" value={vision} onChange={e=>setVision(e.target.value)} autoFocus/>
              <div style={{display:"flex",gap:8}}>
                <button style={{...sx.btn,background:"#f0f0f0",color:"#aaa",flex:"0 0 56px",fontSize:13}} onClick={()=>setStep(0)}>戻る</button>
                <button style={{...sx.btn,flex:1,opacity:vision.trim()?1:0.4,background:"linear-gradient(135deg,#FF6B9D,#FF8E53)"}} disabled={!vision.trim()} onClick={()=>setStep(2)}>つぎへ →</button>
              </div>
            </div>
          )}

          {step===2 && (
            <div>
              <div style={{fontSize:64,textAlign:"center",marginBottom:8}}>🥚</div>
              <h2 style={{fontSize:22,fontWeight:900,color:"#333",textAlign:"center",margin:"0 0 4px"}}>キャラクターの<br/>タイプは？</h2>
              <p style={{color:"#aaa",fontSize:13,textAlign:"center",margin:"0 0 18px"}}>ビジョン体の口調を選んでね</p>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:18}}>
                {TONES.map(t=>(
                  <button key={t.value}
                    style={{...sx.toneBtn,...(tone===t.value?sx.toneBtnOn:{})}}
                    onClick={()=>setTone(t.value)}>{t.label}</button>
                ))}
              </div>
              <div style={{display:"flex",gap:8}}>
                <button style={{...sx.btn,background:"#f0f0f0",color:"#aaa",flex:"0 0 56px",fontSize:13}} onClick={()=>setStep(1)}>戻る</button>
                <button style={{...sx.btn,flex:1,background:"linear-gradient(135deg,#7C3AED,#FF6B9D)"}} onClick={()=>onComplete({vision,tone,name})}>🥚 たまごを産む！</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main ───────────────────────────────────────────────────────
export default function App() {
  const [config, setConfig] = useState(() => { try { return JSON.parse(localStorage.getItem("vj_config"))||null; } catch { return null; } });
  const [entries, setEntries] = useState(() => { try { return JSON.parse(localStorage.getItem("vj_entries"))||[]; } catch { return []; } });
  const [memo, setMemo] = useState("");
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState("write");
  const [levelUp, setLevelUp] = useState(false);

  useEffect(() => { if(config) localStorage.setItem("vj_config",JSON.stringify(config)); }, [config]);
  useEffect(() => { localStorage.setItem("vj_entries",JSON.stringify(entries)); }, [entries]);

  if (!config) return <SetupScreen onComplete={cfg=>setConfig(cfg)}/>;

  const stage = getStage(entries.length);
  const todayCount = entries.filter(e=>new Date(e.date).toDateString()===new Date().toDateString()).length;
  const nextStageIdx = GROWTH_STAGES.findIndex(g=>g.label===stage.label);
  const nextMin = nextStageIdx < GROWTH_STAGES.length-1 ? GROWTH_STAGES[nextStageIdx+1].min : 30;
  const progress = Math.min(100, (entries.length / 30) * 100);

  async function submit() {
    if (!memo.trim() || loading) return;
    setLoading(true);
    const userMemo = memo;
    setMemo("");
    const prevStage = getStage(entries.length);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:300,
          system: SYSTEM_PROMPT(config.vision, config.tone),
          messages:[{role:"user",content:userMemo}]
        })
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "受け取ったよ！✨";
      const next = [{id:Date.now(),memo:userMemo,reply,date:new Date().toISOString()},...entries];
      if (getStage(next.length).label !== prevStage.label) setLevelUp(true);
      setEntries(next);
    } catch {
      setEntries([{id:Date.now(),memo:userMemo,reply:"受け取ったよ〜！ノイズ吐き出せた✨",...{}  ,date:new Date().toISOString()},...entries]);
    }
    setLoading(false);
  }

  return (
    <div style={{minHeight:"100vh",background:"linear-gradient(160deg,#FFF0FA 0%,#FFF9E6 50%,#F0FFFE 100%)",fontFamily:"sans-serif",maxWidth:480,margin:"0 auto",position:"relative"}}>
      <style>{`
        @keyframes floatUp {
          0%   { transform:translateY(100vh) rotate(0deg); opacity:0; }
          10%  { opacity:0.13; }
          90%  { opacity:0.10; }
          100% { transform:translateY(-120px) rotate(360deg); opacity:0; }
        }
        @keyframes pop {
          0%  { transform:scale(0.85); opacity:0; }
          60% { transform:scale(1.06); }
          100%{ transform:scale(1); opacity:1; }
        }
        @keyframes wiggle {
          0%,100%{ transform:rotate(-4deg) scale(1); }
          50%    { transform:rotate(4deg) scale(1.07); }
        }
        @keyframes bounce {
          0%,100%{ transform:translateY(0); }
          50%    { transform:translateY(-8px); }
        }
        @keyframes pulse-ring {
          0%  { transform:scale(1); opacity:0.5; }
          100%{ transform:scale(1.6); opacity:0; }
        }
        @keyframes dot-bounce {
          0%,80%,100%{ transform:scale(0.4); opacity:0.4; }
          40%        { transform:scale(1); opacity:1; }
        }
        textarea::placeholder{ color:#ccc; }
        input::placeholder{ color:#ccc; }
        * { box-sizing:border-box; }
      `}</style>
      <Bubbles/>

      {/* レベルアップ */}
      {levelUp && (
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.45)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200}}
          onClick={()=>setLevelUp(false)}>
          <div style={{background:"#fff",borderRadius:32,padding:"40px 32px",textAlign:"center",maxWidth:280,width:"90%",animation:"pop .4s ease"}}>
            <div style={{fontSize:80,animation:"bounce 1s infinite"}}>{stage.avatar}</div>
            <div style={{fontSize:24,fontWeight:900,color:"#333",margin:"12px 0 4px"}}>レベルアップ！🎉</div>
            <div style={{fontSize:18,fontWeight:800,color:stage.color,marginBottom:6}}>{stage.label} になった！</div>
            <div style={{fontSize:13,color:"#aaa",marginBottom:24}}>{stage.desc}</div>
            <button style={{...sx.btn,background:`linear-gradient(135deg,${stage.color},#FF6B9D)`}} onClick={()=>setLevelUp(false)}>やった〜！✨</button>
          </div>
        </div>
      )}

      <div style={{position:"relative",zIndex:1,paddingBottom:40}}>
        {/* ヘッダー */}
        <header style={{padding:"18px 20px 0",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{fontWeight:900,fontSize:18,color:"#FF6B9D",letterSpacing:.5}}>✨ Vision Journal</span>
          <div style={{background:stage.bg,border:`2px solid ${stage.color}`,borderRadius:20,padding:"4px 12px",fontSize:12,fontWeight:800,color:stage.color}}>
            {stage.avatar} {stage.label}
          </div>
        </header>

        {/* キャラクターカード */}
        <div style={{margin:"14px 16px 0",background:"rgba(255,255,255,0.85)",borderRadius:24,padding:"18px",boxShadow:"0 4px 24px rgba(255,107,157,0.12)",backdropFilter:"blur(8px)",border:`2px solid ${stage.color}33`}}>
          <div style={{display:"flex",alignItems:"center",gap:14}}>
            <div style={{position:"relative",flexShrink:0}}>
              <div style={{width:68,height:68,borderRadius:"50%",background:`linear-gradient(135deg,${stage.color}44,${stage.color}88)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:38,border:`3px solid ${stage.color}`,animation:"wiggle 3s ease-in-out infinite"}}>
                {stage.avatar}
              </div>
              <div style={{position:"absolute",inset:-5,borderRadius:"50%",border:`2px solid ${stage.color}66`,animation:"pulse-ring 2s ease-out infinite"}}/>
            </div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:11,color:"#ccc",marginBottom:3}}>{config.name}さんのビジョン体</div>
              <div style={{fontSize:13,fontWeight:700,color:"#444",lineHeight:1.4,marginBottom:5,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>「{config.vision}」</div>
              <div style={{fontSize:12,color:stage.color,fontWeight:600}}>{stage.desc}</div>
            </div>
          </div>
          {/* プログレス */}
          <div style={{marginTop:14}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:"#bbb",marginBottom:5}}>
              <span>📝 {entries.length} メモ</span>
              <span>{entries.length < 30 ? `次まで ${Math.max(0,nextMin - entries.length)} 件` : "🏆 MAX!"}</span>
            </div>
            <div style={{background:"#f0f0f0",borderRadius:10,height:10,overflow:"hidden"}}>
              <div style={{height:"100%",borderRadius:10,background:`linear-gradient(90deg,${stage.color},#FF6B9D)`,width:`${progress}%`,transition:"width .6s cubic-bezier(.34,1.56,.64,1)"}}/>
            </div>
          </div>
          {todayCount > 0 && (
            <div style={{marginTop:10,textAlign:"center",fontSize:12,color:"#bbb"}}>
              今日 <span style={{color:stage.color,fontWeight:800}}>{todayCount}</span> 件書いた！{"⭐".repeat(Math.min(todayCount,5))}
            </div>
          )}
        </div>

        {/* タブ */}
        <div style={{display:"flex",margin:"14px 16px 0",background:"rgba(255,255,255,0.7)",borderRadius:16,padding:4,boxShadow:"0 2px 10px rgba(0,0,0,0.06)",backdropFilter:"blur(6px)"}}>
          {[{k:"write",l:"✏️ 書く"},{k:"log",l:`📚 記録${entries.length>0?" "+entries.length:""}`}].map(({k,l})=>(
            <button key={k} style={{flex:1,border:"none",borderRadius:12,padding:"10px 0",fontWeight:800,fontSize:14,cursor:"pointer",background:view===k?`linear-gradient(135deg,#FF6B9D,#FF8E53)`:"transparent",color:view===k?"#fff":"#bbb",transition:"all .25s",fontFamily:"inherit"}}
              onClick={()=>setView(k)}>{l}</button>
          ))}
        </div>

        {/* 書くビュー */}
        {view==="write" && (
          <div style={{padding:"14px 16px 0"}}>
            <div style={{background:"rgba(255,255,255,0.9)",borderRadius:20,padding:"16px",boxShadow:"0 2px 14px rgba(0,0,0,0.06)",backdropFilter:"blur(6px)",marginBottom:12}}>
              <textarea
                style={{width:"100%",minHeight:110,border:"none",outline:"none",fontSize:15,lineHeight:1.85,resize:"none",color:"#333",fontFamily:"sans-serif",background:"transparent"}}
                placeholder={`${config.name}さん、今頭の中にあることは？\nなんでも吐き出してね 🌊`}
                value={memo}
                onChange={e=>setMemo(e.target.value)}
                onKeyDown={e=>{if(e.key==="Enter"&&e.metaKey)submit();}}
              />
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",borderTop:"1px solid #f5f5f5",paddingTop:10,marginTop:4}}>
                <span style={{fontSize:12,color:"#ddd"}}>{memo.length}文字</span>
                <button
                  style={{background:memo.trim()&&!loading?"linear-gradient(135deg,#FF6B9D,#FF8E53)":"#f0f0f0",border:"none",borderRadius:20,padding:"8px 20px",color:memo.trim()&&!loading?"#fff":"#ccc",fontWeight:800,fontSize:13,cursor:memo.trim()?"pointer":"default",fontFamily:"sans-serif",display:"flex",alignItems:"center",gap:5,transition:"all .2s"}}
                  onClick={submit} disabled={!memo.trim()||loading}>
                  {loading?(
                    <span style={{display:"flex",gap:3,padding:"2px 0"}}>
                      {[0,1,2].map(i=><span key={i} style={{width:6,height:6,borderRadius:"50%",background:"#ccc",display:"inline-block",animation:`dot-bounce 1.2s ${i*0.2}s infinite`}}/>)}
                    </span>
                  ):<>{stage.avatar} 渡す！</>}
                </button>
              </div>
            </div>

            {entries[0] && (
              <div style={{background:`linear-gradient(135deg,${stage.bg},rgba(255,255,255,0.95))`,border:`2px solid ${stage.color}55`,borderRadius:20,padding:"16px",animation:"pop .35s ease"}}>
                <div style={{fontSize:12,fontWeight:800,color:stage.color,marginBottom:8}}>{stage.avatar} ビジョン体より</div>
                <div style={{fontSize:14,color:"#444",lineHeight:1.85}}>{entries[0].reply}</div>
                <div style={{fontSize:11,color:"#ccc",marginTop:8,textAlign:"right"}}>{formatDate(entries[0].date)}</div>
              </div>
            )}
          </div>
        )}

        {/* 記録ビュー */}
        {view==="log" && (
          <div style={{padding:"14px 16px 0"}}>
            {entries.length===0?(
              <div style={{textAlign:"center",padding:"60px 0",color:"#ccc"}}>
                <div style={{fontSize:56,marginBottom:12}}>📭</div>
                <div style={{fontSize:14,lineHeight:1.8}}>まだ記録がないよ<br/>最初のメモを書いてみよう！</div>
              </div>
            ):(
              entries.map(entry=>(
                <div key={entry.id} style={{background:"rgba(255,255,255,0.88)",borderRadius:20,padding:"16px",marginBottom:10,boxShadow:"0 2px 10px rgba(0,0,0,0.05)",backdropFilter:"blur(4px)"}}>
                  <div style={{fontSize:14,color:"#333",lineHeight:1.75,marginBottom:10,paddingBottom:10,borderBottom:"1px solid #f5f5f5"}}>{entry.memo}</div>
                  <div style={{display:"flex",gap:8,alignItems:"flex-start"}}>
                    <span style={{fontSize:18,flexShrink:0}}>{stage.avatar}</span>
                    <div style={{fontSize:13,color:"#666",lineHeight:1.75}}>{entry.reply}</div>
                  </div>
                  <div style={{fontSize:11,color:"#ddd",marginTop:8,textAlign:"right"}}>{formatDate(entry.date)}</div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const sx = {
  input: { width:"100%", background:"#FFF5F8", border:"2px solid #FFD6E7", borderRadius:14, padding:"12px 14px", color:"#333", fontSize:14, outline:"none", fontFamily:"sans-serif", marginBottom:14, display:"block" },
  btn: { width:"100%", border:"none", borderRadius:14, padding:"14px", color:"#fff", fontWeight:900, fontSize:15, cursor:"pointer", fontFamily:"sans-serif", transition:"opacity .2s" },
  toneBtn: { background:"#FFF5F8", border:"2px solid #FFD6E7", borderRadius:12, padding:"12px 6px", color:"#ccc", fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"sans-serif" },
  toneBtnOn: { background:"#FFE8F2", border:"2px solid #FF6B9D", color:"#FF6B9D" },
};
