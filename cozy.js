/* Cozy Café — identidad, saludo, tema y perfil */
const Cozy = (() => {
  const NAME_KEY='cozy_cafe_nombre_v1';
  const THEME_KEY='cozy_cafe_tema_v1';
  const NAME_RE = /^[\p{L}][\p{L} '\-]{1,30}$/u;

  function getName(){ return (localStorage.getItem(NAME_KEY)||'').trim(); }
  function setName(name){ const clean=name.trim().replace(/\s+/g,' '); if(!NAME_RE.test(clean)) return false; localStorage.setItem(NAME_KEY,clean); return true; }
  function getTheme(){ return localStorage.getItem(THEME_KEY)||'light'; }
  function setTheme(theme){ const value=theme==='dark'?'dark':'light'; document.documentElement.dataset.theme=value; localStorage.setItem(THEME_KEY,value); updateThemeUI(); }
  function greeting(name=getName()){
    const h=new Date().getHours();
    if(h<12) return `¡Buenos días, ${name}!`;
    if(h<19) return `¡Buenas tardes, ${name}!`;
    return `¡Buenas noches, ${name}!`;
  }
  function subtitle(){
    const options=['Moka ya preparó tu mesa favorita. ☕','Hay una consulta recién horneada para ti. 🍰','Tu cafecito está listo. ¿Practicamos SQL? 🌷','Una tacita, una consulta y seguimos aprendiendo. ✨'];
    return options[Math.floor(Math.random()*options.length)];
  }
  function updateThemeUI(){
    const dark=getTheme()==='dark';
    const toggle=document.getElementById('theme-toggle');
    if(toggle){ toggle.checked=dark; toggle.setAttribute('aria-checked',String(dark)); }
    const icon=document.getElementById('theme-icon'); if(icon) icon.textContent=dark?'🌙':'☀️';
  }
  function renderUser(){
    const name=getName();
    const greetingEl=document.getElementById('welcome-greeting');
    const subtitleEl=document.getElementById('welcome-subtitle');
    const profileName=document.getElementById('profile-name');
    if(greetingEl) greetingEl.textContent=name?greeting(name):'¡Bienvenido a Cozy Café!';
    if(subtitleEl) subtitleEl.textContent=name?subtitle():'Aprende SQL, una tacita a la vez.';
    if(profileName) profileName.textContent=name||'Todavía no has elegido un nombre'; const side=document.getElementById('sidebar-welcome'); if(side) side.textContent=name?`Hola, ${name} 🌷`:'Tu mesa te espera';
  }
  function openNameModal(force=false){
    const modal=document.getElementById('name-modal'); if(!modal) return;
    const input=document.getElementById('name-input');
    input.value=getName();
    modal.classList.add('show'); modal.setAttribute('aria-hidden','false');
    document.body.classList.add('modal-open');
    setTimeout(()=>input.focus(),50);
    modal.dataset.force=force?'true':'false';
  }
  function closeNameModal(){
    const modal=document.getElementById('name-modal'); if(!modal) return;
    if(!getName() && modal.dataset.force==='true') return;
    modal.classList.remove('show'); modal.setAttribute('aria-hidden','true'); document.body.classList.remove('modal-open');
  }
  function saveName(){
    const input=document.getElementById('name-input'); const error=document.getElementById('name-error');
    if(!setName(input.value)){ error.textContent='Escribe un nombre de 2 a 31 caracteres.'; error.classList.add('show'); input.focus(); return; }
    error.classList.remove('show'); closeNameModal(); renderUser();
    if(window.App && App.updateWelcome) App.updateWelcome();
    const toast=document.getElementById('save-toast'); if(toast){toast.textContent='☕ ¡Tu mesa quedó a tu nombre!';toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2200);}
  }
  function init(){
    document.documentElement.dataset.theme=getTheme(); updateThemeUI(); renderUser();
    document.getElementById('theme-toggle')?.addEventListener('change',e=>setTheme(e.target.checked?'dark':'light'));
    document.querySelectorAll('#btn-change-name,#btn-change-name-welcome').forEach(btn=>btn.addEventListener('click',()=>openNameModal(false)));
    document.getElementById('btn-save-name')?.addEventListener('click',saveName);
    document.getElementById('btn-cancel-name')?.addEventListener('click',closeNameModal);
    document.getElementById('name-input')?.addEventListener('keydown',e=>{if(e.key==='Enter')saveName();if(e.key==='Escape')closeNameModal();});
    document.getElementById('name-modal')?.addEventListener('click',e=>{if(e.target.id==='name-modal')closeNameModal();});
    if (!getName()) openNameModal(true);
  }
  return {init,getName,setName,getTheme,setTheme,greeting,renderUser,openNameModal,updateThemeUI};
})();
