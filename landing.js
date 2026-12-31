class RailBooking extends HTMLElement {
  connectedCallback(){
    if(!document.querySelector('link[href$="improvements.css"]')){const css=document.createElement('link');css.rel='stylesheet';css.href='./improvements.css';document.head.append(css)}
    if(this.ready)return;this.ready=true;
    const stations={MAS:'MGR Chennai Central',SBC:'KSR Bengaluru',NDLS:'New Delhi',MMCT:'Mumbai Central',CSMT:'Mumbai CSMT',NZM:'Hazrat Nizamuddin',AGC:'Agra Cantt',JP:'Jaipur Junction',PUNE:'Pune Junction',ADI:'Ahmedabad Junction',HWH:'Howrah Junction',MYS:'Mysuru',INDB:'Indore Junction'};
    let history=[];try{history=JSON.parse(localStorage.getItem('railora-searches')||'[]')}catch{}
    history=history.filter(r=>r && ['reservation','unreserved'].includes(r.mode));
    const services=[
      ['20607','20608','Vande Bharat Express','MAS','MYS'],
      ['12951','12952','Tejas Rajdhani Express','MMCT','NDLS'],
      ['12129','12130','Azad Hind Express','PUNE','HWH'],
      ['12961','12962','Avantika Express','MMCT','INDB']
    ].flatMap(([out,back,name,a,b])=>[[out,name,a,b],[back,name,b,a]]);
    let chosenRoute=null;
    const modes={reservation:'Reservation',unreserved:'Unreserved',platform:'Platform'};
    const choices=['All Classes','Executive Chair Car (EC)','AC Chair Car (CC)','AC First Class (1A)','AC 2 Tier (2A)','AC 3 Tier (3A)','Sleeper (SL)','Second Sitting (2S)'];
    const today=new Date(),day=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
    const render=()=>{
      const mode=location.hash.slice(1),name=modes[mode];
      if(!mode || mode==='home'){railoraHome(this);return}
      this.innerHTML='<section class="hero relative mx-auto"><div class="intro text-center"><h1>Find your <em>train.</em></h1></div><section class="booking"></section><section class="recent"><h2>Recent searches</h2><div></div></section></section>';
      const card=this.querySelector('.booking');
      if(!name){
        card.classList.add('type-cards');card.innerHTML='<h2>Book tickets</h2>';
        for(const [key,title] of Object.entries(modes)){
          const link=document.createElement('a');link.className='service';link.href='#'+key;
          link.innerHTML='<span><b>'+title+'</b><small>'+({reservation:'Reserve a train ticket',unreserved:'General journey ticket',platform:'Station entry ticket'})[key]+'</small></span><span>→</span>';const photo=new Image();photo.src='./'+key+'.jpg';photo.alt='';link.prepend(photo);card.append(link);
        }
      }else{
        card.innerHTML='<h2>'+name+'</h2><form><div class="details grid sm:grid-cols-2 gap-4"></div><p role="alert"></p><button class="submit">'+(mode==='reservation'?'Search Trains':mode==='unreserved'?'Review journey':'Continue to payment')+'</button></form>';
        const form=card.querySelector('form'),fields=form.querySelector('.details');
        function field(label,control){const l=document.createElement('label');l.innerHTML='<span class="caption">'+label+'</span>'+control;fields.append(l);return l.lastElementChild}
        const from=field(mode==='platform'?'Station':'From station','<input required autocomplete="off" placeholder="Type station name or code">');
        const to=mode!=='platform'?field('To station','<input required autocomplete="off" placeholder="Type station name or code">'):null;
        const stationName=code=>stations[code].toUpperCase()+' ('+code+')';
        const pair=document.createElement('div');pair.className='station-pair';fields.prepend(pair);
        function enableSuggestions(input){
          const label=input.parentElement;
          pair.append(label);
          const box=document.createElement('div');box.className='station-options';label.append(box);
          input.onfocus=()=>input.select();
          input.oninput=()=>{
            box.replaceChildren();
            const query=input.value.trim().toLowerCase();
            if(!query)return;
            for(const code of Object.keys(stations).filter(code=>stationName(code).toLowerCase().includes(query))){
              const button=document.createElement('button');button.type='button';button.textContent=stationName(code);
              button.onmousedown=e=>e.preventDefault();
              button.onclick=()=>{input.value=stationName(code);box.replaceChildren();input.focus();};
              box.append(button);
            }
          };
          label.onfocusout=e=>{if(!label.contains(e.relatedTarget))box.replaceChildren()};
          input.onkeydown=e=>{if(e.key==='Escape')box.replaceChildren();if(e.key==='ArrowDown'&&box.firstChild){e.preventDefault();box.firstChild.focus()}};
        }
        from.value=stationName('MAS');enableSuggestions(from);
        if(to){
          const swap=document.createElement('button');swap.type='button';swap.className='exchange';swap.textContent='⇄';swap.setAttribute('aria-label','Swap stations');
          swap.onclick=()=>{[from.value,to.value]=[to.value,from.value]};pair.append(swap);
          to.value=stationName('SBC');enableSuggestions(to);
        }        if(chosenRoute && to){from.value=stationName(chosenRoute.a);to.value=stationName(chosenRoute.b);chosenRoute=null}
        const date=field('Journey date','<input required type="date">');date.min=day;date.value=day;
        const cls=mode==='reservation'?field('Travel class','<select>'+choices.map(c=>'<option>'+c+'</option>').join('')+'</select>'):null;
        const qty=mode==='platform'?field('Number of tickets','<input type="number" min="1" max="6" required value="1">'):null;
        const resolve=input=>Object.keys(stations).find(k=>[k,stations[k],stationName(k)].some(v=>v.toLowerCase()===input.value.trim().toLowerCase()));
        this.restore=r=>{from.value=stationName(r.from);if(to)to.value=stationName(r.to);date.value=r.date<day?day:r.date;if(cls)cls.value=r.cls||choices[0]};
        form.onsubmit=e=>{e.preventDefault();const f=resolve(from),t=to&&resolve(to);if(!f||(to&&(!t||f===t))){form.querySelector('[role=alert]').textContent='Choose valid stations from the suggestions. Origin and destination must differ.';return}
          const r={mode,from:f,to:t,date:date.value,cls:cls?.value||''};if(mode!=='platform'){history=[r,...history.filter(x=>JSON.stringify(x)!==JSON.stringify(r))].slice(0,5);try{localStorage.setItem('railora-searches',JSON.stringify(history))}catch{}}
          if(cls){location.href='./journeys.html#route-search?'+new URLSearchParams({from:f,to:t,date:r.date,cls:r.cls});return}
          location.href='./journeys.html#'+(mode==='unreserved'?'ticket-review?':'ticket-payment?')+new URLSearchParams({mode,from:f,to:t||'',date:r.date,qty:qty?.value||1,order:crypto.randomUUID()});
        };
      }
      const recent=this.querySelector('.recent div');
      if(!history.length)recent.textContent='Your station searches will appear here.';
      history.forEach(r=>{const b=document.createElement('button');b.textContent=stations[r.from]+(r.to?' → '+stations[r.to]:'')+' · '+r.date;b.onclick=()=>{if(location.hash==='#'+r.mode){render();this.restore(r)}else{window.addEventListener('hashchange',()=>this.restore(r),{once:true});location.hash=r.mode}};recent.append(b)});
    };
    this.refresh=render;window.addEventListener('hashchange',render);render();
  }
  disconnectedCallback(){window.removeEventListener('hashchange',this.refresh);this.ready=false}
}
if(!customElements.get('rail-booking'))customElements.define('rail-booking',RailBooking);
