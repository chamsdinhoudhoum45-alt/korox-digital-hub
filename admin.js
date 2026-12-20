(() => {
  const cfg=window.KOROX_CONFIG||{}, configured=cfg.supabaseUrl?.startsWith("https://")&&cfg.supabaseAnonKey&&!cfg.supabaseAnonKey.includes("PASTE_");
  const db=configured&&window.supabase?window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey):null;
  const $=id=>document.getElementById(id);let items=[],socials=[];
  function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2400);}
  function msg(id,text,error=false){$(id).textContent=text;$(id).classList.toggle("error",error);}
  function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function showError(){if(!db){$("loginMessage").textContent="First configure Supabase in config.js. See README.md.";return true;}return false;}
  async function checkSession(){if(showError())return;const {data}=await db.auth.getSession();if(data.session){await loadDashboard();}else{$("loginPanel").classList.remove("hidden");}}
  $("loginForm").addEventListener("submit",async e=>{e.preventDefault();if(showError())return;msg("loginMessage","Signing in...");const {error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});if(error){msg("loginMessage",error.message,true);return;}await loadDashboard();});
  $("logoutBtn").addEventListener("click",async()=>{await db.auth.signOut();$("dashboard").classList.add("hidden");$("loginPanel").classList.remove("hidden");});
  async function loadDashboard(){
    $("loginPanel").classList.add("hidden");$("dashboard").classList.remove("hidden");
    const [a,b]=await Promise.all([db.from("content_items").select("*").order("created_at",{ascending:false}),db.from("social_links").select("*").order("sort_order")]);
    if(a.error||b.error){toast("Access denied or database setup incomplete. Check admin_users in Supabase.");return;}
    items=a.data||[];socials=b.data||[];render();
  }
  function render(){
    $("totalItems").textContent=items.length;$("promptCount").textContent=items.filter(x=>x.type==="prompt").length;$("gameCount").textContent=items.filter(x=>x.type==="game").length;$("appCount").textContent=items.filter(x=>x.type==="app").length;
    $("adminItems").innerHTML=items.length?items.map(x=>`<div class="manage-row"><div><strong>${esc(x.title)}</strong><small>${esc(x.type)} · ${x.published?"Published":"Hidden"}</small></div><div class="row-actions"><button data-edit="${x.id}" class="mini-btn">Edit</button><button data-delete="${x.id}" class="mini-btn danger">Delete</button></div></div>`).join(""):'<p class="muted">No content yet. Add your first item.</p>';
    $("adminSocials").innerHTML=socials.length?socials.map(x=>`<div class="manage-row"><div><strong>${esc(x.platform)} — ${esc(x.label)}</strong><small>${esc(x.url)}</small></div><div class="row-actions"><button data-social-edit="${x.id}" class="mini-btn">Edit</button><button data-social-delete="${x.id}" class="mini-btn danger">Delete</button></div></div>`).join(""):'<p class="muted">No social links yet.</p>';
    document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>editItem(b.dataset.edit));document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>deleteItem(b.dataset.delete));
    document.querySelectorAll("[data-social-edit]").forEach(b=>b.onclick=()=>editSocial(b.dataset.socialEdit));document.querySelectorAll("[data-social-delete]").forEach(b=>b.onclick=()=>deleteSocial(b.dataset.socialDelete));
  }
  function editItem(id){const x=items.find(i=>String(i.id)===String(id));if(!x)return;$("itemId").value=x.id;$("itemType").value=x.type;$("itemTitle").value=x.title;$("itemDescription").value=x.description||"";$("itemImage").value=x.image_url||"";$("itemUrl").value=x.url||"";$("itemPrompt").value=x.prompt_text||"";$("editorTitle").textContent="Edit content";$("saveItemBtn").innerHTML="Update item <span>✓</span>";$("cancelEdit").classList.remove("hidden");togglePrompt();}
  function resetItem(){$("contentForm").reset();$("itemId").value="";$("editorTitle").textContent="Add content";$("saveItemBtn").innerHTML="Save item <span>✓</span>";$("cancelEdit").classList.add("hidden");togglePrompt();}
  function togglePrompt(){$("promptLabel").classList.toggle("hidden",$("itemType").value!=="prompt");}
  $("itemType").addEventListener("change",togglePrompt);$("cancelEdit").onclick=resetItem;
  $("contentForm").addEventListener("submit",async e=>{e.preventDefault();const id=$("itemId").value;const payload={type:$("itemType").value,title:$("itemTitle").value.trim(),description:$("itemDescription").value.trim(),image_url:$("itemImage").value.trim()||null,url:$("itemUrl").value.trim()||null,prompt_text:$("itemType").value==="prompt"?$("itemPrompt").value.trim():null};const result=id?await db.from("content_items").update(payload).eq("id",id):await db.from("content_items").insert(payload);if(result.error){msg("contentMessage",result.error.message,true);return;}msg("contentMessage","Saved successfully.");resetItem();await loadDashboard();});
  async function deleteItem(id){if(!confirm("Delete this item permanently?"))return;const {error}=await db.from("content_items").delete().eq("id",id);if(error){toast(error.message);return;}toast("Item deleted.");await loadDashboard();}
  function editSocial(id){const x=socials.find(i=>String(i.id)===String(id));if(!x)return;$("socialId").value=x.id;$("socialPlatform").value=x.platform;$("socialLabel").value=x.label;$("socialUrl").value=x.url;$("cancelSocial").classList.remove("hidden");}
  function resetSocial(){$("socialForm").reset();$("socialId").value="";$("cancelSocial").classList.add("hidden");}
  $("cancelSocial").onclick=resetSocial;
  $("socialForm").addEventListener("submit",async e=>{e.preventDefault();const id=$("socialId").value;const payload={platform:$("socialPlatform").value.trim(),label:$("socialLabel").value.trim(),url:$("socialUrl").value.trim()};const result=id?await db.from("social_links").update(payload).eq("id",id):await db.from("social_links").insert(payload);if(result.error){toast(result.error.message);return;}toast("Social link saved.");resetSocial();await loadDashboard();});
  async function deleteSocial(id){if(!confirm("Delete this social link?"))return;const {error}=await db.from("social_links").delete().eq("id",id);if(error){toast(error.message);return;}await loadDashboard();}
  checkSession();
})();