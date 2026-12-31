'use client';

import Script from 'next/script';
import { useState, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowLeftRight, CalendarDays, Armchair, MapPin, CircleDot, ChevronDown, Ticket, Activity, ScanLine } from 'lucide-react';

const stations = { MAS:'Chennai Central', SBC:'Bengaluru', NDLS:'New Delhi', MMCT:'Mumbai Central', HWH:'Howrah Junction', CSMT:'Mumbai CSMT', NZM:'Hazrat Nizamuddin', JP:'Jaipur Junction', AGC:'Agra Cantt', PUNE:'Pune Junction', ADI:'Ahmedabad Junction' };
const classes = ['All Classes','Executive Chair Car (EC)','AC Chair Car (CC)','AC First Class (1A)','AC 2 Tier (2A)','AC 3 Tier (3A)'];
const links = [['Book Tickets','#book',Ticket],['Live Status','/journeys.html#live-tracking',Activity],['PNR Check','/journeys.html#pnr-status',ScanLine]];
function localDay() {
  const d=new Date();
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function Station({label,code,onChange,Icon}) {
  return <label className="station"><span className="caption"><Icon size={14}/>{label}</span>
    <span className="station-code">{code}<ChevronDown size={17}/></span><span className="station-name">{stations[code]}</span>
    <select aria-label={label} value={code} onChange={e=>onChange(e.target.value)}>{Object.entries(stations).map(([id,name])=><option key={id} value={id}>{id} — {name}</option>)}</select></label>;
}
export default function Home() {
  const [from,setFrom]=useState('MAS'),[to,setTo]=useState('SBC'),[date,setDate]=useState(localDay),[coach,setCoach]=useState(classes[0]),[turn,setTurn]=useState(0),[error,setError]=useState('');
  const drawer=useRef(null);
  const reduce=useReducedMotion();
  function swap(){setFrom(to);setTo(from);setTurn(n=>n+180);setError('');}
  function search(e){e.preventDefault();if(from===to){setError('Choose two different stations.');return;}location.assign('/journeys.html#route-search?'+new URLSearchParams({from,to,date,cls:coach}));}
  return <><header className="top"><div className="nav-inner flex items-center justify-between">
    <a className="brand flex items-center gap-3" href="#book"><img className="railora-logo" src="/railora-logo.webp" width="44" height="44" alt=""/><b className="tx-wordmark">Ticket<i>X</i>press</b></a>
    <button className="menu-trigger" aria-label="Open navigation" aria-haspopup="dialog" aria-controls="railMenu" onClick={()=>drawer.current.showModal()}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>
  </div></header><dialog ref={drawer} id="railMenu" className="rail-drawer" aria-label="Navigation" onClick={e=>{if(e.target.closest("a,button") || (e.target===drawer.current && e.clientX>=drawer.current.getBoundingClientRect().right)) drawer.current.close();}}><div className="drawer-heading"><b className="tx-wordmark">Ticket<i>X</i>press</b><button className="drawer-close" aria-label="Close navigation">×</button></div><nav aria-label="Main navigation" className="flex items-center">{links.map(([label,href,Icon],i)=><a key={href} className={i===0?'active':''} href={href}><Icon size={15}/>{label}</a>)}<a href="/journeys.html#help-support">Help &amp; support</a><a href="/journeys.html#my-bookings">My bookings</a><a href="/journeys.html#profile">Profile</a><a href="/journeys.html#saved-routes">Saved routes</a><a href="/journeys.html#settings">Settings</a></nav></dialog>
  <main id="book"><div className="track-art"><i/><i/><i/></div><rail-booking></rail-booking></main><Script src="/common-menu.js" strategy="afterInteractive"/><Script src="/landing.js" strategy="afterInteractive"/></>;
}