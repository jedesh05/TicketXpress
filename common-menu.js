function railoraDrawer() {
  const menu=document.getElementById('railMenu')||document.getElementById('journeyDrawer');
  if(!menu)return;
  const local=location.protocol==='file:', home=local?'./index.html':'/';
  const inJourney=menu.id==='journeyDrawer';
  const links=[['Home',home+'#home'],['My account','#account'],['My transactions','#transactions'],['More','#more'],['Book Tickets',home+'#book'],['My bookings','#my-bookings'],['Live Status','#live-tracking'],['PNR Check','#pnr-status'],['Saved routes','#saved-routes'],['Settings','#settings'],['Help & support','#help-support'],['Profile','#profile']];
  const nav=document.createElement('nav');nav.className='common-menu';nav.setAttribute('aria-label','Journey navigation');
  links.forEach(([label,url])=>{
    const a=document.createElement('a');a.textContent=label;
    a.href=url.startsWith('#') && !inJourney?'./journeys.html'+url:url;
    a.onclick=()=>menu.close();nav.append(a);
    if(label==='Profile'){
      a.className='profile-tile';
      a.innerHTML='<span class="profile-picture" aria-hidden="true">●</span><span><strong></strong><small>Traveller profile</small></span>';
      function refresh(){
        let person={};try{person=JSON.parse(localStorage.getItem('railora-profile'))||{}}catch{}
        a.querySelector('strong').textContent=person.name||'Traveller';
        const avatar=a.querySelector('.profile-picture');
        let image;try{image=localStorage.getItem('railora-photo')}catch{}
        if(image?.startsWith('data:image/jpeg;base64,')){const img=new Image();img.src=image;img.alt='';avatar.replaceChildren(img)}
        else avatar.innerHTML='<svg width="34" height="34" viewBox="0 0 32 32" fill="currentColor"><circle cx="16" cy="10" r="6"/><path d="M3 31c0-8 5-13 13-13s13 5 13 13"/></svg>';
      }
      refresh();new MutationObserver(refresh).observe(menu,{attributes:true,attributeFilter:['open']});
    }
  });
  const heading=document.createElement('div');heading.className='common-heading';
  heading.innerHTML='<strong><img class="railora-logo" src="./railora-logo.webp" width="44" height="44" alt=""> <b class="tx-wordmark">Ticket<i>X</i>press</b></strong><button aria-label="Close navigation">×</button>';
  heading.querySelector('button').onclick=()=>menu.close();
  if(inJourney){
    const side=menu.querySelector('#sidebar');side.querySelectorAll(':scope > *').forEach(el=>el.hidden=true);
    side.prepend(heading,nav);side.insertBefore(heading,nav);
  }else{menu.replaceChildren(heading,nav)}
}
railoraDrawer();
