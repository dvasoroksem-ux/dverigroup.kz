{
const CITIES = window.CITIES, P = window.P;
const page = document.body.dataset.page;
const $ = (s,r=document) => r.querySelector(s), $$ = (s,r=document) => [...r.querySelectorAll(s)];
const esc = v => String(v).replace(/[&<>"']/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[m]);
const tg = n => Math.round(n).toLocaleString("ru-RU").replace(/ | |,/g," ") + " ₸";
const hOf = s => s.match(/[\d,]+ м/)[0];
const minP = p => Math.min(...p.v.map(v=>v[1])), minK = p => Math.min(...p.v.map(v=>v[2]));
const glassLbl = ["Глухая","Со стеклом","Со стеклом и глухая"];
const store = { get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch{return d}}, set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}} };
const INST = window.INSTALLMENT_MARKUP ?? 0.16; // наценка на рассрочку
const perMonth = (sum,m) => sum*(1+INST)/m;
const STYLE_HASH = {klassika:"Классика",neoklassika:"Неоклассика",sovremennyi:"Современный"};

let city = store.get("dg_city","astana"); if(!CITIES[city]) city="astana";
let cart = store.get("dg_cart",[]); if(!Array.isArray(cart)) cart=[];
cart = cart.filter(i=>i && P.some(p=>p.id===i.id));

// ---------- header & footer ----------
const NAV = [["index.html","Главная","home"],["catalog.html","Каталог","catalog"],["installment.html","Рассрочка","installment"],["dealers.html","Дилерам и дизайнерам","dealers"],["about.html","О компании","about"],["contacts.html","Контакты","contacts"]];
const navLinks = NAV.map(([h,t,k])=>`<a href="${h}"${k===page?' aria-current="page"':""}>${t}</a>`).join("");
document.body.insertAdjacentHTML("afterbegin",`
<div class="top"><div class="wrap">
  <div class="city" role="group" aria-label="Город"><button data-city="astana" aria-pressed="false">Астана</button><button data-city="almaty" aria-pressed="false">Алматы</button></div>
  <span class="hide-s" id="topAddr"></span>
  <span style="margin-left:auto" class="hide-s">Рассрочка Kaspi на 12 / 24 месяца</span>
  <a href="https://www.instagram.com/dveri.groupkz" target="_blank" rel="noopener">Instagram @dveri.groupkz</a>
</div></div>
<header class="site"><div class="bar">
  <a class="logo" href="index.html" aria-label="DVERI GROUP — на главную"><img src="img/logo.png" alt="DVERI GROUP" width="167" height="164"></a>
  <nav class="menu" aria-label="Основное меню">${navLinks}</nav>
  <a class="btn line phonebtn" id="hdrPhone" href="#"></a>
  <a class="btn line igbtn" href="https://www.instagram.com/dveri.groupkz" target="_blank" rel="noopener" aria-label="Instagram DVERI GROUP">Instagram</a>
  <a class="btn cartbtn" href="cart.html" aria-label="Заявка"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 4h14v16H5z"/><path d="M9 9h6M9 13h6M9 17h3"/></svg><span class="lbl">Заявка</span><span class="cnt" id="cnt"></span></a>
  <button class="burger" id="burger" aria-label="Меню" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
</div><nav class="mnav" id="mnav" aria-label="Меню">${navLinks}<a href="cart.html">Моя заявка</a><a href="https://www.instagram.com/dveri.groupkz" target="_blank" rel="noopener">Instagram @dveri.groupkz</a></nav></header>`);
document.body.insertAdjacentHTML("beforeend",`
<footer class="site"><div class="fcols">
  <div><img src="img/logo.png" alt="DVERI GROUP" width="167" height="164"><p>Межкомнатные двери и ламинат. Астана · Алматы.</p></div>
  <div><b>Покупателям</b><a href="catalog.html">Каталог дверей</a><a href="installment.html">Рассрочка Kaspi на 12 / 24 месяца</a><a href="cart.html">Моя заявка</a></div>
  <div><b>Компания</b><a href="about.html">О компании</a><a href="dealers.html">Дилерам и дизайнерам</a><a href="contacts.html">Контакты</a></div>
  <div><b>Связаться</b><a id="ftPhone" href="#"></a><a id="ftWa" href="#" target="_blank" rel="noopener">WhatsApp</a><a href="https://www.instagram.com/dveri.groupkz" target="_blank" rel="noopener">Instagram @dveri.groupkz</a></div>
</div><div class="copy">© DVERI GROUP. Цены указаны по каталогу и могут уточняться у менеджера.</div></footer>
<div class="floats"><a class="igf" href="https://www.instagram.com/dveri.groupkz" target="_blank" rel="noopener" aria-label="Наш Instagram">Instagram</a><a class="waf" id="waFloat" href="#" target="_blank" rel="noopener" aria-label="Написать в WhatsApp"><svg viewBox="0 0 32 32" fill="#fff"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.3 5.2 4.6 1.9.8 2.7.9 3.6.7.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.4.2-1.5l-.6-.4z"/></svg></a></div>
<div class="toast" id="toast" role="status"><span id="toastT"></span><a href="cart.html">Открыть заявку</a></div>
<dialog id="dlg"><div style="position:relative"><button class="x" data-close aria-label="Закрыть">×</button><div class="dlg" id="dlgBody"></div></div></dialog>`);

$("#burger").addEventListener("click",e=>{const m=$("#mnav");m.classList.toggle("on");e.currentTarget.setAttribute("aria-expanded",m.classList.contains("on"));});

// ---------- city ----------
function setCity(c){
  city=c; store.set("dg_city",c); const C=CITIES[c];
  $$("[data-city]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.city===c));
  $("#topAddr").textContent = "г. "+C.name+", "+C.addr;
  for (const id of ["hdrPhone","ftPhone"]) { const a=$("#"+id); a.textContent=C.phone; a.href="tel:+"+C.wa; }
  $("#waFloat").href = $("#ftWa").href = "https://wa.me/"+C.wa;
  $$("[data-citysel]").forEach(s=>s.value=c);
  $$("[data-cityin]").forEach(s=>s.textContent=C.in);
  if (window.KASPI_LOGO) $$("[data-kaspi]").forEach(s=>{s.textContent="";const i=new Image();i.src=window.KASPI_LOGO;i.alt="Kaspi.kz";s.append(i);});
  $$("[data-instpct]").forEach(s=>s.textContent=Math.round(INST*100)+"%");
  if ($("#branches")) drawBranches();
}
$$("[data-city]").forEach(b=>b.addEventListener("click",()=>setCity(b.dataset.city)));

// ---------- cart ----------
const toast = (t,link=true) => { $("#toastT").textContent=t; const el=$("#toast"); $("a",el).hidden=!link; el.classList.add("on"); clearTimeout(toast.t); toast.t=setTimeout(()=>el.classList.remove("on"),3200); };
function saveCart(){store.set("dg_cart",cart); $("#cnt").textContent=cart.length?cart.reduce((s,i)=>s+i.q,0):"";}
function addToCart(id,vi,mode,q){
  const ex=cart.find(i=>i.id===id&&i.vi===vi&&i.mode===mode);
  ex?ex.q=Math.min(99,ex.q+q):cart.push({id,vi,mode,q}); saveCart(); toast("Добавлено в заявку");
}
const line=i=>{const p=P.find(x=>x.id===i.id),v=p.v[i.vi]||p.v[0];return {p,v,price:i.mode==="kit"?v[2]:v[1]};};
const cartTotal=()=>cart.reduce((s,i)=>s+line(i).price*i.q,0);
document.addEventListener("click",e=>{
  const a=e.target.closest("[data-add]"); if(!a) return;
  addToCart(a.dataset.add,0,"kit",1);
});

// ---------- cards ----------
const card = p => `
  <article class="card">
    <a class="ph" href="product.html#${p.id}" aria-label="${esc(p.n)}"><img src="img/r${p.img}.jpg" alt="${esc(p.n)}" loading="lazy" width="560" height="900"><span class="badge">${glassLbl[p.gl]}</span></a>
    <div class="cb">
      <span class="meta">${esc(p.cov)} · ${esc(p.st)}</span>
      <h3><a href="product.html#${p.id}">${esc(p.n)}</a></h3>
      <div class="hs">${[...new Set(p.v.map(v=>hOf(v[0])))].map(x=>`<span>${x}</span>`).join("")}</div>
      <div class="pr"><b>от ${tg(minP(p))}</b><small>полотно</small></div>
      <div class="kit">Комплект от <b>${tg(minK(p))}</b></div>
      <div class="acts"><a class="btn line" href="product.html#${p.id}">Подробнее</a><button class="btn" data-add="${p.id}">В заявку</button></div>
    </div>
  </article>`;

// ---------- dialog & leads ----------
const dlg=$("#dlg");
dlg.addEventListener("click",e=>{if(e.target===dlg||e.target.closest("[data-close]")) dlg.close();});
// Заявка: 1) уходит в Google Таблицу (если указан SHEETS_URL), 2) сразу открывается WhatsApp филиала с готовым текстом
async function sendToSheet(rec){
  const url=window.SHEETS_URL; if(!url) return false;
  const ctl=new AbortController(), t=setTimeout(()=>ctl.abort(),12000);
  try{
    await fetch(url,{method:"POST",mode:"no-cors",credentials:"omit",keepalive:true,headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(rec),signal:ctl.signal});
    return true;
  }catch{ return false; } finally{ clearTimeout(t); }
}
function resultHtml(r,ok){
  const url="https://wa.me/"+r.C.wa+"?text="+encodeURIComponent(r.text);
  const wa=`<a class="btn wa" href="${esc(url)}" target="_blank" rel="noopener" data-close-after>Перейти в WhatsApp с готовым текстом</a>`;
  return ok
   ? `<div class="done" style="display:grid;gap:12px"><h3>Заявка успешно отправлена</h3>
      <p style="margin:0">Спасибо, ${esc(r.rec.name)}! Менеджер филиала ${esc(r.C.name)} свяжется с вами по номеру ${esc(r.rec.phone)}.</p>
      <p class="note" style="margin:0">Хотите ответ быстрее? Можно сразу написать нам в WhatsApp — текст заявки уже готов.</p>
      ${wa}<button class="btn line" data-close>Закрыть</button></div>`
   : `<div class="done" style="display:grid;gap:12px"><h3 style="color:#d23c3c">Не удалось отправить заявку</h3>
      <p style="margin:0">Похоже, пропал интернет. Отправьте заявку в WhatsApp — текст уже готов, или позвоните: <a href="tel:+${esc(r.C.wa)}">${esc(r.C.phone)}</a>.</p>
      ${wa}<button class="btn line" data-close>Попробовать ещё раз</button></div>`;
}
const okBlock = r => `<div class="okmsg" role="status"><h3>Заявка успешно отправлена</h3><p>Менеджер филиала ${esc(r.C.name)} свяжется с вами по номеру ${esc(r.rec.phone)} в ближайшее время.</p><button class="btn line" type="button" data-again>Отправить ещё одну заявку</button></div>`;
// Сначала заявка уходит в Google Таблицу, затем клиент сам выбирает: WhatsApp или «Закрыть»
async function processLead(form,r,inDialog){
  const btn=$("[type=submit]",form), label=btn.textContent;
  btn.disabled=true; btn.textContent="Отправляем…";
  const ok=await sendToSheet(r.rec);
  btn.disabled=false; btn.textContent=label;
  if(ok && !inDialog){
    form.reset(); $$("[data-citysel]",form).forEach(s=>s.value=city);
    form.hidden=true; form.insertAdjacentHTML("afterend",okBlock(r));
  }
  $("#dlgBody").innerHTML=resultHtml(r,ok);
  if(!dlg.open) dlg.showModal();
  if(ok && inDialog) dlg.addEventListener("close",()=>toast("Заявка успешно отправлена",false),{once:true});
  return ok;
}
document.addEventListener("click",e=>{
  const a=e.target.closest("[data-again]"); if(!a) return;
  const box=a.closest(".okmsg"), f=box.previousElementSibling; box.remove(); if(f){ f.hidden=false; $("input[name=name]",f)?.focus(); }
});
dlg.addEventListener("click",e=>{ if(e.target.closest("[data-close-after]")) setTimeout(()=>dlg.close(),300); });
function readLead(form,title,extra){
  const d=Object.fromEntries(new FormData(form)); const err=$("[data-err]",form);
  if(String(d.website||"").trim()) return null; // защита от спам-ботов
  if(!String(d.name||"").trim()){err.textContent="Укажите, пожалуйста, имя.";form.elements.name.focus();return null;}
  if(String(d.phone||"").replace(/\D/g,"").length<10){err.textContent="Проверьте номер телефона.";form.elements.phone.focus();return null;}
  err.textContent="";
  const C=CITIES[d.city]||CITIES[city];
  const tr=k=>String(d[k]||"").trim();
  const L=[title+" (сайт)","Город: "+C.name,"Имя: "+tr("name"),"Телефон: "+tr("phone")];
  for (const [k,t] of [["company","Компания"],["topic","Тема"],["qty","Количество дверей"],["pay","Оплата"]]) if(tr(k)) L.push(t+": "+tr(k));
  const ex=extra?extra():[]; L.push(...ex);
  if(tr("comment")) L.push("Комментарий: "+tr("comment"));
  const rec={type:title,city:C.name,name:tr("name"),phone:tr("phone"),company:tr("company"),topic:tr("topic"),qty:tr("qty"),pay:tr("pay"),
    items:ex.filter(x=>/^\d+\./.test(x)).join("\n"),total:(ex.find(x=>x.startsWith("Итого:"))||"").replace("Итого: ",""),
    comment:tr("comment"),page:document.title,wa:C.wa};
  return {C,text:L.join("\n"),rec};
}
$$("form[data-lead]").forEach(f=>f.addEventListener("submit",e=>{
  e.preventDefault(); const r=readLead(f,f.dataset.lead); if(!r) return;
  processLead(f,r,false);
}));
$$("[data-leadbtn]").forEach(b=>b.addEventListener("click",()=>{
  const t=b.dataset.leadbtn;
  $("#dlgBody").innerHTML=`<h2 style="font-size:26px;margin:0">${esc(t)}</h2><p class="lead" style="margin:0">Оставьте контакты — менеджер свяжется с вами.</p>
   <form id="popForm" novalidate><label>Имя<input name="name" autocomplete="name" required></label><label>Телефон<input name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="+7 7__ ___ __ __"></label>
   <label>Компания или студия<input name="company"></label><label>Город<select name="city" data-citysel><option value="astana">Астана</option><option value="almaty">Алматы</option></select></label>
   <label>Комментарий<textarea name="comment"></textarea></label><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="err" data-err></div><button class="btn" type="submit">Отправить</button></form>`;
  $("#dlgBody [data-citysel]").value=city; dlg.showModal();
  $("#popForm").addEventListener("submit",ev=>{ev.preventDefault();const r=readLead(ev.target,t);if(r) processLead(ev.target,r,true);});
}));

// ---------- installment calc ----------
if ($("#sum")) {
  let months=12;
  const calc=()=>{const s=+$("#sum").value;$("#sumv").textContent=tg(s);$("#sumt").textContent=tg(s*(1+INST));$("#pay").textContent=tg(perMonth(s,months));};
  $("#sum").addEventListener("input",calc);
  $$("[data-m]").forEach(b=>b.addEventListener("click",()=>{months=+b.dataset.m;$$("[data-m]").forEach(x=>x.setAttribute("aria-pressed",x===b));calc();}));
  calc();
}

// ---------- home ----------
if ($("#hits")) {
  const ids=["dg17-do","dg02-do","leto1","dg57-dg","al2-light","glanta-white","dg01-do","abs-dark"];
  $("#hits").innerHTML=ids.map(id=>card(P.find(p=>p.id===id))).join("");
}

// ---------- catalog ----------
if (page==="catalog") {
  const F = {col:new Set(),gl:new Set(),h:new Set(),cov:new Set(),st:new Set()};
  const groups=[["col","Цвет",["Белый","Мокко","Дуб","Слоновая кость","Ваниль"]],["gl","Полотно",["Со стеклом","Глухая"]],["h","Высота",["2 м","2,2 м","2,3 м","2,4 м"]],["st","Стиль",["Классика","Неоклассика","Современный"]],["cov","Покрытие",["Эмаль","Плёнка ПЭТ","Плёнка экошпон","Полипропилен"]]];
  $("#filters").innerHTML=groups.map(([k,t,o])=>`<div class="fg" role="group" aria-label="${t}"><span>${t}</span>${o.map(x=>`<button class="chip" data-k="${k}" data-v="${x}" aria-pressed="false">${x}</button>`).join("")}</div>`).join("");
  $("#filters").addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;const s=F[b.dataset.k];s.has(b.dataset.v)?s.delete(b.dataset.v):s.add(b.dataset.v);render();});
  const norm=s=>s.toLowerCase().replace(/ё/g,"е");
  const match=p=>{
    const q=norm($("#q").value.trim());
    if(q && !norm(p.n+" "+p.col+" "+p.cov+" "+p.st).includes(q)) return false;
    if(F.col.size&&!F.col.has(p.col)) return false;
    if(F.gl.size&&![...F.gl].some(g=>g==="Глухая"?p.gl!==1:p.gl>=1)) return false;
    if(F.h.size&&!p.v.some(v=>F.h.has(hOf(v[0])))) return false;
    if(F.st.size&&!F.st.has(p.st)) return false;
    if(F.cov.size&&![...F.cov].some(c=>c==="Эмаль"?/эмаль/i.test(p.cov+p.n):p.cov===c)) return false;
    return true;
  };
  function render(){
    $$("#filters .chip").forEach(b=>b.setAttribute("aria-pressed",F[b.dataset.k].has(b.dataset.v)));
    let list=P.filter(match); const s=$("#sort").value;
    if(s==="asc") list.sort((a,b)=>minP(a)-minP(b)); if(s==="desc") list.sort((a,b)=>minP(b)-minP(a));
    $("#reset").hidden=!(Object.values(F).some(x=>x.size)||$("#q").value.trim());
    $("#found").textContent=`Найдено моделей: ${list.length} из ${P.length}`;
    $("#grid").innerHTML=list.length?list.map(card).join(""):`<div class="empty">По выбранным фильтрам моделей нет. <button class="btn line" id="reset2" style="margin-left:8px">Сбросить</button></div>`;
  }
  const resetAll=()=>{Object.values(F).forEach(s=>s.clear());$("#q").value="";render();};
  const fromHash=()=>{const st=STYLE_HASH[location.hash.slice(1)]; if(st){Object.values(F).forEach(s=>s.clear());F.st.add(st);} render();};
  $("#q").addEventListener("input",render);$("#sort").addEventListener("change",render);
  $("#reset").addEventListener("click",resetAll);
  $("#grid").addEventListener("click",e=>{if(e.target.closest("#reset2")) resetAll();});
  addEventListener("hashchange",fromHash); fromHash();
}

// ---------- product ----------
if (page==="product") {
  let cur=null;
  function load(){
    const p=P.find(x=>x.id===location.hash.slice(1))||P[0];
    cur={p,vi:0,mode:"kit",q:1}; document.title=p.n+" — DVERI GROUP";
    $("#crumbName").textContent=p.n; $("#pTitle").textContent=p.n;
    $("#pImg").src="img/r"+p.img+".jpg"; $("#pImg").alt=p.n;
    $("#specs").innerHTML=[["Покрытие",p.cov],["Цвет",p.col],["Полотно",glassLbl[p.gl]],["Стиль",p.st],["Высоты",[...new Set(p.v.map(v=>hOf(v[0])))].join(", ")],["Производство","Россия"]].map(([a,b])=>`<dt>${a}</dt><dd>${esc(b)}</dd>`).join("");
    const sim=P.filter(x=>x.id!==p.id&&x.st===p.st).slice(0,4);
    $("#similar").innerHTML=sim.map(card).join("");
    draw(); scrollTo({top:0});
  }
  function draw(){
    const {p,vi,mode,q}=cur,v=p.v[vi],price=mode==="kit"?v[2]:v[1];
    const parts=[["Полотно",v[1]],["Короб телескоп",v[3]],["Наличник телескоп",v[4]],["Добор телескоп 150 мм",v[5]],["Фрамуга",v[6]]].filter(x=>x[1]);
    $("#pBuy").innerHTML=`
      <div><b style="font-size:15px">Вариант и высота</b>
      <div class="vlist" style="margin-top:8px">${p.v.map((x,i)=>`<button class="vopt" data-vi="${i}" aria-pressed="${i===vi}"><span>${esc(x[0])}</span><small>${tg(x[1])}</small><b>${tg(x[2])}</b></button>`).join("")}</div>
      <p class="note" style="margin:6px 0 0">Слева — цена полотна, справа — комплекта.</p></div>
      <div class="seg" role="group" aria-label="Что заказать"><button data-mode="kit" aria-pressed="${mode==="kit"}">Комплект</button><button data-mode="leaf" aria-pressed="${mode==="leaf"}">Только полотно</button></div>
      <table class="parts"><tbody>${parts.map(x=>`<tr><td>${x[0]}</td><td>${tg(x[1])} / шт.</td></tr>`).join("")}</tbody></table>
      <div class="total"><div class="qty"><button data-q="-1" aria-label="Меньше">−</button><output>${q}</output><button data-q="1" aria-label="Больше">+</button></div><b>${tg(price*q)}</b></div>
      <span class="inst-hint">В рассрочку Kaspi (+${Math.round(INST*100)}%): ${tg(perMonth(price*q,12))} × 12 мес или ${tg(perMonth(price*q,24))} × 24 мес</span>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><button class="btn" data-addcur>Добавить в заявку</button><a class="btn line" href="cart.html" data-quick>Оформить сразу</a></div>`;
  }
  $("#pBuy").addEventListener("click",e=>{
    const t=e.target.closest("button,a"); if(!t) return;
    if(t.dataset.vi){cur.vi=+t.dataset.vi;draw();}
    else if(t.dataset.mode){cur.mode=t.dataset.mode;draw();}
    else if(t.dataset.q){cur.q=Math.max(1,Math.min(99,cur.q+ +t.dataset.q));draw();}
    else if(t.hasAttribute("data-addcur")) addToCart(cur.p.id,cur.vi,cur.mode,cur.q);
    else if(t.hasAttribute("data-quick")) addToCart(cur.p.id,cur.vi,cur.mode,cur.q);
  });
  addEventListener("hashchange",load); load();
}

// ---------- cart page ----------
if (page==="cart") {
  function drawCart(){
    $("#cartList").innerHTML = cart.length ? cart.map((i,n)=>{const {p,v,price}=line(i);return `<div class="ci"><a href="product.html#${p.id}"><img src="img/r${p.img}.jpg" alt=""></a><div><a href="product.html#${p.id}"><b>${esc(p.n)}</b></a><div class="meta">${esc(v[0])} · ${i.mode==="kit"?"комплект":"полотно"} · ${tg(price)}</div><div style="display:flex;gap:14px;align-items:center;margin-top:8px;flex-wrap:wrap"><div class="qty"><button data-cq="${n}" data-d="-1" aria-label="Меньше">−</button><output>${i.q}</output><button data-cq="${n}" data-d="1" aria-label="Больше">+</button></div><button class="rm" data-rm="${n}">Удалить</button></div></div><b style="white-space:nowrap">${tg(price*i.q)}</b></div>`}).join("")+
      `<div class="total" style="margin-top:18px"><span>Итого по каталогу</span><b>${tg(cartTotal())}</b></div><p class="inst-hint">В рассрочку Kaspi (+${Math.round(INST*100)}%): ${tg(perMonth(cartTotal(),12))} × 12 мес или ${tg(perMonth(cartTotal(),24))} × 24 мес</p>`
      : `<div class="empty">Заявка пока пустая. <a class="btn" href="catalog.html" style="margin-left:8px">Перейти в каталог</a><p class="note">Можно и без товаров — просто оставьте контакты, мы перезвоним.</p></div>`;
  }
  $("#cartList").addEventListener("click",e=>{
    const t=e.target.closest("button"); if(!t) return;
    if(t.dataset.cq){const i=cart[+t.dataset.cq];i.q=Math.max(1,Math.min(99,i.q+ +t.dataset.d));}
    else if(t.dataset.rm) cart.splice(+t.dataset.rm,1); else return;
    saveCart(); drawCart();
  });
  $("#cartForm").addEventListener("submit",e=>{
    e.preventDefault();
    const r=readLead(e.target,"Заявка из корзины",()=>{const it=cart.map((i,n)=>{const {p,v,price}=line(i);return `${n+1}. ${p.n}, ${v[0]}, ${i.mode==="kit"?"комплект":"полотно"} × ${i.q} = ${tg(price*i.q)}`});return it.length?["Товары:",...it,"Итого: "+tg(cartTotal())]:[];});
    if(!r) return;
    processLead(e.target,r,false).then(ok=>{ if(ok){ cart=[]; saveCart(); drawCart(); } });
  });
  drawCart();
}

// ---------- contacts ----------
function drawBranches(){
  $("#branches").innerHTML=Object.entries(CITIES).map(([k,B])=>`
    <div class="br" data-on="${k===city}"><h3>${esc(B.name)}${k==="astana"?" — главный офис":" — филиал"}</h3>
      <p>${esc(B.addr)}</p><p class="big"><a href="tel:+${esc(B.wa)}">${esc(B.phone)}</a></p><p class="note">${esc(B.hours)}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><a class="btn wa" href="https://wa.me/${esc(B.wa)}" target="_blank" rel="noopener">WhatsApp</a>${B.map?`<a class="btn line" href="${esc(B.map)}" target="_blank" rel="noopener">Открыть в 2ГИС</a>`:""}</div>
      ${B.todo?'<p class="note" style="margin-top:12px">Адрес и телефон алматинского филиала — заполнитель, укажите свои.</p>':""}</div>`).join("");
}

setCity(city); saveCart();
}
