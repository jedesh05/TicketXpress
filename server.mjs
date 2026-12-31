import http from 'node:http';
import {readFile} from 'node:fs/promises';

const port = Number(process.env.PORT || 4179);
const assetTypes = {html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',webp:'image/webp',jpg:'image/jpeg'};
const host = 'irctc1.p.rapidapi.com';
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1:'+port);
  if (req.headers.host !== '127.0.0.1:'+port) {res.writeHead(403).end();return;}
  if (req.headers.origin === 'null') res.setHeader('Access-Control-Allow-Origin', 'null');
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Headers','X-Railora');
    res.setHeader('Access-Control-Allow-Methods','GET');
    res.writeHead(204).end();return;
  }
  if (req.method === 'GET' && url.pathname !== '/api/trains') {
    const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    const type = assetTypes[file.split('.').pop()];
    if (!type || !/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(file)) {
      res.writeHead(404).end();return;
    }
    try {
      const bytes = await readFile(new URL('./public/'+file,import.meta.url));
      res.writeHead(200,{'Content-Type':type}).end(bytes);
    } catch {res.writeHead(404).end();}
    return;
  }
  res.setHeader('Content-Type','application/json');
  res.setHeader('Cache-Control','no-store');
  function fail(code,message){res.writeHead(code).end(JSON.stringify({message}));}
  if (url.pathname !== '/api/trains' || req.method !== 'GET' || req.headers['x-railora'] !== 'search') return fail(404,'Unknown request.');
  const from=url.searchParams.get('from'), to=url.searchParams.get('to'), date=url.searchParams.get('date');
  if (![from,to].every(code=>/^[A-Z]{1,5}$/.test(code || '')) || from===to || !/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return fail(400,'Check the stations and date.');
  if (!process.env.RAPIDAPI_KEY) return fail(503,'Live search needs a railway data connection. The server has no RapidAPI key configured.');
  try {
    const query = new URLSearchParams({fromStationCode:from,toStationCode:to,dateOfJourney:date});
    const upstream=await fetch('https://'+host+'/api/v3/trainBetweenStations?'+query,{headers:{'x-rapidapi-key':process.env.RAPIDAPI_KEY,'x-rapidapi-host':host},signal:AbortSignal.timeout(15000)});
    if (!upstream.ok) return fail(502,'The railway data provider could not complete this search (HTTP '+upstream.status+').');
    const body=await upstream.json();
    if (body.status===false || !Array.isArray(body.data)) return fail(502,'The railway data provider did not return a train list.');
    res.end(JSON.stringify({trains:body.data.map(t=>({number:t.train_number,name:t.train_name,from:t.from_station_code || from,to:t.to_station_code || to,departure:t.from_std,arrival:t.to_sta_time || t.to_sta || t.to_std,duration:t.duration,classes:t.class_type || []}))}));
  } catch {fail(502,'The railway data provider is unavailable. Try again later.');}
}).listen(port,'127.0.0.1',()=>console.log('TicketXpress is running at http://127.0.0.1:'+port));

