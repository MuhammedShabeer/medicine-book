/* Hulool Assist — Admixa module (IV & injectable preparation).
   Answer engine, renderers, colour codes and stylesheet are taken unchanged from Admixa AI; each answer is
   drawn in its own shadow root so the Admixa interface looks exactly as designed. Offline, deterministic. */
(function(){
"use strict";
var E=window.AdmixaEngine;if(!E)return;
const PREP=E.PREP,NLU=E.NLU,checkDose=E.checkDose,AX_ICONS=E.ICONS;
const AX_CSS = ":host{display:block;position:relative;contain:layout style;font-family:'Outfit',system-ui,-apple-system,'Segoe UI',sans-serif}\n[hidden]{display:none!important}\n/* ---------- tokens: identical to the Admixa compendium ---------- */\n.ax-shell{\n  --bg:#F6F6FB; --card:#FFFFFF; --soft:#F3F1FA; --line:#ECEAF4; --line2:#DEDAEC;\n  --ink:#1A1530; --ink2:#5A5674; --mut:#9590AE;\n  --p1:#8B5CF6; --p2:#EC4899; --acc:#7C3AED; --acc2:#EC4899;\n  --grad:linear-gradient(135deg,#8B5CF6 0%,#C04BD9 50%,#EC4899 100%);\n  --grad-soft:linear-gradient(135deg,#F3EEFF 0%,#FCEBF5 100%);\n  --red:#E11D48; --red-soft:#FFE4EA; --red-ink:#9F1239; --amber:#B45309; --amber-soft:#FFF4DE; --green:#059669; --green-soft:#DDF7EC; --green-ink:#047857;\n  --info-soft:#EEF0FF; --info-ink:#4338CA;\n  --shadow:0 1px 2px rgba(60,40,120,.04),0 14px 34px -18px rgba(76,48,160,.28);\n  --shadow-lg:0 2px 4px rgba(60,40,120,.05),0 28px 60px -24px rgba(76,48,160,.38);\n  --topbar:rgba(255,255,255,.88); --input:#FFFFFF;\n  --scheme:light;\n}\n.ax-shell[data-theme=\"dark\"]{\n  --bg:#0F0C1D; --card:#191530; --soft:#211C3D; --line:#2A2448; --line2:#3A3360;\n  --ink:#F2F0FA; --ink2:#B9B4D2; --mut:#7F79A0; --acc:#C4B5FD; --acc2:#F9A8D4;\n  --grad-soft:linear-gradient(135deg,#2A1F4A 0%,#3A1D3A 100%);\n  --red-soft:#3D1426; --red-ink:#FECDD3; --amber:#FCD34D; --amber-soft:#3A2A10; --green:#6EE7B7; --green-soft:#0E3328; --green-ink:#A7F3D0;\n  --info-soft:#24204A; --info-ink:#C7D2FE;\n  --shadow:0 14px 34px -18px rgba(0,0,0,.7); --shadow-lg:0 28px 60px -24px rgba(0,0,0,.8);\n  --topbar:rgba(15,12,29,.88); --input:#14112A;\n  --scheme:dark;\n}\n*{box-sizing:border-box}\n.ax-shell{color-scheme:var(--scheme);min-height:100%;color:var(--ink);background:var(--bg);font-size:15px;line-height:1.55;-webkit-font-smoothing:antialiased;padding-bottom:28px;transition:background-color .25s,color .25s}\nbutton,input,select{font:inherit;color:inherit}\nbutton{cursor:pointer}\np{margin:0}\n.mono{font-family:'JetBrains Mono',ui-monospace,Menlo,monospace;font-variant-numeric:tabular-nums}\n.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}\n.muted{color:var(--mut)}\n.fine{font-size:12.5px;color:var(--mut);margin-top:4px}\n.e3{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 6px 6px rgba(0,0,0,.16))}\n.e3s{width:18px;height:18px;object-fit:contain;flex-shrink:0}\n.e3.h{width:26px;height:26px;flex-shrink:0;filter:none}\n/* gradient tile holding a 3D icon */\n.tl{flex-shrink:0;width:56px;height:56px;border-radius:16px;background:var(--g,var(--grad));display:grid;place-items:center;box-shadow:0 12px 22px -12px var(--c,#A855F7)}\n.tl .e3{width:34px;height:34px}\n.tl.sm{width:44px;height:44px;border-radius:13px}.tl.sm .e3{width:27px;height:27px}\n.ico{flex-shrink:0;width:52px;height:52px;border-radius:15px;padding:9px;display:grid;place-items:center;background:var(--g,var(--grad));box-shadow:0 12px 22px -12px var(--c,#A855F7)}\n.ico.sm{width:40px;height:40px;border-radius:12px;padding:7px}\n/* ---------- top bar ---------- */\n.top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px clamp(14px,3vw,32px);border-bottom:1px solid var(--line);position:sticky;top:var(--admixa-top-offset,0px);z-index:30;background:var(--topbar);backdrop-filter:blur(14px)}\n.topr{display:flex;align-items:center;gap:10px}\n.brand{display:flex;align-items:center;gap:12px;background:none;border:0;padding:4px;min-height:44px;text-align:left}\n.brand b{display:block;font-size:21px;font-weight:700;letter-spacing:-.01em;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent}\n.brand i{display:block;font-style:normal;font-size:12px;color:var(--mut);font-weight:500}\n.orb{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;padding:8px;background:var(--grad);box-shadow:0 12px 22px -12px #B149E0}\n.status{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:500;color:var(--ink2);padding:6px 12px;border-radius:999px;background:var(--card);border:1px solid var(--line)}\n.dot{width:8px;height:8px;border-radius:50%;background:#10B981;box-shadow:0 0 0 3px rgba(16,185,129,.18)}\n.dot.ai{background:#8B5CF6;box-shadow:0 0 0 3px rgba(139,92,246,.2)}\n.iconbtn{width:44px;height:44px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--ink2);display:grid;place-items:center;flex-shrink:0;box-shadow:var(--shadow)}\n.iconbtn:hover{color:var(--ink);border-color:#C4B5FD}\n/* ---------- layout ---------- */\n.main{max-width:1240px;margin:0 auto;padding:22px clamp(14px,3vw,32px);display:flex;flex-direction:column;gap:20px}\n.hero{position:relative;border-radius:28px;background:var(--grad);color:#fff;padding:clamp(24px,4vw,38px);box-shadow:0 30px 60px -30px #B149E0;display:flex;flex-direction:column;gap:14px}\n.hero::before{content:\"\";position:absolute;inset:0;border-radius:inherit;background:radial-gradient(circle at 88% -10%,rgba(255,255,255,.3),transparent 40%),radial-gradient(circle at 35% 130%,rgba(56,189,248,.45),transparent 40%);pointer-events:none}\n.hero>*{position:relative}\n.hero-art{position:absolute;right:28px;top:22px;display:flex;align-items:flex-end;pointer-events:none}\n.hero-art .e3{filter:drop-shadow(0 18px 18px rgba(40,10,80,.35))}\n.hero-art .a1{width:112px;height:112px;transform:rotate(-12deg)}.hero-art .a2{width:84px;height:84px;transform:translateY(-34px) rotate(10deg)}.hero-art .a3{width:66px;height:66px}\n.eyebrow{display:inline-flex;align-items:center;gap:8px;align-self:flex-start;font-size:13px;font-weight:600;padding:6px 12px 6px 8px;border-radius:999px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.3)}\n.hero h1{margin:0;font-size:clamp(28px,3.6vw,42px);font-weight:700;letter-spacing:-.025em;line-height:1.08;max-width:720px}\n.lead{opacity:.93;max-width:640px;font-size:16px}\n.ask{display:flex;align-items:center;gap:10px;padding:7px 7px 7px 12px;border-radius:20px;background:var(--input);border:1px solid var(--line);box-shadow:var(--shadow-lg);max-width:860px;position:relative;z-index:30;color:var(--ink)}\n.ask:focus-within{border-color:#C4B5FD;box-shadow:0 0 0 4px rgba(139,92,246,.15),var(--shadow-lg)}\n.askic{width:34px;height:34px;flex-shrink:0;display:grid;place-items:center}\n.ask input{flex:1;min-width:0;height:48px;background:transparent;border:0;outline:none;font-size:16.5px;color:var(--ink)}\n.ask input::placeholder{color:var(--mut)}\n.ask input:focus-visible{outline:none}\n.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 18px;border-radius:14px;border:1px solid var(--line2);background:var(--card);color:var(--ink);font-weight:600;font-size:14.5px}\n.btn.primary{border:0;background:var(--grad);color:#fff;box-shadow:0 12px 24px -12px #C04BD9}\n.btn.ghost:hover,.pill:hover,.cat:hover{border-color:#C4B5FD}\n.btn:focus-visible,.pill:focus-visible,.cat:focus-visible,.mcard:focus-visible,.ritem:focus-visible,input:focus-visible,select:focus-visible,.brand:focus-visible,.backlink:focus-visible,.iconbtn:focus-visible,.tbtn:focus-visible{outline:2px solid #8B5CF6;outline-offset:2px}\n.sugg{display:flex;flex-wrap:wrap;gap:8px}\n.pill{min-height:38px;padding:0 14px;border-radius:12px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.16);color:#fff;font-size:14px;font-weight:500;backdrop-filter:blur(6px)}\n.pill:hover{background:rgba(255,255,255,.28);border-color:rgba(255,255,255,.6)}\n/* ---------- suggestion drop-down ---------- */\n.ac{position:absolute;left:0;right:0;top:calc(100% + 8px);z-index:40;border-radius:20px;padding:6px;background:var(--card);border:1px solid var(--line);box-shadow:var(--shadow-lg);max-height:min(430px,60vh);overflow-y:auto;color:var(--ink);animation:rise .15s ease-out}\n.aci{display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:14px;cursor:pointer;min-height:56px}\n.aci.on,.aci:hover{background:var(--soft)}\n.aciask{--g:var(--grad);color:#fff}\n.acm{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}\n.acm b{font-size:15px;font-weight:600;overflow-wrap:anywhere}.acm span{font-size:13px;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.aci mark{background:#EDE4FF;color:#5B21B6;border-radius:4px;padding:0 1px}\n.aci kbd{font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--mut);border:1px solid var(--line2);border-radius:6px;padding:2px 6px}\n.acopen{flex-shrink:0;min-height:34px;padding:0 12px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--acc);font-size:13px;font-weight:600}\n.achint{font-size:12px;color:var(--mut);padding:6px 10px 4px;border-top:1px solid var(--line);margin-top:4px}\n/* ---------- chat ---------- */\n.chat{display:flex;flex-direction:column;gap:8px;min-height:min(78vh,900px)}\n.thread{flex:1;display:flex;flex-direction:column;gap:24px;width:100%;max-width:960px;margin:0 auto;padding-top:6px}\n.msg{scroll-margin-top:90px}.msg.enter{animation:rise .22s ease-out}\n@keyframes rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}\n.msg.me{align-self:flex-end;max-width:min(82%,640px)}\n.bubble{background:var(--grad);color:#fff;padding:11px 16px;border-radius:20px 20px 6px 20px;font-size:15.5px;line-height:1.5;box-shadow:0 12px 24px -14px #C04BD9;overflow-wrap:anywhere;white-space:pre-wrap}\n.msg.ai{display:grid;grid-template-columns:40px minmax(0,1fr);gap:12px;align-items:start}\n.orb.sm{width:40px;height:40px;border-radius:13px;padding:7px}\n.mbody{display:flex;flex-direction:column;gap:12px;min-width:0}\n.mtext{font-size:16px;line-height:1.65;color:var(--ink);overflow-wrap:anywhere;padding-top:7px}\n.mtext p{margin:0 0 8px}.mtext p:last-child{margin-bottom:0}.mtext ul,.mtext ol{margin:4px 0 10px;padding-left:22px}.mtext li{margin:3px 0}\n.mtext b{font-weight:650}.mtext .mh{font-weight:700;font-size:17px;margin-top:6px}\n.mtext code{font-family:'JetBrains Mono',monospace;font-size:13.5px;background:var(--soft);border-radius:6px;padding:1px 5px}\n.mcardwrap{border-radius:26px;padding:clamp(12px,2.2vw,18px);border:1px solid var(--line);background:var(--card);box-shadow:var(--shadow-lg);display:flex;flex-direction:column;gap:14px;min-width:0}\n.mtools{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n.tbtn{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 12px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink2);font-size:13px;font-weight:500}\n.tbtn:hover{color:var(--ink);border-color:#C4B5FD}\n.tag{font-size:12px;font-weight:500;color:var(--mut);padding:4px 10px;border-radius:999px;background:var(--soft)}\n.tag.live{color:#6D28D9;background:#F1EAFF}\n.ax-shell[data-theme=\"dark\"] .tag.live{color:#DDD6FE;background:#2E2458}\n.typing{display:inline-flex;gap:5px;padding:8px 2px}.typing i{width:8px;height:8px;border-radius:50%;background:var(--grad);opacity:.35;animation:blink 1.1s infinite}.typing i:nth-child(2){animation-delay:.18s}.typing i:nth-child(3){animation-delay:.36s}\n@keyframes blink{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}\n.composer{position:sticky;bottom:var(--admixa-bottom-offset,0px);z-index:25;padding:14px 0 calc(10px + env(safe-area-inset-bottom));background:linear-gradient(to bottom,transparent,var(--bg) 30%)}\n.composer .ask{margin:0 auto;max-width:960px}\n.composer .ac{top:auto;bottom:calc(100% + 8px)}\n.disclaim{text-align:center;font-size:12px;color:var(--mut);margin:8px auto 0;max-width:960px}\n/* ---------- answer header: gradient banner like the monograph ---------- */\n.ahead{position:relative;overflow:hidden;border-radius:20px;padding:18px 20px;background:var(--g,var(--grad));color:#fff;box-shadow:0 22px 40px -26px var(--c,#B149E0)}\n.ahead::before{content:\"\";position:absolute;width:300px;height:300px;border-radius:50%;right:-90px;top:-150px;background:radial-gradient(circle,rgba(255,255,255,.3),transparent 65%);pointer-events:none}\n.ahead>*{position:relative}\n.ahead h2{margin:0;font-size:clamp(20px,2.4vw,26px);font-weight:700;letter-spacing:-.02em;line-height:1.15}\n.ahead .sub{font-size:15px;font-weight:500;opacity:.9}\n.ahead .muted,.ahead p{color:rgba(255,255,255,.88)}\n.ahead .mono{font-family:inherit;font-weight:800}\n.ahrow{display:flex;gap:14px;align-items:center}.ahtxt{display:flex;flex-direction:column;gap:6px;min-width:0;flex:1}\n.ahead .ico{order:2;width:68px;height:68px;padding:6px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.28);box-shadow:none}\n.chips{display:flex;flex-wrap:wrap;gap:8px}\n.chip{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;padding:4px 10px;border-radius:9px;background:rgba(255,255,255,.2);color:#fff;border:1px solid rgba(255,255,255,.28)}\n.hachip,.ha{display:inline-flex;align-items:center;gap:6px;background:#fff;color:#E11D48;border:0;font-weight:700;font-size:12.5px;padding:4px 10px;border-radius:9px}\n.ha.mini{font-size:10.5px;padding:2px 7px;margin-left:8px;vertical-align:2px;background:var(--red-soft);color:var(--red)}\n/* ---------- verdict + notes ---------- */\n.verdict{border-radius:20px;padding:16px 18px;border:1px solid}\n.verdict h3{margin:0 0 6px;display:flex;align-items:center;gap:10px;font-size:18px;font-weight:700}\n.vic{width:34px;height:34px;flex-shrink:0;display:grid;place-items:center}\n.verdict ul{margin:0;padding-left:20px;font-size:14.5px;line-height:1.55}\n.verdict li{margin:3px 0}.verdict li.muted{font-style:italic;color:inherit;opacity:.85}\n.verdict .src{font-size:12.5px;opacity:.85;margin-top:8px}\n.alertline{margin-top:8px;padding:10px 12px;border-radius:12px;background:var(--red-soft);color:var(--red-ink);font-size:14px}\n.v-green{background:var(--green-soft);border-color:#A7F3D0;color:var(--green-ink)}\n.v-amber{background:var(--amber-soft);border-color:#FCD34D;color:var(--amber)}\n.v-red{background:var(--red-soft);border-color:#FDA4AF;color:var(--red-ink);box-shadow:0 0 0 4px rgba(225,29,72,.1)}\n.ax-shell[data-theme=\"dark\"] .v-green{border-color:#065F46}.ax-shell[data-theme=\"dark\"] .v-amber{border-color:#92400E}.ax-shell[data-theme=\"dark\"] .v-red{border-color:#9F1239}\n.note{border-radius:14px;padding:12px 14px;font-size:14.5px;line-height:1.5;display:flex;gap:8px;align-items:flex-start}\n.note.info{background:var(--info-soft);color:var(--info-ink)}.note.warn{background:var(--amber-soft);color:var(--amber)}.note.bad{background:var(--red-soft);color:var(--red-ink)}.note.ok{background:var(--green-soft);color:var(--green-ink)}\n/* ---------- forms ---------- */\n.refine{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}\n.refine label,.qp label{display:flex;flex-direction:column;gap:5px;font-size:13px;font-weight:500;color:var(--ink2);flex:1 1 120px;min-width:0}\n.refine input,.refine select,.qp input,.qp select{height:44px;border-radius:12px;border:1px solid var(--line2);background:var(--input);padding:0 12px;font-size:15px;color:var(--ink);width:100%}\n/* ---------- result tiles ---------- */\n.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px}\n.tile{display:flex;gap:12px;align-items:center;border-radius:20px;padding:14px;background:var(--card);border:1px solid var(--line);box-shadow:var(--shadow);min-width:0}\n.tt{display:flex;flex-direction:column;gap:2px;min-width:0}\n.tile i{font-style:normal;font-size:12px;font-weight:600;letter-spacing:.04em;color:var(--mut);display:flex;align-items:center;gap:6px}\n.tile b{font-size:21px;font-weight:700;letter-spacing:-.01em;overflow-wrap:anywhere;line-height:1.2}\n.tile b.sm{font-size:15px;line-height:1.4}\n.tile span:not(.tl){font-size:13px;color:var(--ink2);overflow-wrap:anywhere}\n.tile.ok{border-color:#A7F3D0;background:var(--green-soft)}.tile.ok span:not(.tl){color:var(--green-ink)}\n.tile.bad{border-color:#FDA4AF;background:var(--red-soft)}.tile.bad span:not(.tl){color:var(--red-ink);font-weight:600}\n.tile.wide{grid-column:1/-1}\n.actions{display:flex;flex-wrap:wrap;gap:10px}\n/* ---------- monograph stats (identical layout to Admixa) ---------- */\n.stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}\n.stat{display:flex;gap:14px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:22px;padding:16px;box-shadow:var(--shadow);min-width:0}\n.stat dl{margin:0;min-width:0}\n.stat dt{font-size:13px;color:var(--mut);font-weight:500}\n.stat dd{margin:2px 0 0;font-size:17px;font-weight:700;letter-spacing:-.01em;line-height:1.25;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}\n.mcardwrap .stats{grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:10px}\n/* ---------- search results ---------- */\n.mcardwrap .ahead:only-child{margin:0}\n.rlist{display:flex;flex-direction:column;gap:8px}\n.ritem{display:flex;align-items:center;gap:12px;text-align:left;padding:10px 14px;border-radius:16px;border:1px solid var(--line);background:var(--card);min-height:60px;color:var(--ink)}\n.ritem:hover{border-color:#C4B5FD;box-shadow:var(--shadow)}\n.ritem>svg{color:var(--mut)}\n.rtxt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.rtxt b{font-weight:600}.rtxt span{font-size:13px;color:var(--ink2);overflow-wrap:anywhere}\n.tw{overflow-x:auto}\n.cmp{width:100%;border-collapse:collapse;font-size:14px;min-width:520px}\n.cmp th,.cmp td{text-align:left;vertical-align:top;padding:10px;border-bottom:1px solid var(--line);white-space:pre-line}\n/* ---------- library ---------- */\n.lib{display:flex;flex-direction:column;gap:14px}\n.libhead{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px}\n.libhead h2{margin:0;font-size:24px;font-weight:700;letter-spacing:-.02em}\n.filter{display:flex;align-items:center;gap:8px;padding:0 14px;height:46px;border-radius:14px;border:1px solid var(--line);background:var(--card);box-shadow:var(--shadow);color:var(--mut);flex:0 1 340px;min-width:0}\n.filter input{border:0;background:transparent;outline:none;flex:1;min-width:0;height:44px;color:var(--ink)}\n.cats{display:flex;flex-wrap:wrap;gap:8px}\n.cat{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 14px 0 8px;border-radius:12px;border:1px solid var(--line);background:var(--card);font-size:14px;font-weight:500;color:var(--ink2);box-shadow:var(--shadow)}\n.cdot{width:26px;height:26px;border-radius:8px;background:var(--g);display:grid;place-items:center;padding:4px;flex-shrink:0}\n.cat em{font-style:normal;font-size:12px;font-weight:600;color:var(--mut)}\n.cat.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}.cat.on em{color:inherit;opacity:.7}\n.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:14px}\n.mcard{display:flex;flex-direction:column;gap:10px;text-align:left;padding:16px;border-radius:22px;border:1px solid var(--line);background:var(--card);box-shadow:var(--shadow);min-height:132px;color:var(--ink);transition:transform .15s,box-shadow .15s}\n.mcard:hover{transform:translateY(-2px);box-shadow:var(--shadow-lg)}\n.mcard.is-ha{box-shadow:inset 0 3px 0 #F43F5E,var(--shadow)}\n.mc-head{display:flex;align-items:center;gap:12px}\n.mc-top{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:12px;font-weight:600;letter-spacing:.04em;color:var(--c)}\n.mcard b{font-size:17.5px;font-weight:600;line-height:1.25;letter-spacing:-.01em}\n.mc-sub{font-size:13px;color:var(--mut)}\n/* ---------- monograph page ---------- */\n.backlink{align-self:flex-start;display:inline-flex;align-items:center;gap:8px;min-height:42px;padding:0 14px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink2);font-weight:600;box-shadow:var(--shadow)}\n.dhero{position:relative;overflow:hidden;border-radius:28px;background:var(--g,var(--grad));color:#fff;padding:28px 32px;box-shadow:0 30px 60px -30px var(--c,#B149E0);display:flex;align-items:center;gap:18px}\n.dhero::before{content:\"\";position:absolute;width:380px;height:380px;border-radius:50%;right:-80px;top:-160px;background:radial-gradient(circle,rgba(255,255,255,.3),transparent 65%)}\n.dhero.ha{background:linear-gradient(135deg,#FB923C 0%,#F43F5E 55%,#BE123C 100%);--c:#F43F5E}\n.dh-txt{position:relative;flex:1;min-width:0}\n.dhero h1{margin:12px 0 0;font-size:clamp(28px,3.6vw,42px);font-weight:600;letter-spacing:-.02em;line-height:1.08;overflow-wrap:anywhere}\n.aka{margin:8px 0 0;opacity:.9}\n.dh-art{position:relative;display:flex;align-items:flex-end;margin-right:8px}\n.dh-art .e3{filter:drop-shadow(0 18px 18px rgba(40,10,80,.35))}\n.dh-art .b1{width:58px;height:58px;transform:translate(18px,8px);z-index:1}.dh-art .b2{width:104px;height:104px;transform:rotate(-8deg)}\n.mcols{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start}\n.flow{flex:999 1 560px;min-width:0;display:flex;flex-direction:column;gap:16px}\n.side{flex:1 1 300px;min-width:0;display:flex;flex-direction:column;gap:16px}\n.card{border-radius:24px;padding:22px;background:var(--card);border:1px solid var(--line);box-shadow:var(--shadow);display:flex;flex-direction:column;gap:8px;min-width:0}\n.card h2{margin:0 0 6px;font-size:17px;font-weight:600;display:flex;align-items:center;gap:10px;letter-spacing:-.01em}\n.card p{font-size:14.5px;color:var(--ink2);overflow-wrap:anywhere}\n.card a{color:var(--acc);font-size:14px;line-height:1.45;overflow-wrap:anywhere}\n.warnc{background:var(--amber-soft);border-color:#FDE68A}.warnc p{color:var(--ink)}\n.ax-shell[data-theme=\"dark\"] .warnc{border-color:#92400E}\n.refok{display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:18px;background:var(--green-soft);color:var(--green-ink);font-size:14.5px}\n.refok b{font-weight:600}\n.rk{width:30px;height:30px;flex-shrink:0;display:grid;place-items:center}\n.steps{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column}\n.step{display:grid;grid-template-columns:64px minmax(0,1fr);gap:16px;padding-bottom:22px;position:relative}\n.step:not(:last-child)::before{content:\"\";position:absolute;left:31px;top:68px;bottom:4px;width:2px;background:var(--line2)}\n.stl{position:relative;width:64px;height:64px;border-radius:18px;background:var(--g);display:grid;place-items:center;padding:13px}\n.ax-shell[data-theme=\"dark\"] .stl{background:var(--soft)}\n.stl em{position:absolute;top:-8px;right:-8px;width:26px;height:26px;border-radius:50%;background:var(--grad);color:#fff;font-style:normal;font-size:13px;font-weight:700;display:grid;place-items:center;border:3px solid var(--card)}\n.stx{padding-top:6px;min-width:0}\n.stx b{display:block;font-size:16.5px;font-weight:600;margin-bottom:6px}\n.stx p{font-size:15px;color:var(--ink2);margin:3px 0;overflow-wrap:anywhere}\n.vchips{display:flex;flex-wrap:wrap;gap:8px;margin:2px 0 8px}\n.vchip{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 12px 0 8px;border-radius:11px;background:#E0F2FE;color:#0369A1;font-weight:600;font-size:14px}\n.ax-shell[data-theme=\"dark\"] .vchip{background:#0C2A44;color:#BAE6FD}\n.xsec{margin-top:8px;padding:12px 14px;border-radius:14px;background:var(--soft)}\n.xsec b{display:block;margin-bottom:4px}.xsec p{font-size:14px;color:var(--ink2)}\n.cbox{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:6px;padding:12px 14px;border-radius:16px;background:var(--soft);border:1px solid var(--line)}\n.cbox i{display:block;font-style:normal;font-size:12px;color:var(--mut)}.cbox b{font-size:16px;letter-spacing:.06em}\n.linkbtn{border:0;background:none;color:var(--acc);font-weight:600;font-size:14px;min-height:36px;padding:0 6px}\n.qp form{display:flex;flex-direction:column;gap:10px}\n.qrow{display:flex;gap:10px;flex-wrap:wrap}\n#qpOut{display:flex;flex-direction:column;gap:10px}\n.qres{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 12px;padding:12px;border-radius:14px;background:var(--soft);font-size:14px}\n.qres span{color:var(--mut)}.qres b{font-weight:600;overflow-wrap:anywhere}\n.ax-shell.mode-usage .top{display:none}\n.iconbtn.on{background:var(--grad);color:#fff;border-color:transparent}\n.adminbadge{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px 0 8px;border-radius:999px;background:#F1EAFF;color:#6D28D9;font-size:13px;font-weight:600;white-space:nowrap;max-width:200px;overflow:hidden;text-overflow:ellipsis}\n.ax-shell[data-theme=\"dark\"] .adminbadge{background:#2E2458;color:#DDD6FE}\n.actions-card .btn{width:100%;justify-content:flex-start}\n.btn.danger{background:var(--red-soft);color:var(--red);border-color:#FDA4AF}\n.btn:disabled{opacity:.6;cursor:progress}\n/* modal + toast */\n.scrim{position:fixed;inset:0;z-index:1000;background:rgba(26,21,48,.45);display:flex;align-items:center;justify-content:center;padding:16px;animation:rise .15s ease-out}\n.modal{width:100%;max-width:400px;background:var(--card);color:var(--ink);border-radius:24px;padding:22px;box-shadow:var(--shadow-lg);display:flex;flex-direction:column;gap:10px}\n.modal form{display:flex;flex-direction:column;gap:10px}\n.modal h3{margin:0;display:flex;align-items:center;gap:10px;font-size:19px}\n.modal label{display:flex;flex-direction:column;gap:5px;font-size:13.5px;font-weight:500;color:var(--ink2)}\n.modal input{height:46px;border-radius:12px;border:1px solid var(--line2);background:var(--input);padding:0 12px;font-size:16px;color:var(--ink)}\n.mrow{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}\n.err{color:var(--red);font-size:13.5px;min-height:18px;font-weight:500}\n.toast{position:fixed;left:50%;bottom:calc(24px + var(--admixa-bottom-offset,0px));transform:translateX(-50%);z-index:1001;background:var(--ink);color:var(--bg);padding:12px 18px;border-radius:14px;font-weight:600;box-shadow:var(--shadow-lg);animation:rise .2s ease-out;max-width:90vw}\n.toast.bad{background:var(--red);color:#fff}\n/* editor */\n.editor{gap:14px}\n.egrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}\n.egrid label{display:flex;flex-direction:column;gap:6px;font-size:13.5px;font-weight:600;color:var(--ink2);min-width:0}\n.egrid .span2{grid-column:1/-1}\n.egrid input,.egrid select,.egrid textarea{border-radius:12px;border:1px solid var(--line2);background:var(--input);padding:10px 12px;font:inherit;font-size:15px;font-weight:400;color:var(--ink);width:100%}\n.egrid input,.egrid select{height:46px}\n.egrid textarea{resize:vertical;line-height:1.5;min-height:52px}\n.egrid .chk{flex-direction:row;align-items:center;gap:10px;align-self:end;height:46px;padding:0 12px;border-radius:12px;background:var(--red-soft);color:var(--red)}\n.egrid .chk input{width:20px;height:20px;accent-color:#E11D48}\n/* usage */\n.ufilters{display:flex;flex-wrap:wrap;gap:10px;align-items:center}\n.seg{display:inline-flex;padding:4px;border-radius:14px;background:var(--card);border:1px solid var(--line);box-shadow:var(--shadow);gap:2px;flex-wrap:wrap}\n.seg button{border:0;background:none;min-height:36px;padding:0 12px;border-radius:10px;font-size:13.5px;font-weight:500;color:var(--ink2)}\n.seg button[aria-pressed=\"true\"]{background:var(--grad);color:#fff}\n.usel{display:inline-flex;align-items:center;gap:8px;height:46px;padding:0 6px 0 12px;border-radius:14px;background:var(--card);border:1px solid var(--line);box-shadow:var(--shadow)}\n.usel select{border:0;background:transparent;height:40px;font-size:14px;color:var(--ink);max-width:200px}\n.sp{flex:1}\n.kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}@media (max-width:860px){.kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}\n.kpi{display:flex;align-items:center;gap:14px;padding:16px;border-radius:22px;background:var(--card);border:1px solid var(--line);box-shadow:var(--shadow);min-width:0}\n.kpi dl{margin:0}.kpi dd{margin:0;font-size:28px;font-weight:700;letter-spacing:-.02em;line-height:1.1}.kpi dd small{font-size:16px;margin-left:2px}.kpi dt{font-size:13px;color:var(--mut);font-weight:500}\n.kpi.warn{border-color:#FDA4AF;background:var(--red-soft)}\n.g2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:16px}\n.rank{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}\n.rank li{display:grid;grid-template-columns:26px minmax(0,1fr) auto;gap:4px 10px;align-items:center}\n.rank .no{width:26px;height:26px;border-radius:8px;background:var(--soft);display:grid;place-items:center;font-size:12.5px;font-weight:700;color:var(--ink2)}\n.rank .lbl{min-width:0;overflow-wrap:anywhere;font-size:14.5px}.rank .lbl small{display:block;font-size:11.5px;color:var(--mut)}\n.rank b{font-size:15px}\n.rank .bar{grid-column:2/-1;height:6px;border-radius:99px;background:var(--soft);overflow:hidden}.rank .bar i{display:block;height:100%;border-radius:inherit;background:var(--grad)}\n.rank.alert .bar i{background:linear-gradient(90deg,#FB7185,#E11D48)}\n.hours{display:grid;grid-template-columns:repeat(24,minmax(0,1fr));gap:3px;height:150px;align-items:end;padding-bottom:18px}\n.hb{position:relative;height:100%;display:flex;align-items:flex-end}.hb i{display:block;width:100%;min-height:2px;border-radius:5px 5px 2px 2px;background:var(--grad)}\n.hb.pk i{background:linear-gradient(#FCD34D,#F97316)}.hb em{position:absolute;bottom:-18px;left:0;font-style:normal;font-size:10.5px;color:var(--mut)}\n.tbl{width:100%;border-collapse:collapse;font-size:14px;min-width:560px}\n.tbl th{text-align:left;font-size:12px;font-weight:600;color:var(--mut);padding:8px 10px;border-bottom:1px solid var(--line)}\n.tbl td{padding:10px;border-bottom:1px solid var(--line);vertical-align:top;overflow-wrap:anywhere}\n.lk{border:0;background:none;padding:0;color:var(--acc);font-weight:600;text-align:left;cursor:pointer}\n.vb{display:inline-block;font-size:11px;font-weight:700;padding:2px 8px;border-radius:7px}\n.vb-green{background:var(--green-soft);color:var(--green-ink)}.vb-amber{background:var(--amber-soft);color:var(--amber)}.vb-red{background:var(--red-soft);color:var(--red)}\n.sk{height:320px;border-radius:24px;background:linear-gradient(90deg,var(--soft),var(--card),var(--soft));background-size:200% 100%;animation:sk 1.2s infinite}\n@keyframes sk{to{background-position:-200% 0}}\n@media print{.top,.backlink,.composer,.actions-card,.qp,.toast{display:none!important}.ax-shell{background:#fff}}\n@media (max-width:1100px){.stats{grid-template-columns:repeat(2,minmax(0,1fr))}}\n@media (max-width:860px){.hero-art{display:none}}\n@media (max-width:560px){\n  .adminbadge{display:none}.egrid{grid-template-columns:1fr}.kpi dd{font-size:24px}.ufilters .sp{display:none}\n  .top{gap:8px;padding:10px 12px}.topr{gap:6px}.iconbtn{width:40px;height:40px;border-radius:12px}.brand i{display:none}.brand b{font-size:19px}.orb{width:40px;height:40px}.status{display:none}\n  .hero{border-radius:24px;padding:22px 18px}.hero h1{font-size:27px}.lead{font-size:15px}\n  .ask{flex-wrap:wrap;padding:8px}.ask .btn{width:100%}.askic{display:none}\n  .composer .ask{flex-wrap:nowrap;padding:6px 6px 6px 12px}.composer .ask .btn{width:auto;padding:0 14px}.sendtxt{display:none}\n  .msg.ai{grid-template-columns:minmax(0,1fr)}.msg.ai .orb.sm{display:none}.msg.me{max-width:90%}.mcardwrap{padding:10px;border-radius:20px}\n  .ahead{padding:16px}.ahead .ico{width:54px;height:54px}\n  .cats{flex-wrap:nowrap;overflow-x:auto;scroll-snap-type:x proximity;padding-bottom:6px;margin-inline:-4px;padding-inline:4px;scrollbar-width:thin}.cat{flex:0 0 auto;scroll-snap-align:start}\n  .dhero{padding:22px 18px;border-radius:24px}.dhero h1{font-size:26px}.dh-art{display:none}\n  .stats{grid-template-columns:1fr;gap:8px}.stat{padding:10px 12px;border-radius:16px}.stat .tl{width:44px;height:44px;border-radius:13px}.stat .tl .e3{width:28px;height:28px}.stat dd{-webkit-line-clamp:3;font-size:15.5px}\n  .tile b{font-size:18px}\n  .step{grid-template-columns:52px minmax(0,1fr);gap:12px}.stl{width:52px;height:52px;padding:10px;border-radius:15px}.step:not(:last-child)::before{left:25px;top:56px}\n  .card{padding:16px;border-radius:20px}\n  .acopen,.achint{display:none}.cmp{font-size:13px}\n}\n@media (prefers-reduced-motion:reduce){.msg.enter,.mcard,.ax-shell,.ac{animation:none;transition:none}}\n\n.vchip.vno{background:#FDECEE;color:#A61B29;font-weight:600;padding:0 12px}\n.ax-shell[data-theme=\"dark\"] .vchip.vno{background:#3A1418;color:#FFB3BA;border-color:#6B2A31}";
function makeAdmixa(DATA){
  let ROOT=null;const R={querySelector:s=>ROOT?ROOT.querySelector(s):null,querySelectorAll:s=>ROOT?ROOT.querySelectorAll(s):[]};
  const st={ctx:{}},isAdmin=()=>false,live=()=>false;
  const $ = s => R.querySelector(s), $$ = s => [...R.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const F = PREP.fmt, drugs = DATA.slice().sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
  NLU.index(drugs);
  const byId = id => drugs.find(d => d.id === id);
  /* Colour code by family — anti-infectives: blue/violet/pink · blood: rose · fluids & nutrition: amber/green ·
     biologics & immune: indigo/purple/blue · other systems: teal/crimson/fuchsia/peach. High alert is a separate red badge. */
  const CAT = {
    'Antibacterial':{g:'linear-gradient(135deg,#A78BFA,#8B5CF6 45%,#EC4899)',c:'#B149E0',e:'bacteria'},
    'Antifungal':{g:'linear-gradient(135deg,#C084FC,#9333EA)',c:'#9333EA',e:'mushroom'},
    'Antiviral':{g:'linear-gradient(135deg,#7C3AED,#3730A3 50%,#0F172A)',c:'#7C3AED',e:'virus'},
    'Anticoagulant':{g:'linear-gradient(135deg,#FB7185,#E11D48)',c:'#E11D48',e:'blood'},
    'Electrolyte':{g:'linear-gradient(135deg,#FDBA74,#F97316 50%,#EC4899)',c:'#F97316',e:'sparkles'},
    'Corticosteroid':{g:'linear-gradient(135deg,#FCD34D,#F59E0B)',c:'#F59E0B',e:'testtube'},
    'Immunosuppressant':{g:'linear-gradient(135deg,#F0ABFC,#D946EF 50%,#8B5CF6)',c:'#D946EF',e:'shield'},
    'Hematologic':{g:'linear-gradient(135deg,#F87171,#DC2626 50%,#991B1B)',c:'#DC2626',e:'blood'},
    'Chemotherapy':{g:'linear-gradient(135deg,#C084FC,#7E22CE 55%,#581C87)',c:'#7E22CE',e:'biohazard'},
    'Catheter lock':{g:'linear-gradient(135deg,#6EE7B7,#10B981 50%,#0F766E)',c:'#10B981',e:'lock'},
    'Monoclonal antibody':{g:'linear-gradient(135deg,#A5B4FC,#6366F1 50%,#4338CA)',c:'#6366F1',e:'dna'},
    'Ophthalmic':{g:'linear-gradient(135deg,#5EEAD4,#06B6D4 50%,#3B82F6)',c:'#06B6D4',e:'eye'},
    'Immunoglobulin':{g:'linear-gradient(135deg,#FDE68A,#F59E0B 50%,#B45309)',c:'#D97706',e:'shield'},
    'Vasopressor':{g:'linear-gradient(135deg,#FDA4AF,#E11D48 50%,#9F1239)',c:'#E11D48',e:'heart'},
    'Endocrine':{g:'linear-gradient(135deg,#7DD3FC,#0EA5E9 50%,#0369A1)',c:'#0EA5E9',e:'syringe'},
    'Metabolic':{g:'linear-gradient(135deg,#99F6E4,#14B8A6 50%,#0F766E)',c:'#14B8A6',e:'alembic'},
    'Nutrition':{g:'linear-gradient(135deg,#BEF264,#65A30D 55%,#3F6212)',c:'#65A30D',e:'apple'},
    'Enzyme replacement':{g:'linear-gradient(135deg,#C4B5FD,#7C3AED 50%,#4C1D95)',c:'#7C3AED',e:'dna'},
    'Antidote':{g:'linear-gradient(135deg,#86EFAC,#22C55E 50%,#15803D)',c:'#22C55E',e:'shield'},
    'Thrombolytic':{g:'linear-gradient(135deg,#FCA5A5,#EF4444 50%,#7F1D1D)',c:'#EF4444',e:'blood'},
    'Gastrointestinal':{g:'linear-gradient(135deg,#FDE68A,#EAB308 50%,#A16207)',c:'#EAB308',e:'pill'},
    'Local anaesthetic':{g:'linear-gradient(135deg,#BAE6FD,#38BDF8 50%,#0369A1)',c:'#38BDF8',e:'syringe'},
    'Antihypertensive':{g:'linear-gradient(135deg,#FBCFE8,#EC4899 50%,#9D174D)',c:'#EC4899',e:'heart'},
    'Antiprotozoal':{g:'linear-gradient(135deg,#D9F99D,#84CC16 50%,#3F6212)',c:'#84CC16',e:'bacteria'}
  };
  const DEF = { g: 'linear-gradient(135deg,#94A3B8,#64748B)', c: '#64748B', e: 'syringe' };
  const HA = { g: 'linear-gradient(135deg,#FB923C,#F43F5E 55%,#BE123C)', c: '#F43F5E', e: 'warning' };
  const ALL = { g: 'linear-gradient(135deg,#8B5CF6 0%,#C04BD9 50%,#EC4899 100%)', c: '#8B5CF6', e: 'pill' };
  const cv = k => { const x = CAT[k] || (k === 'High alert' ? HA : k === 'All' ? ALL : DEF); return `--c:${x.c};--g:${x.g}`; };
  const dv = d => cv(d.drugClass);
  /* a gradient tile holding a 3D icon, as in the Admixa monograph */
  const tile = (name, g, cls = '') => `<span class="tl ${cls}"${g ? ` style="--g:${g}"` : ''}>${e3(name)}</span>`;
  const G = { purple: 'linear-gradient(135deg,#C084FC,#8B5CF6)', amber: 'linear-gradient(135deg,#FCD34D,#F97316)', blue: 'linear-gradient(135deg,#7DD3FC,#3B82F6)', green: 'linear-gradient(135deg,#86EFAC,#10B981)', pink: 'linear-gradient(135deg,#F9A8D4,#EC4899)', rose: 'linear-gradient(135deg,#FB7185,#E11D48)', sky: 'linear-gradient(135deg,#A5F3FC,#06B6D4)', indigo: 'linear-gradient(135deg,#A5B4FC,#6366F1)' };
  const CLS = Object.fromEntries(Object.entries(CAT).map(([k, v]) => [k, v.c]));
  const HA_C = '#EF4444';
  const col = d => (CAT[d.drugClass] || DEF).c;
  const e3 = (name, cls = 'e3') => AX_ICONS[name] ? `<img class="${cls}" src="${AX_ICONS[name]}" alt="" aria-hidden="true">` : '';
  const catIcon = d => e3((CAT[d.drugClass] || DEF).e);
  const haBadge = d => d.highAlert ? `<span class="ha">${e3('warning', 'e3s')}HIGH ALERT</span>` : '';
  const ICON = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    spark: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', back: '<path d="m12 19-7-7 7-7M19 12H5"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>', alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h0"/>',
    stop: '<circle cx="12" cy="12" r="9"/><path d="M8 8l8 8M16 8l-8 8"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    book: '<path d="M5 4h11l3 3v13H5z"/><path d="M9 11h6M9 15h6"/>', vial: '<path d="M9 3h6M10 3v4l-4 9a4 4 0 0 0 3.6 5.7h4.8A4 4 0 0 0 18 16l-4-9V3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', drop: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
    thermo: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/>', beaker: '<path d="M8 3h8M9 3v6L4 20h16L15 9V3"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    send: '<path d="M5 12h13M12 5l7 7-7 7"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>', sq: '<rect x="7" y="7" width="10" height="10" rx="2"/>', check: '<path d="m5 12 5 5 9-10"/>'
  };
  const ic = (n, c = 'currentColor', s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
  const lines = s => esc(s).split('\n').filter(x => x.trim()).map(x => `<p>${x}</p>`).join('');

  const hm = m => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`;
  /* ---------------- answer engine ---------------- */
  const FREQ_TXT = t => t === 24 ? 'every 24 h' : `every ${t} h`;
  function prepAnswer(d, p) {
    const pid = NLU.PREPMAP[d.id], drug = PREP.D.find(x => x.id === pid);
    const dose = p.dose;
    let plan = null, err = null;
    try { plan = PREP.plan(drug, dose, { wt: p.wt, now: new Date() }); } catch (e) { err = e.message; }
    const sc = checkDose(pid, dose, { tau: p.tau, wt: p.wt, crcl: p.crcl });
    return { kind: 'prep', d, drug, p, plan, sc, err };
  }
  function topicMatches(p) {
    const classWords = Object.keys(CLS).map(c => [c, new RegExp('\\b' + c.toLowerCase().replace(/ /g, '\\s*').replace(/l$/, 'l?') + 's?\\b')]);
    const cls = p.topic === 'lock' ? ['Catheter lock'] : /\b(enzymes?|ert)\b/.test(p.t) ? ['Enzyme replacement'] : /\b(chemo|cytotoxics?|antineoplastics?)\b/.test(p.t) ? ['Chemotherapy'] : classWords.filter(([c, re]) => re.test(p.t)).map(([c]) => c);
    const ha = /high.?alert/.test(p.t);
    /* precise wording for each topic; a mention that rules the topic out ("DO NOT REFRIGERATE", "incompatible with dextrose", "no filter") does not count */
    const only = /\bonly\b/.test(p.t), tk = p.topic === 'dextrose' && only ? 'dextroseOnly' : p.topic === 'saline' && only ? 'salineOnly' : p.topic;
    const topicRe = TOPIC_RE[tk] === undefined ? null : TOPIC_RE[tk];
    const negOk = tk === 'dextroseOnly' || tk === 'salineOnly';
    const hitLine = l => { if (!topicRe) return false; const re = new RegExp(topicRe.source, 'gi'); let m, any = false; const spans = []; let n; const NR = new RegExp(NEG.source, 'gi'); while ((n = NR.exec(l))) spans.push([n.index, n.index + n[0].length]);
      while ((m = re.exec(l))) { any = true; if ((negOk || !spans.some(([a, b]) => m.index >= a && m.index < b)) && onlyOk(l, m)) return true; if (!m[0].length) re.lastIndex++; } return false; };
    /* "X only" must stand alone: "NS or D5W only", "NS/D5W only" and "D5W only if used immediately" are not dextrose-only */
    const onlyOk = (l, m) => { if (!negOk || !/only/i.test(m[0])) return true; const before = l.slice(Math.max(0, m.index - 14), m.index), after = l.slice(m.index + m[0].length, m.index + m[0].length + 24);
      return !/(\bor|\/|,|\band|\+)\s*$/i.test(before) && !/^\s*(?:if|when|for|in\s+emergenc|within|unless)\b/i.test(after); };
    const words = (p.topic === 'lock' || (cls[0] === 'Enzyme replacement' && /\b(enzymes?|ert)\b/.test(p.t)) || (cls[0] === 'Chemotherapy' && /\b(chemo\w*|cytotoxics?|antineoplastics?)\b/.test(p.t) && !p.t.replace(/\b(chemo\w*|cytotoxics?|antineoplastics?|drugs?|medicines?|list|show|all|the|which|what|are|monographs?|preparations?)\b/g,'').trim())) ? [] : p.t.split(' ').filter(w => w.length > 3 && !/^(which|what|that|with|need|needs|does|have|from|they|there|their|about|avoid|give|show|list|medicines?|drugs?|antifungals?|antibacterials?|antivirals?|electrolytes?)$/.test(w));
    let pool = drugs.filter(d => (!cls.length || cls.includes(d.drugClass)) && (!ha || d.highAlert));
    const fields = ['diluents', 'dilution', 'reconstitution', 'rate', 'stability', 'comments', 'storage', 'maxConc'];
    const res = [];
    pool.forEach(d => {
      let hit = null;
      for (const f of fields) {
        const v = d[f] || ''; if (!v) continue;
        const L = v.split('\n');
        if (topicRe ? L.some(hitLine) : (words.length && words.some(w => v.toLowerCase().includes(w)))) {
          const line = L.find(l => topicRe ? hitLine(l) : words.some(w => l.toLowerCase().includes(w))) || v;
          hit = { f, line }; break;
        }
      }
      if (hit || (!topicRe && !words.length && (cls.length || ha))) res.push({ d, hit });
    });
    return { kind: 'search', p, cls, res: res.slice(0, (topicRe || (cls.length && !words.length)) ? 250 : 30), total: res.length, topic: p.topic, tk, words };
  }
  const AX_short = d => d.name.replace(/\s*\d[\d.]*\s*mg\/mL.*$/i, '').trim();
  function answer(q) {
    q = (q || '').trim(); if (!q) return null;
    const p = NLU.parse(q, drugs);
    if (p.intent === 'cerner') { const d = drugs.find(x => (x.cernerCodes || []).includes(p.cerner)); return d ? { kind: 'mono', d, p, note: `Cerner ${p.cerner} matches this medicine.` } : { kind: 'none', p, msg: `No medicine in Admixa has Cerner item number ${p.cerner}.` }; }
    if (p.intent === 'prep') return prepAnswer(byId(p.drugs[0].id), p);
    if (p.intent === 'compare') return { kind: 'compare', p, a: byId(p.drugs[0].id), b: byId(p.drugs[1].id) };
    /* one medicine stocked as several strengths (e.g. amphotericin eye drops 2 and 5 mg/mL) and no strength asked: list every strength */
    if (p.intent === 'monograph' && p.drugs.length > 1 && !p.dose && !p.perKg) { const fam = d => NLU.norm(d.name).split(' ')[0] + '|' + d.drugClass; const L = p.drugs.map(h => byId(h.id)).filter(Boolean); if (L.length > 1 && L.every(d => fam(d) === fam(L[0])) && !/\d/.test(p.t)) return { kind: 'search', p, res: L.map(d => ({ d })), cls: [L[0].drugClass], words: [], strengths: true }; }
    if (p.intent === 'monograph') { const d = byId(p.drugs[0].id); return { kind: 'mono', d, p, note: (p.dose || p.perKg) ? `The dose calculator does not cover ${d.name} yet — showing its monograph so you can prepare it from the label data.` : '' }; }
    const s = topicMatches(p); if (s.res.length) return s;
    // fuzzy name fallback
    const t = p.t; const f = drugs.filter(d => NLU.norm(d.name + ' ' + (d.aliases || '')).includes(t)).slice(0, 12);
    return f.length ? { kind: 'search', p, res: f.map(d => ({ d })), cls: [], words: [] } : { kind: 'none', p, msg: 'I could not match that to a medicine or topic in Admixa. Try a medicine name with a dose, e.g. "meropenem 2 g q8h", or a Cerner number.' };
  }

  /* ---------------- renderers ---------------- */
  const verdictHTML = sc => {
    if (!sc) return '';
    const T = { green: ['check', 'Dose within the safe range'], amber: ['warning', 'Check before preparing'], red: ['prohibited', 'Dose exceeds the maximum — do not prepare until verified'] }[sc.level];
    const items = [...sc.red.map(x => `<li><b>${esc(x)}</b></li>`), ...sc.amber.map(x => `<li>${esc(x)}</li>`), ...(sc.level === 'green' ? sc.ok.map(x => `<li>${esc(x)}</li>`) : []), ...sc.skip.map(x => `<li class="muted">${esc(x)}</li>`)];
    return `<section class="verdict v-${sc.level}" role="status"><h3><span class="vic">${e3(T[0])}</span>${T[1]}</h3><ul>${items.join('')}</ul>${sc.alert ? `<p class="alertline"><b>Safety alert:</b> ${esc(sc.alert)}</p>` : ''}<p class="src">${esc(sc.src)}</p></section>`;
  };
  const refine = p => `<form class="refine" data-refine autocomplete="off">
      <label>Weight (kg)<input name="wt" inputmode="decimal" value="${p.wt ?? ''}" placeholder="—"></label>
      <label>Frequency<select name="tau"><option value="">—</option>${[4, 6, 8, 12, 24, 36, 48].map(t => `<option value="${t}" ${p.tau === t ? 'selected' : ''}>q${t}h</option>`).join('')}</select></label>
      <label>CrCl (mL/min)<input name="crcl" inputmode="decimal" value="${p.crcl ?? ''}" placeholder="—"></label>
      <button class="btn ghost" type="submit">Update check</button></form>`;
  function renderPrep(a) {
    const { d, plan: r, sc, p } = a;
    if (!r) return `<div class="card">${esc(a.err || 'Could not calculate.')}</div>`;
    const V = r.vials, B = r.bag, recon = V.counts.filter(c => c.vial.add > 0);
    const dt = x => x ? x.toLocaleString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    const label = [`${d.name.toUpperCase()} ${F(p.dose)} mg`, `${F(B.total)} mL total (${F(r.conc, 2)} mg/mL)`, `Infuse over ${hm(r.min)} at ${F(r.rate)} mL/h`, r.bud.rt ? `Use by (room temp): ${dt(r.bud.rt)}` : '', r.bud.fr ? `Use by (2–8°C): ${dt(r.bud.fr)}` : '', `Dose check: ${sc ? sc.level.toUpperCase() : 'n/a'}`, 'Prepared by: ______  Checked by: ______'].filter(Boolean).join('\n');
    a.label = label;
    return `
    <div class="ahead" style="${dv(d)}"><div class="ahrow"><span class="ico">${catIcon(d)}</span><div class="ahtxt"><div class="chips"><span class="chip">${esc(d.drugClass)}</span>${haBadge(d)}</div><h2>${esc(d.name)} · <span class="mono">${F(p.dose)} mg</span>${p.tau ? ` <span class="sub">${FREQ_TXT(p.tau)}</span>` : ''}</h2>${p.perKg ? `<p class="muted">${p.perKg} mg/kg × ${p.wt} kg</p>` : ''}</div></div></div>
    ${verdictHTML(sc)}
    ${refine(p)}
    <div class="tiles">
      <div class="tile">${tile('package', G.indigo, 'sm')}<div class="tt"><i>01 · VIALS</i><b>${V.counts.map(c => `${c.n} × ${c.vial.mg >= 1000 ? F(c.vial.mg / 1000) + ' g' : c.vial.mg + ' mg'}`).join(' + ')}</b><span>${V.waste > 0 ? F(V.waste) + ' mg discarded' : 'No waste'}</span></div></div>
      ${recon.length ? `<div class="tile">${tile('syringe', G.purple, 'sm')}<div class="tt"><i>02 · RECONSTITUTE</i><b>${recon.map(c => c.vial.add + ' mL').join(' / ')}</b><span>${esc(recon[0].vial.dil)} → ${F(recon[0].vial.conc, 1)} mg/mL</span></div></div>` : `<div class="tile">${tile('syringe', G.purple, 'sm')}<div class="tt"><i>02 · SOLUTION</i><b>Ready to use</b><span>${F(V.counts[0].vial.conc, 1)} mg/mL</span></div></div>`}
      <div class="tile">${tile('testtube', G.pink, 'sm')}<div class="tt"><i>03 · DRAW UP</i><b>${F(V.drawMl, 2)} mL</b><span>${V.draws.map(x => F(x.ml, 1)).join(' + ')} mL</span></div></div>
      <div class="tile">${tile('droplet', G.blue, 'sm')}<div class="tt"><i>04 · ${B.how === 'qs' ? 'MAKE UP TO' : 'BAG'}</i><b>${F(B.how === 'qs' ? B.total : B.bag)} mL</b><span>${esc(d.diluents ? r.drug.diluents : '')}</span></div></div>
      <div class="tile ${r.concOk ? 'ok' : 'bad'}">${tile('target', G.sky, 'sm')}<div class="tt"><i>05 · FINAL CONC</i><b>${F(r.conc, 2)} mg/mL</b><span>${r.concOk ? '✓ within limits' : '✕ OUT OF RANGE'}${r.drug.max ? ` · max ${r.drug.max}` : ''}</span></div></div>
      <div class="tile">${tile('stopwatch', G.amber, 'sm')}<div class="tt"><i>06 · INFUSE</i><b>${hm(r.min)}</b><span>Pump ${F(r.rate)} mL/h</span></div></div>
      <div class="tile wide">${tile('calendar', G.green, 'sm')}<div class="tt"><i>07 · USE BY</i><b>${r.bud.fr ? dt(r.bud.fr) + ' (2–8°C)' : dt(r.bud.rt) + ' (room temp)'}</b><span>${esc(r.drug.stabTxt)}</span></div></div>
    </div>
    ${[...r.warn.map(w => `<p class="note bad">${esc(w)}</p>`), ...r.info.map(w => `<p class="note info">${esc(w)}</p>`), ...(r.drug.notes || []).map(w => `<p class="note warn">${esc(w)}</p>`)].join('')}
    <div class="actions"><button class="btn primary" type="button" data-open="${d.id}">${ic('book')}Open full monograph</button><button class="btn ghost" type="button" data-copy>${ic('copy')}<span>Copy label text</span></button></div>
    <p class="fine">Calculated from the Admixa monograph and label data. Follow the vial in hand if its reconstitution volume differs. Independent double-check for high-alert medicines.</p>`;
  }
  /* vehicles named only to rule them out ("Incompatible with normal saline", "avoid LR", "not D5W") are never shown as compatible */
  const NEG = /\b(?:in-?compatible|not\s+compatible|not\s+(?:to\s+be\s+)?(?:use|used|mix|mixed|dilute|diluted)|do\s+not(?:\s+use)?|don'?t|never|avoid(?:ing)?|except|not|no|without|instead\s+of|precipitates?\s+(?:in|with))\b[^.;:\n)]*/gi;
  const TOPIC_RE = {
    dextrose: /\bD5W\b|\bD10W?\b|\bdextrose\b|\bglucose\b/i,
    dextroseOnly: /\b(?:D5W|dextrose(?:\s*5\s*%)?|glucose(?:\s*5\s*%)?)\s*\(?\s*only\b|\bonly\s+(?:in\s+|with\s+)?(?:D5W|dextrose|glucose)\b|\b(?:in-?compatible|not\s+compatible)\s+with\s+(?:normal\s+saline|NS\b|sodium\s+chloride|saline)/i,
    saline: /\bNS\b|\bnormal\s+saline\b|\bsodium\s+chloride\s*0\.9|\b0\.9\s*%\s*(?:sodium\s+chloride|NaCl|saline)/i,
    salineOnly: /\b(?:NS|normal\s+saline|sodium\s+chloride\s*0\.9\s*%?)\s*\(?\s*only\b|\bonly\s+(?:in\s+|with\s+)?(?:NS|normal\s+saline|sodium\s+chloride)\b|\b(?:in-?compatible|not\s+compatible)\s+with\s+(?:dextrose|D5W|glucose)/i,
    filter: /\bfilter(?:s|ed)?\b|\bin-?line\s+filter|\bmicron\b|\b0\.2\s*(?:µm|um)\b/i,
    light: /\b(?:protect\w*|shield\w*|keep)\b[^.;\n]{0,40}\b(?:sun)?light\b|\blight[- ]?(?:protect\w*|sensitive)\b|\bamber\b/i,
    refrigerat: /\brefrigerat\w*|\bfridge\b|\b2\s*[–-]\s*8\s*°?\s*C\b/i,
    central: /\bcentral(?:ly)?\s+(?:venous\s+)?(?:line|vein|access|catheter|administration|route)\b|\b(?:CVC|CVAD|PICC)\b/i,
    'high alert': null };
  const TOPIC_TITLE = { dextrose: 'Medicines whose vehicle or preparation includes dextrose (D5W)', dextroseOnly: 'Medicines to be diluted in dextrose only (not saline)', saline: 'Medicines whose vehicle or preparation includes sodium chloride 0.9%', salineOnly: 'Medicines to be diluted in sodium chloride 0.9% only (not dextrose)', filter: 'Medicines given or prepared with a filter', light: 'Medicines to be protected from light', refrigerat: 'Medicines with refrigerated (2–8 °C) storage or stability', central: 'Medicines with a central-line instruction' };
  const vehAll = v => { const t = String(v || ''), neg = (t.match(NEG) || []).join(' '), pos = t.replace(NEG, ' '); return { pos: vehList(pos), no: vehList(neg).filter(x => !vehList(pos).includes(x)) }; };
  const vehShort = v => vehAll(v).pos;
  const vehList = v => { const out = []; const t = String(v || ''); [[/\b(NS|0\.9\s*%?\s*(sodium chloride|nacl)|normal saline)\b/i, 'NS 0.9%'], [/\bD5W\b|dextrose 5\s*%/i, 'D5W'], [/\bD10W\b|dextrose 10\s*%/i, 'D10W'], [/\bD5NS\b/i, 'D5NS'], [/\b(LR|lactated ringer'?s?|ringer'?s lactate)\b/i, 'Lactated Ringer’s'], [/\b(0\.45\s*%|½\s*NS|half.normal)/i, 'NS 0.45%'], [/\bSWFI\b|sterile water/i, 'SWFI']].forEach(([r, l]) => { if (r.test(t) && !out.includes(l)) out.push(l); }); return out; };
  const short1 = v => { const x = first(v).replace(/\s+/g, ' ').trim(); return x.length > 70 ? x.slice(0, 68) + '…' : x || '—'; };
  const stat = (icn, g, label, val) => `<div class="stat">${tile(icn, g)}<dl><dt>${esc(label)}</dt><dd>${esc(val)}</dd></dl></div>`;
  const keyTiles = d => `<div class="stats">${stat('testtube', G.purple, 'Max final concentration', short1(d.maxConc))}${stat(d.drugClass === 'Catheter lock' ? 'lock' : d.drugClass === 'Ophthalmic' ? 'eye' : 'stopwatch', G.amber, d.drugClass === 'Catheter lock' ? 'Dwell' : 'Infuse over', short1(d.rate))}${stat('droplet', G.blue, 'Vehicles', vehShort(d.diluents).join(' · ') || short1(d.diluents))}${stat('thermometer', G.green, /refrig|2.?8/i.test(d.stability || '') && !/room/i.test(first(d.stability)) ? 'Beyond-use date' : 'Stability', short1(d.stability))}</div>`;
  function renderMonoSummary(a) {
    const d = a.d;
    return `<div class="ahead" style="${dv(d)}"><div class="ahrow"><span class="ico">${catIcon(d)}</span><div class="ahtxt"><div class="chips"><span class="chip">${esc(d.drugClass)}</span>${haBadge(d)}</div><h2>${esc(d.name)}</h2>${d.aliases ? `<p class="muted">Also known as ${esc(d.aliases)}</p>` : ''}</div></div></div>
      ${a.note ? `<p class="note info">${esc(a.note)}</p>` : ''}${keyTiles(d)}
      <div class="actions"><button class="btn primary" type="button" data-open="${d.id}">${ic('book')}Open full monograph</button></div>`;
  }
  function renderSearch(a) {
    const title = a.topic ? `${TOPIC_TITLE[a.tk] || 'Medicines whose monograph mentions “' + a.topic + '”'}${a.cls.length ? ' · ' + a.cls.join(', ') : ''}` : a.cls.length ? a.cls.join(', ') : 'Matching medicines';
    return `<div class="ahead"><h2>${esc(title)}</h2><p class="muted">${a.res.length} result${a.res.length === 1 ? '' : 's'} from the Admixa monographs</p></div>
      <div class="rlist">${a.res.map(({ d, hit }) => `<button type="button" class="ritem" data-open="${d.id}" style="${dv(d)}"><span class="ico sm">${catIcon(d)}</span><span class="rtxt"><b>${esc(d.name)}${d.highAlert ? ' <span class="ha mini">HIGH ALERT</span>' : ''}</b>${hit ? `<span>${esc(hit.f)}: ${esc(hit.line.slice(0, 160))}</span>` : `<span>${esc(d.drugClass)}</span>`}</span>${ic('book', 'currentColor', 16)}</button>`).join('')}</div>`;
  }
  function renderCompare(a) {
    const row = (k, l) => `<tr><th>${l}</th><td>${esc(a.a[k] || '—')}</td><td>${esc(a.b[k] || '—')}</td></tr>`;
    const xa = new RegExp(NLU.norm(a.b.name).split(' ')[0], 'i'), xb = new RegExp(NLU.norm(a.a.name).split(' ')[0], 'i');
    const mention = [a.a.comments && xa.test(a.a.comments) ? `${a.a.name}: ${a.a.comments}` : '', a.b.comments && xb.test(a.b.comments) ? `${a.b.name}: ${a.b.comments}` : ''].filter(Boolean);
    return `<div class="ahead"><h2>${esc(a.a.name)} + ${esc(a.b.name)}</h2></div>
      <p class="note warn"><b>Y-site compatibility is not in the Admixa monographs yet.</b> I will not guess it — check Trissel's / ASHP or a compatibility database before co-administering.</p>
      ${mention.length ? mention.map(m => `<p class="note info">${esc(m)}</p>`).join('') : ''}
      <div class="tw"><table class="cmp"><thead><tr><th></th><th>${esc(a.a.name)}</th><th>${esc(a.b.name)}</th></tr></thead><tbody>${row('diluents', 'Vehicles')}${row('maxConc', 'Max conc')}${row('rate', 'Rate')}${row('stability', 'Stability')}</tbody></table></div>`;
  }
  /* ================= conversation ================= */
  /* Follow-up questions about one monograph field ("how long is it stable?", "which diluent?") */
  const FIELD_Q = [
    [/\b(stab|stable|expir|use.?by|bud\b|beyond use|how long (can|does|is|will).*(keep|last|good|stable)|discard)/, 'stability', 'Stability'],
    [/\b(reconstitut|recon\b|dissolve|swfi|water for inj)/, 'reconstitution', 'Reconstitution'],
    [/\b(diluent|vehicle|which fluid|what fluid|compatible fluid|normal saline|\bns\b|d5w|dextrose|ringer)/, 'diluents', 'Compatible vehicles'],
    [/\b(final volume|bag size|which bag|what bag|dilution|how much (fluid|volume))/, 'dilution', 'Dilution / final volume'],
    [/\b(max(imum)? conc|concentration|how concentrated)/, 'maxConc', 'Maximum concentration'],
    [/\b(rate|infus|how fast|over how long|duration|push|bolus|administ)/, 'rate', 'Administration rate'],
    [/\b(storage|store|fridge|refrigerat)/, 'storage', 'Storage'],
    [/\b(precaution|warning|caution|comment|filter|light|protect|note)/, 'comments', 'Clinical notes'],
    [/\b(reference|source|evidence|citation)/, 'references', 'References'],
    [/\b(cerner|item (no|number|code))/, 'product', 'Product & Cerner item']
  ];
  const CLASS_WORD = /\b(antibacterial|antibiotic|antiviral|antifungal|anticoagulant|electrolyte|chemo|monoclonal|biologic|immuno|vasopressor|steroid|corticosteroid|medicine|drug)s?\b/;
  const pkey = a => [a.d.id, a.p.dose, a.p.wt, a.p.tau, a.p.crcl].join('|');
  function converse(q) {
    const p = NLU.parse(q, drugs), t = p.t, ctxD = st.ctx.id ? byId(st.ctx.id) : null;
    const named = p.drugs.length ? byId(p.drugs[0].id) : null;
    const fq = FIELD_Q.find(f => f[0].test(t));
    if (fq && p.intent !== 'cerner' && p.intent !== 'compare' && !(p.dose || p.perKg)) {
      const d = named || (ctxD && !CLASS_WORD.test(t) ? ctxD : null);
      if (d) return { kind: 'field', d, f: fq[1], label: fq[2], p };
    }
    if (!p.drugs.length && p.intent !== 'cerner' && ctxD && (p.dose || p.perKg || p.wt || p.crcl || p.tau)) {
      const np = Object.assign({}, st.ctx.p || {}, { raw: q });
      ['wt', 'crcl', 'tau'].forEach(k => { if (p[k] != null) np[k] = p[k]; });
      if (p.dose) { np.dose = p.dose; np.perKg = null; }
      if (p.perKg) np.perKg = p.perKg;
      if (np.perKg && np.wt) np.dose = Math.round(np.perKg * np.wt * 10) / 10;
      if (np.dose && NLU.PREPMAP[ctxD.id]) { const a = prepAnswer(ctxD, np); a.followup = [p.dose || p.perKg ? 'dose' : '', p.wt ? `${p.wt} kg` : '', p.tau ? `q${p.tau}h` : '', p.crcl ? `CrCl ${p.crcl} mL/min` : ''].filter(Boolean); return a; }
    }
    return answer(q);
  }
  const findDrug = name => { const p = NLU.parse(String(name || ''), drugs); if (p.drugs.length) return byId(p.drugs[0].id); const n = NLU.norm(name); return n ? drugs.find(d => NLU.norm(d.name + ' ' + (d.aliases || '')).includes(n)) : null; };
  const first = v => String(v || '').split('\n')[0];
  const refsOf = d => (Array.isArray(d.references) ? d.references : []).map(r => typeof r === 'string' ? r : [r.title, r.url].filter(Boolean).join(' — '));
  /* compact, factual summaries — used for the AI model's context and its tool results */
  function prepFacts(a) {
    const r = a.plan, sc = a.sc, o = { medicine: a.d.name, dose_mg: a.p.dose, mg_per_kg: a.p.perKg || undefined, weight_kg: a.p.wt || undefined, interval_h: a.p.tau || undefined, crcl_ml_min: a.p.crcl || undefined, high_alert: !!a.d.highAlert };
    if (sc) Object.assign(o, { dose_check: sc.level.toUpperCase(), exceeds_max: sc.red, check_points: sc.amber, within_range: sc.level === 'green' ? sc.ok : undefined, not_assessed: sc.skip, safety_alert: sc.alert || undefined, dose_reference: sc.src });
    if (!r) return Object.assign(o, { calculation_error: a.err || 'not calculable' });
    return Object.assign(o, {
      vials: r.vials.counts.map(c => `${c.n} × ${c.vial.mg} mg`).join(' + '), waste_mg: r.vials.waste,
      reconstitute: r.vials.counts.filter(c => c.vial.add > 0).map(c => `${c.vial.add} mL ${c.vial.dil} → ${F(c.vial.conc, 1)} mg/mL`).join('; ') || 'ready-to-use solution',
      draw_up_ml: +F(r.vials.drawMl, 2), final_volume_ml: r.bag.total, bag: r.bag.how === 'qs' ? `make up to ${F(r.bag.total)} mL` : `${F(r.bag.bag)} mL bag`, vehicles: r.drug.diluents,
      final_conc_mg_ml: +F(r.conc, 2), conc_within_limits: r.concOk, max_conc: r.drug.max || undefined,
      infuse_over: hm(r.min), pump_rate_ml_h: +F(r.rate), stability: r.drug.stabTxt, warnings: r.warn, info: r.info, notes: r.drug.notes
    });
  }
  const monoFacts = d => ({ medicine: d.name, aliases: d.aliases, class: d.drugClass, high_alert: !!d.highAlert, product: d.product, reconstitution: d.reconstitution, diluents: d.diluents, dilution: d.dilution, max_concentration: d.maxConc, rate: d.rate, stability: d.stability, storage: d.storage, comments: d.comments, references: refsOf(d), last_reviewed: d.lastReviewed, dose_calculator_available: !!NLU.PREPMAP[d.id] });
  function facts(a) {
    if (!a) return null;
    if (a.kind === 'prep') return prepFacts(a);
    if (a.kind === 'mono') return monoFacts(a.d);
    if (a.kind === 'field') return { medicine: a.d.name, field: a.label, text: a.f === 'references' ? refsOf(a.d) : a.d[a.f] || '(not recorded in the monograph)' };
    if (a.kind === 'search') return { matches: a.res.slice(0, 15).map(({ d, hit }) => d.name + (hit ? ` (${hit.f}: ${hit.line.slice(0, 100)})` : '')) };
    if (a.kind === 'compare') return { a: monoFacts(a.a), b: monoFacts(a.b), y_site: 'not held in Admixa' };
    return { message: a.msg };
  }
  /* the offline reply — used when no AI model is connected, and as a fallback */
  function offlineText(a) {
    if (!a) return 'Please type a medicine, a dose, or a question.';
    const d = a.d;
    if (a.kind === 'prep') {
      const r = a.plan, sc = a.sc, lv = sc ? { green: 'the dose is **within the safe range**', amber: 'the dose **needs checking** before preparation', red: 'the dose **exceeds the maximum — do not prepare until verified**' }[sc.level] : 'no dose limit is recorded';
      let t = (a.followup ? `Updated for ${a.followup.join(', ')}. ` : '') + `For **${shortName(d)} ${F(a.p.dose)} mg**${a.p.tau ? ' ' + FREQ_TXT(a.p.tau) : ''}, ${lv}.`;
      if (sc && sc.level !== 'green') t += '\n' + [...sc.red, ...sc.amber].slice(0, 3).map(x => '- ' + x).join('\n');
      if (r) t += `\n\nUse ${r.vials.counts.map(c => `${c.n} × ${c.vial.mg >= 1000 ? F(c.vial.mg / 1000) + ' g' : c.vial.mg + ' mg'}`).join(' + ')}, draw up **${F(r.vials.drawMl, 2)} mL**, final **${F(r.bag.total)} mL at ${F(r.conc, 2)} mg/mL**, and infuse over **${hm(r.min)}** (${F(r.rate)} mL/h). The full working is in the card.`;
      else t += `\n\n${a.err || 'The preparation could not be calculated.'}`;
      if (d.highAlert) t += '\n\nThis is a **high-alert medicine**: an independent double-check is required.';
      return t;
    }
    if (a.kind === 'mono') return (a.note ? a.note + '\n\n' : '') + `Here is the **${d.name}** summary from the Admixa monograph. Ask me about its stability, diluents, rate or a specific dose.`;
    if (a.kind === 'field') {
      const v = a.f === 'references' ? refsOf(d).map(x => '- ' + x).join('\n') : (d[a.f] || '').trim();
      return v ? `**${a.label} — ${d.name}**\n\n${v}\n\n_Source: Admixa monograph${d.lastReviewed ? ', last reviewed ' + d.lastReviewed : ''}._` : `The Admixa monograph for **${d.name}** has no entry for ${a.label.toLowerCase()}. Please consult the product label or Lexicomp.`;
    }
    if (a.kind === 'search' && a.strengths && !a.res.every(r => /\d[\d.]*\s*mg\/mL[^,]*$/i.test(r.d.name))) return `I found **${a.res.length} Admixa monographs** for **${a.res[0].d.name.split(' ')[0]}** (different products, strengths or routes). Tap one to open it.`;
    if (a.kind === 'search' && a.strengths) return `**${AX_short(a.res[0].d)}** are prepared at HGH in **${a.res.length} strengths**: ${a.res.map(r => '**' + (r.d.name.match(/\d[\d.]*\s*mg\/mL[^,]*$/i) || [r.d.name])[0].trim() + '**').join(' and ')}. Tap one to open its full monograph; the HGH pictures for each strength are below.`;
    if (a.kind === 'search' && a.topic && TOPIC_TITLE[a.tk]) return `**${a.res.length}** Admixa monograph${a.res.length === 1 ? '' : 's'}: ${TOPIC_TITLE[a.tk].replace(/^Medicines /, 'medicines ')}. The line that says so is shown under each; tap one to open its monograph.`;
    if (a.kind === 'search') return `I found **${a.res.length}** medicine${a.res.length === 1 ? '' : 's'}${a.topic ? ` whose monograph mentions “${a.topic}”` : ''}${a.total > a.res.length ? ` (showing the first ${a.res.length})` : ''}. Tap one to open its monograph.`;
    if (a.kind === 'compare') return `Here are **${a.a.name}** and **${a.b.name}** side by side. Y-site compatibility is not held in the Admixa monographs, so I will not assert it: check Trissel's or the ASHP compatibility database before co-administering.`;
    return a.msg;
  }
  /* minimal, safe Markdown (everything escaped first) */
  function md(s) {
    const inl = x => esc(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>').replace(/(^|\s)_(.+?)_(?=\s|$|[.,;:])/g, '$1<i>$2</i>').replace(/(^|[\s(])\*(?!\s)([^*]+?)\*(?=[\s).,;:]|$)/g, '$1<i>$2</i>');
    let h = '', list = null, m;
    String(s || '').split('\n').forEach(raw => {
      const l = raw.trim();
      if ((m = l.match(/^[-*•]\s+(.*)/)) || (m = l.match(/^\d+[.)]\s+(.*)/))) { const k = /^\d/.test(l) ? 'ol' : 'ul'; if (list !== k) { if (list) h += `</${list}>`; h += `<${k}>`; list = k; } h += `<li>${inl(m[1])}</li>`; return; }
      if (list) { h += `</${list}>`; list = null; }
      if (!l) return;
      if ((m = l.match(/^#{1,4}\s+(.*)/))) { h += `<p class="mh">${inl(m[1])}</p>`; return; }
      h += `<p>${inl(l)}</p>`;
    });
    return list ? h + `</${list}>` : h;
  }
  function renderMono(id) {
    const d = byId(id); if (!d) return '';
    const pid = NLU.PREPMAP[d.id], x = CAT[d.drugClass] || DEF;
    const SOFT = { syringe: 'linear-gradient(135deg,#F3E8FF,#E9D5FF)', droplet: 'linear-gradient(135deg,#E0F2FE,#BAE6FD)', testtube: 'linear-gradient(135deg,#FCE7F3,#FBCFE8)', stopwatch: 'linear-gradient(135deg,#FEF3C7,#FDE68A)', thermometer: 'linear-gradient(135deg,#DCFCE7,#BBF7D0)', snowflake: 'linear-gradient(135deg,#E0F2FE,#BAE6FD)' };
    const ok = v => v && v.trim() && !/^n\/?a\.?$/i.test(v.trim());
    let sn = 0; const step = (icn, t, v, extra = '') => ok(v) ? `<li class="step"><span class="stl" style="--g:${SOFT[icn]}">${e3(icn)}<em>${++sn}</em></span><div class="stx"><b>${t}</b>${extra}${lines(v)}</div></li>` : '';
    const VA = vehAll(d.diluents), veh = VA.pos;
    const vchips = (veh.length || VA.no.length) ? `<div class="vchips">${veh.map(v => `<span class="vchip">${e3('droplet', 'e3s')}${esc(v)}</span>`).join('')}${VA.no.map(v => `<span class="vchip vno" title="Not compatible">✕ Not ${esc(v)}</span>`).join('')}</div>` : '';
    const codes = d.cernerCodes || [];
    return `
    <header class="dhero${d.highAlert ? ' ha' : ''}" style="${dv(d)}">
      <div class="dh-txt"><div class="chips"><span class="chip">${esc(d.drugClass)}</span><span class="chip">${esc(d.form || 'Injection')}</span>${d.highAlert ? `<span class="chip hachip">${e3('warning', 'e3s')}High alert</span>` : ''}</div>
      <h1>${esc(d.name)}</h1>${d.aliases ? `<p class="aka">Also known as ${esc(d.aliases)}</p>` : ''}</div>
      <div class="dh-art" aria-hidden="true">${e3(x.e, 'e3 b1')}${e3('syringe', 'e3 b2')}</div>
    </header>
    <div class="mcols">
      <div class="flow">
        ${keyTiles(d)}
        ${d.reviewNote ? `<p class="refok"><span class="rk">${e3('check')}</span><span><b>Checked against references:</b> ${esc(d.reviewNote.replace(/^verified\s*[—-]\s*/i, ''))}</span></p>` : ''}
        <section class="card"><h2>${e3('syringe', 'e3 h')}Preparation and administration</h2><ol class="steps">
          ${step('syringe', 'Reconstitute', d.reconstitution)}${step('droplet', 'Choose vehicle', d.diluents, vchips)}${step('testtube', 'Dilute to final volume', d.dilution)}${step('stopwatch', d.drugClass === 'Catheter lock' ? 'Dwell' : 'Infuse over', d.rate)}${step(/refrig|2.?8/i.test(d.stability || '') ? 'snowflake' : 'thermometer', 'Stability and beyond-use date', d.stability)}
        </ol>
        ${(d.extra || []).map(e => `<div class="xsec"><b>${esc(e.label)}</b>${lines(e.value)}</div>`).join('')}</section>
        ${d.comments ? `<section class="card warnc"><h2>${e3('warning', 'e3 h')}Clinical notes &amp; precautions</h2>${lines(d.comments)}</section>` : ''}
      </div>
      <aside class="side">
        ${pid ? `<section class="card qp"><h2>${e3('target', 'e3 h')}Quick prep &amp; dose check</h2>
          <form data-qp autocomplete="off"><div class="qrow"><label>Dose (mg)<input name="dose" inputmode="decimal" placeholder="e.g. 1000"></label><label>Weight (kg)<input name="wt" inputmode="decimal" placeholder="optional"></label></div>
          <div class="qrow"><label>Frequency<select name="tau"><option value="">—</option>${[4, 6, 8, 12, 24, 36, 48].map(t => `<option value="${t}">q${t}h</option>`).join('')}</select></label><label>CrCl<input name="crcl" inputmode="decimal" placeholder="optional"></label></div>
          <button class="btn primary" type="submit">Calculate</button></form><div id="qpOut"></div></section>` : ''}
        <section class="card actions-card"><h2>${e3('clipboard', 'e3 h')}Actions</h2>
          <button type="button" class="btn ghost" data-print>${e3('label', 'e3s')}Print monograph</button>
          ${isAdmin() ? `<button type="button" class="btn primary" data-edit="${esc(d.id)}">${e3('pencil', 'e3s')}Edit monograph</button><button type="button" class="btn danger" data-del="${esc(d.id)}">${e3('wastebasket', 'e3s')}Delete</button>` : ''}
          ${d.updatedAt ? `<p class="fine">Last edited ${esc(new Date(d.updatedAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }))}${d.updatedBy ? ' by ' + esc(d.updatedBy) : ''}</p>` : ''}</section>
        <section class="card"><h2>${e3('package', 'e3 h')}Item / formulation</h2>${lines(d.product)}
          ${codes.map(c => `<div class="cbox"><span><i>Cerner item</i><b class="mono">${esc(c)}</b></span><button type="button" class="linkbtn" data-copycode="${esc(c)}"><span>Copy</span></button></div>`).join('')}</section>
        ${d.storage ? `<section class="card"><h2>${e3('snowflake', 'e3 h')}Storage</h2>${lines(d.storage)}</section>` : ''}
        <section class="card"><h2>${e3('books', 'e3 h')}References</h2>${(d.references || []).map(r => r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a>` : `<p>${esc(r.title)}</p>`).join('')}<p class="fine">Last reviewed ${esc(d.lastReviewed || '—')}</p></section>
      </aside>
    </div>`;
  }
  const shortName = d => d.name.replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+[–-]\s+.*$/, '').replace(/\s\d.*$/, '').trim();
  const ac = { items: [], idx: -1 };
  function acMatches(q) {
    const t = NLU.norm(q); if (!t) return [];
    const digits = q.replace(/\D/g, '');
    const first = t.split(' ').filter(w => !/^\d/.test(w)).slice(0, 3).join(' ');
    const out = [];
    drugs.forEach(d => {
      const name = NLU.norm(d.name), alias = NLU.norm(d.aliases || '');
      let sc = 0, why = '';
      if (first && name.startsWith(first)) sc = 100;
      else if (first && name.split(' ').some(w => w.startsWith(first))) sc = 80;
      else if (first && alias.split(' ').some(w => w.startsWith(first))) { sc = 70; why = d.aliases; }
      else if (first.length >= 3 && (name.includes(first) || alias.includes(first))) { sc = 50; why = alias.includes(first) ? d.aliases : ''; }
      if (digits.length >= 4 && (d.cernerCodes || []).some(c => c.startsWith(digits))) { sc = 120; why = 'Cerner ' + d.cernerCodes.find(c => c.startsWith(digits)); }
      if (sc) out.push({ d, sc: sc - name.length / 100, why });
    });
    return out.sort((a, b) => b.sc - a.sc).slice(0, 7);
  }
  const cardBody = a => a.kind === 'prep' ? renderPrep(a) : a.kind === 'mono' ? renderMonoSummary(a) : a.kind === 'search' ? renderSearch(a) : a.kind === 'compare' ? renderCompare(a) : '';
  return {prepAnswer:prepAnswer,answer:answer,converse:converse,offlineText:offlineText,md:md,cardBody:cardBody,renderMono:renderMono,acMatches:acMatches,byId:byId,drugs:drugs,st:st,shortName:shortName,FIELD_Q:FIELD_Q,setRoot:r=>{ROOT=r;}};
}
window.AdmixaUI={make:makeAdmixa,CSS:AX_CSS};
})();
