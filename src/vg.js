/* ===================== 비주얼 그래머 화면 ===================== */
const VGID={};VG_NODES.forEach((n,i)=>{VGID[n.id]=n;n.ix=i});
const VGBR={};VG_BR.forEach(b=>VGBR[b.id]=b);
function vgLevel(n){const s=unitStat(n.u);return lvl(s.m)}
function vgNext(){return VG_NODES.find(n=>!S.vgs[n.id])||VG_NODES[0]}
function vgMapSVG(){
 const W=1260,H=1120,cx=630,cy=560,RH=200,R1=370,R2=490,bw=VG_BR.length,sec=360/bw;
 let g="",lines="";
 const FILL={lv0:"var(--card)",lv1:"var(--omr-soft)",lv2:"#fff3dc",lv3:"var(--good-soft)",lv4:"var(--good-soft)"};
 const pt=(r,deg)=>[cx+r*Math.cos(deg*Math.PI/180),cy+r*Math.sin(deg*Math.PI/180)];
 VG_BR.forEach((b,bi)=>{
  const mid=-90+bi*sec,[hx,hy]=pt(RH,mid);
  lines+=`<line x1="${cx}" y1="${cy}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="${b.c}" stroke-width="4" opacity=".5"/>`;
  const kids=VG_NODES.filter(n=>n.br===b.id),k=kids.length,span=sec*0.7;
  kids.forEach((n,i)=>{
   const deg=k===1?mid:mid-span/2+span*i/(k-1),r=(i%2?R2:R1),[nx,ny]=pt(r,deg);
   const w=Math.max(84,n.n.length*16+24),l=vgLevel(n),seen=!!S.vgs[n.id];
   lines+=`<line x1="${hx.toFixed(1)}" y1="${hy.toFixed(1)}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="${b.c}" stroke-width="1.6" opacity=".45"/>`;
   g+=`<g class="vgn" data-vg="${n.id}" tabindex="0" role="button" aria-label="${n.n}"><rect x="${(nx-w/2).toFixed(1)}" y="${(ny-18).toFixed(1)}" width="${w}" height="36" rx="18" fill="${FILL[l[1]]}" stroke="${b.c}" stroke-width="${seen?2.4:1.4}" ${seen?"":'stroke-dasharray="5 4"'}/><text x="${nx.toFixed(1)}" y="${(ny+6).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="600" fill="var(--ink)">${n.n}</text></g>`;
  });
  const hw=b.n.length*18+28;
  g+=`<g><rect x="${(hx-hw/2).toFixed(1)}" y="${(hy-21).toFixed(1)}" width="${hw}" height="42" rx="10" fill="${b.c}"/><text x="${hx.toFixed(1)}" y="${(hy+7).toFixed(1)}" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">${b.n}</text></g>`;
 });
 g+=`<g><circle cx="${cx}" cy="${cy}" r="70" fill="var(--ink)"/><text x="${cx}" y="${cy-8}" text-anchor="middle" font-size="22" font-weight="700" fill="var(--card)">문장</text><text x="${cx}" y="${cy+20}" text-anchor="middle" font-size="16" fill="var(--card)">S + V</text></g>`;
 return `<div class="vgmap"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="문법 전체 지도">${lines}${g}</svg></div>`;
}
function vgListHTML(){
 const nx=vgNext(),seenN=VG_NODES.filter(n=>S.vgs[n.id]).length;
 return `<div class="card"><div class="row" style="justify-content:space-between"><h2>비주얼 그래머</h2><span class="note mono">${seenN}/${VG_NODES.length} 개념 봄</span></div>
  <p class="note" style="margin:0">문법 전체를 한 장 지도로 봅니다. 가운데 '문장 = 주어 + 동사'에서 7개 가지로 뻗어 나갑니다. 개념을 누르면 그림 · 규칙 · 예문 분해 · 문제로 이어집니다. 칸 색 = 내 실력 (빨강 약점 · 노랑 보완 · 초록 양호), 점선 = 아직 안 본 개념.</p>
  <div class="row"><button class="btn" data-vg="${nx.id}">${seenN?"이어서":"처음부터"}: ${esc(nx.n)}</button></div>
  ${vgMapSVG()}<p class="note" style="margin:0">휴대폰에서는 지도를 옆으로 밀어서 보세요.</p></div>
  <div class="card"><h2>가지별 개념</h2><div class="vgbr">${VG_BR.map(b=>`<div class="vgbrow"><span class="vgbh" style="background:${b.c}">${esc(b.n)}</span><div class="vgchips">${VG_NODES.filter(n=>n.br===b.id).map(n=>{const l=vgLevel(n);return `<button class="vgchip ${l[1]}${S.vgs[n.id]?" seen":""}" data-vg="${n.id}" style="border-color:${b.c}">${esc(n.n)}</button>`}).join("")}</div></div>`).join("")}</div></div>`;
}
function vgNodeHTML(id){
 const n=VGID[id],b=VGBR[n.br],u=UID[n.u],st=unitStat(n.u),prev=VG_NODES[n.ix-1],next=VG_NODES[n.ix+1];
 return `<div class="row"><button class="btn small ghost" id="vgBack">← 지도</button></div>
 <div class="card vgcard" style="border-top:5px solid ${b.c}"><div class="row" style="justify-content:space-between"><span class="lbl" style="color:${b.c}">${esc(b.n)} · ${n.ix+1}/${VG_NODES.length}</span>${chip(st.m)}</div>
  <h2 class="vgt">${esc(n.n)}</h2>
  <div class="vgv">${n.vis}</div>
  <div class="lbl">핵심 규칙</div><ol class="vgrules">${n.rules.map(r=>`<li>${esc(r)}</li>`).join("")}</ol>
  <div class="explain"><b>토익에서는</b> ${n.toeic.map(esc).join(" · ")}</div>
  <div class="lbl">예문 분해 (덩어리 = 자리, 작은 글씨 = 품사)</div>${sentenceHTML(n.ex.k)}<p class="note" style="margin:0">${esc(n.ex.ko)}</p>
  <div class="row"><button class="btn" data-practice="${n.u}">이 개념 문제 풀기</button><button class="btn ghost" data-unit="${n.u}">자세한 노트: ${esc(u?u.n:"")}</button></div></div>
 <div class="row vgnav">${prev?`<button class="btn ghost" data-vg="${prev.id}">← ${esc(prev.n)}</button>`:"<span></span>"}${next?`<button class="btn" data-vg="${next.id}">다음: ${esc(next.n)} →</button>`:""}</div>`;
}

document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.closest&&e.target.closest("g[data-vg]")){e.preventDefault();e.target.closest("g[data-vg]").dispatchEvent(new MouseEvent("click",{bubbles:true}))}});
