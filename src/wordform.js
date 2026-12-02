/* ===================== 단어별 품사·자리 분석 ===================== */
const TAGKO={n:"명사",v:"동사",a:"형용사",d:"부사",p:"전치사",t:"관사",r:"대명사",c:"접속사",x:"조동사",g:"동명사",i:"to부정사",u:"숫자",z:"분사"};
const ROLEKO={S:"주어",V:"동사",O:"목적어",C:"보어",M:"수식어"};
function parseK(k){
 return k.split(" | ").map(ch=>{const m=ch.match(/^([SVOCM]):\s*(.*)$/);
  return {role:m[1],words:m[2].split(" ").map(x=>{const [w,t,r]=x.split("/");return {w,t,r}})}});
}
/* 문장 분해: 덩어리마다 역할, 단어마다 품사 */
function sentenceHTML(k,answer){
 return `<div class="sx">${parseK(k).map(ch=>`<span class="sxc r${ch.role}"><span class="sxr">${ch.role} ${ROLEKO[ch.role]}</span><span class="sxw">${ch.words.map(o=>{const isB=o.w==="____";const w=isB?(answer||"____"):o.w;return `<span class="sxt${isB?" sxb":""}"><b>${esc(w)}</b><i>${TAGKO[o.t]||""}${o.r?" · "+o.r+" "+ROLEKO[o.r]:""}</i></span>`}).join("")}</span></span>`).join("")}</div>`;
}
/* 단어 꼬리(접미사)로 품사 판별 */
const WF={
 lyAdj:["costly","timely","friendly","likely","orderly","lively","elderly","daily","weekly","monthly","yearly","lovely","early","unlikely","quarterly"],
 advPlain:["hard","fast","late","well","soon","already","still","very","much","often","always","never","just","now","yet","even","far","almost","quite","also","too","once"],
 nounAl:["approval","proposal","arrival","renewal","rental","removal","referral","potential","professional","individual","original","material","survival","dismissal","withdrawal","terminal","refusal","disposal"],
 nounIve:["representative","initiative","objective","alternative","executive","incentive","detective","perspective","relative","native","directive","narrative"],
 nounAnt:["applicant","assistant","consultant","participant","accountant","attendant","tenant","merchant","resident","student","president","agent","client","respondent","correspondent","supplement","component","opponent","department","document","equipment","segment"],
 pron:["i","you","he","she","it","we","they","me","him","her","us","them","my","your","his","its","our","their","mine","yours","hers","ours","theirs","myself","yourself","himself","herself","itself","ourselves","themselves","one","another","other","others","the other","each","some","any","those","these","this","that"],
 rel:["who","whom","whose","which","what"],
 conj:["although","though","because","while","unless","once","whether","if","and","or","but","nor","so","yet","so that","in case","even though","as soon as","both","either","neither","whereas"],
 prep:["despite","during","by","within","for","in","on","at","to","with","from","among","regarding","concerning","throughout","upon","without","into","of","about","due to","because of","in spite of","prior to","instead of","according to","except","between","beyond","toward","via","than"],
 both:["since","until","before","after","as"],
 lyVerb:["apply","reply","supply","rely","comply","imply","multiply","ally","fly","july","italy","assembly","family","supply"],
 baseWords:["represent","prevent","present","invent","rent","consent","augment","want","plant","grant","open","happen","listen","even","often","seven","garden","kitchen","token","oxygen","citizen","chicken","eleven","women","children","given","taken","seen","been","pen","ten","men","then","when","item"],
 aux:["will","would","can","could","should","must","may","might","shall","do","does","did","is","are","was","were","be","been","has","have","had"]
};
function wordForm(word,group){
 const w=String(word).trim(),lw=w.toLowerCase(),grp=(group||[]).map(x=>String(x).toLowerCase());
 const R=(pos,why,trap)=>({pos,why,trap:trap||""});
 if(WF.rel.includes(lw))return R("관계사·의문사","뒤 문장에 주어/목적어가 빠져 있으면 who·which·what, 명사가 오면 whose");
 if(lw==="that")return R("접속사·관계대명사","뒤가 완전하면 명사절 that, 앞 명사를 꾸미면 관계대명사 that");
 if(WF.both.includes(lw))return R("전치사·접속사","뒤에 명사만 → 전치사, 주어+동사 → 접속사");
 if(WF.conj.includes(lw))return R("접속사","뒤에 주어+동사(절)가 온다");
 if(WF.prep.includes(lw))return R("전치사","뒤에 명사·대명사·동명사가 온다");
 if(WF.pron.includes(lw))return R("대명사·한정사","격: 주어 자리 주격 · 명사 앞 소유격 · 동사·전치사 뒤 목적격 · 주어 자신 재귀");
 if(WF.aux.includes(lw))return R("조동사·be·have","뒤에 동사가 온다 (will+원형, be+-ing/p.p., have+p.p.)");
 if(/^to /.test(lw))return R("to부정사","to + 동사원형: 동사 자리 X (want·plan·decide 뒤 목적어, '~하기 위해')");
 if(/^(more|most) /.test(lw))return R("비교급·최상급","more + 원급 = 비교급(than), most + 원급 = 최상급(the)");
 if(lw.includes(" "))return R("어구","짝 표현으로 외우기");
 if(WF.lyAdj.includes(lw))return R("형용사","-ly로 끝나지만 형용사 (명사 + ly → 형용사)","함정: 부사처럼 보이는 -ly 형용사");
 if(WF.advPlain.includes(lw))return R("부사","-ly 없이 쓰는 부사",lw==="hard"?"hard 열심히 ↔ hardly 거의 ~않다":lw==="late"?"late 늦게 ↔ lately 최근에":"");
 if(WF.lyVerb.includes(lw))return R("동사","-ly처럼 보이지만 동사 (apply, reply, supply, rely, comply)","함정: -ly인데 부사가 아님");
 if(["manage","engage","encourage","discourage","damage","average","leverage","envisage","salvage"].includes(lw))return R("동사","-age로 끝나지만 동사 (manage, encourage)","함정: -age 명사(storage, shortage)와 구분");
 if(WF.baseWords.includes(lw))return R("기본형","꼬리 없는 뿌리 단어 (동사원형·명사·형용사) → 자리로 판단");
 if(/ly$/.test(lw))return R("부사","형용사 + ly → 부사 (명사 빼고 다 꾸밈)");
 if(WF.nounAl.includes(lw))return R("명사","-al로 끝나는 명사 (approve → approval)","함정: -al인데 형용사가 아니라 명사");
 if(WF.nounIve.includes(lw))return R("명사","-ive로 끝나는 명사 (사람·계획)","함정: -ive인데 형용사가 아니라 명사");
 if(WF.nounAnt.includes(lw)||WF.nounAnt.includes(lw.replace(/s$/,"")))return R("명사","-ant·-ent·-ment로 끝나는 명사 (사람·물건)");
 const base=lw.replace(/s$/,"");
 let m;
 if(lw.length>=5&&/(dth|gth|wth|pth)$/.test(lw))return R("명사","-th 꼬리 → 명사 (wide → width, grow → growth)");
 if((m=lw.match(/(tion|sion|ment|ance|ence|ness|ity|ship|ism|ure|age|ery|cy)s?$/)))return R("명사","-"+m[1]+" 꼬리 → 명사"+(/s$/.test(lw)&&!/(ness|ss)$/.test(lw)?" (복수형 -s)":""));
 if((m=lw.match(/(ee|ist|er|or|ian)s?$/))){
  const stem=base.replace(/ier$/,"y").replace(/er$/,"");
  const CMP=["easy","large","high","low","fast","hard","late","early","cheap","small","great","long","short","quick","close","wide","strong","busy","safe","simple","near","new","old","big","clear","few","soft","deep","heavy","light","bright","wise","rich","young","slow","warm","cool","calm","tight","loose","fine","nice","thin","thick","sharp","steep","broad","firm","fair","full","low","tall","weak","dark","happy","costly","healthy","lucky","friendly","likely"];
  const cb=/ier$/.test(base)?base.replace(/ier$/,"y"):base.replace(/er$/,"");
  if(m[1]==="er"&&(CMP.includes(cb)||CMP.includes(cb+"e")||CMP.includes(cb.replace(/(.)\1$/,"$1"))))return R("형용사 비교급","원급 + er = 비교급 (than과 짝)");
  return R("명사","-"+m[1]+" 꼬리 → 사람·행위자 명사");
 }
 if((m=lw.match(/(able|ible|ful|ous|less|ive|al|ic|ical|ary|ory|ish|ent|ant)$/)))return R("형용사","-"+m[1]+" 꼬리 → 형용사");
 if(/ing$/.test(lw))return R("-ing형","동명사(명사 역할) · 현재분사(형용사: '~하는') · be + -ing(진행) 중 하나. 자리로 결정");
 if(/ed$/.test(lw)||["risen","given","taken","known","shown","written","done","seen","held","sent","made","built","fallen","chosen","begun","grown"].includes(lw))return R("-ed형 (과거·과거분사)","과거 동사 · have + p.p.(완료) · be + p.p.(수동) · 형용사('~된')");
 if((m=lw.match(/(ize|ise|ify|ate|(?:wid|strength|short|length|threat|loos|tight|broad|fright|sharp|soft|less|flatt|deep|bright|dark|weak|light|hard|sweet|thick|fast)en)s?$/)))return R("동사","-"+(m[1].endsWith("en")?"en":m[1])+" 꼬리 → 동사"+(/s$/.test(lw)?" (3인칭 단수 -s)":""));
 if(/[^s]s$/.test(lw)&&grp.some(g=>g===base))return R("-s형","복수 명사 또는 3인칭 단수 동사 (주어가 단수면 동사)");
 if(/(e)?st$/.test(lw)&&grp.some(g=>lw.startsWith(g.replace(/e$/,"").slice(0,4))&&g.length<lw.length))return R("형용사 최상급","원급 + est = 최상급 (the와 짝)");
 return R("기본형","동사원형 또는 명사·형용사 기본형 — 꼬리가 없는 '뿌리' 단어");
}
const POS_RULE={
 n:{t:"명사 = 이름표",hook:"션·먼트·언스·니스·티·쉽 → 이름표가 붙은 말",
  rows:[["자리","주어(S) · 목적어(O) · 보어(C) · 전치사 뒤 · a/the/소유격/형용사 뒤"],["꼬리표","-tion -sion -ment -ance -ence -ness -ity -ship / 사람: -er -or -ee -ant -ist"],["함정","-al 명사(approval, proposal, arrival) · -ive 명사(representative, initiative, objective)"],["수","셀 수 있으면 a 또는 -s / 못 세면(information, equipment, advice) 둘 다 불가"]]},
 a:{t:"형용사 = 명사 전용 화장품",hook:"에이블·풀·어스·리스·이브·얼 → 명사 얼굴에 바르는 화장품",
  rows:[["자리","명사 앞(a ___ 명사) · be/seem/become 뒤 보어(C) · make/keep/find + O 뒤 보어(C)"],["꼬리표","-able -ible -ful -ous -less -ive -al -ic -y -ent -ant -ary"],["함정","-ly 형용사(costly, timely, friendly, likely) · 5형식 보어 자리에 부사 X"],["분사","하면 -ing, 당하면 -ed / 사물 -ing(interesting), 사람 -ed(interested)"]]},
 d:{t:"부사 = 명사만 빼고 다 꾸미는 만능 꾸미개",hook:"빈칸을 지워도 문장이 멀쩡하면 부사",
  rows:[["자리","완전한 문장 끝 · 동사 앞뒤 · be와 p.p. 사이 · have와 p.p. 사이 · 형용사·비교급 앞"],["꼬리표","형용사 + ly (careful → carefully)"],["함정","hard 열심히 / hardly 거의 ~않다 · high/highly · close/closely · late/lately · near/nearly"],["강조","비교급 앞은 much·even·far (very X)"]]},
 v:{t:"동사 = 심장 (한 문장에 하나)",hook:"주어 다음 심장이 없으면 빈칸이 심장",
  rows:[["자리","주어 뒤 · 조동사(will/can/should) 뒤 원형 · Please 뒤 원형"],["꼬리표","-ize -ify -ate -en (organize, simplify, activate, widen)"],["못 오는 것","to V · V-ing 혼자 · 명사 · 형용사"],["형태 고르는 순서","수 일치 → 능동/수동(뒤에 목적어?) → 시제(시간 단서)"]]}
};
const POS_KEY={n:"n",v:"v",adj:"a",adv:"d","명사":"n","동사":"v","형용사":"a","부사":"d","형용사 비교급":"a","형용사 최상급":"a"};
function ruleCardHTML(k){const r=POS_RULE[k];if(!r)return "";return `<div class="prule p${k}"><div class="row" style="justify-content:space-between"><b>${esc(r.t)}</b></div><div class="phook">기억: ${esc(r.hook)}</div>${r.rows.map(x=>`<div class="prow"><span>${esc(x[0])}</span><span>${esc(x[1])}</span></div>`).join("")}</div>`}
function optionsHTML(q){
 return `<div class="tbl"><table class="optt"><thead><tr><th>보기</th><th>품사</th><th>근거</th></tr></thead><tbody>${q.c.map((x,j)=>{const f=wordForm(x,q.c);return `<tr class="${j===q.a?"ok":""}"><td><b>${L[j]}</b> ${esc(x)}</td><td>${esc(f.pos)}</td><td>${esc(f.why)}${f.trap?`<div class="note">${esc(f.trap)}</div>`:""}</td></tr>`}).join("")}</tbody></table></div>`;
}
function analysisHTML(q){
 const ans=q.c[q.a],f=wordForm(ans,q.c);
 const pk=q.p?POS_KEY[q.p]:POS_KEY[f.pos];
 const role=q.r&&ROLEKO[q.r]?`${q.r} ${ROLEKO[q.r]}`:q.r==="J"?"연결어":"";
 let h=`<details class="ana" open><summary>단어별 분석</summary>`;
 h+=`<div class="ansum"><span class="lv lv3">${esc(ans)}</span> = ${esc(q.p?POSN[q.p]:f.pos)}${role?` · 빈칸 자리 <b>${esc(role)}</b>`:""}${q.r==="M"&&q.p==="adj"?" (명사를 꾸미는 수식어 → 형용사)":""}</div>`;
 if(q.k)h+=`<div class="lbl">문장 분해 (덩어리 = 자리, 아래 작은 글씨 = 품사)</div>${sentenceHTML(q.k,ans)}`;
 h+=`<div class="lbl">보기 분석 (꼬리로 품사 알아보기)</div>${optionsHTML(q)}`;
 if(pk)h+=`<div class="lbl">정답 품사 규칙</div>${ruleCardHTML(pk)}`;
 return h+`</details>`;
}
function posRulesAllHTML(){return `<div class="card"><h2>품사 꼬리표 사전</h2><p class="note" style="margin:0">단어 끝(꼬리)만 보고 품사를 알아내는 규칙. 문제를 풀면 보기마다 이 규칙으로 품사가 표시됩니다.</p><div class="prules">${["n","a","d","v"].map(ruleCardHTML).join("")}</div></div>`}
