/* HA Seasons AI V1.3.0 — weather, camera guard, idle screensaver and Slovak holidays. */
import {readWeather} from './weather-engine.mjs';
import { cameraBlockReason, isCameraRoute } from './camera-guard.mjs';
import {holidayForDate} from './holiday-engine.mjs';
import {wasteReadings} from './waste-engine.mjs';
const VERSION = '1.5.2-beta';
const CLOUD_SOFT = new URL('./assets/clouds-soft.svg', import.meta.url).href;
const CLOUD_HEAVY = new URL('./assets/clouds-heavy.svg', import.meta.url).href;
const RAIN_ASSET = new URL('./assets/rain.svg', import.meta.url).href;
const ADVENT_PICTURES = [null,1,2,3,4].map(n=>n?new URL('./assets/advent-candles-'+n+'.webp',import.meta.url).href:null);

/* Local photographic holiday cutouts, retained from the original project. */
const NATURAL_HOLIDAY_ASSETS = {"wreath":"data:image/webp;base64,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","flame":"data:image/webp;base64,UklGRloDAABXRUJQVlA4WAoAAAAQAAAAHwAAHwAAQUxQSIABAAANAQNp29CV+xe9/xoi+j8BPFUvgUnKRcCrORkCgaT9wVeIiNQBCeH/dz1iAlKSJNuqrdTa59zv/unSYibOuB2G4PTc7ek5e6H3PmYQERMgm1L/CXlz+sMCvCFAAhJ5IxYhlCjNJgVSSKwc2BtAoHN9p2Va08IQ9cvN8tDrxIknyKS0/fDS1Zef3LoNHiWjMKv6eH05FnI6mSgI0svt5gvZIzuepB5l94vKfG/bVtp4jCxI8QXmQyndhlEGcPK9hmcoKiRmtHHBywiyV1fZMh5hkONuD9EZMiWZ8XZk3MoArVWTFOMdOJwVoFFt/vQIlERvQwVypRBist2HCKNcOaJATEnWsbeF6T0jirDG2Kj1mfbw1k7TH8H4VHZ/f3toF3lPUkhjbGySF/vF8aMPXcaA/LeyVZdLIh89Rlv14iEqi88/Zg1AdaeU2bceuei9HBf2d9Y9XWO2/tTq3o7Ksi2lnXCEbNPlEFGjlr78nm2VhTIY2cJCFrYSDcXZZKUcYuNWUDggtAEAANAIAJ0BKiAAIAA+kUKbSiWjoiGoCACwEglsALEUzkYkQKEBLM3oAfqB6WfsWeUPmABzANivT4pnF0Elo6Scq6qmR0DDMZruf76GRLcIwyAA/vT9mT9MuFXjoUJ4tzRYL2ndEvSOCaYRPzrkaYmWWz+TLPZMdtNtCDoflXOf9h92LHe1i0XmmNEWeNF25G8Z7E8Cmf/4lCdl3P/VZvxrCTx+Oz4RQJs27DgienjTWOGx//i3N9cvJDsXy6S6QmLgt64M8wMJuQL2/8lc6ZMKPhaQNG96CTM9MF9xDepcXWL+azkaXauOzIbcagfvss8URiemv+HsD//dEry2bTOu8+OUshKmbRuqEZe9TqR/VRFaKae2JbzjN20nKp5RFXQ3Rvmo1im3LfJh0jXANh9x/XT8fqwsG12oqf94FafP2dx8pXSId/ujHnWvnevjfy/msls5tPIQpf+CBw3p82KTYqziKeIAp5xVPMcCb31owSxceh2AE+XWL3FHiEVnGby4N9YdZm4YkhT7c0X0+n6KZnJ6w+nQkARNL8kesCzFENaqXPYQLJCpyfsPjia7O1HBeS7AAAA=","tree":"data:image/webp;base64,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","treeLit":"data:image/webp;base64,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"};
function cabinHolidayLayout(src){
  const path=String(src||'').split('?')[0];
  if(/(?:^|\/)ha-seasons-user\/(?:spring|summer|autumn|winter)-night(?:-snow)?\.png$/i.test(path))
    return {wreath:[.50,.95,.17],tree:[.866,.478,.040],roof:[[.092,.373],[.390,.386]],rail:[[.107,.518],[.340,.523]]};
  if(/\/ha-seasons-universal\/(?:seasons\/(?:spring|summer|autumn|winter)\.webp|seasons\/winter-dry\.jpg|background-default\.jpg)$/i.test(path))
    return {wreath:[.455,.985,.22],tree:[.850,.548,.032],roof:[[.105,.331],[.331,.397]],rail:[[.117,.561],[.285,.565]]};
  return null;
}
function naturalHolidayMarkup(layout,stage,night,treeVisible){
  const {wreath,tree,roof,rail}=layout;
  const image=(src,x,y,w)=>'<image href="'+src+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+w*0.62+'" preserveAspectRatio="none"/>';
  const W=1280,H=720, x=wreath[0]*W-wreath[2]*W/2, width=wreath[2]*W, height=width*.545,y=wreath[1]*H-height;
  let out='<image href="'+NATURAL_HOLIDAY_ASSETS.wreath+'" x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'"/>';
  if(night) for(const [i,cx,cy] of [[0,.29,.225],[1,.42,.235],[2,.55,.178],[3,.70,.20]]){
    if(i>=stage)continue;
    const fw=width*.060,fh=fw*1.8;
    out+='<image href="'+NATURAL_HOLIDAY_ASSETS.flame+'" x="'+(x+width*cx-fw/2)+'" y="'+(y+height*cy-fh)+'" width="'+fw+'" height="'+fh+'"/>';
  }
  if(treeVisible){
    const tw=tree[2]*W,th=tw*1.25;
    out+='<image href="'+NATURAL_HOLIDAY_ASSETS[night?'treeLit':'tree']+'" x="'+(tree[0]*W-tw/2)+'" y="'+(tree[1]*H-th)+'" width="'+tw+'" height="'+th+'"/>';
  }
  // Attach fine evergreen sprigs and warm bulbs to the actual cabin eaves and railing.
  for(const line of [roof,rail]){
    const [a,b]=line, ax=a[0]*W,ay=a[1]*H,bx=b[0]*W,by=b[1]*H;
    const len=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.floor(len/5));
    out+='<path d="M '+ax+' '+ay+' L '+bx+' '+by+'" stroke="#18351d" stroke-width="5" fill="none" stroke-linecap="round"/>';
    for(let i=0;i<=n;i++){
      const t=i/n,px=ax+(bx-ax)*t,py=ay+(by-ay)*t+Math.sin(i*2.1)*1.5;
      const dy=3+i%4,dx=i%2?3:-3;
      out+='<path d="M '+(px-2)+' '+(py-2)+' l '+dx+' '+dy+' m '+(-dx)+' '+(-dy)+' l '+(-dx)+' '+(dy-1)+'" stroke="'+(i%3?'#35512a':'#66804a')+'" stroke-width="1.4" stroke-linecap="round" fill="none"/>';
      if(night&&i%3===0)out+='<circle cx="'+px+'" cy="'+(py+3)+'" r="3" fill="#ffd485" opacity=".24"/><circle cx="'+px+'" cy="'+(py+3)+'" r="1.25" fill="#fff1b0"/>';
    }
  }
  return out;
}

const DEFAULT_IMAGE = new URL('./background-default.jpg', import.meta.url).href;
const DEFAULT_SEASON_IMAGES = {
  spring:new URL('./seasons/spring.webp', import.meta.url).href,
  summer:new URL('./seasons/summer.webp', import.meta.url).href,
  autumn:new URL('./seasons/autumn.webp', import.meta.url).href,
  winter:new URL('./seasons/winter.webp', import.meta.url).href
};
const DEFAULT_DRY_WINTER_IMAGE = new URL('./seasons/winter-dry.jpg?v='+VERSION, import.meta.url).href;
// Existing dashboards often set this exact HACS image explicitly. Version it too
// so a tablet cannot reuse the old, leafy image from its browser cache.
function versionBundledWinterImage(src){
  return src==='/hacsfiles/ha-seasons-universal/seasons/winter-dry.jpg'
    ? src+'?v='+VERSION : src;
}
const DEFAULT_SNOW_ENTITY='input_number.ha_seasons_snow_cover';
const DEFAULT_WEATHER_CANDIDATES=['weather.home','weather.forecast_cierne_11'];
function validEntityNumber(e){if(!e||!validText(e.state))return null;const n=Number(e.state);return Number.isFinite(n)?n:null;}
function pickWeatherEntity(hass, configured){const ids=configured?[configured,...DEFAULT_WEATHER_CANDIDATES]:DEFAULT_WEATHER_CANDIDATES;return ids.map(id=>state(hass,id)).find(e=>e&&validText(e.state))||Object.entries(hass?.states||{}).find(([id,e])=>id.startsWith('weather.')&&validText(e.state))?.[1]||null;}

const SEASONS=['spring','summer','autumn','winter'];
function seasonForDate(now=new Date(),timeZone='Europe/Bratislava'){
  let month;
  try{month=Number(new Intl.DateTimeFormat('en-GB',{timeZone,month:'numeric'}).format(now));}
  catch{month=now.getMonth()+1;}
  return month>=3&&month<=5?'spring':month>=6&&month<=8?'summer':month>=9&&month<=11?'autumn':'winter';
}
function imageForSeason(config, now=new Date(),hass, effectiveSeason=null){
  if(config.background_mode==='single')return String(config.background_image||DEFAULT_IMAGE);
  const forced=String(config.preview_season||'auto');
  const season=effectiveSeason||(SEASONS.includes(forced)?forced:seasonForDate(now,hass?.config?.time_zone||'Europe/Bratislava'));
  return String(config.seasonal_images?.[season]||config.background_image||DEFAULT_SEASON_IMAGES[season]);
}

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
// Replay historical intervals rather than counting records: sensor update frequency
// must not affect snow. No snow accumulation from frost alone.
function estimateSnowHistory(tempRows,weatherRows,start,end,fahrenheit=false){
  const events=[];
  for(const [kind,rows] of [['t',tempRows],['w',weatherRows]]){
    if(!Array.isArray(rows)||!rows.length)return null;
    for(const row of rows){
      const time=Date.parse(row.last_changed||row.last_updated||'');
      if(!Number.isFinite(time)||time>end)continue;
      events.push({time:Math.max(start,time),original:time,kind,value:row.state});
    }
  }
  events.sort((a,b)=>a.time-b.time||a.original-b.original);
  let temperature=null,weather=null,cover=0,known=0,last=start;
  function integrate(until){
    const hours=Math.max(0,until-last)/3600000;
    if(temperature!==null&&weather!==null){
      known+=hours;
      if(temperature<=0&&['snowy','snowy-rainy'].includes(weather))cover=Math.min(100,cover+16*hours);
      else if(temperature>0)cover=Math.max(0,cover-(Math.max(2,temperature*1.5)*2)*hours);
    }
    last=until;
  }
  for(const event of events){
    integrate(event.time);
    if(event.kind==='t'){
      const raw=validText(event.value)?Number(event.value):NaN;
      temperature=Number.isFinite(raw)?(fahrenheit?(raw-32)*5/9:raw):null;
    }else weather=validText(event.value)?String(event.value):null;
  }
  integrate(end);
  return known>0?Math.round(cover):null;
}
function resolveSnowCover(helper,history,measured){
  if(measured!==null)return clamp(measured,0,100);
  // Keep older snow in the existing persistent helper, even outside the history window.
  return clamp(Math.max(helper??0,history??0),0,100);
}
const validText = value => value !== null && value !== undefined && !['', 'unknown', 'unavailable', 'none'].includes(String(value).trim().toLowerCase());
const state = (hass, id) => id ? hass?.states?.[id] : undefined;
const fixed = (val, fallback) => Number.isFinite(Number(val)) ? Number(val) : fallback;
function localDate(now, hass) {
  const timezone = hass?.config?.time_zone || 'Europe/Bratislava';
  try { return {
    time: new Intl.DateTimeFormat('sk-SK', {hour:'2-digit', minute:'2-digit', timeZone:timezone}).format(now),
    date: new Intl.DateTimeFormat('sk-SK', {weekday:'long', day:'numeric', month:'long', year:'numeric', timeZone:timezone}).format(now)
  }; } catch { return {
    time: new Intl.DateTimeFormat('sk-SK',{hour:'2-digit',minute:'2-digit'}).format(now),
    date: new Intl.DateTimeFormat('sk-SK',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(now)
  }; }
}
function readings(hass, config) {
  const ids = config.entities || {};
  const tempId = ids.temperature || 'sensor.ws2900_v2_02_01_outdoor_temperature';
  const temperatureEntity = state(hass,tempId);
  let temp = validText(temperatureEntity?.state) ? Number(temperatureEntity.state) : NaN;
  if (Number.isFinite(temp) && ['°f','f'].includes(String(temperatureEntity?.attributes?.unit_of_measurement||'').toLowerCase()))
    temp = (temp-32)*5/9;
  if (!Number.isFinite(temp)) {
    const weather = pickWeatherEntity(hass,ids.weather||config.weather_entity);
    temp = validText(weather?.attributes?.temperature) ? Number(weather.attributes.temperature) : NaN;
    if (Number.isFinite(temp) && ['°f','f'].includes(String(weather?.attributes?.temperature_unit||'').toLowerCase()))
      temp = (temp-32)*5/9;
  }
  const heat = state(hass, ids.heating || 'switch.thermostat_switch');
  let heating = validText(heat?.state) && ['on','off'].includes(heat.state) ?
    (heat.state === 'on' ? 'Kúri' : 'Nekúri') : '—';
  if (heating === '—') {
    const climate = Object.entries(hass?.states||{}).filter(([id])=>id.startsWith('climate.'));
    if (climate.length) heating = climate.some(([,e])=>e.attributes?.hvac_action==='heating') ? 'Kúri' : 'Nekúri';
  }
  const nameday = state(hass,ids.nameday||'sensor.meniny_dnes')?.state;
  const lightIds = Array.isArray(ids.lights) && ids.lights.length ? ids.lights :
    Object.keys(hass?.states||{}).filter(id=>id.startsWith('light.'));
  const available = lightIds.filter(id=>['on','off'].includes(state(hass,id)?.state));
  const enabled = available.filter(id=>state(hass,id)?.state==='on');
  return {
    temperature: Number.isFinite(temp) ? temp.toFixed(1).replace('.',',')+' °C' : '—',
    heating,
    nameday: validText(nameday) ? String(nameday) : '—',
    lighting: available.length ? `${enabled.length} zapnuté / ${available.length}` : '—'
  };
}
const CARD_STYLE = `
:host{display:block;min-height:1px;height:1px;overflow:hidden;pointer-events:none}
`;
const SCREEN_STYLE = `
:host{all:initial;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#fff;position:fixed;inset:0;z-index:2147483000;pointer-events:auto}
.screen{position:fixed;inset:0;width:100vw;width:100dvw;height:100vh;height:100dvh;background:#14202b;overflow:hidden;isolation:isolate;user-select:none;touch-action:manipulation}
.background{position:absolute;inset:0;background-size:cover;background-position:center center;background-repeat:no-repeat;z-index:-3}.background-next{z-index:-2;opacity:0;transition:opacity 1.5s ease}.background-next.no-transition{transition:none}.falling-snow{position:absolute;inset:-30% 0 0;z-index:0;pointer-events:none;opacity:0;
 background-image:radial-gradient(2px 2px at 12% 24%,#fff 98%,transparent),radial-gradient(3px 3px at 45% 52%,#fff 98%,transparent),radial-gradient(2px 2px at 74% 13%,#fff 98%,transparent),radial-gradient(2px 2px at 91% 82%,#fff 98%,transparent);
 background-size:190px 220px;animation:falling-snow 11s linear infinite;transition:opacity 2s}
@keyframes falling-snow{from{background-position:0 -220px}to{background-position:70px 220px}}
@media(prefers-reduced-motion:reduce){.falling-snow{animation:none}}
.snow-background{position:absolute;inset:0;background-size:cover;background-position:center center;background-repeat:no-repeat;z-index:-1;opacity:0;transition:opacity 5s linear;pointer-events:none}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,13,24,.23),rgba(4,13,24,.02) 54%,transparent);z-index:0;pointer-events:none}
.content{position:absolute;top:max(env(safe-area-inset-top,0px),4.8vh);left:50%;transform:translateX(-50%);width:min(94vw,1300px);display:flex;flex-direction:column;align-items:center;text-align:center;text-shadow:0 2px 15px #041021ba}
.clock{font-size:clamp(56px,12vh,130px);line-height:1.01;letter-spacing:-.045em;font-weight:760;font-variant-numeric:tabular-nums}
.date{font-size:clamp(14px,2.6vh,24px);margin-top:8px;font-weight:450}
.cards{width:100%;margin-top:clamp(20px,5vh,54px);display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(8px,1.2vw,16px)}
.info{display:flex;min-width:0;align-items:center;justify-content:center;flex-direction:column;gap:5px;background:rgba(9,24,43,.48);border:1px solid rgba(220,235,253,.36);border-radius:18px;min-height:clamp(92px,15vh,155px);padding:10px 7px;box-sizing:border-box;backdrop-filter:blur(7px);box-shadow:0 6px 20px #0004}
.info .emoji{font-size:clamp(21px,3.8vh,34px)}.info .label{font-size:clamp(10px,1.45vw,15px);letter-spacing:.07em;text-transform:uppercase;color:#e3ebf5}
.info .value{font-size:clamp(17px,2.25vw,28px);font-weight:730;line-height:1.14;overflow-wrap:anywhere;max-width:100%}
.waste-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:min(100%,820px);gap:10px;margin-top:clamp(8px,1.8vh,17px)}
.waste-row[hidden]{display:none!important}
.waste-pill{display:flex;align-items:center;justify-content:center;gap:10px;min-width:0;min-height:45px;box-sizing:border-box;padding:6px 12px;border:1px solid rgba(220,235,253,.32);border-radius:14px;background:rgba(9,24,43,.54);backdrop-filter:blur(7px);box-shadow:0 4px 16px #0003}
.waste-emoji{font-size:clamp(19px,2.5vh,26px);flex:none}.waste-info{display:flex;flex-direction:column;gap:2px;min-width:0;align-items:flex-start;text-align:left}
.waste-label{font-weight:600;color:#d9e7f4;letter-spacing:.025em;font-size:clamp(10px,1.1vw,13px)}
.waste-value{font-weight:780;color:#fff;font-size:clamp(12px,1.5vw,17px);overflow-wrap:anywhere}
.waste-pill[data-status="today"]{border-color:rgba(251,113,133,.85);background:rgba(120,24,43,.63)}
.waste-pill[data-status="tomorrow"]{border-color:rgba(251,191,36,.75);background:rgba(119,78,17,.54)}
.waste-pill[data-status="missing"] .waste-value{color:#cbd5e1}
@media(max-width:530px){.waste-row{gap:7px}.waste-pill{gap:6px;min-height:46px;padding:5px 6px}.waste-emoji{font-size:18px}.waste-label{font-size:10px}.waste-value{font-size:12px}}
@media (orientation:portrait){.content{top:max(env(safe-area-inset-top,0px),6vh);width:92vw}.cards{grid-template-columns:repeat(2,minmax(0,1fr));max-width:680px;margin-top:4vh}.info{min-height:clamp(88px,12vh,130px)}.info .value{font-size:clamp(15px,3.8vw,25px)}}
@media (max-height:560px) and (orientation:landscape){.content{top:2vh}.clock{font-size:clamp(42px,15vh,82px)}.date{font-size:14px;margin-top:2px}.cards{margin-top:14px}.info{min-height:75px;padding:6px 4px;gap:2px;border-radius:13px}.info .emoji{font-size:17px}.info .label{font-size:11px}.info .value{font-size:clamp(13px,2.2vw,18px)}}
@media (max-width:360px) and (orientation:portrait){.content{top:4vh}.clock{font-size:56px}.cards{gap:8px;margin-top:18px}.info{min-height:88px}}
`;

const ATMOSPHERE_STYLE = `
.background{z-index:0}.background-next{z-index:1}.snow-background{z-index:2}
.atmosphere-night{position:absolute;inset:0;z-index:3;pointer-events:none;background:linear-gradient(180deg,#051427 0%,#0b1a39 46%,#06101c 100%);opacity:0;mix-blend-mode:multiply;transition:opacity 15s ease}
.atmosphere-twilight{position:absolute;inset:0;z-index:4;pointer-events:none;background:linear-gradient(180deg,rgba(237,125,69,.18) 0%,rgba(244,143,66,.03) 60%,transparent 85%);opacity:0;transition:opacity 15s ease}
.weather-sky{position:absolute;top:0;left:0;width:100%;height:53%;z-index:5;pointer-events:none;overflow:hidden;mask-image:linear-gradient(to bottom,black 0%,black 61%,transparent 100%);-webkit-mask-image:linear-gradient(to bottom,black 0%,black 61%,transparent 100%)}
.weather-sky .clouds{position:absolute;inset:-12% -30%;background-size:85% auto;background-position:center;background-repeat:repeat-x;opacity:0;filter:brightness(.87);transition:opacity 12s ease,filter 12s ease;will-change:opacity}
.weather-sky .clouds.cloud-back{animation:weather-drift 115s linear infinite alternate}
.weather-sky .clouds.cloud-front{animation:weather-drift-rev 170s linear infinite alternate}
.weather-sky .celestial{position:absolute;width:66px;height:66px;transform:translate(-50%,-50%);transition:opacity 10s ease,left 20s linear,top 20s linear;opacity:0}
.weather-sky .celestial.sun{border-radius:50%;width:44px;height:44px;background:radial-gradient(circle at 45% 43%,#fffaf2 4%,#ffe39d 60%,#ffc85b 82%,#efad3f 100%);box-shadow:0 0 32px 17px #ffe4a85c,0 0 100px 45px #ffd98540;z-index:2}
.weather-sky .celestial.moon{font-size:39px;line-height:1;text-align:center;filter:drop-shadow(0 0 17px #c0daf0);z-index:2;display:flex;align-items:center;justify-content:center}
.weather-fog{position:absolute;inset:0;z-index:6;pointer-events:none;background:linear-gradient(180deg,#d8e4ec33,#d8e4ec55 35%,#e5f3f558 63%,transparent 90%);opacity:0;transition:opacity 14s ease}
.weather-rain{position:absolute;inset:0;z-index:7;pointer-events:none;background-repeat:repeat;background-size:480px 480px;opacity:0;animation:weather-rain 1.25s linear infinite;transition:opacity 8s ease}
.falling-snow{z-index:7;transition:opacity 8s ease}
.shade{z-index:8}.content{z-index:9;pointer-events:none}
@keyframes weather-drift{from{transform:translateX(-6%)}to{transform:translateX(6%)}}
@keyframes weather-drift-rev{from{transform:translateX(5%)}to{transform:translateX(-8%)}}
@keyframes weather-rain{from{background-position:0 -480px}to{background-position:105px 480px}}
@media(prefers-reduced-motion:reduce){.weather-sky .clouds,.weather-rain{animation:none}}
`;

const HOLIDAY_STYLE = `
.holiday-scene{position:absolute;inset:0;z-index:8;pointer-events:none;overflow:hidden;opacity:0;transition:opacity 4s ease}
.advent-photograph{position:absolute;inset:0;z-index:2;pointer-events:none;background-position:center center;background-size:cover;background-repeat:no-repeat;opacity:0;transition:opacity 8s ease;will-change:opacity}
.holiday-scene.active{opacity:1}
.holiday-lights{position:absolute;inset:0 0 auto;height:8vh;min-height:34px;max-height:88px;opacity:0;
 background-image:radial-gradient(circle at 18px 23px,#fce6a8 0 3px,transparent 6px),radial-gradient(circle at 56px 35px,#ffc785 0 3px,transparent 6px),radial-gradient(circle at 104px 17px,#ebf5ff 0 3px,transparent 6px),radial-gradient(circle at 141px 29px,#ffe7a7 0 3px,transparent 6px);
 background-size:175px 70px;background-repeat:repeat-x;filter:drop-shadow(0 0 8px #f7bd68);animation:holiday-twinkle 6s ease-in-out infinite alternate}
.holiday-glow{position:absolute;width:min(140px,13vw);height:min(140px,13vw);min-width:45px;min-height:45px;opacity:0;transform:translate(-50%,-50%);background:radial-gradient(circle,#ffe2a56b 0%,#f8b66a30 38%,transparent 68%);filter:blur(10px);mix-blend-mode:screen;transition:opacity 8s ease}
.holiday-petals{position:absolute;inset:0;opacity:0;background:radial-gradient(circle at 12% 8%,#fff8dbaa 0 6px,transparent 9px),radial-gradient(circle at 34% 2%,#ffb3c8aa 0 6px,transparent 9px),radial-gradient(circle at 77% 10%,#e8f9c599 0 5px,transparent 8px),radial-gradient(circle at 92% 3%,#ffbbd2bb 0 6px,transparent 9px);background-size:240px 160px;mask-image:linear-gradient(to bottom,#000 0%,transparent 28%);-webkit-mask-image:linear-gradient(to bottom,#000 0%,transparent 28%)}
.holiday-stars{position:absolute;inset:0;opacity:0;background-image:radial-gradient(3px 3px at 18% 12%,#fff1ba,transparent),radial-gradient(3px 3px at 86% 10%,#fff1ba,transparent),radial-gradient(4px 4px at 69% 22%,#ffdea6,transparent),radial-gradient(3px 3px at 28% 30%,#ffdfa6,transparent);background-size:310px 240px;mask-image:linear-gradient(to bottom,black,transparent 42%);-webkit-mask-image:linear-gradient(to bottom,black,transparent 42%);animation:holiday-twinkle 8s ease-in-out infinite alternate}
.holiday-caption{position:absolute;top:max(10px,env(safe-area-inset-top,0px));right:max(10px,env(safe-area-inset-right,0px));
 max-width:44vw;font-size:clamp(11px,1.1vw,14px);letter-spacing:.025em;font-weight:600;padding:7px 12px;border-radius:20px;
 color:#fff9e6;background:#18243787;border:1px solid #fff4cd6b;text-shadow:0 1px 5px #0009;backdrop-filter:blur(5px);white-space:normal;z-index:10;opacity:0;transition:opacity 1s}
.holiday-caption.visible{opacity:1}
.holiday-scene[data-theme="christmas"] .holiday-lights,.holiday-scene[data-theme="advent"] .holiday-lights{opacity:.9}
.holiday-scene[data-theme="christmas"] .holiday-glow,.holiday-scene[data-theme="advent"] .holiday-glow{opacity:.9}
.holiday-scene[data-theme="newyear"] .holiday-stars,.holiday-scene[data-theme="national"] .holiday-stars{opacity:.75}
.holiday-scene[data-theme="easter"] .holiday-petals,.holiday-scene[data-theme="spring"] .holiday-petals{opacity:.8}
.holiday-candles{position:absolute;top:12px;left:18px;display:flex;align-items:end;gap:8px;opacity:0;transition:opacity 2s ease}
.holiday-scene[data-theme="advent"] .holiday-candles{opacity:1}
.holiday-candles .candle{display:block;position:relative;width:10px;height:25px;border-radius:3px;background:linear-gradient(90deg,#6e3244,#ba6374,#7d4155);box-shadow:0 2px 3px #0005;border-top:2px solid #f2cfd6}
.holiday-candles .candle.lit::before{content:"";position:absolute;bottom:calc(100% + 4px);left:2px;width:6px;height:11px;background:#ffd77c;border-radius:65% 10% 60% 10%;transform:rotate(-7deg);box-shadow:0 0 9px 4px #ffca6e77}
@keyframes holiday-twinkle{0%{filter:brightness(.75)}100%{filter:brightness(1.2)}}
@media(prefers-reduced-motion:reduce){.holiday-lights,.holiday-stars{animation:none}}
@media(max-width:530px){.holiday-caption{font-size:11px;max-width:51vw;padding:5px 8px}.holiday-candles{top:8px;left:10px;gap:5px}.holiday-candles .candle{width:8px;height:20px}}
`;
const EDITOR_STYLE = `
:host{display:block;color:var(--primary-text-color,#eaf0f9);font-family:system-ui,sans-serif}
.wrap{padding:14px;border:1px solid var(--divider-color,#7c96b6);border-radius:14px;display:grid;gap:13px}
.field{display:grid;gap:5px;font-size:14px}.field input,.field select{padding:9px 10px;border:1px solid #899db7;border-radius:8px;background:var(--card-background-color,#24384e);color:var(--primary-text-color,#fff);width:100%;box-sizing:border-box}
.hint{font-size:12px;opacity:.85;line-height:1.45}.row{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:480px){.row{grid-template-columns:1fr}}
`;
class HASeasonsFinal extends HTMLElement {
  constructor(){super();this.attachShadow({mode:'open'}).innerHTML=`<style>${CARD_STYLE}</style><div aria-hidden="true"></div>`;
    this._config={};this._hass=null;this._visible=false;this._lastActive=Date.now();
    this._onActivity=this._onActivity.bind(this);this._tick=this._tick.bind(this);
    this._onVisibilityChange=()=>{this._lastActive=Date.now();};
    this._closeTimer=null;this._cameraWasBlocked=false;this._lastBlockReason='';this._bgTokenCounter=0;this._transitionTimer=null;this._wantedBackground=null;this._activeBackground=null;this._failedBackgrounds=new Set();this._snowHistory=null;this._snowHistoryNext=0;this._snowHistoryPending=false;this._snowHistoryGeneration=0;
  }
  static getStubConfig(){return {type:'custom:ha-seasons-ai-card',idle_seconds:30,background_mode:'seasonal'};}
  static getConfigElement(){return document.createElement('ha-seasons-ai-editor');}
  setConfig(config){this._failedBackgrounds.clear();this._snowHistory=null;this._snowHistoryNext=0;this._snowHistoryGeneration++;this._config={idle_seconds:30,block_when_camera_open:true,camera_views:['kamery','kamera','cameras','camera'],background_mode:'seasonal',preview_season:'auto',background_fit:'cover',background_x:50,background_y:50,background_dim:0.03,holidays_enabled:true,show_holiday_label:true,holiday_animations:true,holiday_church_lights:true,photographic_advent:true,preview_holiday:'auto',dynamic_snow:true,snow_cover_entity:DEFAULT_SNOW_ENTITY,show_waste:true,...(config||{})}; if(this._visible)this._render();}
  getCardSize(){return 1;}
  set hass(hass){this._hass=hass;if(this._visible)this._render();}
  connectedCallback(){if(this._timer)return;this._lastActive=Date.now();
    this._cameraWasBlocked=false;this._lastBlockReason='';
    for(const ev of ['pointerdown','pointermove','keydown','wheel','touchstart','scroll','focusin'])window.addEventListener(ev,this._onActivity,true);
    document.addEventListener('visibilitychange',this._onVisibilityChange);
    this._timer=setInterval(this._tick,1000);
  }
  disconnectedCallback(){if(this._timer)clearInterval(this._timer);this._timer=null;
    for(const ev of ['pointerdown','pointermove','keydown','wheel','touchstart','scroll','focusin'])window.removeEventListener(ev,this._onActivity,true);
    document.removeEventListener('visibilitychange',this._onVisibilityChange);
    this._close();}
  _onActivity(){if(!this._visible)this._lastActive=Date.now();}
  _editing(){return Boolean(document.querySelector('hui-root')?.editMode||window.location.search.includes('edit=1'));}
  _blockReason(){
    if(this._config.block_when_camera_open===false)return '';
    return cameraBlockReason(document,window.location,this._config);
  }
  _tick(){
    if(!this.isConnected)return;
    if(!document.hidden&&!this._editing())this._refreshAutoAI();
    if(this._visible){this._render();return;}
    const now=Date.now();
    if(document.hidden||this._editing()||!this._hass){this._lastActive=now;return;}
    const reason=this._blockReason();
    if(reason){this._cameraWasBlocked=true;this._lastBlockReason=reason;this._lastActive=now;return;}
    if(this._cameraWasBlocked){
      // Camera popup/stream/view was just closed: start a FULL fresh idle interval.
      this._cameraWasBlocked=false;this._lastBlockReason='';this._lastActive=now;return;
    }
    const idle=clamp(fixed(this._config.idle_seconds,30),5,3600)*1000;
    if(now-this._lastActive>=idle)this._open();
  }
  showForDemo(){this._lastActive=Date.now();this._open(true);}
  _open(force=false){if(this._visible)return;
    if(!force&&(document.hidden||this._editing()||this._blockReason()))return;
    this._visible=true;
    const host=document.createElement('div');host.setAttribute('data-ha-seasons-final',VERSION);
    host.attachShadow({mode:'open'}).innerHTML=`<style>${SCREEN_STYLE}${ATMOSPHERE_STYLE}${HOLIDAY_STYLE}</style><div class="screen" role="dialog" aria-label="HA Seasons – šetrič obrazovky"><div class="background"></div><div class="background background-next"></div><div class="snow-background"></div><div class="advent-photograph" aria-hidden="true"></div><div class="atmosphere-night"></div><div class="atmosphere-twilight"></div><div class="weather-sky"><div class="celestial sun"></div><div class="celestial moon"></div><div class="clouds cloud-back"></div><div class="clouds cloud-front"></div></div><div class="weather-fog"></div><div class="weather-rain"></div><div class="falling-snow"></div><div class="shade"></div><div class="holiday-scene" aria-hidden="true"><div class="holiday-lights"></div><div class="holiday-stars"></div><div class="holiday-petals"></div><div class="holiday-glow"></div><div class="holiday-candles"><span class="candle"></span><span class="candle"></span><span class="candle"></span><span class="candle"></span></div></div><div class="holiday-caption" aria-hidden="true"></div><div class="content"><div class="clock"></div><div class="date"></div><div class="cards"><div class="info"><div class="emoji">🌡️</div><div class="label">Vonku</div><div class="value" data-field="temperature"></div></div><div class="info"><div class="emoji">♨️</div><div class="label">Kúrenie</div><div class="value" data-field="heating"></div></div><div class="info"><div class="emoji">🎁</div><div class="label">Meniny dnes</div><div class="value" data-field="nameday"></div></div><div class="info"><div class="emoji">💡</div><div class="label">Osvetlenie</div><div class="value" data-field="lighting"></div></div></div><div class="waste-row"><div class="waste-pill" data-waste-status="municipal"><span class="waste-emoji" aria-hidden="true">🗑️</span><span class="waste-info"><span class="waste-label">Komunálny odpad</span><span class="waste-value" data-waste="municipal">—</span></span></div><div class="waste-pill" data-waste-status="sorted"><span class="waste-emoji" aria-hidden="true">♻️</span><span class="waste-info"><span class="waste-label">Triedený zber</span><span class="waste-value" data-waste="sorted">—</span></span></div></div></div></div>`;
    this._host=host;this._root=host.shadowRoot;document.body.appendChild(host);
    this._screen=host.shadowRoot.querySelector('.screen');
    this._onDismiss=e=>{e.preventDefault();e.stopPropagation();e.stopImmediatePropagation?.();
      if(this._closeTimer!==null)return;
      // Wait until the rest of the tap/click gesture finishes to prevent click-through.
      this._closeTimer=setTimeout(()=>{this._closeTimer=null;this._close();},320);
    };
    for(const ev of ['pointerdown','touchstart','click'])this._screen.addEventListener(ev,this._onDismiss,{capture:true});
    this._render();
  }
  _loadBackground(src,fallback=DEFAULT_IMAGE){
    this._wantedBackground=src;
    const token=++this._bgTokenCounter;
    const picture=new Image();
    picture.onload=()=>{
      if(token!==this._bgTokenCounter||!this._root)return;
      const current=this._root.querySelector('.background'),next=this._root.querySelector('.background-next');
      const css=`url(${JSON.stringify(src)})`;
      if(!this._activeBackground){current.style.backgroundImage=css;this._activeBackground=src;return;}
      if(src===this._activeBackground)return;
      clearTimeout(this._transitionTimer);
      next.classList.add('no-transition');next.style.opacity='0';next.style.backgroundImage=css;
      void next.offsetHeight;
      next.classList.remove('no-transition');next.style.opacity='1';
      this._transitionTimer=setTimeout(()=>{
        if(!this._root||token!==this._bgTokenCounter)return;
        current.style.backgroundImage=css;this._activeBackground=src;
        next.classList.add('no-transition');next.style.opacity='0';next.style.backgroundImage='none';
      },1550);
    };
    picture.onerror=()=>{
      if(token!==this._bgTokenCounter)return;
      this._failedBackgrounds.add(src);
      if(src!==fallback&&!this._failedBackgrounds.has(fallback))this._loadBackground(fallback,DEFAULT_IMAGE);
      else if(src!==DEFAULT_IMAGE)this._loadBackground(DEFAULT_IMAGE);
    };
    picture.src=src;
  }
  _close(){clearTimeout(this._transitionTimer);this._transitionTimer=null;
    this._bgTokenCounter++;this._activeBackground=null;this._wantedBackground=null;
    if(this._closeTimer!==null){clearTimeout(this._closeTimer);this._closeTimer=null;}
    this._host?.remove();this._host=null;this._root=null;this._screen=null;this._visible=false;this._lastActive=Date.now();}

  _renderHoliday(now, snowCover=0, displayedSource=null, night=false){
    if(!this._root)return;
    const fx=this._root.querySelector('.holiday-scene');
    const caption=this._root.querySelector('.holiday-caption');
    const photo=this._root.querySelector('.advent-photograph');
    if(!fx||!caption)return;
    // All former corner labels, floating candles, stars, petals and screen garlands are disabled.
    fx.classList.remove('active');fx.dataset.theme='none';fx.style.display='none';
    caption.classList.remove('visible');caption.style.display='none';
    if(photo)photo.style.opacity='0';
    let scene=this._root.querySelector('.natural-holiday-scene');
    if(!scene){
      scene=document.createElementNS('http://www.w3.org/2000/svg','svg');
      scene.setAttribute('class','natural-holiday-scene');
      scene.setAttribute('aria-hidden','true');
      scene.setAttribute('viewBox','0 0 1280 720');
      Object.assign(scene.style,{position:'absolute',pointerEvents:'none',zIndex:'7',overflow:'hidden'});
      this._screen.appendChild(scene);
    }
    const tz=this._hass?.config?.time_zone||'Europe/Bratislava';
    const holiday=holidayForDate(now,tz,this._config);
    const layout=cabinHolidayLayout(displayedSource);
    const festive=['advent','christmas'].includes(holiday.type);
    if(!layout||!festive||this._config.holidays_enabled===false||this._config.natural_holidays===false||this._config.auto_ai===true){
      scene.style.display='none';return;
    }
    const w=this._screen.clientWidth,h=this._screen.clientHeight;
    const scale=(this._config.background_fit==='contain'?Math.min:Math.max)(w/1280,h/720);
    const sw=1280*scale,sh=720*scale;
    Object.assign(scene.style,{display:'block',width:sw+'px',height:sh+'px',
      left:((w-sw)*clamp(fixed(this._config.background_x,50),0,100)/100)+'px',
      top:((h-sh)*clamp(fixed(this._config.background_y,50),0,100)/100)+'px'});
    const date=this._config.preview_date||new Intl.DateTimeFormat('sv-SE',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
    const treeVisible=date.slice(5)>='12-06'||date.slice(5)<='01-06';
    const stage=Math.max(0,Math.min(4,holiday.candles));
    const key=JSON.stringify([layout,stage,night,treeVisible]);
    if(scene.dataset.renderKey!==key){scene.innerHTML=naturalHolidayMarkup(layout,stage,night,treeVisible);scene.dataset.renderKey=key;}
  }
  _refreshSnowHistory(now){
    const cfg=this._config,hass=this._hass;
    if(cfg.dynamic_snow===false||cfg.snow_history===false||typeof hass?.callApi!=='function'||this._snowHistoryPending||now<this._snowHistoryNext)return;
    const weather=pickWeatherEntity(hass,cfg.weather_entity||cfg.entities?.weather)?.entity_id;
    const temp=cfg.entities?.temperature||'sensor.ws2900_v2_02_01_outdoor_temperature';
    if(!weather||!state(hass,temp)){this._snowHistoryNext=now+300000;return;}
    const days=clamp(fixed(cfg.snow_history_days,7),1,10);
    const start=now-days*86400000;
    const query='history/period/'+new Date(start).toISOString()+'?filter_entity_id='+encodeURIComponent(temp+','+weather)+'&end_time='+encodeURIComponent(new Date(now).toISOString())+'&no_attributes&minimal_response&significant_changes_only=0';
    const generation=this._snowHistoryGeneration;
    this._snowHistoryPending=true;this._snowHistoryNext=now+900000;
    Promise.resolve().then(()=>hass.callApi('GET',query)).then(rows=>{
      if(generation!==this._snowHistoryGeneration||!Array.isArray(rows))return;
      const find=id=>rows.find(group=>Array.isArray(group)&&group[0]?.entity_id===id);
      const fahrenheit=/^(°?f)$/i.test(String(state(hass,temp)?.attributes?.unit_of_measurement||''));
      this._snowHistory=estimateSnowHistory(find(temp),find(weather),start,now,fahrenheit);
    }).catch(()=>{if(generation===this._snowHistoryGeneration)this._snowHistory=null;}).finally(()=>{
      this._snowHistoryPending=false;
      if(this._visible)this._render();
    });
  }
  _autoImageId(){
    if(this._config.auto_ai!==true)return null;
    const src=String(this._config.background_image||'');
    return src.match(/^\/api\/image\/serve\/([a-f0-9]{32})\/original$/)?.[1]||
      src.match(/^media-source:\/\/image_upload\/([a-f0-9]{32})$/)?.[1]||null;
  }
  _refreshAutoAI(){
    const id=this._autoImageId(),hass=this._hass;
    if(this._autoId!==id){this._autoId=id;this._autoReady=false;this._autoNext=0;this._autoRequested=false;}
    if(!id||!hass||this._autoReady||Date.now()<(this._autoNext||0))return;
    this._autoNext=Date.now()+30000;
    fetch('/local/ha-seasons-auto/'+id+'/status.json',{cache:'no-store'}).then(async response=>{
      if(this._autoId!==id)return;
      if(response.ok){
        const status=await response.json();
        if(this._autoId!==id)return;
        if(status.state==='ready'){
          this._autoReady=true;this._failedBackgrounds.clear();
          if(this._visible)this._render();
        }
        return; // Running, failed and interrupted jobs are never retried automatically.
      }
      if(response.status===404&&!this._autoRequested&&hass.user?.is_admin&&hass.services?.ha_seasons_ai?.generate){
        this._autoRequested=true;
        await hass.callService('ha_seasons_ai','generate',{image_id:id});
      }
    }).catch(error=>console.warn('HA Seasons automatic AI unavailable',error));
  }
  _autoConfig(){
    const cfg=this._config,id=this._autoImageId();
    if(!id)return cfg;
    const original='/api/image/serve/'+id+'/original';
    if(!this._autoReady||this._autoId!==id)return {...cfg,background_mode:'single',background_image:original};
    const base='/local/ha-seasons-auto/'+id+'/';
    const days={},nights={};
    for(const season of SEASONS){days[season]=base+season+'-day.png';nights[season]=base+season+'-night.png';}
    return {...cfg,background_mode:'seasonal',background_image:original,seasonal_images:days,
      seasonal_night_images:nights,snow_free_image:days.winter,
      seasonal_snow_images:{winter:base+'winter-snow.png'},
      seasonal_night_snow_images:{winter:base+'winter-night-snow.png'},
      photographic_advent:false,show_sun:false};
  }
  _render(){if(!this._root)return;
    const nowLive=new Date();
    // In preview only, display the selected test date rather than today's date.
    let dateSource=nowLive;
    const preview=String(this._config.preview_date||'');
    if(/^\d{4}-\d{2}-\d{2}$/.test(preview)){
      const [y,m,d]=preview.split('-').map(Number);
      const dt=new Date(Date.UTC(y,m-1,d,12));
      if(dt.getUTCFullYear()===y&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d)dateSource=dt;
    }
    const {time}=localDate(nowLive,this._hass);
    const {date}=localDate(dateSource,this._hass);
    this._root.querySelector('.clock').textContent=time;
    this._root.querySelector('.date').textContent=date;
    const now=new Date();
    const calendarSeason=SEASONS.includes(this._config.preview_season)?this._config.preview_season:seasonForDate(now,this._hass?.config?.time_zone||'Europe/Bratislava');
    const dynamic=this._config.dynamic_snow!==false;
    const wx=readWeather(this._hass||{states:{}},this._config,now);
    const cfg=this._autoConfig();
    const single=cfg.background_mode==='single';
    const custom=Boolean(single||cfg.background_image||cfg.snow_free_image||Object.values(cfg.seasonal_images||{}).some(Boolean));
    const coverEntity=state(this._hass,this._config.snow_cover_entity||DEFAULT_SNOW_ENTITY);
    const coverReading=validEntityNumber(coverEntity);
    this._refreshSnowHistory(now.getTime());
    const measured=validEntityNumber(state(this._hass,cfg.snow_observed_entity));
    const cover=dynamic?resolveSnowCover(coverReading,cfg.snow_history===false?null:this._snowHistory,measured):0;
    const winterWeather=cover>=5||(wx.precipitation==='snow'&&wx.temperature!==null&&wx.temperature<=0);
    const season=dynamic&&cfg.winter_on_snow!==false&&winterWeather&&!SEASONS.includes(cfg.preview_season)?'winter':calendarSeason;
    const dayImage=versionBundledWinterImage(dynamic&&season==='winter'&&(!single||cfg.snow_free_image)
      ?String(cfg.snow_free_image||cfg.seasonal_images?.winter_dry||(custom?imageForSeason(cfg,now,this._hass,season):DEFAULT_DRY_WINTER_IMAGE))
      :imageForSeason(cfg,now,this._hass,season));
    const nightImage=String((single?(season==='winter'?cfg.winter_night_image||(!cfg.snow_free_image?cfg.night_image:''):cfg.night_image):cfg.seasonal_night_images?.[season]||cfg.night_image)||'');
    const hasSnowNight=Boolean((single?cfg.night_snow_image:cfg.seasonal_night_snow_images?.[season]||cfg.night_snow_image));
    const useNight=cfg.dynamic_weather!==false&&wx.night>=0.5&&nightImage&&!this._failedBackgrounds.has(nightImage)&&(!dynamic||cover===0||hasSnowNight);
    const image=useNight?nightImage:dayImage;
    const realNight=Boolean(nightImage&&this._activeBackground===nightImage);
    const daySnow=String((single?cfg.snow_image:cfg.seasonal_snow_images?.[season]||cfg.snow_image)||(!custom?DEFAULT_SEASON_IMAGES.winter:''));
    const nightSnow=String((single?cfg.night_snow_image:cfg.seasonal_night_snow_images?.[season]||cfg.night_snow_image)||'');
    const bg=this._root.querySelector('.background');
    const next=this._root.querySelector('.background-next');
    for(const layer of [bg,next,this._root.querySelector('.snow-background')]){
      layer.style.backgroundSize=this._config.background_fit==='contain'?'contain':'cover';
      layer.style.backgroundPosition=`${clamp(fixed(this._config.background_x,50),0,100)}% ${clamp(fixed(this._config.background_y,50),0,100)}%`;
    }
    if(image!==this._wantedBackground&&!this._failedBackgrounds.has(image))this._loadBackground(image,dayImage);
    const snowLayer=this._root.querySelector('.snow-background');
    const weatherEntity=pickWeatherEntity(this._hass,this._config.weather_entity||this._config.entities?.weather);
    const weatherState=String(weatherEntity?.state||'');
    const temperatureEntity=state(this._hass,this._config.entities?.temperature||'sensor.ws2900_v2_02_01_outdoor_temperature');
    let temperature=validEntityNumber(temperatureEntity);
    if(temperature!==null&&['°f','f'].includes(String(temperatureEntity?.attributes?.unit_of_measurement||'').toLowerCase()))temperature=(temperature-32)*5/9;
    const snowingNow=wx.precipitation==='snow'&&wx.temperature!==null&&wx.temperature<=0;
    const sky=this._root.querySelector('.weather-sky');
    const clouds=sky.querySelectorAll('.clouds');
    const cloudEnabled=this._config.show_clouds!==false && this._config.dynamic_weather!==false;
    const motion=this._config.cloud_motion!==false && this._config.low_motion!==true;
    sky.style.height=`${clamp(fixed(this._config.sky_height,34),16,70)}%`;
    clouds[0].style.backgroundImage=`url(${JSON.stringify(CLOUD_SOFT)})`;
    clouds[1].style.backgroundImage=`url(${JSON.stringify(CLOUD_HEAVY)})`;
    clouds[0].style.opacity=cloudEnabled?String(clamp(wx.cloud*0.18,0,.18)):'0';
    clouds[1].style.opacity=cloudEnabled?String(clamp(Math.pow(wx.cloud,1.3)*0.22,0,.22)):'0';
    clouds.forEach(c=>{c.style.animationPlayState=motion?'running':'paused';c.style.filter=`brightness(${clamp(1-wx.cloudDark*.48,.5,1)})`;});
    const dynamicWeather=this._config.dynamic_weather!==false;
    const sun=sky.querySelector('.sun'),moon=sky.querySelector('.moon');
    sun.style.left=`${wx.sunX}%`;sun.style.top=`${wx.sunY}%`;
    sun.style.opacity=dynamicWeather&&this._config.show_sun!==false?String(wx.sunOpacity):'0';
    moon.style.left='78%';moon.style.top='28%';moon.textContent=wx.moonPhase.icon;
    moon.style.opacity=dynamicWeather&&this._config.show_moon!==false?String(wx.moonOpacity):'0';
    this._root.querySelector('.atmosphere-night').style.opacity=dynamicWeather&&!realNight?String(wx.night*clamp(fixed(cfg.night_dim,.18),0,.5)):'0';
    this._root.querySelector('.atmosphere-twilight').style.opacity=dynamicWeather&&!realNight?String(wx.twilight*.25):'0';
    this._root.querySelector('.weather-fog').style.opacity=dynamicWeather&&this._config.show_fog!==false?String(wx.fog*.28):'0';
    const rainLayer=this._root.querySelector('.weather-rain');
    rainLayer.style.backgroundImage=`url(${JSON.stringify(RAIN_ASSET)})`;
    rainLayer.style.opacity=dynamicWeather&&this._config.show_precipitation!==false&&wx.precipitation==='rain'?String(wx.intensity*.87):'0';
    rainLayer.style.animationPlayState=this._config.low_motion===true?'paused':'running';
    this._root.querySelector('.falling-snow').style.opacity=dynamicWeather&&this._config.show_precipitation!==false&&snowingNow?'0.72':'0';
    this._root.querySelector('.falling-snow').style.animationPlayState=this._config.low_motion===true?'paused':'running';
    // Preserve user-selected images and let the visual snow respond to persisted HA helper.
    // For the winter image at 100%, don't double-overlay a full winter image.
    const winterSrc=realNight?nightSnow:daySnow;
    if(dynamic&&cover>0&&winterSrc){
      const safeUrl=JSON.stringify(winterSrc);if(snowLayer.dataset.current!==winterSrc){snowLayer.style.backgroundImage=`url(${safeUrl})`;snowLayer.dataset.current=winterSrc;}
      snowLayer.style.opacity=String(cover/100);
    }else snowLayer.style.opacity='0';
    this._renderHoliday(now,cover,dynamic&&cover>=50&&winterSrc?winterSrc:(this._activeBackground||image),wx.night>=0.5);

    this._root.querySelector('.shade').style.background=`rgba(0,8,19,${clamp(fixed(this._config.background_dim,0.03),0,0.8)})`;
    const values=readings(this._hass||{states:{}},this._config);
    for(const [field,value]of Object.entries(values))this._root.querySelector(`[data-field="${field}"]`).textContent=value;
    const wasteRow=this._root.querySelector('.waste-row');
    wasteRow.hidden=this._config.show_waste===false;
    if(!wasteRow.hidden){
      const waste=wasteReadings(this._hass||{states:{}},this._config,now);
      for(const [key,entry] of Object.entries(waste)){
        const pill=wasteRow.querySelector(`[data-waste-status="${key}"]`);
        pill.dataset.status=entry.status;
        pill.querySelector(`[data-waste="${key}"]`).textContent=entry.value;
      }
    }
  }
}
class HASeasonsFinalEditor extends HTMLElement {
  constructor(){super();this.attachShadow({mode:'open'});this._config={};}
  setConfig(config){this._config={...(config||{})};this._render();}
  set hass(value){this._hass=value;}
  _render(){const c=this._config;
    const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
    const fields=['spring','summer','autumn','winter'].map(season=>{
      const label={spring:'🌸 Jar',summer:'☀️ Leto',autumn:'🍂 Jeseň',winter:'❄️ Zima'}[season];
      return `<label class="field">${label} – /local/...<input data-season="${season}" value="${esc(c.seasonal_images?.[season]||'')}" placeholder="Predvolená AI fotografia"></label>`;
    }).join('');
    const field=(label,key,placeholder='')=>`<label class="field">${label}<input data-key="${key}" value="${esc(c.entities?.[key]||'')}" placeholder="${placeholder}"></label>`;
    this.shadowRoot.innerHTML=`<style>${EDITOR_STYLE}</style><div class="wrap"><strong>HA Seasons AI V1.5.1 beta — prirodzené sviatky + počasie + automatický šetrič</strong>
      <label class="field">Režim pozadia<select data-prop="background_mode"><option value="seasonal" ${c.background_mode!=='single'?'selected':''}>Automatické ročné obdobia</option><option value="single" ${c.background_mode==='single'?'selected':''}>Jeden obrázok celý rok</option></select></label>
      <label class="field">Vlastný obrázok / núdzové pozadie<input data-prop="background_image" value="${esc(c.background_image||'')}" placeholder="/local/moja-fotografia.jpg"></label>
      <label class="field">Test ročného obdobia<select data-prop="preview_season"><option value="auto" ${!c.preview_season||c.preview_season==='auto'?'selected':''}>Automaticky podľa dátumu</option>${['spring','summer','autumn','winter'].map(x=>`<option value="${x}" ${c.preview_season===x?'selected':''}>${{spring:'Jar',summer:'Leto',autumn:'Jeseň',winter:'Zima'}[x]}</option>`).join('')}</select></label>
      <label class="field">Vlastný nočný obrázok<input data-prop="night_image" value="${esc(c.night_image||'')}" placeholder="/local/moje-pozadia/night.png"></label>
      <label class="field">Zimný nočný obrázok bez lístia<input data-prop="winter_night_image" value="${esc(c.winter_night_image||'')}" placeholder="/local/moje-pozadia/winter-night.png"></label>
      <label class="field">Vlastný zasnežený nočný obrázok<input data-prop="night_snow_image" value="${esc(c.night_snow_image||'')}" placeholder="/local/moje-pozadia/night-snow.png"></label>
      <label class="field">Automaticky vytvoriť AI sezóny z obrázka (platené API)<select data-bool="auto_ai"><option value="false" ${c.auto_ai!==true?'selected':''}>Vypnuté</option><option value="true" ${c.auto_ai===true?'selected':''}>Zapnuté – max. 10 úprav na obrázok</option></select></label>
      <p class="hint">Vyžaduje serverovú integráciu ha_seasons_ai, výslovné povolenie plateného API a obrázok z Image upload. Obrázok sa odošle do OpenAI; hotové varianty sa uložia v /local/ha-seasons-auto a môžu byť verejne dostupné. Kľúč nikdy nepatrí do karty.</p>
      <strong>🎄 Sviatky a sezónne dekorácie</strong>
      <label class="field">Sviatočné efekty<select data-bool="holidays_enabled"><option value="true" ${c.holidays_enabled!==false?'selected':''}>Zapnuté</option><option value="false" ${c.holidays_enabled===false?'selected':''}>Vypnuté</option></select></label>
      <label class="field">Nenápadný názov sviatku<select data-bool="show_holiday_label"><option value="true" ${c.show_holiday_label!==false?'selected':''}>Zobraziť v hornom rohu</option><option value="false" ${c.show_holiday_label===false?'selected':''}>Skryť</option></select></label>
      <label class="field">Fotografický adventný veniec na našej krajine<select data-bool="photographic_advent"><option value="true" ${c.photographic_advent!==false?'selected':''}>Zapnutý</option><option value="false" ${c.photographic_advent===false?'selected':''}>Vypnutý</option></select></label>
      <label class="field">Animované sviatočné svetielka<select data-bool="holiday_animations"><option value="true" ${c.holiday_animations!==false?'selected':''}>Zapnuté</option><option value="false" ${c.holiday_animations===false?'selected':''}>Vypnuté</option></select></label>
      <label class="field">Zvýrazniť kostolík na predvolenej fotografii<select data-bool="holiday_church_lights"><option value="true" ${c.holiday_church_lights!==false?'selected':''}>Áno</option><option value="false" ${c.holiday_church_lights===false?'selected':''}>Nie</option></select></label>
      <label class="field">Testovať konkrétny sviatok<select data-prop="preview_holiday"><option value="auto" ${!c.preview_holiday||c.preview_holiday==='auto'?'selected':''}>Automaticky podľa dátumu</option><option value="none" ${c.preview_holiday==='none'?'selected':''}>Bez sviatku</option>${['advent','christmas','newyear','easter','spring','remembrance','national'].map(x=>`<option value="${x}" ${c.preview_holiday===x?'selected':''}>${({advent:'Advent',christmas:'Vianoce',newyear:'Nový rok',easter:'Veľká noc',spring:'Jar / máj',remembrance:'Sviatok všetkých svätých',national:'Pamätný deň'})[x]}</option>`).join('')}</select></label>
      <label class="field">Testovací dátum (RRRR-MM-DD, prázdny = dnes)<input data-prop="preview_date" value="${esc(c.preview_date||'')}" placeholder="2026-12-24"></label>
      <p class="hint">Sviatky sa určujú podľa časového pásma Home Assistanta. Veľká noc sa počíta každý rok; vianočná výzdoba začína 16. decembra, bez Santu. Vlastná fotografia dostane jemnú sviatočnú výzdobu, no efekt osvetlenia kostolíka sa používa len na našich predvolených podkladoch.</p>
      <strong>Dynamické počasie (oblaky, dážď, slnko, mesiac)</strong>
      ${['dynamic_weather','show_clouds','show_precipitation','show_sun','show_moon','show_fog','cloud_motion','low_motion'].map(k=>`<label class="field">${({dynamic_weather:'Aktivovať dynamické počasie',show_clouds:'Oblaky',show_precipitation:'Dážď a snehové vločky',show_sun:'Slnko (obrázok už môže obsahovať slnko)',show_moon:'Mesiac',show_fog:'Hmla',cloud_motion:'Jemný pohyb oblakov',low_motion:'Úsporný režim bez pohybu'})[k]}<select data-bool="${k}"><option value="true" ${(k==='low_motion'?c[k]===true:c[k]!==false)?'selected':''}>Zapnuté</option><option value="false" ${(k==='low_motion'?c[k]!==true:c[k]===false)?'selected':''}>Vypnuté</option></select></label>`).join('')}
      <label class="field">Výška oblasti oblohy (%)<input data-num="sky_height" type="range" min="16" max="70" value="${clamp(fixed(c.sky_height,34),16,70)}"></label>
      <label class="field">Senzor zrážok (mm/h)<input data-prop="rain_rate_entity" value="${esc(c.rain_rate_entity||'sensor.ws2900_v2_02_01_rain_rate')}"></label>
      <label class="field">Senzor fázy Mesiaca<input data-prop="moon_entity" value="${esc(c.moon_entity||'sensor.moon_phase')}"></label>
      <p class="hint">Slnko sa riadi sun.sun (výška/azimut) a mesiac sa zobrazuje v noci podľa dostupnej fázy. Poloha mesiaca je iba dekoratívna; presnú polohu na oblohe nepočítame. Obloha a sneh sú vizuálne aproximácie fotografií.</p>
      <strong>Odvoz odpadu (komunálny a triedený)</strong>
      <label class="field">Zobraziť termíny odvozu<select data-bool="show_waste"><option value="true" ${c.show_waste!==false?'selected':''}>Zapnuté</option><option value="false" ${c.show_waste===false?'selected':''}>Vypnuté</option></select></label>
      <label class="field">Senzor komunálneho odpadu<input data-prop="waste_municipal_entity" value="${esc(c.waste_municipal_entity||'sensor.najblizsi_komunalny_odpad')}"></label>
      <label class="field">Senzor triedeného zberu<input data-prop="waste_recycling_entity" value="${esc(c.waste_recycling_entity||'sensor.najblizsi_triedeny_zber')}"></label>
      <p class="hint">Šetrič predvolene automaticky načíta obe entity. Ak niektorá chýba, zobrazí —. Zber dnes alebo zajtra sa farebne zvýrazní.</p>
      <strong>Dynamický sneh (HA Green)</strong>
      <label class="field">Dynamický sneh<select data-bool="dynamic_snow"><option value="true" ${c.dynamic_snow!==false?'selected':''}>Zapnutý</option><option value="false" ${c.dynamic_snow===false?'selected':''}>Vypnutý</option></select></label>
      <label class="field">Entita počasia<input data-prop="weather_entity" value="${esc(c.weather_entity||'weather.home')}"></label>
      <label class="field">História snehu (posledných 7 dní)<select data-bool="snow_history"><option value="true" ${c.snow_history!==false?'selected':''}>Zapnutá</option><option value="false" ${c.snow_history===false?'selected':''}>Vypnutá</option></select></label>
      <label class="field">Predčasná zima pri snehu<select data-bool="winter_on_snow"><option value="true" ${c.winter_on_snow!==false?'selected':''}>Zapnutá</option><option value="false" ${c.winter_on_snow===false?'selected':''}>Vypnutá</option></select></label>
      <label class="field">Skutočné pokrytie snehom (%) – voliteľná entita<input data-prop="snow_observed_entity" value="${esc(c.snow_observed_entity||'')}" placeholder="input_number.skutocny_sneh"></label>
      <label class="field">Entita pokrytia snehom (0–100)<input data-prop="snow_cover_entity" value="${esc(c.snow_cover_entity||DEFAULT_SNOW_ENTITY)}"></label>
      <label class="field">Voliteľná zima bez snehu<input data-prop="snow_free_image" value="${esc(c.snow_free_image||'')}" placeholder="/local/ha-seasons-ai/winter-dry.webp"></label>
      <label class="field">Voliteľný zasnežený obrázok<input data-prop="snow_image" value="${esc(c.snow_image||'')}" placeholder="Použije zimnú AI fotografiu"></label>
      <p class="hint">Karta načíta históriu teploty a počasia, obnoví ju každých 15 minút a zohľadní existujúci helper. Skutočné pokrytie má prednosť, ak je nastavená voliteľná entita 0–100 %. Pri vlastnej fotografii treba dodať bezlistý zimný a zasnežený variant.</p>
      <strong>Voliteľné vlastné sezónne fotografie</strong>${fields}
      <div class="row"><label class="field">Prispôsobenie<select data-prop="background_fit"><option value="cover" ${c.background_fit!=='contain'?'selected':''}>Vyplniť obrazovku</option><option value="contain" ${c.background_fit==='contain'?'selected':''}>Celý obrázok</option></select></label><label class="field">Spustiť po (sekundy)<input data-num="idle_seconds" type="number" min="5" max="3600" value="${clamp(fixed(c.idle_seconds,30),5,3600)}"></label></div>
      <strong>Automatické spustenie / blokovanie kamier</strong>
      <label class="field">Nespúšťať pri otvorených kamerách a dialógoch<select data-bool="block_when_camera_open"><option value="true" ${c.block_when_camera_open!==false?'selected':''}>Zapnuté (odporúčané)</option><option value="false" ${c.block_when_camera_open===false?'selected':''}>Vypnuté</option></select></label>
      <label class="field">Názvy sekcií/záložiek s kamerami, oddelené čiarkou<input data-camera-views value="${esc((Array.isArray(c.camera_views)?c.camera_views:['kamery','kamera','cameras','camera']).join(', '))}" placeholder="kamery, kamera, cameras, camera"></label>
      <label class="field">Ďalšie selektory popupov kamier (voliteľné)<input data-prop="camera_block_selectors" value="${esc(c.camera_block_selectors||'')}" placeholder=".moje-kamery-popup"></label>
      <p class="hint">Predvolené spustenie: 30 sekúnd nečinnosti. Ak je otvorená sekcia #kamery, modálne okno alebo prehrávané video, odpočet sa pozastaví. Po zatvorení kamier začne celých nových 30 sekúnd. Šetrič pôsobí iba na HA stránke, kde je karta vložená.</p>
      <div class="row"><label class="field">Posun vodorovne<input data-num="background_x" type="range" min="0" max="100" value="${clamp(fixed(c.background_x,50),0,100)}"></label><label class="field">Posun zvisle<input data-num="background_y" type="range" min="0" max="100" value="${clamp(fixed(c.background_y,50),0,100)}"></label></div>
      <label class="field">Stmavenie (0–80 %)<input data-num="background_dim" type="range" min="0" max="0.8" step="0.02" value="${clamp(fixed(c.background_dim,0.03),0,0.8)}"></label><strong>Voliteľné entity</strong>${field('Vonkajšia teplota','temperature','sensor.ws2900...')}${field('Kúrenie','heating','switch.thermostat_switch')}${field('Meniny','nameday','sensor.meniny_dnes')}${field('Svetlá – oddelené čiarkou','lights','light.kuchyna,light.obyvacka')}</div>`;
    for(const el of this.shadowRoot.querySelectorAll('[data-prop],[data-key],[data-num],[data-season],[data-bool],[data-camera-views]'))el.addEventListener(el.type==='range'?'input':'change',()=>{
      const next={...this._config},prop=el.dataset.prop,key=el.dataset.key,num=el.dataset.num,season=el.dataset.season,boolean=el.dataset.bool,cameraViews=el.hasAttribute('data-camera-views');
      if(cameraViews)next.camera_views=el.value.split(/[,;]+/).map(s=>s.trim()).filter(Boolean);
      if(prop)next[prop]=el.value;
      if(boolean)next[boolean]=el.value==='true';
      if(num)next[num]=Number(el.value);
      if(season){next.seasonal_images={...(next.seasonal_images||{})};if(el.value.trim())next.seasonal_images[season]=el.value.trim();else delete next.seasonal_images[season];}
      if(key){next.entities={...(next.entities||{})};if(!el.value.trim())delete next.entities[key];else next.entities[key]=key==='lights'?el.value.split(/[,;]+/).map(s=>s.trim()).filter(Boolean):el.value.trim();}
      this._config=next;
      this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:next},bubbles:true,composed:true}));
    });
  }
}
if(!customElements.get('ha-seasons-ai-card'))customElements.define('ha-seasons-ai-card',HASeasonsFinal);
if(!customElements.get('ha-seasons-ai-editor'))customElements.define('ha-seasons-ai-editor',HASeasonsFinalEditor);
window.customCards=window.customCards||[];
if(!window.customCards.some(x=>x.type==='ha-seasons-ai-card'))window.customCards.push({type:'ha-seasons-ai-card',name:'HA Seasons AI V1.5.0 beta – sviatky',description:'AI sezóny, sviatky, počasie, sneh a blokovanie šetriča pri otvorených kamerách',preview:true});
