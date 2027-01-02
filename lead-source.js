// Session-only attribution. Never retain a full URL, search terms or form values.
(() => {
  const key = 'mtl.entry.v1';
  const path = () => location.pathname.slice(0,160);
  const clean = x => typeof x==='string' && /^[\p{L}\p{N}_. /+-]{1,160}$/u.test(x) && !/\d{9}/.test(x) ? x : '';
  let ref = '';
  try { ref = new URL(document.referrer).hostname; } catch {}
  const same = ref===location.hostname;
  const q = new URLSearchParams(location.search);
  const tag = k => clean(q.get('utm_'+k))?.slice(0,64)||'';
  const source = tag('source'), medium = tag('medium'), campaign = tag('campaign');
  const engine = host => {
    for(const [name,re] of [
      ['Yandex',/(^|\.)yandex\.(ru|com|kz|by|uz|com\.tr)$|^ya\.ru$/],
      ['Google',/(^|\.)google\.(com|ru|co\.jp|co\.kr|kz|de|co\.uk)$/],
      ['Bing',/(^|\.)bing\.com$/],['Naver',/(^|\.)naver\.com$/],
      ['ChatGPT',/(^|\.)(chatgpt\.com|chat\.openai\.com)$/],
      ['Perplexity',/(^|\.)perplexity\.ai$/],['Telegram',/(^|\.)(t\.me|telegram\.org)$/]
    ]) if(re.test(host)) return name;
    return host?'外部サイト':'直接 / 不明';
  };
  let entry;
  try { entry=JSON.parse(sessionStorage.getItem(key)); } catch {}
  if(!entry || !entry.path || Date.now()-entry.time>1800000 || (!same && (ref||source||medium||campaign) && performance.getEntriesByType?.('navigation')?.[0]?.type!=='reload')){
    entry={path:path(),ref:same?'':ref,source,medium,campaign,channel:source?'UTM':same?'不明（サイト内）':engine(ref)};
  }
  entry.time=Date.now();
  try {sessionStorage.setItem(key,JSON.stringify(entry));} catch {}
  window.mtlSource=()=> {
    const val=x=>clean(x)||'-';
    return ['','','【流入情報 / 参考】','流入元: '+(entry.source?val(entry.source)+' (UTM)':(entry.channel==='不明（サイト内）'?entry.channel:engine(val(entry.ref)==='-'?'':entry.ref))),
      '参照ドメイン: '+val(entry.ref),'初回ページ: '+val(entry.path),
      '問い合わせページ: '+val(path()),'UTM source / medium / campaign: '+[entry.source,entry.medium,entry.campaign].map(val).join(' / ')].join('\n');
  };
})();
 // Yandex Metrica for the production host. No session replay or form capture.
(() => {
  if(location.hostname !== 'jpn.mtlship.com' || window.mtlGoal) return;
  const id=116790880;
  const ym=window.ym=window.ym||function(){(ym.a=ym.a||[]).push(arguments)};
  ym.l=Date.now();
  const page=new URL(location.pathname,location.origin);
  const params=new URLSearchParams(location.search);
  for(const key of ['utm_source','utm_medium','utm_campaign']){
    const value=params.get(key);
    if(value && /^[a-zA-Z0-9_ -]{1,64}$/.test(value) && !/\d{9}/.test(value)) page.searchParams.set(key,value);
  }
  let referrer='';
  try{referrer=new URL(document.referrer).origin}catch{}
  ym(id,'init',{ssr:true,webvisor:false,clickmap:false,trackLinks:false,
    accurateTrackBounce:true,referrer,url:page.href});
  window.mtlGoal=()=>ym(id,'reachGoal','mtl_inquiry_success');
  const tag=document.createElement('script');
  tag.async=true;
  tag.src='https://mc.yandex.ru/metrika/tag.js?id='+id;
  document.head.appendChild(tag);
})();
