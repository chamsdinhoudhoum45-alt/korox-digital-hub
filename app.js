(() => {
  const cfg = window.KOROX_CONFIG || {};
  const configured = cfg.supabaseUrl?.startsWith("https://") && cfg.supabaseAnonKey && !cfg.supabaseAnonKey.includes("PASTE_");
  const db = configured && window.supabase ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
  let allItems = [], activeCategory = "all", language = localStorage.getItem("korox-language") || "en";
  const $ = id => document.getElementById(id);
  const translations = {
    en: {explore:"Explore",socials:"Socials",admin:"Admin",eyebrow:"YOUR DIGITAL HUB",heroLine1:"Discover.",heroLine2:"Create. Play.",heroDesc:"A hand-picked collection of AI prompts, Android games, useful apps and my online spaces.",exploreHub:"Explore the hub",collection:"THE COLLECTION",exploreTitle:"Explore the hub",search:"Search content...",all:"All",games:"Games",apps:"Apps",loading:"Loading content...",empty:"Nothing here yet. Check back soon!",stayConnected:"STAY CONNECTED",followTitle:"Find me online.",followDesc:"Follow my channels and keep up with new projects.",socialLoading:"Social links will appear here.",footer:"Made to explore what's next."},
    ar: {explore:"استكشف",socials:"حساباتي",admin:"الإدارة",eyebrow:"وجهتك الرقمية",heroLine1:"اكتشف.",heroLine2:"ابتكر. العب.",heroDesc:"مجموعة مختارة من برومتات الذكاء الاصطناعي وألعاب أندرويد والتطبيقات وروابطي.",exploreHub:"اكتشف المنصة",collection:"المكتبة",exploreTitle:"استكشف المنصة",search:"ابحث في المحتوى...",all:"الكل",games:"الألعاب",apps:"التطبيقات",loading:"جارٍ تحميل المحتوى...",empty:"لا يوجد محتوى حالياً. عد لاحقاً!",stayConnected:"ابقَ على تواصل",followTitle:"تجدني هنا.",followDesc:"تابع قنواتي واكتشف مشاريعي الجديدة.",socialLoading:"ستظهر روابط حساباتي هنا.",footer:"نحو اكتشاف ما هو جديد."}
  };
  function t(key){return translations[language][key] || key;}
  function setLanguage(){document.documentElement.lang=language;document.documentElement.dir=language==="ar"?"rtl":"ltr";document.querySelectorAll("[data-i18n]").forEach(el=>el.textContent=t(el.dataset.i18n));document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>el.placeholder=t(el.dataset.i18nPlaceholder));$("langToggle").textContent=language==="en"?"عربي":"English";}
  function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300);}
  function escapeHTML(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function itemCard(item){
    const typeLabel={prompt:"AI PROMPT",game:"ANDROID GAME",app:"APPLICATION"}[item.type]||"RESOURCE";
    const image=item.image_url?`<img src="${escapeHTML(item.image_url)}" alt="" loading="lazy" onerror="this.parentElement.classList.add('no-image');this.remove()">`:`<div class="image-placeholder"><span>${item.type==="prompt"?"✦":item.type==="game"?"◈":"▣"}</span></div>`;
    const action=item.type==="prompt"?`<button class="card-action" data-prompt="${escapeHTML(item.id)}">View prompt <span>↗</span></button>`:item.url?`<a class="card-action" href="${escapeHTML(item.url)}" target="_blank" rel="noopener noreferrer">Open link <span>↗</span></a>`:`<span class="muted">Link coming soon</span>`;
    return `<article class="content-card"><div class="card-image">${image}<span class="type-pill">${typeLabel}</span></div><div class="content-card-body"><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.description||"")}</p>${action}</div></article>`;
  }
  function renderItems(){
    const q=$("searchInput").value.trim().toLowerCase();
    const items=allItems.filter(x=>(activeCategory==="all"||x.type===activeCategory)&&`${x.title} ${x.description||""}`.toLowerCase().includes(q));
    $("contentGrid").innerHTML=items.map(itemCard).join("");$("emptyState").classList.toggle("hidden",items.length>0);
    document.querySelectorAll("[data-prompt]").forEach(btn=>btn.addEventListener("click",()=>showPrompt(btn.dataset.prompt)));
  }
  function showPrompt(id){
    const item=allItems.find(x=>String(x.id)===String(id));if(!item)return;
    $("dialogTitle").textContent=item.title;$("dialogDescription").textContent=item.description||"";$("dialogPrompt").textContent=item.prompt_text||"";
    $("copyPrompt").onclick=async()=>{try{await navigator.clipboard.writeText(item.prompt_text||"");toast(language==="ar"?"تم نسخ البرومت":"Prompt copied!");}catch{toast("Copy unavailable in this browser.");}};
    $("promptDialog").showModal();
  }
  async function load(){
    if(!db){allItems=[];$("contentGrid").innerHTML='<div class="setup-notice"><strong>Almost ready!</strong><p>Connect your free Supabase project by following the README instructions. Your content will appear here after setup.</p><a href="README.md">Open setup guide</a></div>';$("emptyState").classList.add("hidden");return;}
    const [itemsRes,socialRes]=await Promise.all([db.from("content_items").select("*").eq("published",true).order("created_at",{ascending:false}),db.from("social_links").select("*").eq("published",true).order("sort_order")]);
    if(itemsRes.error){$("contentGrid").innerHTML='<p class="muted">Could not load content. Check your Supabase setup.</p>';return;}
    allItems=itemsRes.data||[];renderItems();renderSocials(socialRes.data||[]);
  }
  function renderSocials(items){$("socialGrid").innerHTML=items.length?items.map(s=>`<a class="social-link" href="${escapeHTML(s.url)}" target="_blank" rel="noopener noreferrer"><span>${escapeHTML(s.platform)}</span><strong>${escapeHTML(s.label)}</strong><span>↗</span></a>`).join(""):`<span class="muted">${t("socialLoading")}</span>`;}
  $("langToggle").addEventListener("click",()=>{language=language==="en"?"ar":"en";localStorage.setItem("korox-language",language);setLanguage();});
  $("searchInput").addEventListener("input",renderItems);
  $("categoryTabs").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;activeCategory=b.dataset.category;document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));renderItems();});
  $("closeDialog").addEventListener("click",()=>$("promptDialog").close());
  $("year").textContent=new Date().getFullYear();setLanguage();load();
})();