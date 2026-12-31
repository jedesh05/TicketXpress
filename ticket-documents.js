function ticketText(tag,text,className){
  const node=document.createElement(tag);
  node.textContent=text;if(className)node.className=className;
  return node;
}
function ticketStamp(value){
  if(!value)return '';
  const instant=new Date(value);
  return Number.isFinite(instant.getTime())?new Intl.DateTimeFormat('en-GB',{
    timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
  }).format(instant)+' IST':'';
}
function ticketStations(ticket){
  const [from,to]=(ticket.route||'').split(' → ');
  return [stationTitle(ticket.origin||from),stationTitle(ticket.destination||to)];
}
function renderTicketDocument(card,ticket){
  const reserved=!ticket.mode;
  const [from,to]=ticketStations(ticket);
  const formatFare=value=>typeof value==='number'?'₹'+value.toFixed(2):'';
  card.classList.add(reserved?'reservation-slip':'counter-ticket');
  const header=document.createElement('header');header.className='slip-header';
  const wordmark=document.createElement('strong');wordmark.innerHTML='<b class="tx-wordmark">Ticket<i>X</i>press</b>';
  header.append(wordmark,ticketText('span',reserved?'Electronic reservation slip':'शुभ यात्रा  /  Happy journey'));
  card.append(header,ticketText('div','Ticket confirmed · Demo ticket','slip-status'),
    ticketText('h1',reserved?'Reserved journey':ticket.mode==='platform'?'Platform ticket':'Unreserved journey ticket'));
  const identifier=ticketText('div',(reserved?'PNR  ':'Ticket no.  RL–')+ticket.pnr,'slip-id');
  card.append(identifier);
  const route=factGrid(reserved?[['Booked from',from],['Boarding at',ticket.boarding||from],['To',to]]:[['From station',from],['To station',to]]);
  route.classList.add('slip-route');card.append(route);
  const schedule=reserved?[['Train no. / name',[ticket.number,ticket.train].filter(Boolean).join(' / ')],['Class',ticket.travelClass],
    ['Journey date',ticket.date],['Scheduled departure',ticket.departure],['Boarding time',ticket.boardingTime],['Arrival',ticket.arrival],['Journey time',ticket.duration]]:
    [['Journey date',ticket.date],['Category',ticket.category],['Class',ticket.travelClass],['Passengers',ticket.qty]];
  card.append(factGrid([...schedule,['Booked on',ticketStamp(ticket.bookedAt)]]));
  if(reserved){
    card.append(ticketText('h2','Passenger details'));
    const table=document.createElement('table');table.className='slip-passengers';
    const head=table.createTHead().insertRow();
    for(const title of ['Passenger','Age','Gender','Coach / seat','Status'])head.append(ticketText('th',title));
    const body=table.createTBody();
    for(const p of ticket.passengers||[]){
      const row=body.insertRow();for(const v of [p.name,p.age,p.gender,[p.coach,p.seat].filter(Boolean).join(' / '),'CNF'])row.insertCell().textContent=v||'—';
    }
    card.append(table);
  }
  card.append(ticketText('h2','Payment details'),factGrid([
    ['Payment mode',[ticket.paymentMethod,ticket.paymentProvider].filter(Boolean).join(' · ')],
    ['Ticket fare',formatFare(ticket.baseFare)],['CGST',ticket.taxEach?formatFare(ticket.taxEach):''],
    ['SGST',ticket.taxEach?formatFare(ticket.taxEach):''],['Total paid',ticket.amount]
  ]),ticketText('footer','TicketXpress demonstration ticket · Not valid for travel or station entry.','slip-footer'));
}
function addTimedPreview(actions,ticket){
  const trigger=ticketText('button','Timed ticket preview','section-btn');
  trigger.type='button';actions.prepend(trigger);
  trigger.onclick=()=>{
    sessionStorage.setItem('railora-preview-'+ticket.pnr,String(Date.now()+180000));
    location.hash='preview-'+ticket.pnr;
  };
}
function previewDistance(ticket){
  if(ticket.distanceKm>0)return ticket.distanceKm+' km';
  // Rounded timetable distances along the Chennai–Mysuru and Delhi–Mumbai corridors.
  const [from,to]=ticketStations(ticket);
  for(const corridor of [{MAS:0,KPD:130,SBC:362,MYS:500},{NDLS:0,MMCT:1384}]){
    const codes=Object.keys(corridor);
    const a=ticket.origin||codes.find(code=>stationTitle(code)===from||code===from);
    const b=ticket.destination||codes.find(code=>stationTitle(code)===to||code===to);
    if(a in corridor && b in corridor)return '≈ '+Math.abs(corridor[a]-corridor[b])+' km';
  }
  return 'Distance unavailable';
}
function showTimedPreview(ticket){
  const key='railora-preview-'+ticket.pnr;
  const deadline=Number(sessionStorage.getItem(key));
  const returnToTicket=()=>location.replace('#ticket-'+ticket.pnr);
  if(!deadline||deadline<=Date.now()){returnToTicket();return}
  const preview=document.createElement('article');preview.className='timed-ticket preview-page';
  const banner=document.createElement('header');
  const clock=ticketText('strong','','preview-clock');clock.setAttribute('role','timer');
  const booked=ticketStamp(ticket.bookedAt)||'Not recorded';
  banner.append(ticketText('span','Dynamic preview closes in'),clock,ticketText('small','Ticket booking date & time'),ticketText('b',booked));
  const [from,to]=ticketStations(ticket);
  const route=document.createElement('div');route.className='preview-route';
  route.append(ticketText('strong',from),ticketText('span',previewDistance(ticket)),ticketText('strong',to));
  const valid=ticket.validTill|| (ticket.bookedAt ? new Date(Date.parse(ticket.bookedAt)+3*60*60*1000):null);
  const back=ticketText('button','Return to confirmed ticket','section-btn');back.type='button';back.onclick=returnToTicket;
  const title=ticketText('h1','Journey ticket');title.tabIndex=-1;
  preview.append(banner,title,ticketText('small','Ticket no. RL–'+ticket.pnr),route,
    factGrid([['Booked on',booked],['Valid till (demo)',ticketStamp(valid)||'Not recorded'],['Journey date',ticket.date],['Passengers',ticket.qty],
    ['Category',ticket.category],['Class',ticket.travelClass],['Fare paid',ticket.amount]]),
    ticketText('p','Demo ticket · Not valid for travel.'),back);
  pageRoot.dataset.view='Timed preview';pageRoot.replaceChildren(preview);window.scrollTo(0,0);title.focus({preventScroll:true});
  const hash=location.hash;
  function tick(){
    if(!preview.isConnected||location.hash!==hash){clearInterval(timer);return}
    const seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000));
    clock.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
    if(!seconds){clearInterval(timer);sessionStorage.removeItem(key);returnToTicket()}
  }
  const timer=setInterval(tick,200);tick();
}