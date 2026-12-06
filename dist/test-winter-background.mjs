import assert from 'node:assert/strict';
globalThis.HTMLElement=class {attachShadow(){return {};}};
globalThis.window={};
let Card;
globalThis.customElements={get:()=>undefined,define:(name,element)=>{if(name==='ha-seasons-ai-card')Card=element;}};
await import('./ha-seasons-ai.js');

const RealDate=Date;
const freeze=iso=>globalThis.Date=class extends RealDate{
  constructor(...args){super(...(args.length?args:[iso]));}
  static now(){return RealDate.parse(iso);}
};
const dry='/hacsfiles/ha-seasons-universal/seasons/winter-dry.jpg';
const autumn='/hacsfiles/ha-seasons-universal/seasons/autumn.webp';
const night='/local/ha-seasons-user/winter-night.png';
const snow='/hacsfiles/ha-seasons-universal/seasons/winter.webp';
const nightSnow='/local/ha-seasons-user/winter-night-snow.png';
const oldDashboard={show_waste:false,background_mode:'seasonal',auto_ai:false,
  seasonal_images:{winter:dry,autumn},snow_free_image:dry,seasonal_night_images:{winter:night},
  seasonal_snow_images:{winter:snow},seasonal_night_snow_images:{winter:nightSnow}};
function render(iso, config, {elevation=10, cover=0, weather='sunny', temperature=4, missing=[]}={}){
  freeze(iso);
  const c=new Card();
  c._config={show_waste:false,...config};
  c._hass={config:{time_zone:'Europe/Bratislava'},states:{
    'sun.sun':{state:elevation>0?'above_horizon':'below_horizon',attributes:{elevation,azimuth:180}},
    'sensor.ws2900_v2_02_01_outdoor_temperature':{state:String(temperature),attributes:{unit_of_measurement:'°C'}},
    'weather.home':{entity_id:'weather.home',state:weather,attributes:{temperature}},
    'input_number.ha_seasons_snow_cover':{state:String(cover)}
  }};
  const layer=()=>({style:{},dataset:{}});
  const nodes=new Map();
  c._root={querySelector:key=>{
    if(!nodes.has(key))nodes.set(key,{...layer(),querySelector:layer,querySelectorAll:()=>[layer(),layer()]});
    return nodes.get(key);
  }};
  c._failedBackgrounds=new Set(missing);
  c._loadBackground=(src,fallback)=>{c.selected=src;c.fallback=fallback;c._activeBackground=src;c._wantedBackground=src;};
  c._renderHoliday=(...args)=>{c.holiday=args;};
  c._render();
  c._render();
  return {selected:c.selected,fallback:c.fallback,snowOpacity:nodes.get('.snow-background').style.opacity,holiday:c.holiday};
}
try {
  assert.equal(render('2026-11-30T22:59:59Z',oldDashboard).selected,autumn);
  const dec=render('2026-11-30T23:00:00Z',oldDashboard);
  assert.match(dec.selected,/winter-dry\.jpg\?v=1\.5\.2-beta$/);
  assert.equal(dec.snowOpacity,'0');
  assert.match(dec.holiday[2],/winter-dry\.jpg\?v=1\.5\.2-beta$/);
  assert.match(render('2026-12-06T12:00:00Z',{}).selected,/winter-dry\.jpg\?v=1\.5\.2-beta$/);
  assert.equal(render('2026-12-06T12:00:00Z',{...oldDashboard,snow_free_image:'/local/my-cabin.jpg'}).selected,'/local/my-cabin.jpg');
  assert.equal(render('2026-12-06T18:00:00Z',oldDashboard,{elevation:-25}).selected,night);
  assert.match(render('2026-12-06T18:00:00Z',oldDashboard,{elevation:-25,missing:[night]}).selected,/winter-dry\.jpg\?v=/);
  const snowy=render('2026-12-06T12:00:00Z',oldDashboard,{cover:65});
  assert.equal(snowy.snowOpacity,'0.65');
  assert.equal(snowy.holiday[2],snow);
  assert.equal(render('2026-12-06T18:00:00Z',oldDashboard,{elevation:-25,cover:65}).holiday[2],nightSnow);
  console.log('PASS: winter day/night, Bratislava month boundary, custom image, snowy overlay, night-image fallback');
} finally {globalThis.Date=RealDate;}
