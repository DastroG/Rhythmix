import { useState, useEffect, useRef } from "react";

const API = "http://localhost:3000/api";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --red: #ff4d4d;
    --red-dim: rgba(255,77,77,0.08);
    --red-border: rgba(255,77,77,0.25);
    --bg: #080808;
    --surface: #0f0f0f;
    --surface2: #131313;
    --border: #1a1a1a;
    --border2: #222;
    --text: #e0e0e0;
    --text2: #888;
    --text3: #444;
    --sidebar-w: 220px;
    --player-h: 70px;
  }

  html, body { height: 100%; }

  .rx-wrap { min-height: 100vh; background: var(--bg); font-family: 'DM Sans', sans-serif; color: var(--text); display: flex; overflow: hidden; }

  @keyframes fadeUp   { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn   { from { opacity:0; } to { opacity:1; } }
  @keyframes spin     { to { transform:rotate(360deg); } }
  @keyframes barDance { 0%,100%{height:5px} 50%{height:14px} }
  @keyframes scaleIn  { from{transform:scale(.94);opacity:0} to{transform:scale(1);opacity:1} }
  @keyframes slideRight { from{transform:translateX(-8px);opacity:0} to{transform:translateX(0);opacity:1} }

  /* ── Sidebar ── */
  .rx-sidebar {
    width: var(--sidebar-w); min-width: var(--sidebar-w);
    background: var(--surface); border-right: 1px solid var(--border);
    display: flex; flex-direction: column;
    position: fixed; top: 0; left: 0; bottom: 0; z-index: 200;
    transition: transform .3s cubic-bezier(.22,1,.36,1);
  }
  .rx-sidebar.hidden { transform: translateX(-100%); }

  .rx-logo-wrap { padding: 1.5rem 1.5rem 1.25rem; border-bottom: 1px solid var(--border); }
  .rx-logo { font-family: 'Bebas Neue', sans-serif; font-size: 1.9rem; letter-spacing: .1em; color: #fff; line-height: 1; }
  .rx-logo span { color: var(--red); }
  .rx-logo-sub { font-size: 10px; color: var(--text3); letter-spacing: .14em; text-transform: uppercase; margin-top: 2px; }

  .rx-nav { flex: 1; display: flex; flex-direction: column; gap: 2px; padding: 1rem .75rem; overflow-y: auto; }
  .rx-nav-section { font-size: 10px; letter-spacing: .14em; text-transform: uppercase; color: var(--text3); padding: .6rem .75rem .3rem; margin-top: .5rem; }

  .rx-nav-btn {
    display: flex; align-items: center; gap: 10px;
    padding: .6rem .75rem; background: none; border: none; border-radius: 5px;
    font-family: 'DM Sans', sans-serif; font-size: 13px; color: var(--text3);
    cursor: pointer; transition: all .18s; text-align: left; letter-spacing: .02em; width: 100%;
    animation: slideRight .3s cubic-bezier(.22,1,.36,1) both;
  }
  .rx-nav-btn:hover  { background: var(--surface2); color: #aaa; transform: translateX(3px); }
  .rx-nav-btn.active { background: #181818; color: #fff; }
  .rx-nav-btn.active .rx-nav-icon { color: var(--red); }
  .rx-nav-icon { font-size: 15px; width: 18px; text-align: center; flex-shrink: 0; transition: color .18s; }

  .rx-user-info { padding: 1rem 1.5rem; border-top: 1px solid var(--border); }
  .rx-user-avatar { width: 32px; height: 32px; border-radius: 50%; background: var(--red-dim); border: 1px solid var(--red-border); display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 500; color: var(--red); margin-bottom: .6rem; }
  .rx-user-name { font-size: 13px; font-weight: 500; color: #ccc; }
  .rx-user-role { font-size: 10px; color: var(--text3); letter-spacing: .1em; text-transform: uppercase; margin-top: 1px; }
  .rx-logout-btn { width: 100%; margin-top: .75rem; padding: .45rem; background: none; border: 1px solid var(--border2); border-radius: 3px; font-family: 'DM Sans', sans-serif; font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--text3); cursor: pointer; transition: all .2s; }
  .rx-logout-btn:hover { border-color: var(--red); color: var(--red); }

  .rx-overlay { display: none; position: fixed; inset: 0; background: rgba(0,0,0,.7); z-index: 199; animation: fadeIn .2s ease; }
  .rx-overlay.show { display: block; }

  /* ── Main ── */
  .rx-main { flex: 1; display: flex; flex-direction: column; margin-left: var(--sidebar-w); min-height: 100vh; }

  .rx-topbar {
    position: sticky; top: 0; z-index: 100;
    padding: 1rem 2rem; border-bottom: 1px solid var(--border);
    display: flex; align-items: center; justify-content: space-between;
    background: rgba(8,8,8,.92); backdrop-filter: blur(12px);
  }
  .rx-topbar-left { display: flex; align-items: center; gap: 12px; }
  .rx-hamburger { display: none; background: none; border: none; color: var(--text2); cursor: pointer; font-size: 20px; padding: 2px 6px; transition: color .15s; }
  .rx-hamburger:hover { color: #fff; }
  .rx-page-title { font-family: 'Bebas Neue', sans-serif; font-size: 1.4rem; letter-spacing: .08em; color: #fff; }
  .rx-spinner { width: 16px; height: 16px; border: 2px solid var(--border2); border-top-color: var(--red); border-radius: 50%; animation: spin .7s linear infinite; }

  .rx-content { flex: 1; overflow-y: auto; padding: 1.75rem 2rem calc(var(--player-h) + 1.5rem); }

  /* ── Section label ── */
  .rx-section-label { font-size: 10px; letter-spacing: .15em; text-transform: uppercase; color: var(--text3); margin-bottom: 1rem; }

  /* ── Cards ── */
  .rx-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 1rem; margin-bottom: 2rem; }

  .rx-card {
    background: var(--surface); border: 1px solid var(--border); border-radius: 6px;
    padding: 1rem; cursor: pointer;
    transition: transform .22s cubic-bezier(.22,1,.36,1), border-color .2s, background .2s, box-shadow .22s;
    animation: fadeUp .4s cubic-bezier(.22,1,.36,1) both;
  }
  .rx-card:hover { background: var(--surface2); border-color: #2a2a2a; transform: translateY(-4px); box-shadow: 0 10px 28px rgba(0,0,0,.45); }
  .rx-card.selected { border-color: var(--red); background: var(--red-dim); }

  .rx-card-art {
    width: 100%; aspect-ratio: 1; background: #151515; border-radius: 4px;
    margin-bottom: .75rem; display: flex; align-items: center; justify-content: center;
    font-size: 2rem; border: 1px solid #1e1e1e;
    transition: border-color .2s;
  }
  .rx-card:hover .rx-card-art { border-color: var(--border2); }
  .rx-card-title { font-size: 13px; font-weight: 500; color: #ddd; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .rx-card-sub   { font-size: 11px; color: var(--text3); margin-top: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  /* ── Song list ── */
  .rx-song-list { display: flex; flex-direction: column; gap: 1px; }
  .rx-song-row {
    display: flex; align-items: center; gap: 12px;
    padding: .65rem .75rem; border-radius: 4px; cursor: pointer;
    transition: background .15s;
    animation: fadeUp .3s cubic-bezier(.22,1,.36,1) both;
  }
  .rx-song-row:hover   { background: #111; }
  .rx-song-row.playing { background: var(--red-dim); }
  .rx-song-num { width: 22px; font-size: 12px; color: var(--text3); text-align: center; flex-shrink: 0; }

  .rx-song-bars { display: flex; align-items: flex-end; gap: 2px; height: 14px; width: 22px; justify-content: center; }
  .rx-song-bars span { width: 3px; background: var(--red); border-radius: 2px; animation: barDance .85s ease-in-out infinite; }
  .rx-song-bars span:nth-child(2) { animation-delay: .2s; }
  .rx-song-bars span:nth-child(3) { animation-delay: .4s; }

  .rx-song-info { flex: 1; min-width: 0; }
  .rx-song-name { font-size: 13px; color: #ccc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: color .15s; }
  .rx-song-name.playing { color: var(--red); }
  .rx-song-artist { font-size: 11px; color: var(--text3); margin-top: 1px; }

  /* ── Forms ── */
  .rx-form-card { background: var(--surface); border: 1px solid var(--border); border-radius: 6px; padding: 1.5rem; max-width: 500px; animation: scaleIn .3s cubic-bezier(.22,1,.36,1); }
  .rx-form-heading { font-family: 'Bebas Neue', sans-serif; font-size: 1.3rem; letter-spacing: .08em; color: #fff; margin-bottom: 1.25rem; }
  .rx-field { display: flex; flex-direction: column; gap: .35rem; margin-bottom: 1rem; }
  .rx-label { font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--text3); }
  .rx-input { background: #0a0a0a; border: 1px solid #1e1e1e; border-radius: 4px; padding: .68rem .9rem; font-family: 'DM Sans', sans-serif; font-size: 14px; color: #ddd; outline: none; transition: border-color .2s, box-shadow .2s; width: 100%; }
  .rx-input:focus { border-color: var(--red); box-shadow: 0 0 0 3px rgba(255,77,77,.08); }
  .rx-input::placeholder { color: #2a2a2a; }

  .rx-file-zone { border: 1px dashed var(--border2); border-radius: 4px; padding: 2rem 1rem; text-align: center; cursor: pointer; transition: all .2s; background: #0a0a0a; }
  .rx-file-zone:hover  { border-color: #333; }
  .rx-file-zone.filled { border-color: var(--red); border-style: solid; background: var(--red-dim); }
  .rx-file-icon { font-size: 1.6rem; margin-bottom: .5rem; display: block; }
  .rx-file-text { font-size: 12px; color: var(--text3); }
  .rx-file-name { font-size: 12px; color: #ff9090; margin-top: 4px; }

  .rx-submit-btn { width: 100%; margin-top: .5rem; padding: .82rem; background: var(--red); border: none; border-radius: 4px; font-family: 'Bebas Neue', sans-serif; font-size: 1.05rem; letter-spacing: .12em; color: #fff; cursor: pointer; transition: background .2s, transform .1s, box-shadow .2s; }
  .rx-submit-btn:hover  { background: #e03c3c; box-shadow: 0 4px 18px rgba(255,77,77,.25); }
  .rx-submit-btn:active { transform: scale(.99); }
  .rx-submit-btn:disabled { background: #1e1010; color: #555; cursor: not-allowed; box-shadow: none; }

  .rx-tags { display: flex; flex-wrap: wrap; gap: 6px; padding: .5rem; background: #0a0a0a; border: 1px solid #1e1e1e; border-radius: 4px; min-height: 44px; cursor: text; transition: border-color .2s; }
  .rx-tags:focus-within { border-color: var(--red); box-shadow: 0 0 0 3px rgba(255,77,77,.08); }
  .rx-tag { display: flex; align-items: center; gap: 4px; background: var(--red-dim); border: 1px solid var(--red-border); border-radius: 3px; padding: 2px 8px; font-size: 12px; color: #ff9090; animation: scaleIn .15s ease; }
  .rx-tag-x { background: none; border: none; color: #ff5555; cursor: pointer; font-size: 15px; padding: 0; line-height: 1; transition: color .15s; }
  .rx-tag-x:hover { color: #fff; }
  .rx-tags-input { background: none; border: none; outline: none; font-family: 'DM Sans', sans-serif; font-size: 13px; color: #ddd; min-width: 80px; flex: 1; padding: 2px 4px; }

  .rx-msg { padding: .6rem .9rem; border-radius: 4px; font-size: 13px; margin-bottom: 1rem; animation: fadeUp .2s ease; }
  .rx-msg.success { background: rgba(50,200,100,.07); border: 1px solid rgba(50,200,100,.15); color: #5de08a; }
  .rx-msg.error   { background: rgba(255,77,77,.07);  border: 1px solid rgba(255,77,77,.15);  color: #ff7070; }

  /* ── Player ── */
  .rx-player {
    position: fixed; bottom: 0; left: 0; right: 0; height: var(--player-h);
    background: rgba(11,11,11,.97); border-top: 1px solid var(--border);
    display: flex; align-items: center; gap: 1rem; padding: 0 1.5rem; z-index: 300;
    backdrop-filter: blur(16px);
  }
  .rx-player-song { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; }
  .rx-player-art  { width: 40px; height: 40px; background: #151515; border-radius: 4px; border: 1px solid var(--border2); display: flex; align-items: center; justify-content: center; font-size: 1.1rem; flex-shrink: 0; transition: border-color .2s; }
  .rx-player-art.active { border-color: var(--red); }
  .rx-player-info { min-width: 0; }
  .rx-player-title  { font-size: 13px; font-weight: 500; color: #ddd; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .rx-player-artist { font-size: 11px; color: var(--text3); }
  .rx-player-controls { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
  .rx-play-btn { width: 38px; height: 38px; border-radius: 50%; background: var(--red); border: none; color: #fff; font-size: 14px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background .15s, transform .1s, box-shadow .2s; }
  .rx-play-btn:hover  { background: #e03c3c; box-shadow: 0 0 20px rgba(255,77,77,.3); }
  .rx-play-btn:active { transform: scale(.94); }

  .rx-progress-wrap { flex: 1; max-width: 280px; display: flex; align-items: center; gap: 8px; }
  .rx-progress { flex: 1; height: 3px; background: #1e1e1e; border-radius: 2px; cursor: pointer; position: relative; }
  .rx-progress:hover { height: 5px; }
  .rx-progress-fill { height: 100%; background: var(--red); border-radius: 2px; pointer-events: none; transition: width .4s linear; }
  .rx-time { font-size: 10px; color: var(--text3); min-width: 28px; text-align: center; }

  .rx-player-right { flex: 1; display: flex; justify-content: flex-end; }
  .rx-idle-text { font-size: 11px; color: #2a2a2a; letter-spacing: .1em; text-transform: uppercase; }

  /* ── Album detail ── */
  .rx-album-header { display: flex; gap: 1.5rem; align-items: flex-end; margin-bottom: 1.5rem; padding-bottom: 1.5rem; border-bottom: 1px solid #111; animation: fadeUp .3s ease; }
  .rx-album-art-lg { width: 110px; height: 110px; background: #111; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; border: 1px solid var(--border2); flex-shrink: 0; }
  .rx-album-badge { font-size: 10px; letter-spacing: .14em; text-transform: uppercase; color: var(--text3); margin-bottom: .3rem; }
  .rx-album-name  { font-family: 'Bebas Neue', sans-serif; font-size: 1.9rem; letter-spacing: .06em; color: #fff; line-height: 1.1; }
  .rx-album-by    { font-size: 13px; color: #555; margin-top: .25rem; }
  .rx-back-btn { display: flex; align-items: center; gap: 6px; background: none; border: none; color: var(--text3); cursor: pointer; font-size: 12px; letter-spacing: .08em; text-transform: uppercase; margin-bottom: 1.5rem; padding: .3rem 0; transition: color .15s; font-family: 'DM Sans', sans-serif; }
  .rx-back-btn:hover { color: #aaa; }

  .rx-empty { text-align: center; padding: 3rem; color: var(--text3); font-size: 13px; letter-spacing: .05em; animation: fadeIn .4s ease; }
  .rx-empty-icon { font-size: 2rem; margin-bottom: .75rem; opacity: .2; }

  /* ── Auth ── */
  .auth-root { min-height: 100vh; background: var(--bg); display: flex; align-items: center; justify-content: center; font-family: 'DM Sans', sans-serif; padding: 1rem; position: relative; overflow: hidden; }
  .auth-bg   { position: absolute; inset: 0; background: radial-gradient(ellipse 60% 50% at 20% 60%, rgba(255,80,80,.06) 0%, transparent 70%), radial-gradient(ellipse 50% 60% at 80% 20%, rgba(255,140,50,.04) 0%, transparent 70%); pointer-events: none; }
  .auth-grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.015) 1px,transparent 1px), linear-gradient(90deg,rgba(255,255,255,.015) 1px,transparent 1px); background-size: 40px 40px; pointer-events: none; }
  .auth-card { position: relative; z-index: 1; width: 100%; max-width: 400px; background: var(--surface); border: 1px solid var(--border); border-radius: 6px; overflow: hidden; animation: scaleIn .35s cubic-bezier(.22,1,.36,1); }
  .auth-head { padding: 1.5rem 1.75rem 1.25rem; border-bottom: 1px solid #141414; }
  .auth-logo { font-family: 'Bebas Neue', sans-serif; font-size: 2rem; letter-spacing: .1em; color: #fff; }
  .auth-logo span { color: var(--red); }
  .auth-sub  { font-size: 10px; color: var(--text3); letter-spacing: .12em; text-transform: uppercase; margin-top: 3px; }
  .auth-tabs { display: flex; border-bottom: 1px solid #141414; }
  .auth-tab  { flex: 1; padding: .75rem; background: none; border: none; font-family: 'DM Sans', sans-serif; font-size: 12px; letter-spacing: .1em; text-transform: uppercase; cursor: pointer; color: var(--text3); transition: all .15s; }
  .auth-tab.on { color: #fff; background: #141414; border-bottom: 2px solid var(--red); }
  .auth-form { padding: 1.5rem 1.75rem; display: flex; flex-direction: column; gap: .85rem; }
  .auth-role-row { display: flex; gap: .5rem; }
  .auth-role-btn { flex: 1; padding: .55rem; background: #0a0a0a; border: 1px solid #1e1e1e; border-radius: 4px; font-family: 'DM Sans', sans-serif; font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: var(--text3); cursor: pointer; transition: all .2s; }
  .auth-role-btn.on { border-color: var(--red); color: #ff8080; background: var(--red-dim); }

  /* ── Responsive ── */
  @media (max-width: 768px) {
    .rx-sidebar { transform: translateX(-100%); }
    .rx-sidebar.open { transform: translateX(0); box-shadow: 4px 0 24px rgba(0,0,0,.6); }
    .rx-main { margin-left: 0 !important; }
    .rx-hamburger { display: flex !important; align-items: center; }
    .rx-topbar { padding: .85rem 1rem; }
    .rx-content { padding: 1.25rem 1rem calc(var(--player-h) + 1rem); }
    .rx-grid { grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: .75rem; }
    .rx-progress-wrap { display: none; }
    .rx-player { padding: 0 1rem; gap: .75rem; }
    .rx-player-right { display: none; }
    .rx-form-card { max-width: 100%; }
  }

  @media (max-width: 480px) {
    .rx-grid { grid-template-columns: repeat(2, 1fr); }
    .rx-album-header { flex-direction: column; align-items: flex-start; gap: 1rem; }
  }
`;

function fmtTime(s) {
  if (!s || isNaN(s)) return "0:00";
  return `${Math.floor(s/60)}:${Math.floor(s%60).toString().padStart(2,"0")}`;
}

function AuthScreen({ onLogin }) {
  const [tab, setTab]       = useState("login");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg]       = useState(null);
  const [lf, setLf]         = useState({ username: "", password: "" });
  const [rf, setRf]         = useState({ username: "", email: "", password: "", role: "user" });

  async function handleLogin(e) {
    e.preventDefault(); setLoading(true); setMsg(null);
    try {
      const res  = await fetch(`${API}/auth/login`, { method:"POST", headers:{"Content-Type":"application/json"}, credentials:"include", body:JSON.stringify(lf) });
      const data = await res.json();
      if (!res.ok) return setMsg({ t:"error", m:data.message });
      onLogin(data.user);
    } catch { setMsg({ t:"error", m:"Cannot connect to server" }); }
    finally { setLoading(false); }
  }

  async function handleRegister(e) {
    e.preventDefault(); setLoading(true); setMsg(null);
    try {
      const res  = await fetch(`${API}/auth/register`, { method:"POST", headers:{"Content-Type":"application/json"}, credentials:"include", body:JSON.stringify(rf) });
      const data = await res.json();
      if (!res.ok) return setMsg({ t:"error", m:data.message });
      onLogin(data.user);
    } catch { setMsg({ t:"error", m:"Cannot connect to server" }); }
    finally { setLoading(false); }
  }

  return (
    <div className="auth-root">
      <div className="auth-bg" /><div className="auth-grid" />
      <div className="auth-card">
        <div className="auth-head">
          <div className="auth-logo">Rhythm<span>ix</span></div>
          <div className="auth-sub">Your music, everywhere</div>
        </div>
        <div className="auth-tabs">
          <button className={`auth-tab${tab==="login"?" on":""}`} onClick={()=>{setTab("login");setMsg(null);}}>Login</button>
          <button className={`auth-tab${tab==="register"?" on":""}`} onClick={()=>{setTab("register");setMsg(null);}}>Register</button>
        </div>
        {tab==="login" ? (
          <form className="auth-form" onSubmit={handleLogin}>
            {msg && <div className={`rx-msg ${msg.t}`}>{msg.m}</div>}
            <div className="rx-field"><label className="rx-label">Username</label><input className="rx-input" placeholder="your_username" value={lf.username} onChange={e=>setLf({...lf,username:e.target.value})} required /></div>
            <div className="rx-field"><label className="rx-label">Password</label><input className="rx-input" type="password" placeholder="••••••••" value={lf.password} onChange={e=>setLf({...lf,password:e.target.value})} required /></div>
            <button className="rx-submit-btn" disabled={loading}>{loading?"Logging in...":"Login"}</button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleRegister}>
            {msg && <div className={`rx-msg ${msg.t}`}>{msg.m}</div>}
            <div className="rx-field"><label className="rx-label">Username</label><input className="rx-input" placeholder="your_username" value={rf.username} onChange={e=>setRf({...rf,username:e.target.value})} required /></div>
            <div className="rx-field"><label className="rx-label">Email</label><input className="rx-input" type="email" placeholder="you@email.com" value={rf.email} onChange={e=>setRf({...rf,email:e.target.value})} required /></div>
            <div className="rx-field"><label className="rx-label">Password</label><input className="rx-input" type="password" placeholder="••••••••" value={rf.password} onChange={e=>setRf({...rf,password:e.target.value})} required /></div>
            <div className="rx-field">
              <label className="rx-label">Role</label>
              <div className="auth-role-row">
                {["user","artist"].map(r=>(
                  <button key={r} type="button" className={`auth-role-btn${rf.role===r?" on":""}`} onClick={()=>setRf({...rf,role:r})}>
                    {r==="user"?"Listener":"Artist"}
                  </button>
                ))}
              </div>
            </div>
            <button className="rx-submit-btn" disabled={loading}>{loading?"Creating...":"Create Account"}</button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function RhythmixApp() {
  const [user, setUser]               = useState(null);
  const [page, setPage]               = useState("home");
  const [songs, setSongs]             = useState([]);
  const [albums, setAlbums]           = useState([]);
  const [albumDetail, setAlbumDetail] = useState(null);
  const [currentSong, setCurrentSong] = useState(null);
  const [playing, setPlaying]         = useState(false);
  const [progress, setProgress]       = useState(0);
  const [duration, setDuration]       = useState(0);
  const [loading, setLoading]         = useState(false);
  const [msg, setMsg]                 = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadFile, setUploadFile]   = useState(null);
  const [albumTitle, setAlbumTitle]   = useState("");
  const [albumMusics, setAlbumMusics] = useState([]);
  const [musicIdInput, setMusicIdInput] = useState("");

  const audioRef = useRef(null);
  const fileRef  = useRef(null);

  async function fetchSongs() {
    try { const res = await fetch(`${API}/music/`, {credentials:"include"}); const d = await res.json(); if(res.ok) setSongs(d.musics||[]); } catch {}
  }
  async function fetchAlbums() {
    try { const res = await fetch(`${API}/music/albums`, {credentials:"include"}); const d = await res.json(); if(res.ok) setAlbums(d.albums||[]); } catch {}
  }
  async function fetchAlbumDetail(id) {
    try { const res = await fetch(`${API}/music/albums/${id}`, {credentials:"include"}); const d = await res.json(); if(res.ok) { setAlbumDetail(d.album); setPage("albumDetail"); } } catch {}
  }

  useEffect(() => { if(user) { fetchSongs(); fetchAlbums(); } }, [user]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong) return;
    audio.src = currentSong.uri;
    audio.play().then(() => setPlaying(true)).catch(()=>{});
  }, [currentSong]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => setProgress(audio.currentTime);
    const onMeta = () => setDuration(audio.duration);
    const onEnd  = () => setPlaying(false);
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnd);
    return () => { audio.removeEventListener("timeupdate",onTime); audio.removeEventListener("loadedmetadata",onMeta); audio.removeEventListener("ended",onEnd); };
  }, []);

  function togglePlay() {
    if (!audioRef.current) return;
    if (playing) { audioRef.current.pause(); setPlaying(false); }
    else { audioRef.current.play(); setPlaying(true); }
  }

  function seekTo(e) {
    if (!audioRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    audioRef.current.currentTime = ((e.clientX - rect.left) / rect.width) * duration;
  }

  async function handleUploadSong(e) {
    e.preventDefault();
    if (!uploadFile) return setMsg({t:"error",m:"Please select a file"});
    setLoading(true); setMsg(null);
    try {
      const fd = new FormData();
      fd.append("title", uploadTitle); fd.append("music", uploadFile);
      const res = await fetch(`${API}/music/upload`, {method:"POST",credentials:"include",body:fd});
      const d = await res.json();
      if (!res.ok) return setMsg({t:"error",m:d.message});
      setMsg({t:"success",m:"Song uploaded!"}); setUploadTitle(""); setUploadFile(null); fetchSongs();
    } catch { setMsg({t:"error",m:"Upload failed"}); }
    finally { setLoading(false); }
  }

  async function handleCreateAlbum(e) {
    e.preventDefault(); setLoading(true); setMsg(null);
    try {
      const res = await fetch(`${API}/music/album`, {method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({title:albumTitle,musics:albumMusics})});
      const d = await res.json();
      if (!res.ok) return setMsg({t:"error",m:d.message});
      setMsg({t:"success",m:"Album created!"}); setAlbumTitle(""); setAlbumMusics([]); fetchAlbums();
    } catch { setMsg({t:"error",m:"Failed to create album"}); }
    finally { setLoading(false); }
  }

  async function handleLogout() {
    await fetch(`${API}/auth/logout`, {method:"POST",credentials:"include"});
    setUser(null);
  }

  function navTo(id) { setPage(id); setMsg(null); setSidebarOpen(false); }

  if (!user) return <><style>{styles}</style><AuthScreen onLogin={setUser} /></>;

  const isArtist = user.role === "artist";
  const navItems = [
    {id:"home",   icon:"♪", label:"Home"},
    {id:"songs",  icon:"≡", label:"Songs"},
    {id:"albums", icon:"▣", label:"Albums"},
    ...(isArtist ? [{id:"upload",icon:"↑",label:"Upload Song"},{id:"createAlbum",icon:"+",label:"Create Album"}] : []),
  ];
  const pageTitle = {home:"Home",songs:"All Songs",albums:"Albums",upload:"Upload Song",createAlbum:"Create Album",albumDetail:albumDetail?.title||"Album"}[page]||"Rhythmix";

  return (
    <>
      <style>{styles}</style>
      <audio ref={audioRef} />
      <div className="rx-wrap">
        {sidebarOpen && <div className="rx-overlay show" onClick={()=>setSidebarOpen(false)} />}

        {/* Sidebar */}
        <div className={`rx-sidebar${sidebarOpen?" open":""}`}>
          <div className="rx-logo-wrap">
            <div className="rx-logo">Rhythm<span>ix</span></div>
            <div className="rx-logo-sub">Your music, everywhere</div>
          </div>
          <div className="rx-nav">
            <div className="rx-nav-section">Menu</div>
            {navItems.map((n,i)=>(
              <button key={n.id} className={`rx-nav-btn${page===n.id?" active":""}`}
                style={{animationDelay:`${i*.05}s`}} onClick={()=>navTo(n.id)}>
                <span className="rx-nav-icon">{n.icon}</span>{n.label}
              </button>
            ))}
          </div>
          <div className="rx-user-info">
            <div className="rx-user-avatar">{user.username?.[0]?.toUpperCase()}</div>
            <div className="rx-user-name">{user.username}</div>
            <div className="rx-user-role">{user.role}</div>
            <button className="rx-logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        </div>

        {/* Main */}
        <div className="rx-main" style={{marginLeft:"var(--sidebar-w)"}}>
          <div className="rx-topbar">
            <div className="rx-topbar-left">
              <button className="rx-hamburger" style={{display:"none"}} onClick={()=>setSidebarOpen(o=>!o)}>☰</button>
              <div className="rx-page-title">{pageTitle}</div>
            </div>
            {loading && <div className="rx-spinner" />}
          </div>

          <div className="rx-content">

            {page==="home" && (
              <>
                <div className="rx-section-label">Recently Added</div>
                {songs.length===0 ? <div className="rx-empty"><div className="rx-empty-icon">♪</div>No songs yet</div> :
                  <div className="rx-grid">{songs.slice(0,6).map((s,i)=>(
                    <div key={s._id} className={`rx-card${currentSong?._id===s._id?" selected":""}`} style={{animationDelay:`${i*.05}s`}} onClick={()=>setCurrentSong(s)}>
                      <div className="rx-card-art">♫</div>
                      <div className="rx-card-title">{s.title}</div>
                      <div className="rx-card-sub">{s.artist?.username||"Unknown"}</div>
                    </div>
                  ))}</div>
                }
                <div className="rx-section-label" style={{marginTop:"1.5rem"}}>Albums</div>
                {albums.length===0 ? <div className="rx-empty"><div className="rx-empty-icon">▣</div>No albums yet</div> :
                  <div className="rx-grid">{albums.map((a,i)=>(
                    <div key={a._id} className="rx-card" style={{animationDelay:`${i*.05}s`}} onClick={()=>fetchAlbumDetail(a._id)}>
                      <div className="rx-card-art">▣</div>
                      <div className="rx-card-title">{a.title}</div>
                      <div className="rx-card-sub">{a.artist?.username||"Unknown"}</div>
                    </div>
                  ))}</div>
                }
              </>
            )}

            {page==="songs" && (
              <>
                <div className="rx-section-label">{songs.length} tracks</div>
                {songs.length===0 ? <div className="rx-empty"><div className="rx-empty-icon">♪</div>No songs found</div> :
                  <div className="rx-song-list">{songs.map((s,i)=>{
                    const active = currentSong?._id===s._id;
                    return (
                      <div key={s._id} className={`rx-song-row${active?" playing":""}`} style={{animationDelay:`${i*.03}s`}} onClick={()=>setCurrentSong(s)}>
                        {active&&playing ? <div className="rx-song-bars"><span/><span/><span/></div> : <div className="rx-song-num">{i+1}</div>}
                        <div className="rx-song-info">
                          <div className={`rx-song-name${active?" playing":""}`}>{s.title}</div>
                          <div className="rx-song-artist">{s.artist?.username||"Unknown"}</div>
                        </div>
                      </div>
                    );
                  })}</div>
                }
              </>
            )}

            {page==="albums" && (
              <>
                <div className="rx-section-label">{albums.length} albums</div>
                {albums.length===0 ? <div className="rx-empty"><div className="rx-empty-icon">▣</div>No albums yet</div> :
                  <div className="rx-grid">{albums.map((a,i)=>(
                    <div key={a._id} className="rx-card" style={{animationDelay:`${i*.05}s`}} onClick={()=>fetchAlbumDetail(a._id)}>
                      <div className="rx-card-art">▣</div>
                      <div className="rx-card-title">{a.title}</div>
                      <div className="rx-card-sub">{a.artist?.username||"Unknown"}</div>
                    </div>
                  ))}</div>
                }
              </>
            )}

            {page==="albumDetail" && albumDetail && (
              <>
                <button className="rx-back-btn" onClick={()=>setPage("albums")}>← Back to Albums</button>
                <div className="rx-album-header">
                  <div className="rx-album-art-lg">▣</div>
                  <div>
                    <div className="rx-album-badge">Album</div>
                    <div className="rx-album-name">{albumDetail.title}</div>
                    <div className="rx-album-by">{albumDetail.artist?.username}</div>
                  </div>
                </div>
                <div className="rx-section-label">{(albumDetail.musics||[]).length} songs</div>
                <div className="rx-song-list">{(albumDetail.musics||[]).map((s,i)=>{
                  const active = currentSong?._id===s._id;
                  return (
                    <div key={s._id} className={`rx-song-row${active?" playing":""}`} style={{animationDelay:`${i*.03}s`}} onClick={()=>setCurrentSong(s)}>
                      {active&&playing ? <div className="rx-song-bars"><span/><span/><span/></div> : <div className="rx-song-num">{i+1}</div>}
                      <div className="rx-song-info">
                        <div className={`rx-song-name${active?" playing":""}`}>{s.title}</div>
                      </div>
                    </div>
                  );
                })}</div>
              </>
            )}

            {page==="upload" && (
              <div className="rx-form-card">
                <div className="rx-form-heading">Upload a Track</div>
                {msg && <div className={`rx-msg ${msg.t}`}>{msg.m}</div>}
                <form onSubmit={handleUploadSong}>
                  <div className="rx-field"><label className="rx-label">Song Title</label><input className="rx-input" placeholder="My Song" value={uploadTitle} onChange={e=>setUploadTitle(e.target.value)} required /></div>
                  <div className="rx-field">
                    <label className="rx-label">Audio File</label>
                    <div className={`rx-file-zone${uploadFile?" filled":""}`} onClick={()=>fileRef.current?.click()}>
                      <span className="rx-file-icon">♪</span>
                      <div className="rx-file-text">{uploadFile?"File selected":"Click to select MP3 / audio file"}</div>
                      {uploadFile && <div className="rx-file-name">{uploadFile.name}</div>}
                    </div>
                    <input ref={fileRef} type="file" accept="audio/*" style={{display:"none"}} onChange={e=>setUploadFile(e.target.files[0])} />
                  </div>
                  <button className="rx-submit-btn" type="submit" disabled={loading}>{loading?"Uploading...":"Upload Song"}</button>
                </form>
              </div>
            )}

            {page==="createAlbum" && (
              <div className="rx-form-card">
                <div className="rx-form-heading">Create Album</div>
                {msg && <div className={`rx-msg ${msg.t}`}>{msg.m}</div>}
                <form onSubmit={handleCreateAlbum}>
                  <div className="rx-field"><label className="rx-label">Album Title</label><input className="rx-input" placeholder="My Album" value={albumTitle} onChange={e=>setAlbumTitle(e.target.value)} required /></div>
                  <div className="rx-field">
                    <label className="rx-label">Song IDs</label>
                    <div className="rx-tags" onClick={()=>document.getElementById("mInput")?.focus()}>
                      {albumMusics.map(id=>(
                        <span key={id} className="rx-tag">
                          {id.slice(-6)}
                          <button type="button" className="rx-tag-x" onClick={()=>setAlbumMusics(albumMusics.filter(m=>m!==id))}>×</button>
                        </span>
                      ))}
                      <input id="mInput" className="rx-tags-input" placeholder="Paste song ID, press Enter"
                        value={musicIdInput} onChange={e=>setMusicIdInput(e.target.value)}
                        onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();if(musicIdInput.trim()){setAlbumMusics([...albumMusics,musicIdInput.trim()]);setMusicIdInput("");}}}} />
                    </div>
                    <div style={{fontSize:"11px",color:"#2a2a2a",marginTop:"4px"}}>Get song IDs from your uploaded songs</div>
                  </div>
                  <button className="rx-submit-btn" type="submit" disabled={loading}>{loading?"Creating...":"Create Album"}</button>
                </form>
              </div>
            )}

          </div>
        </div>

        {/* Player */}
        <div className="rx-player">
          {currentSong ? (
            <>
              <div className="rx-player-song">
                <div className={`rx-player-art${playing?" active":""}`}>♫</div>
                <div className="rx-player-info">
                  <div className="rx-player-title">{currentSong.title}</div>
                  <div className="rx-player-artist">{currentSong.artist?.username||"Unknown"}</div>
                </div>
              </div>
              <div className="rx-player-controls">
                <button className="rx-play-btn" onClick={togglePlay}>{playing?"⏸":"▶"}</button>
              </div>
              <div className="rx-progress-wrap">
                <span className="rx-time">{fmtTime(progress)}</span>
                <div className="rx-progress" onClick={seekTo}>
                  <div className="rx-progress-fill" style={{width:duration?`${(progress/duration)*100}%`:"0%"}} />
                </div>
                <span className="rx-time">{fmtTime(duration)}</span>
              </div>
              <div className="rx-player-right" />
            </>
          ) : (
            <>
              <div className="rx-player-song" />
              <div className="rx-player-controls"><div className="rx-idle-text">Select a song to play</div></div>
              <div className="rx-player-right" />
            </>
          )}
        </div>
      </div>
    </>
  );
}
