/* ===================== 내 교재 문제 (직접 입력) ===================== */
const MYSRC="내 교재";
function myqRebuild(issues){
 for(let i=BANK.length-1;i>=0;i--)if(BANK[i].src===MYSRC){delete BYID[BANK[i].id];BANK.splice(i,1)}
 (S.myq||[]).forEach(m=>{if(!m||m.del)return;
  const q={id:"m-"+m.id,u:m.u,s:m.s,c:m.c.slice(),a:+m.a,e:m.e||"교재 해설을 확인하세요.",bk:m.bk||""};
  const p=qProblem(q,"g");if(p){issues&&issues.push("내 교재 문제 제외: "+p);return}
  q.kind="g";q.src=MYSRC;BYID[q.id]=q;BANK.push(q);
 });
}
function myqList(){return (S.myq||[]).filter(m=>m&&!m.del)}
function myqBlank(s){return String(s||"").replace(/\s*(?:_{2,}|-{3,}|…{1,}|\(\s*\)|\[\s*\])\s*/," ____ ").replace(/\s+/g," ").trim()}
/* "문장 ... (A) x (B) y (C) z (D) w" 형태를 한 번에 붙여넣으면 나눠 줌 */
function myqSplit(txt){
 const t=String(txt||"").replace(/\s+/g," ").trim();
 const m=t.match(/^(.*?)\s*\(A\)\s*(.+?)\s*\(B\)\s*(.+?)\s*\(C\)\s*(.+?)\s*\(D\)\s*(.+?)\s*$/i);
 if(!m)return null;return {s:m[1].replace(/^\d+\.\s*/,""),c:[m[2],m[3],m[4],m[5]]};
}
function myqHTML(){
 const L=myqList(),st=L.map(m=>S.qs["m-"+m.id]).filter(Boolean),done=st.length,ok=st.reduce((a,v)=>a+(v.c||0),0),tr=st.reduce((a,v)=>a+(v.n||0),0);
 const unitOpts=RC_ORDER.filter(id=>UID[id]).map(id=>`<option value="${id}">${esc(UID[id].n)}</option>`).join("");
 return `<div class="card" id="myqCard"><div class="row" style="justify-content:space-between"><h2>내 교재 문제</h2><span class="note mono">${L.length}문제 · 푼 ${done} · 정답률 ${tr?Math.round(ok/tr*100)+"%":"-"}</span></div>
 <p class="note" style="margin:0">갖고 있는 교재의 Part 5 문제를 직접 입력하면 사이트 문제와 똑같이 풀고, 틀리면 복습 일정에 들어가고, 단원별 실력에도 반영됩니다. 입력한 문제는 내 기록에만 저장됩니다.</p>
 <div class="row"><button class="btn" id="myqRun" ${L.length?"":"disabled"}>내 교재 문제 풀기${L.length?" ("+Math.min(10,L.length)+")":""}</button><button class="btn ghost" id="myqOpen">${L.length?"문제 추가":"첫 문제 입력"}</button></div>
 <form id="myqForm" class="myqf" hidden>
  <label class="lbl" for="myqS">문제 문장 (빈칸은 ____ 또는 -------)</label>
  <textarea id="myqS" rows="3" placeholder="예: The manager asked all staff to submit ____ reports by Friday.&#10;보기까지 한 번에 붙여넣어도 됩니다: … (A) their (B) them (C) they (D) themselves"></textarea>
  <div class="myqc">${["A","B","C","D"].map((k,i)=>`<label class="myqo"><input type="radio" name="myqA" value="${i}"${i?"":" checked"} aria-label="정답 ${k}"><b>${k}</b><input type="text" id="myqC${i}" placeholder="보기 ${k}" autocomplete="off"></label>`).join("")}</div>
  <p class="note" style="margin:0">정답 보기 왼쪽 동그라미를 선택하세요.</p>
  <div class="row"><label for="myqU" class="note">단원</label><select id="myqU"><option value="">단원 선택</option>${unitOpts}</select><input type="text" id="myqB" placeholder="교재·페이지 (선택)" style="flex:1 1 140px"></div>
  <textarea id="myqE" rows="2" placeholder="해설 메모 (선택) — 왜 이 답인지 한 줄"></textarea>
  <div class="row"><button class="btn" type="submit">저장</button><button class="btn ghost" type="button" id="myqClose">닫기</button><span class="note" id="myqMsg" role="status"></span></div>
 </form>
 ${L.length?`<details class="myql"><summary>입력한 문제 ${L.length}개 보기</summary><div class="ulist">${L.slice().reverse().map(m=>{const v=S.qs["m-"+m.id];return `<div class="myqrow"><div class="myqtx"><span>${esc(m.s)}</span><span class="note">정답 ${"ABCD"[m.a]}. ${esc(m.c[m.a])} · ${esc(UID[m.u]?UID[m.u].n:"")}${m.bk?" · "+esc(m.bk):""}${v?" · "+v.c+"/"+v.n:""}</span></div><button class="btn small ghost" data-myqdel="${m.id}">삭제</button></div>`}).join("")}</div></details>`:""}
 </div>`;
}
document.addEventListener("input",e=>{
 if(e.target.id!=="myqS")return;const sp=myqSplit(e.target.value);if(!sp)return;
 e.target.value=sp.s;sp.c.forEach((c,i)=>{const f=document.getElementById("myqC"+i);if(f)f.value=c});
 const m=document.getElementById("myqMsg");if(m)m.textContent="보기 4개를 나눠 넣었습니다. 정답과 단원을 고르세요.";
});
document.addEventListener("click",e=>{
 const t=e.target;if(!t.closest)return;
 if(t.id==="myqOpen"){const f=$("#myqForm");f.hidden=false;$("#myqS").focus();return}
 if(t.id==="myqClose"){$("#myqForm").hidden=true;return}
 if(t.id==="myqRun"){startRun({mine:true});return}
 const d=t.closest("[data-myqdel]");
 if(d){if(d.dataset.sure!=="1"){d.dataset.sure="1";d.textContent="정말 삭제";return}
  const m=S.myq.find(x=>x.id===d.dataset.myqdel);if(m){m.del=true;m.t=Date.now();delete S.qs["m-"+m.id]}
  myqRebuild();save();renderNotes();return}
});
document.addEventListener("submit",e=>{
 if(e.target.id!=="myqForm")return;e.preventDefault();
 const msg=$("#myqMsg"),s=myqBlank($("#myqS").value),c=[0,1,2,3].map(i=>$("#myqC"+i).value.trim()),a=+(document.querySelector('input[name="myqA"]:checked')||{value:0}).value,u=$("#myqU").value;
 if(!s.includes("____")){msg.textContent="문장에 빈칸(____)을 넣어 주세요.";return}
 if(c.some(x=>!x)){msg.textContent="보기 4개를 모두 입력하세요.";return}
 if(!u){msg.textContent="단원을 고르세요. 잘 모르겠으면 가장 가까운 단원을 고르면 됩니다.";return}
 const id=Date.now().toString(36)+Math.random().toString(36).slice(2,5);
 S.myq.push({id,s,c,a,u,e:$("#myqE").value.trim(),bk:$("#myqB").value.trim(),t:Date.now()});
 myqRebuild();save();
 const keepU=u,keepB=$("#myqB").value;renderNotes();
 const f=$("#myqForm");f.hidden=false;$("#myqU").value=keepU;$("#myqB").value=keepB;$("#myqS").focus();$("#myqMsg").textContent="저장했습니다. 다음 문제를 입력하세요.";
});
