(function(){
var css=".nav{display:flex;gap:22px;align-items:center;font-family:Montserrat,system-ui,sans-serif}.nav a{color:#F6F3EE;text-decoration:none;font-size:14px;font-weight:600;opacity:.85;white-space:nowrap}.nav a:hover{opacity:1;text-decoration:underline;text-underline-offset:6px}"+
".site-hd{position:sticky;top:0;z-index:40;transition:box-shadow .25s}.site-hd.sc{box-shadow:0 6px 24px rgba(11,41,71,.35)}"+
"@media(max-width:820px){.nav{order:3;width:100%;overflow-x:auto;gap:18px;padding-bottom:2px;scrollbar-width:none}.nav::-webkit-scrollbar{display:none}}"+
".rv{opacity:0;transform:translateY(18px);transition:opacity .7s ease,transform .7s ease}.rv.on{opacity:1;transform:none}@media(prefers-reduced-motion:reduce){.rv{opacity:1;transform:none;transition:none}}"+
".bx{max-width:720px;width:100%}.bx input{width:100%;box-sizing:border-box;font:inherit;font-size:17px;padding:16px 20px 16px 50px;border-radius:999px;border:1.5px solid #C9D3DE;background:#fff url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='%235D6B7A' stroke-width='2' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m20 20-3.5-3.5'/%3E%3C/svg%3E\") no-repeat 18px center;color:#1C2733;outline:none}.bx input:focus{border-color:#0B2947;box-shadow:0 0 0 4px rgba(11,41,71,.12)}"+
".bx ul{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:10px}.bx li a{display:block;background:#fff;border:1px solid #E4DED4;border-radius:14px;padding:14px 18px;text-decoration:none;color:#0B2947}.bx li a b{display:block;font-size:16px}.bx li a span{display:block;font-size:14px;color:#5D6B7A;margin-top:3px;line-height:1.45}.bx .none{font-size:15px;color:#3D4A57;line-height:1.55;margin-top:12px}.bx .chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.bx .chips button{font:inherit;font-size:13px;font-weight:600;cursor:pointer;border:1px solid #C9D3DE;background:#fff;color:#0B2947;border-radius:999px;padding:8px 14px}";
var s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
var hd=document.querySelector('header');if(hd){hd.classList.add('site-hd');addEventListener('scroll',function(){hd.classList.toggle('sc',scrollY>10)},{passive:true});}
var secs=document.querySelectorAll('main section, body > div > section, .cta, .list a, .card');
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});secs.forEach(function(el){if(el.getBoundingClientRect().top>innerHeight){el.classList.add('rv');io.observe(el)}})}
var box=document.getElementById('busca');if(!box)return;
var norm=function(t){return (t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')};
box.innerHTML='<div class="bx"><input type="search" placeholder="Busque um tema: pressão, diabetes, emagrecer..." aria-label="Buscar um tema de saúde"><div class="chips"></div><ul></ul><p class="none" hidden></p></div>';
var inp=box.querySelector('input'),ul=box.querySelector('ul'),none=box.querySelector('.none'),chips=box.querySelector('.chips'),data=[];
['Pressão alta','Emagrecer','Remédios','Primeira consulta'].forEach(function(c){var b=document.createElement('button');b.type='button';b.textContent=c;b.onclick=function(){inp.value=c;run()};chips.appendChild(b)});
function run(){var q=norm(inp.value.trim());ul.innerHTML='';none.hidden=true;if(q.length<2)return;var ws=q.split(/\s+/);
var r=data.map(function(d){var h=norm(d.t+' '+d.d+' '+d.k);var sc=0;ws.forEach(function(w){if(h.indexOf(w)>-1)sc+=norm(d.t).indexOf(w)>-1?3:1});return [sc,d]}).filter(function(x){return x[0]>0}).sort(function(a,b){return b[0]-a[0]}).slice(0,6);
r.forEach(function(x){var li=document.createElement('li');li.innerHTML='<a href=\"'+x[1].u+'\"><b></b><span></span></a>';li.querySelector('b').textContent=x[1].t;li.querySelector('span').textContent=x[1].d;ul.appendChild(li)});
if(!r.length){none.hidden=false;none.innerHTML='Ainda não tenho um guia sobre isso. <a href=\"https://wa.me/5555991139911?text='+encodeURIComponent('Olá, tenho uma dúvida de saúde')+'\">Mande sua dúvida no WhatsApp</a> e eu te respondo ou marcamos uma consulta.'}}
inp.addEventListener('input',run);
fetch('/busca.json').then(function(r){return r.json()}).then(function(j){data=j;run()}).catch(function(){});
})();
