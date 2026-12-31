const railoraIcons={
 home:'M3 10l9-7 9 7v11h-6v-7H9v7H3z',account:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 8 0 0 1 16 0v2',
 transactions:'M5 3h14v18l-3-2-4 2-4-2-3 2zM8 8h8M8 12h6',more:'M4 6h16M4 12h16M4 18h16',
 book:'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4zM15 6v2m0 3v2m0 3v2',
 pnr:'M3 8V4h5m8 0h5v4m0 8v4h-5m-8 0H3v-4m3-4h12',track:'M2 12h5l3-8 4 16 3-8h5',upcoming:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16',saved:'M6 3h12v18l-6-4-6 4z'};
function railoraIcon(key){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+railoraIcons[key]+'"/></svg>'}
function railoraHome(root){
 root.innerHTML='<section class="rail-hub"><header class="hub-title"><h1>Railway services</h1></header><div class="service-grid"></div></section>';
 const grid=root.querySelector('.service-grid');
 for(const [icon,label,href] of [['book','Book tickets','#book'],['transactions','My bookings','my-bookings'],['pnr','PNR enquiry','pnr-status'],['track','Track a train','live-tracking'],['upcoming','Upcoming journeys','upcoming'],['saved','Saved routes','saved-routes']]){
  const link=document.createElement('a');link.href=href.startsWith('#')?href:'./journeys.html#'+href;
  link.innerHTML=railoraIcon(icon)+'<strong>'+label+'</strong>';grid.append(link);
 }
}
function showRailoraHub(view){
 const titles={account:'My account',transactions:'My transactions',more:'More',upcoming:'Upcoming journeys','sign-in':'Sign in',register:'Register'};
 const panel=document.createElement('section');panel.className='rail-hub';panel.innerHTML='<header class="hub-title"><h1></h1></header>';
 panel.querySelector('h1').textContent=titles[view];pageRoot.replaceChildren(panel);
 pageRoot.dataset.view=view;document.getElementById('crumbPage').textContent=titles[view];window.scrollTo(0,0);
 function row(label,hash,caption){
  const a=document.createElement('a');a.className='hub-row';a.href='#'+hash;
  const name=document.createElement('strong');name.textContent=label;a.append(name);
  if(caption){const small=document.createElement('small');small.textContent=caption;a.append(small)}
  panel.append(a);
 }
 if(view==='transactions'){row('My bookings','my-bookings','Confirmed tickets and payment details');row('Upcoming journeys','upcoming','Bookings by journey date');return}
 if(view==='upcoming'){
  const today=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
  const tickets=[...issuedTickets.values()].filter(t=>t.date>=today&&t.mode!=='platform').sort((a,b)=>a.date.localeCompare(b.date));
  for(const t of tickets)row(t.train||t.title,'ticket-'+t.pnr,[t.date,t.route||[t.origin,t.destination].filter(Boolean).join(' → ')].join(' · '));
  if(!tickets.length)panel.append(ticketText('p','No upcoming journeys booked.'));return
 }
 if(view==='more'){row('Settings','settings');row('Help & support','help-support');row('Saved routes','saved-routes');return}
 if(view==='account'){
  const signed=sessionStorage.getItem('railora-signed-in');
  if(!signed){row('Sign in','sign-in','Use your TicketXpress account on this device');row('Register','register','Create a local demo account')}
  else {panel.append(ticketText('p','Signed in as '+signed));const out=ticketText('button','Sign out','section-btn');out.onclick=()=>{sessionStorage.removeItem('railora-signed-in');showRailoraHub('account')};panel.append(out)}
  row('Traveller profile','profile',traveller.name);row('Saved routes','saved-routes');row('Settings','settings');return
 }
 const form=document.createElement('form');form.className='hub-auth';const registering=view==='register';
 form.innerHTML=(registering?'<label>Full name<input required name="fullName" maxlength="70" autocomplete="name"></label>':'')+'<label>Email address<input required type="email" name="email" autocomplete="username"></label><label>Password<input required type="password" name="password" minlength="8" autocomplete="'+(registering?'new-password':'current-password')+'"></label><button class="primary">'+titles[view]+'</button><p role="status"></p>';
 panel.append(form);row(registering?'Already registered? Sign in':'Create an account',registering?'sign-in':'register');
 form.onsubmit=async event=>{
  event.preventDefault();const email=form.elements.email.value.trim().toLowerCase(),key='railora-user-'+email;
  const status=form.querySelector('[role=status]'),button=form.querySelector('button');button.disabled=true;
  try{
   const saved=JSON.parse(localStorage.getItem(key)||'null');
   if(registering&&saved){status.textContent='This email already has a local account.';return}
   if(!registering&&!saved){status.textContent='Check your email and password.';return}
   const salt=registering?crypto.getRandomValues(new Uint8Array(16)):Uint8Array.from(saved.salt);
   const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(form.elements.password.value),'PBKDF2',false,['deriveBits']);
   const bytes=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,256);
   const verifier=btoa(String.fromCharCode(...new Uint8Array(bytes)));
   if(registering)localStorage.setItem(key,JSON.stringify({salt:Array.from(salt),verifier,name:form.elements.fullName.value.trim()}));
   else if(saved.verifier!==verifier){status.textContent='Check your email and password.';return}
   sessionStorage.setItem('railora-signed-in',email);traveller={name:registering?form.elements.fullName.value.trim():saved.name,email};
   localStorage.setItem('railora-profile',JSON.stringify(traveller));updateProfileBadge();location.hash='account';
  }catch{status.textContent='Local account storage is unavailable in this browser.'}finally{button.disabled=false}
 };
}
