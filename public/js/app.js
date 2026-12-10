/* Lure · Lingerie Nexus — витрина каталога.
   Данные: products.json. Вид: css/style.css. Разметка: index.html.
   Блоки (см. README): карточка модели, галерея, выбор цвета, выбор размера, кнопка WhatsApp. */
const IMG='img/';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const src=id=>IMG+id+'.jpg';
const lower=s=>s.charAt(0).toLowerCase()+s.slice(1);

fetch('products.json')
  .then(r=>{if(!r.ok)throw new Error(r.status);return r.json();})
  .then(boot)
  .catch(()=>{
    $('#models').innerHTML='<p class="wrap" style="padding:48px 0">Не удалось загрузить каталог. Обновите страницу.</p>';
    $$('.rv').forEach(e=>e.classList.add('in'));
  });

function boot(D){
  const COL={};for(const k in D.colors)COL[k]={n:D.colors[k].name,h:D.colors[k].hex};
  const ORDER=D.colorOrder;
  const WA='https://wa.me/'+D.whatsapp+'?text=';
  /* адаптер формата products.json к внутренним именам ниже */
  const M=D.models.map(m=>({...m,art:m.article,title:m.storyTitle,comp:m.composition,range:m.sizeRange,sizes:m.sizesAvailable,
    c:Object.fromEntries(Object.entries(m.photos).map(([k,v])=>[k,v.map(p=>[p.file.replace(/\.jpg$/,''),p.caption])]))}));

let active=null;

/* ---- микроразметка для поисковиков ---- */
try{
  const ld={'@context':'https://schema.org','@graph':M.map(m=>({'@type':'Product',name:m.name,sku:m.art,description:m.story,
    brand:{'@type':'Brand',name:D.collection.brand},
    image:(m.photos[ORDER.find(k=>k in m.photos)]||[]).map(p=>new URL(IMG+p.file,location.href).href),
    offers:{'@type':'Offer',price:String(m.price),priceCurrency:m.currency||'ILS',availability:'https://schema.org/PreOrder',url:location.origin+location.pathname+'#m-'+m.art}}))};
  const sc=document.createElement('script');sc.type='application/ld+json';sc.textContent=JSON.stringify(ld);document.head.appendChild(sc);
}catch(e){}

/* ---- сборка ---- */
const nav=$('#nav'), og=$('#ogrid'), host=$('#models');
M.forEach((m,i)=>{
  const id='m-'+m.art, first=m.c[ORDER.find(k=>k in m.c)][0][0];
  const cols=ORDER.filter(k=>k in m.c), alt=m.c[cols[0]][1]?m.c[cols[0]][1][0]:null;
  nav.insertAdjacentHTML('beforeend',`<a href="#${id}" data-id="${id}">${m.name}</a>`);
  og.insertAdjacentHTML('beforeend',`<a class="ocard rv" data-cat="${m.category||''}" style="--d:${(i%3)*.08}s" href="#${id}">
    <span class="n" aria-hidden="true">${String(i+1).padStart(2,'0')}</span>
    <div class="ph"><img loading="lazy" src="${src(first)}" alt="" onload="this.classList.add('in')" onerror="this.classList.add('in')">${alt?`<img class="alt" loading="lazy" src="${src(alt)}" alt="">`:''}</div>
    <div class="meta"><div><h3>${m.name}</h3><span class="dots" aria-hidden="true">${cols.map(k=>`<i style="background:${COL[k].h}"></i>`).join('')}</span></div><span class="price">${m.price} ₪</span></div></a>`);
  host.insertAdjacentHTML('beforeend',`
  <section class="model" id="${id}" aria-labelledby="h-${m.art}" data-art="${m.art}">
    <div class="wrap mgrid">
      <div class="gallery rv">
        <div class="stagewrap"><button type="button" class="stage" aria-haspopup="dialog"><img alt=""><span class="tag"></span></button>
          <button type="button" class="garrow gprev" aria-label="Предыдущее фото">‹</button><button type="button" class="garrow gnext" aria-label="Следующее фото">›</button></div>
        <div class="thumbs" role="group" aria-label="Фотографии: ${m.name}"></div>
      </div>
      <div class="info">
        <p class="kicker rv">${String(i+1).padStart(2,'0')} / ${String(M.length).padStart(2,'0')} · Lure 8183</p>
        <h2 id="h-${m.art}" class="rv" style="--d:.05s">${m.name}</h2>
        <div class="price-row rv" style="--d:.1s"><b>${m.price} ₪</b><span>с доставкой на дом</span></div>
        <div class="story rv" style="--d:.15s"><h3>${m.title}</h3><p>${m.story}</p><div class="sign">NEXIA</div></div>
        <div class="rv" style="--d:.2s">
          <p class="lab">Цвет <em class="cname"></em></p>
          <div class="opts" role="group" aria-label="Цвет: ${m.name}">${cols.map(k=>`<button type="button" class="sw" data-c="${k}" aria-pressed="false"><i style="background:${COL[k].h}"></i>${COL[k].n}</button>`).join('')}</div>
          <p class="lab">Размер <button type="button" class="szlink" data-i="${i}">Как выбрать размер</button></p>
          <div class="opts" role="group" aria-label="Размер: ${m.name}">${m.sizes.map(s=>`<button type="button" class="size" aria-pressed="false">${s}</button>`).join('')}</div>
          <p class="szn">В первой поставке: ${m.sizes.join(', ')}. Размерный ряд модели: ${m.range}.</p>
          <div class="actions">
            <a class="btn want" target="_blank" rel="noopener" href="#">Хочу эту модель<span class="sr"> (откроется в новой вкладке)</span></a>
            <a class="btn ghost nxs" target="_blank" rel="noopener" href="#">Нет вашего размера?<span class="sr"> (откроется в новой вкладке)</span></a>
          </div>
          <p class="hint"><span class="sel" role="status"></span> Откроется WhatsApp с готовым сообщением.</p>
        </div>
        <div class="specs rv" style="--d:.25s">
          <details open><summary>Детали</summary><div class="body"><dl class="kv">
            <dt>Артикул</dt><dd>${m.art}</dd><dt>Ткань</dt><dd>${m.fabric}</dd><dt>Размерный ряд</dt><dd>${m.range}</dd></dl></div></details>
          <details><summary>Состав</summary><div class="body">${m.comp.replace('. Кружево','.<br>Кружево')}</div></details>
          <details><summary>Крой</summary><div class="body">${m.cut}</div></details>
          <a class="nextlink" href="${i<M.length-1?'#m-'+M[i+1].art:'#collection'}">${i<M.length-1?'Следующая модель: '+M[i+1].name+' →':'↑ Вернуться к коллекции'}</a>
        </div>
      </div>
    </div>
  </section>`);
});

/* ---- фильтр по типу изделия ---- */
const chips=$('#chips');
const cats=D.categories||[...new Set(M.map(m=>m.category).filter(Boolean))];
if(cats.length>1){
  chips.innerHTML=['Все',...cats].map((c,i)=>`<button type="button" class="chip" data-c="${i?c:''}" aria-pressed="${i===0}">${c}</button>`).join('');
  chips.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;
    $$('.chip',chips).forEach(x=>x.setAttribute('aria-pressed',x===b));
    $$('.ocard').forEach(c=>{c.hidden=!!b.dataset.c&&c.dataset.cat!==b.dataset.c;});};
}else chips.remove();

/* ---- логика модели ---- */
$$('.model').forEach(sec=>{
  const m=M.find(x=>x.art===sec.dataset.art);
  const stage=$('.stage',sec), img=$('img',stage), tag=$('.tag',stage), th=$('.thumbs',sec);
  const st={color:ORDER.find(k=>k in m.c),size:null,idx:0};
  const photos=()=>m.c[st.color];
  function show(i){
    const [id,cap]=photos()[i], url=src(id);
    st.idx=i;tag.textContent=cap;
    $$('.thumb',th).forEach((b,j)=>b.setAttribute('aria-current',j===i));
    img.alt=`${m.name}, ${lower(COL[st.color].n)}: ${lower(cap)}`;
    stage.setAttribute('aria-label','Открыть крупно: '+img.alt);
    if(img.src===url&&!img.classList.contains('out'))return;
    img.classList.add('out');clearTimeout(st.t);
    st.t=setTimeout(()=>{img.onload=img.onerror=()=>img.classList.remove('out');img.src=url;},180);
  }
  function buildThumbs(){
    th.innerHTML=photos().map(([id,cap],j)=>`<button type="button" class="thumb" aria-label="${cap}, ${COL[st.color].n}"><img loading="lazy" src="${src(id)}" alt=""></button>`).join('');
    $$('.thumb',th).forEach((b,j)=>b.onclick=()=>show(j));
  }
  function link(){
    const nm=`${m.name} (арт. ${m.art})`, col=COL[st.color].n.toLowerCase(), sz=st.size?`, размер ${st.size}`:'';
    $('.want',sec).href=WA+encodeURIComponent(`Здравствуйте! Хочу ${nm}, цвет ${col}${sz}.`);
    $('.nxs',sec).href=WA+encodeURIComponent(`Здравствуйте! Нет моего размера в модели ${nm}, цвет ${col}. Сообщите, когда будет в наличии.`);
    $('.sel',sec).textContent=`Выбрано: ${COL[st.color].n}`+(st.size?`, размер ${st.size}`:', размер не выбран')+'.';
    if(active===sec)syncBar();
  }
  function setColor(c){
    st.color=c;m.c[c].forEach(([id])=>{new Image().src=src(id)});$$('.sw',sec).forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c));
    $('.cname',sec).textContent=COL[c].n;buildThumbs();show(0);link();
  }
  $$('.sw',sec).forEach(b=>b.onclick=()=>setColor(b.dataset.c));
  $$('.size',sec).forEach(b=>b.onclick=()=>{
    const on=b.getAttribute('aria-pressed')==='true';
    $$('.size',sec).forEach(x=>x.setAttribute('aria-pressed','false'));
    b.setAttribute('aria-pressed',!on);st.size=on?null:b.textContent;link();
  });
  const step=d=>{const n=photos().length;show((st.idx+d+n)%n);};
  stage.onclick=()=>{if(Date.now()-(st.swipedAt||0)<450)return;openLb(st,m);};
  $('.gprev',sec).onclick=()=>step(-1);$('.gnext',sec).onclick=()=>step(1);
  stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1);});
  let tx=null;const sw=$('.stagewrap',sec);
  sw.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;},{passive:true});
  sw.addEventListener('touchend',e=>{if(tx==null)return;const dx=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(dx)>45){st.swipedAt=Date.now();step(dx<0?1:-1);}},{passive:true});
  st.show=show;st.photos=photos;
  setColor(st.color);
});

/* ---- лайтбокс ---- */
const lb=$('#lb');let LB=null;
function lbRender(){const [id]=LB.st.photos()[LB.st.idx];const im=$('img',lb);im.src=src(id);im.alt=`${LB.m.name}, ${COL[LB.st.color].n}`;}
function openLb(st,m){LB={st,m};lbRender();lb.showModal();}
function lbStep(d){if(!LB)return;const n=LB.st.photos().length;LB.st.show((LB.st.idx+d+n)%n);lbRender();}
$('.prev',lb).onclick=()=>lbStep(-1);$('.next',lb).onclick=()=>lbStep(1);
lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')lbStep(-1);if(e.key==='ArrowRight')lbStep(1);});
$('.x',lb).onclick=()=>lb.close();
const sz=$('#sz');$('.x',sz).onclick=()=>sz.close();
sz.addEventListener('click',e=>{if(e.target===sz)sz.close();});
$$('.szlink').forEach(b=>b.onclick=()=>{const m=M[+b.dataset.i];
  $('.szm',sz).textContent=`${m.name}: размерный ряд ${m.range}. В первой поставке: ${m.sizes.join(', ')}.`;
  $('.btn',sz).href=WA+encodeURIComponent(`Здравствуйте! Подскажите, какой размер выбрать в модели ${m.name} (арт. ${m.art}).`);
  sz.showModal();});
lb.addEventListener('click',e=>{if(e.target===lb||e.target.tagName==='DIALOG')lb.close();});

/* ---- тема ---- */
const tb=$('#theme');
tb.setAttribute('aria-pressed',document.documentElement.dataset.theme==='dark');
tb.onclick=()=>{
  const t=document.documentElement.dataset.theme==='dark'?'light':'dark';
  const set=()=>{document.documentElement.dataset.theme=t;try{localStorage.setItem('nx-theme',t)}catch(e){}tb.setAttribute('aria-pressed',t==='dark');};
  document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches?document.startViewTransition(set):set();
};

/* ---- появление, прогресс, активное меню ---- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
$$('.rv').forEach(el=>io.observe(el));
const links=$$('#nav a');
const bar=$('#buybar');
function syncBar(){
  const sec=active;
  if(!sec){bar.classList.remove('on');return;}
  const m=M.find(x=>x.art===sec.dataset.art);
  $('.bbn',bar).textContent=m.name;$('.bbp',bar).textContent=m.price+' ₪';
  $('.btn',bar).href=$('.want',sec).href;bar.classList.add('on');
}
const spy=new IntersectionObserver(es=>es.forEach(e=>{
  const a=links.find(x=>x.dataset.id===e.target.id);
  if(e.isIntersecting){
    links.forEach(x=>{x.classList.remove('on');x.removeAttribute('aria-current');});a.classList.add('on');a.setAttribute('aria-current','location');
    active=e.target;syncBar();
  }else{
    if(a.classList.contains('on')){a.classList.remove('on');a.removeAttribute('aria-current');}
    if(active===e.target){active=null;syncBar();}
  }
}),{rootMargin:'-40% 0px -55% 0px'});
$$('.model').forEach(s=>spy.observe(s));
const hdr=$('#top'),prog=$('#progress');
addEventListener('scroll',()=>{
  hdr.classList.toggle('scrolled',scrollY>8);
  $$('.rv:not(.in)').forEach(el=>{if(el.getBoundingClientRect().top<innerHeight*.94){el.classList.add('in');io.unobserve(el);}});
  const h=document.documentElement;prog.style.transform=`scaleX(${scrollY/(h.scrollHeight-innerHeight||1)})`;
},{passive:true});
setTimeout(()=>$$('.rv:not(.in)').forEach(e=>{if(e.getBoundingClientRect().top<innerHeight)e.classList.add('in')}),2500);

}

/* ---- моушен первого экрана: счётчики и параллакс фото ---- */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const stats=$('.stats');
  if(stats){
    const io2=new IntersectionObserver(es=>es.forEach(e=>{
      if(!e.isIntersecting)return;io2.disconnect();
      $$('[data-count]',stats).forEach(el=>{
        const to=+el.dataset.count,t0=performance.now(),d=1100;
        const tick=t=>{const k=Math.min(1,(t-t0)/d);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(tick);};
        requestAnimationFrame(tick);
      });
    }),{threshold:.6});
    io2.observe(stats);
  }
  const img=$('.hero-photo img');
  if(img){
    let busy=false;
    addEventListener('scroll',()=>{
      if(busy)return;busy=true;
      requestAnimationFrame(()=>{busy=false;if(scrollY<1000)img.style.setProperty('--py',Math.min(40,scrollY*.06)+'px');});
    },{passive:true});
  }
})();

/* ---- живой фон: параллакс пятен за курсором и прокруткой ---- */
(function(){
  const rm=matchMedia('(prefers-reduced-motion:reduce)');
  if(rm.matches)return;
  const root=document.documentElement;
  /* параллакс пятен за курсором */
  if(matchMedia('(pointer:fine)').matches){
    let tx=0,ty=0,cx=0,cy=0,raf=0;
    const loop=()=>{cx+=(tx-cx)*.06;cy+=(ty-cy)*.06;
      root.style.setProperty('--mx',cx.toFixed(3));root.style.setProperty('--my',cy.toFixed(3));
      raf=(Math.abs(tx-cx)>.002||Math.abs(ty-cy)>.002)?requestAnimationFrame(loop):0;};
    addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;if(!raf)raf=requestAnimationFrame(loop);},{passive:true});
  }
  /* смещение пятен при прокрутке */
  let sbusy=false;
  const sp=()=>{sbusy=false;const m=root.scrollHeight-innerHeight;root.style.setProperty('--sp',(m>0?scrollY/m:0).toFixed(4));};
  addEventListener('scroll',()=>{if(!sbusy){sbusy=true;requestAnimationFrame(sp);}},{passive:true});sp();
})();
