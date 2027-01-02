export const categories=['Social Media Tools','Content Studio','SEO Tools','Ads Manager','Lead CRM','Email Marketing','Design Studio','Marketing Reports','Marketing Calculators','Marketing Business Assistant','Global Language Studio','Content Repurposing','Competitor Research Studio','Marketing Health Score','Agency Client Portal','Marketing Budget Manager','Smart Marketing Calendar'];
const [SOCIAL,CONTENT,SEO,ADS,CRM,EMAIL,DESIGN,REPORT,CALC,ASSIST,LANG,REUSE,RIVAL,HEALTH,AGENCY,BUDGET,CALENDAR]=categories;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const words=s=>s.toLowerCase().match(/[\p{L}\p{M}\p{N}']+/gu)||[];
const web=s=>{const u=new URL(s);if(!/^https?:$/.test(u.protocol))throw new Error('Use an address starting with https://');return u};
const num=n=>Number.isFinite(n)?n.toLocaleString(undefined,{maximumFractionDigits:2}):'The second number must be above zero';
const phrases={Hindi:['नमस्ते, आपका स्वागत है','आज का विशेष ऑफ़र','धन्यवाद','अभी ऑर्डर करें'],Telugu:['నమస్కారం, స్వాగతం','నేటి ప్రత్యేక ఆఫర్','ధన్యవాదాలు','ఇప్పుడే ఆర్డర్ చేయండి'],Spanish:['Hola, bienvenido','Oferta especial de hoy','Gracias','Pide ahora'],French:['Bonjour et bienvenue','Offre spéciale du jour','Merci','Commandez maintenant']};
const meanings=['Welcome','Today’s offer','Thank you','Order now'];

// [category, name, help, fields, function]. Field: "Label", "Label|number", "Label|area", "Label|check" or "Label|A,B"
export const tools=[
[SOCIAL,'Social Media Caption Writer','Template caption for an offer.',['Offer or news','Business name'],v=>`${v[0]} ✨\nVisit ${v[1]} or send us a message to know more.`],
[SOCIAL,'Hashtag Ideas','Turns keywords into hashtags.',['Keywords, separated by commas'],v=>v[0].split(',').map(s=>words(s).join('')).filter(Boolean).map(s=>'#'+s).join(' ')],
[CONTENT,'Blog Title Ideas','Three template titles.',['Topic'],v=>`A Beginner’s Guide to ${v[0]}\n5 Common Mistakes with ${v[0]}\nHow to Choose ${v[0]}`],
[CONTENT,'Call-to-Action Generator','Short action lines.',['Product or service'],v=>`Order ${v[0]} today\nAsk us about ${v[0]}\nTry ${v[0]} now`],
[SEO,'Meta Title Generator','Page title with length.',['Topic','Brand'],v=>{const t=`${v[0]} | ${v[1]}`;return `${t}\n(${t.length} characters; aim for about 60)`}],
[SEO,'Meta Description Generator','Search result summary.',['Topic','Main benefit'],v=>`Looking for ${v[0]}? ${v[1]}. Learn more today.`],
[SEO,'URL Slug Generator','Clean web address text.',['Page title'],v=>words(v[0].replace(/'/g,'')).join('-')],
[SEO,'Keyword Density Checker','How often a phrase appears.',['Your text|area','Keyword'],v=>{const t=words(v[0]),k=words(v[1]);if(!t.length||!k.length)return 'Enter real words';const n=t.filter((_,i)=>k.every((w,j)=>t[i+j]===w)).length;return `${n} matches, ${num(n*k.length/t.length*100)}% of ${t.length} words`}],
[SEO,'Robots.txt Generator','Basic file that allows search engines.',['Sitemap address'],v=>`User-agent: *\nAllow: /\nSitemap: ${web(v[0]).href}`],
[SEO,'XML Sitemap Generator','Sitemap from your page addresses.',['Page addresses, one per line|area'],v=>`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${v[0].split(/\s+/).map(u=>`<url><loc>${esc(web(u).href)}</loc></url>`).join('\n')}\n</urlset>`],
[ADS,'Ad Text Length Checker','Checks Google search ad limits.',['Headline','Description'],v=>`Headline: ${v[0].length}/30\nDescription: ${v[1].length}/90`],
[ADS,'UTM Link Builder','Makes a campaign tracking link.',['Website address','Source','Medium','Campaign'],v=>{const u=web(v[0]);['utm_source','utm_medium','utm_campaign'].forEach((k,i)=>u.searchParams.set(k,v[i+1]));return u.href}],
[EMAIL,'Email Draft Writer','Writes a draft. It does not send.',['Customer name','Offer','Your business'],v=>`Subject: ${v[1]}\n\nHello ${v[0]},\n\nWe’d like to tell you about ${v[1]}. Reply to this email to know more.\n\nRegards,\n${v[2]}`],
[REPORT,'Advanced Campaign Performance Report','Calculate ROAS, ROI, CTR, CPC and cost per customer.',['Campaign','Ad spend|number','Impressions|number','Clicks|number','Customers|number','Revenue|number'],v=>{const [s,im,c,n,r]=v.slice(1).map(Number);return `${v[0]}\nAd spend: ${num(s)}\nRevenue: ${num(r)}\nRevenue after ad spend: ${num(r-s)}\nROAS: ${s?num(r/s)+'x':'not available'}\nROI: ${s?num((r-s)/s*100)+'%':'not available'}\nCTR: ${im?num(c/im*100)+'%':'not available'}\nCost per click: ${c?num(s/c):'not available'}\nCost per customer: ${n?num(s/n):'not available'}`}],
...[['ROI %','Money earned','Money spent',(a,b)=>(a-b)/b*100],['ROAS','Sales from ads','Ad spend',(a,b)=>a/b],['CTR %','Clicks','Views',(a,b)=>a/b*100],['Cost per click','Ad spend','Clicks',(a,b)=>a/b],['Cost per 1,000 views','Ad spend','Views',(a,b)=>a/b*1000],['Cost per customer','Ad spend','Customers won',(a,b)=>a/b],['Conversion rate %','Customers won','Visitors',(a,b)=>a/b*100],['Campaign budget','Customers wanted','Expected cost per customer',(a,b)=>a*b],['Break-even sales','Fixed cost','Profit per unit',(a,b)=>Math.ceil(a/b)]].map(([n,a,b,f])=>[CALC,n,'Calculator',[a+'|number',b+'|number'],v=>num(f(+v[0],+v[1]))]),
[ASSIST,'Weekly Plan Maker','A rule-based plan, not AI.',['Business type','Customers you want to reach','Main goal|More enquiries,More sales,More awareness'],v=>{const act={'More enquiries':'invite people to message you','More sales':'share one clear offer','More awareness':'show how your work helps'}[v[2]];return `Plan for your ${v[0]}\nMonday: write down 3 questions ${v[1]} ask\nTuesday: post an answer to one\nWednesday: ${act}\nThursday: reply to every comment and message\nFriday: ${act}\nSaturday: ask a happy customer for a review\nSunday: note what worked`}],
[LANG,'Ready Phrases','Fixed phrases, not a translator. Ask a native speaker to check.',['Language|Hindi,Telugu,Spanish,French'],v=>phrases[v[0]].map((p,i)=>`${meanings[i]}: ${p}`).join('\n')],
[REUSE,'Text to Short Posts','Splits long text into posts of about 280 characters.',['Long text|area'],v=>{const out=[''];for(const w of v[0].split(/\s+/)){if((out.at(-1)+' '+w).length>280&&out.at(-1))out.push('');out[out.length-1]=(out.at(-1)+' '+w).trim()}return out.map((p,i)=>`Post ${i+1}:\n${p}`).join('\n\n')}],
[RIVAL,'Competitor Comparison','Organises what you have observed.',['Competitor name','Their price','Their strength','Their weakness','Your advantage'],v=>`Competitor: ${v[0]}\nPrice: ${v[1]}\nStrength: ${v[2]}\nWeakness: ${v[3]}\nYour advantage: ${v[4]}`],
[HEALTH,'Marketing Health Check','Tick what is true today.',['My business profile online is complete|check','I post every week|check','I reply within one day|check','I track where customers come from|check','I ask for reviews|check','I have a monthly budget|check'],v=>`Score: ${Math.round(v.filter(x=>x==='on').length/v.length*100)} out of 100`],
[BUDGET,'Budget Splitter','Split a monthly budget.',['Total budget|number','Ads %|number','Content %|number','Tools %|number'],v=>{const [t,...p]=v.map(Number),used=p[0]+p[1]+p[2];if(used>100)return 'The percentages add up to more than 100';return `Ads: ${num(t*p[0]/100)}\nContent: ${num(t*p[1]/100)}\nTools: ${num(t*p[2]/100)}\nLeft over: ${num(t*(100-used)/100)}`}]
];

// Saved lists (this browser only). [category, name, storage key, fields as [key,label,type]]
export const lists=[
[CRM,'Advanced Lead CRM','gmnLeads',[['title','Lead / customer name'],['note','Phone, email or contact notes'],['source','Lead source','Website,Instagram,Facebook,WhatsApp,Google Ads,Referral,LinkedIn,Other'],['value','Estimated deal value'],['status','Pipeline stage','New,Contacted,Qualified,Proposal Sent,Won,Lost'],['date','Next follow-up date','date']]],
[AGENCY,'Agency Client & Task Manager','gmnClients',[['title','Client name'],['note','Task / deliverable'],['assignee','Assigned team member'],['priority','Priority','Low,Normal,High,Urgent'],['status','Task status','To do,In progress,Waiting for client,Review,Done'],['date','Due date','date']]],
[CALENDAR,'Content Calendar','gmnPosts',[['title','Post idea'],['date','Date','date'],['platform','Platform','Instagram,Facebook,WhatsApp,LinkedIn,YouTube,X'],['status','Status','Idea,Draft,Ready,Posted by me']]]
];

const load=k=>{try{return JSON.parse(localStorage.getItem(k))||[]}catch{return []}};
const save=(k,d)=>{try{localStorage.setItem(k,JSON.stringify(d));return true}catch{alert('This browser could not save.');return false}};
const opts=s=>s.split(',').map(o=>`<option>${o}</option>`).join('');
function input(spec,i){
 const [label,type]=spec.split('|'),a=`name="f${i}" required`;
 if(type==='check')return `<label><input type="checkbox" name="f${i}">${label}</label>`;
 const el=type==='area'?`<textarea rows="4" ${a}></textarea>`:type&&type!=='number'?`<select ${a}>${opts(type)}</select>`:`<input ${a} ${type?'type="number" min="0" step="any"':''}>`;
 return `<label>${label}${el}</label>`;
}
const rows=i=>load(lists[i][2]).sort((a,b)=>String(a.date).localeCompare(String(b.date))).map(r=>`<div class="box">${lists[i][3].map(f=>esc(r[f[0]])).join(' · ')}<br><button type="button" data-edit="${esc(r.id)}">Edit</button> <button type="button" class="ghost" data-del="${esc(r.id)}">Delete</button></div>`).join('')||'<p class="mute">Nothing saved yet.</p>';
const card=(cat,name,help,body)=>`<div class="box"><p class="mute">${cat}</p><h3>${name}</h3><p>${help}</p>${body}</div>`;
const poster=`<form data-poster><label>Headline<input name="h" maxlength="24" required></label><label>Small text<input name="s" maxlength="40" required></label><button>Make poster</button> <button type="reset" class="ghost">Reset</button></form><canvas width="600" height="600" hidden></canvas><p><a class="btn" download="poster.png" hidden>Download image</a></p>`;

export function renderTools(category='',query=''){
 const show=(c,n)=>(!category||c===category)&&`${c} ${n}`.toLowerCase().includes(query.toLowerCase());
 let html=tools.map(([c,n,h,f],i)=>show(c,n)?card(c,n,h,`<form data-tool="${i}">${f.map(input).join('')}<button>Generate</button> <button type="reset" class="ghost">Reset</button></form><output></output><button type="button" data-copy hidden>Copy</button>`):'').join('');
 html+=lists.map(([c,n,,f],i)=>show(c,n)?card(c,n,i===0?'Track lead source, deal value, pipeline stage and next follow-up. Saved in this browser only; not synced across devices.':'Saved in this browser only. Do not enter sensitive information.',`<form data-list="${i}"><input type="hidden" name="id">${f.map(([k,l,t])=>`<label>${l}${t&&t!=='date'?`<select name="${k}">${opts(t)}</select>`:`<input name="${k}" type="${t||'text'}" required>`}</label>`).join('')}<button>Save</button> <button type="reset" class="ghost">Reset</button></form><div data-rows="${i}">${rows(i)}</div>`):'').join('');
 if(show(DESIGN,'Poster Maker'))html+=card(DESIGN,'Poster Maker','Make a simple square poster.',poster);
 return html?`<div class="grid">${html}</div>`:'<p>No tools found.</p>';
}

export function initTools(root){
 root.addEventListener('submit',e=>{
  const f=e.target,d=f.dataset;
  if(!d.tool&&!d.list&&!('poster' in d))return;
  e.preventDefault();
  if(d.tool){
   const [, , ,fields,run]=tools[d.tool],data=new FormData(f),out=f.parentElement.querySelector('output');
   try{out.textContent=run(fields.map((_,i)=>String(data.get('f'+i)??'').trim()))||'Enter letters or numbers.'}catch(err){out.textContent=err.message.includes('URL')?'Enter full addresses starting with https://':err.message}
   f.parentElement.querySelector('[data-copy]').hidden=false;
  }else if(d.list){
   const key=lists[d.list][2],item=Object.fromEntries(new FormData(f));
   item.id=Number(item.id)||Date.now();
   if(save(key,[...load(key).filter(r=>r.id!==item.id),item])){f.reset();f.elements.id.value='';f.parentElement.querySelector('[data-rows]').innerHTML=rows(d.list)}
  }else{
   const box=f.parentElement,c=box.querySelector('canvas'),x=c.getContext('2d'),a=box.querySelector('a');
   const g=x.createLinearGradient(0,0,600,600);g.addColorStop(0,'#0b1537');g.addColorStop(1,'#0f766e');
   x.fillStyle=g;x.fillRect(0,0,600,600);x.fillStyle='#fff';x.textAlign='center';
   x.font='bold 48px sans-serif';x.fillText(f.elements.h.value,300,280,540);
   x.font='28px sans-serif';x.fillText(f.elements.s.value,300,350,540);
   c.hidden=a.hidden=false;a.href=c.toDataURL('image/png');
  }
 });
 root.addEventListener('reset',e=>{
  const box=e.target.parentElement;
  if(e.target.dataset.tool){box.querySelector('output').textContent='';box.querySelector('[data-copy]').hidden=true}
  if(e.target.dataset.list)e.target.elements.id.value='';
  if('poster' in e.target.dataset)box.querySelector('canvas').hidden=box.querySelector('a').hidden=true;
 });
 root.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if('copy' in b.dataset){try{await navigator.clipboard.writeText(b.parentElement.querySelector('output').textContent);b.textContent='Copied'}catch{b.textContent='Copy failed'}return}
  const wrap=b.closest('[data-rows]');if(!wrap)return;
  const i=wrap.dataset.rows,key=lists[i][2],id=Number(b.dataset.edit||b.dataset.del),form=wrap.parentElement.querySelector('form');
  if(b.dataset.edit){const item=load(key).find(r=>r.id===id);if(item)for(const [k,v] of Object.entries(item))if(form.elements[k])form.elements[k].value=v}
  else if(confirm('Delete this entry?')&&save(key,load(key).filter(r=>r.id!==id)))wrap.innerHTML=rows(i);
 });
}
