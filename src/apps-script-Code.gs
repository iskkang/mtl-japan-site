// MTL JAPAN website contact form: notifies sales_japan and sends an auto-reply to the customer.
// Turnstile secret is kept in Script Properties as TURNSTILE_SECRET (never in code).
const TO = 'sales_japan@mtlship.com';
const CC = 'mtltyo@mtlb.co.kr';
const JA_LABEL = {company:'会社名',name:'お名前',email:'メールアドレス',tel:'電話番号',from:'出発地・集荷地',to:'仕向地',item:'品名',size:'数量・重量・寸法',when:'希望時期',mode:'輸送方法',msg:'お問い合わせ内容'};
const LANG_NAME = {ja:'日本語',en:'英語',zh:'中国語',ko:'韓国語',ru:'ロシア語'};
const SIG = {
  ja: 'MTL JAPAN CO., LTD.　海外営業部\n〒102-0073 東京都千代田区九段北1-4-4 九段下ASNビル7F\nTEL：03-6284-4506\nEmail：sales_japan@mtlship.com\nhttps://jpn.mtlship.com/',
  en: 'MTL JAPAN CO., LTD. — Overseas Sales\n7F Kudanshita ASN Bldg., 1-4-4 Kudankita, Chiyoda-ku, Tokyo 102-0073, Japan\nTel: +81-3-6284-4506\nEmail: sales_japan@mtlship.com\nhttps://jpn.mtlship.com/en/',
  zh: 'MTL JAPAN CO., LTD.　海外营业部\n日本东京都千代田区九段北1-4-4 九段下ASN大厦7楼（邮编102-0073）\n电话：+81-3-6284-4506\n邮箱：sales_japan@mtlship.com\nhttps://jpn.mtlship.com/zh/',
  ko: 'MTL JAPAN CO., LTD. 해외영업부\n(우)102-0073 일본 도쿄도 지요다구 구단키타 1-4-4 구단시타 ASN빌딩 7층\n전화: +81-3-6284-4506\n이메일: sales_japan@mtlship.com\nhttps://jpn.mtlship.com/ko/',
  ru: 'MTL JAPAN CO., LTD. — отдел международных продаж\n7F Kudanshita ASN Bldg., 1-4-4 Kudankita, Chiyoda-ku, Tokyo 102-0073, Japan\nТел.: +81-3-6284-4506\nEmail: sales_japan@mtlship.com\nhttps://jpn.mtlship.com/ru/'
};
const TPL = {
  ja: {subj:'【MTL JAPAN】お問い合わせありがとうございます（自動返信）', hi:n=>(n+' 様'),
    body:['このたびは、MTL JAPAN のホームページよりお問い合わせいただき、誠にありがとうございます。','本メールは、お問い合わせの受付をお知らせする自動返信メールです。','','お送りいただきました内容を確認のうえ、担当者より2営業日以内にご連絡させていただきます。','3営業日を経過しても連絡がない場合やお急ぎの場合は、お手数ですが下記の連絡先までお問い合わせください。'],
    head:'■ お問い合わせ内容', foot:'※本メールにお心当たりのない場合は、お手数ですが破棄していただきますようお願いいたします。', sep:'：'},
  en: {subj:'[MTL JAPAN] Thank you for your inquiry (automatic reply)', hi:n=>('Dear '+n+','),
    body:['Thank you for contacting MTL JAPAN through our website.','This is an automatic reply to confirm that we have received your inquiry.','','Our team will review the details and get back to you within 2 business days.','If you have not heard from us within 3 business days, or if your request is urgent, please contact us using the details below.'],
    head:'■ Your inquiry', foot:'If you did not send this inquiry, please disregard this email.', sep:': '},
  zh: {subj:'【MTL JAPAN】感谢您的咨询（自动回复）', hi:n=>(n+' 您好：'),
    body:['感谢您通过 MTL JAPAN 官网与我们联系。','本邮件为确认收到您咨询的自动回复。','','我们确认内容后，负责人将在2个工作日内与您联系。','如超过3个工作日仍未收到回复，或情况紧急，请通过以下方式联系我们。'],
    head:'■ 咨询内容', foot:'如您并未提交过此咨询，请忽略本邮件。', sep:'：'},
  ko: {subj:'[MTL JAPAN] 문의해 주셔서 감사합니다 (자동 회신)', hi:n=>(n+' 님'),
    body:['MTL JAPAN 홈페이지로 문의해 주셔서 감사합니다.','이 메일은 문의 접수를 알려 드리는 자동 회신입니다.','','보내 주신 내용을 확인한 뒤, 담당자가 2영업일 이내에 연락드리겠습니다.','3영업일이 지나도 연락이 없거나 급한 용건이시면 아래 연락처로 문의해 주세요.'],
    head:'■ 문의 내용', foot:'문의하신 적이 없다면 이 메일은 삭제해 주세요.', sep:': '},
  ru: {subj:'[MTL JAPAN] Спасибо за ваш запрос (автоматический ответ)', hi:n=>('Здравствуйте, '+n+'!'),
    body:['Благодарим вас за обращение в MTL JAPAN через наш сайт.','Это автоматическое письмо: мы получили ваш запрос.','','Наш специалист изучит детали и свяжется с вами в течение 2 рабочих дней.','Если вы не получили ответ в течение 3 рабочих дней или вопрос срочный, свяжитесь с нами по контактам ниже.'],
    head:'■ Ваш запрос', foot:'Если вы не отправляли этот запрос, просто проигнорируйте это письмо.', sep:': '}
};
const FONT = {ko:"'Malgun Gothic','맑은 고딕',sans-serif;font-size:10pt", ja:"'Yu Gothic','Meiryo',sans-serif;font-size:14px"};

function esc_(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function cut_(s,n){s=String(s==null?'':s).replace(/\r/g,'');return s.length>n?s.slice(0,n)+'…':s}
function out_(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}
function html_(text,font){return '<div style="font-family:'+(font||"Arial,Helvetica,sans-serif;font-size:14px")+';line-height:1.7;color:#222">'+esc_(text).replace(/\n/g,'<br>')+'</div>'}

function doPost(e){
  try{
    const d = JSON.parse(e.postData.contents);
    if (d.hp) return out_({ok:true});                       // honeypot field filled = bot
    const ts = PropertiesService.getScriptProperties().getProperty('TURNSTILE_SECRET');
    if (!ts) return out_({ok:false, err:'not_configured'});
    const v = JSON.parse(UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {method:'post', payload:{secret:ts, response:String(d.token||'')}, muteHttpExceptions:true}).getContentText());
    if (!v.success || (v.hostname && !/(^|\.)jpn\.mtlship\.com$|mtl-japan-site\.pages\.dev$/.test(v.hostname))) return out_({ok:false, err:'captcha'});
    const f = d.f || {};
    const lang = TPL[d.lang] ? d.lang : 'ja';
    const email = cut_(f.email,200).trim(), name = cut_(f.name,100).trim();
    if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return out_({ok:false, err:'invalid'});
    const cache = CacheService.getScriptCache(), key = 'e:' + email.toLowerCase();
    if (cache.get(key)) return out_({ok:true, dup:true});
    const hour = 'h:' + Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyyMMddHH');
    const n = Number(cache.get(hour) || 0);
    if (n >= 30) return out_({ok:false, err:'busy'});      // hard cap per hour
    cache.put(hour, String(n + 1), 3700);
    cache.put(key, '1', 300);
    const keys = Object.keys(JA_LABEL);
    // 1) notification to sales_japan (Japanese labels)
    const rowsJa = keys.map(k => JA_LABEL[k] + '：' + (cut_(f[k], k==='msg'?5000:300) || '-')).join('\n');
    const nsub = '【Webお問い合わせ】' + (cut_(f.to,60) || '-') + '向け・' + (cut_(f.mode,40) || '-') + '（' + (cut_(f.company,60) || name) + '）';
    const ntext = 'jpn.mtlship.com のお問い合わせフォームから届きました。\nページ言語：' + LANG_NAME[lang] + '\nこのメールに返信すると、お客様（' + email + '）宛てになります。\nお客様には「2営業日以内に連絡」と自動返信済みです。\n\n' + rowsJa;
    GmailApp.sendEmail(TO, nsub, ntext, {htmlBody: html_(ntext, FONT.ja), replyTo: email, cc: CC, name: 'MTL JAPAN Webサイト'});
    // 2) auto-reply to the customer (page language, labels sent by the page)
    const t = TPL[lang];
    const labels = (d.labels && typeof d.labels === 'object') ? d.labels : JA_LABEL;
    const rows = keys.map(k => cut_(labels[k] || JA_LABEL[k], 60) + t.sep + (cut_(f[k], k==='msg'?5000:300) || '-')).join('\n');
    const co = cut_(f.company,100).trim();
    const text = (co ? co + '\n' : '') + t.hi(name) + '\n\n' + t.body.join('\n') + '\n\n――――――――――――――――\n' + t.head + '\n' + rows + '\n――――――――――――――――\n\n' + t.foot + '\n\n' + SIG[lang];
    GmailApp.sendEmail(email, t.subj, text, {htmlBody: html_(text, FONT[lang]), name: 'MTL JAPAN', replyTo: TO, cc: CC});
    return out_({ok:true});
  } catch (err) {
    return out_({ok:false, err:String(err).slice(0,200)});
  }
}

function doGet(){ return out_({ok:true, service:'mtl-japan-contact'}); }

// Run once from the editor to grant permission to send mail.
function authorize(){ GmailApp.getAliases(); CacheService.getScriptCache().get('x'); UrlFetchApp.fetch('https://challenges.cloudflare.com/'); PropertiesService.getScriptProperties().getKeys(); }
