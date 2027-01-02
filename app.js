
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { categories, tools, renderTools, initTools } from './tools.js';
import { renderDirectory } from './directory.js';

const supabase=createClient(
  'https://pxzvmmvmhfwwlhbgopzr.supabase.co',
  'sb_publishable_iJrSmzvoQdOerwjeaROHXA_WCApU2_F'
);

const $=s=>document.querySelector(s);
const main=$('#main');

let user=null,profile=null,busy=false,menuOpen=true,region=0,customers=[];

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
})[c]);

const box=(t,d)=>`<div class="box"><h3>${t}</h3><p class="mute">${d}</p></div>`;
const status='<p id="message" role="status"></p>';
const say=t=>{const e=$('#message');if(e)e.textContent=t};
const field=(label,name,type,extra='')=>`<label>${label}<input name="${name}" type="${type}" required ${extra}></label>`;
const countryCodes='AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ');
const countryNames=new Intl.DisplayNames(['en'],{type:'region'});
const countryOptions=countryCodes.map(code=>({code,name:countryNames.of(code)})).sort((a,b)=>a.name.localeCompare(b.name));
const currencyCodes=(typeof Intl.supportedValuesOf==='function'?Intl.supportedValuesOf('currency'):'AED AFN ALL AMD ANG AOA ARS AUD AWG AZN BAM BBD BDT BGN BHD BIF BMD BND BOB BRL BSD BTN BWP BYN BZD CAD CDF CHF CLP CNY COP CRC CUP CVE CZK DJF DKK DOP DZD EGP ERN ETB EUR FJD FKP GBP GEL GHS GIP GMD GNF GTQ GYD HKD HNL HUF IDR ILS INR IQD IRR ISK JMD JOD JPY KES KGS KHR KMF KRW KWD KYD KZT LAK LBP LKR LRD LSL LYD MAD MDL MGA MKD MMK MNT MOP MRU MUR MVR MWK MXN MYR MZN NAD NGN NIO NOK NPR NZD OMR PAB PEN PGK PHP PKR PLN QAR RON RSD RUB RWF SAR SBD SCR SDG SEK SGD SHP SLE SLL SOS SRD SSP STN SYP SZL THB TJS TMT TND TOP TRY TTD TWD TZS UAH UGX USD UYU UZS VES VND VUV WST XAF XCD XOF XPF YER ZAR ZMW ZWL'.split(' '));
const countryCurrency={AD:'EUR',AE:'AED',AF:'AFN',AL:'ALL',AM:'AMD',AO:'AOA',AR:'ARS',AU:'AUD',AZ:'AZN',BA:'BAM',BD:'BDT',BG:'BGN',BH:'BHD',BR:'BRL',BY:'BYN',CA:'CAD',CH:'CHF',CL:'CLP',CN:'CNY',CO:'COP',CR:'CRC',CZ:'CZK',DE:'EUR',DK:'DKK',DO:'DOP',DZ:'DZD',EG:'EGP',ES:'EUR',ET:'ETB',FI:'EUR',FJ:'FJD',FR:'EUR',GB:'GBP',GE:'GEL',GH:'GHS',GR:'EUR',HK:'HKD',HR:'EUR',HU:'HUF',ID:'IDR',IE:'EUR',IL:'ILS',IN:'INR',IQ:'IQD',IS:'ISK',IT:'EUR',JM:'JMD',JO:'JOD',JP:'JPY',KE:'KES',KR:'KRW',KW:'KWD',KZ:'KZT',LB:'LBP',LK:'LKR',LT:'EUR',LU:'EUR',LV:'EUR',MA:'MAD',MM:'MMK',MX:'MXN',MY:'MYR',NG:'NGN',NL:'EUR',NO:'NOK',NP:'NPR',NZ:'NZD',OM:'OMR',PE:'PEN',PH:'PHP',PK:'PKR',PL:'PLN',PT:'EUR',QA:'QAR',RO:'RON',RS:'RSD',RU:'RUB',SA:'SAR',SE:'SEK',SG:'SGD',TH:'THB',TR:'TRY',TW:'TWD',TZ:'TZS',UA:'UAH',UG:'UGX',US:'USD',UY:'UYU',UZ:'UZS',VN:'VND',ZA:'ZAR',ZM:'ZMW'}; 
const defaultCurrencyForCountry=code=>countryCurrency[code]||'USD';
const currencyNames=new Intl.DisplayNames(['en'],{type:'currency'});
const currencyOptions=currencyCodes.map(code=>({code,name:currencyNames.of(code)||code})).sort((a,b)=>a.code.localeCompare(b.code));
const countrySelect=(selected='')=>`<div class="country-field"><label>Search country<input type="search" class="country-search" placeholder="Type a country name, e.g. India" autocomplete="off"></label><div class="country-suggestions" hidden></div><label>Country<select name="country" required><option value="">Select your country</option>${countryOptions.map(c=>`<option value="${c.code}" ${selected===c.code?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label></div>`;
const currencySelect=(selected='')=>`<label>Preferred Currency<select name="currency" required><option value="">Select your currency</option>${currencyOptions.map(c=>`<option value="${c.code}" ${selected===c.code?'selected':''}>${c.code} — ${esc(c.name)}</option>`).join('')}</select></label>`;
const form=(id,fields,button)=>`<div class="box" style="max-width:450px"><form id="${id}">${fields}<button>${button}</button></form>${status}</div>`;
const isOwner=()=>profile?.role==='owner'||user?.email?.toLowerCase()==='getmarketnexa@gmail.com';

const soon=[
  'Post ideas, content planner, platform formatter',
  'Blog outline, product descriptions, content ideas',
  'SEO checklist, keyword research worksheet',
  'Ad headlines, campaign planning worksheet',
  'Lead search',
  'Subject lines, campaign planning',
  'Banners, more templates',
  'Downloadable reports',
  '',
  'Marketing plan, recommendations',
  'More languages and templates',
  'Blog to social posts, summaries',
  'Research notes and tracking',
  'Website and social checklists, recommendations',
  'Project tracking, client logins',
  'Spending tracker, monthly summary',
  'Campaign calendar, reminders'
];

const cards=()=>`<div class="grid">${categories.map((c,i)=>
  `<a class="box" href="#cat-${i}"><h3>${c}</h3><p class="mute">Open tools</p></a>`
).join('')}</div>`;

const links=[
  ['app','Dashboard'],
  ['tools','All Smart Tools'],
  ['directory','18 Website Sections'],
  ['app','17 Categories'],
  ['projects','My Projects'],
  ['saved','Saved Work'],
  ['subscription','My Subscription'],
  ['account','My Account'],
  ['help','Help and Support']
];

const side=body=>`
  <div class="app">
    <aside class="side ${menuOpen?'':'closed'}">
      <button class="ghost" id="menu">☰ Menu</button>
      ${links.map(l=>`<a href="#${l[0]}">${l[1]}</a>`).join('')}
      ${isOwner()?'<a href="#admin">Owner Admin</a>':''}
      <button class="ghost" id="logout">Log out</button>
    </aside>
    <section class="work">${body}</section>
  </div>
`;

const adminCategories=()=>`
  <h2>All 17 Categories and Tools</h2>
  <p class="mute">Owner access: explore the existing tools in every category.</p>
  <nav class="box">
    ${categories.map((c,i)=>
      `<p><a href="#admin-cat-${i}">${i+1}. ${c}</a></p>`
    ).join('')}
  </nav>
  ${categories.map((c,i)=>`
    <section class="box" id="admin-cat-${i}">
      <h2>${i+1}. ${c}</h2>
      ${renderTools(c)}
      ${soon[i]?`<p class="mute">Additional features planned: ${soon[i]}.</p>`:''}
      <p><a href="#admin">↑ Back to Owner Admin</a></p>
    </section>
  `).join('')}
`;

const pages={
  home:()=>`
    <section class="hero">
      <h1>Everything You Need to Grow Your Marketing.</h1>
      <p>All-in-One Digital Marketing Platform for freelancers, small businesses and agencies.</p>
      <p class="row">
        <a class="btn" href="${user?'#app':'#register'}">${user?'Open Dashboard':'Get Started Free'}</a>
        <a class="btn ghost" href="#features">Explore Features</a>
        <a class="btn ghost" href="#directory">Open Website Directory</a>
      </p>
    </section>
    <div class="grid">
      ${box('17 Categories','Marketing tools organised by task.')}
      ${box('Calculators','Check your campaign numbers.')}
      ${box('Planning','Calendar, leads and client tasks.')}
    </div>
  `,

  directory:()=>renderDirectory({unlocked:isOwner()}),

  features:()=>`
    <h1>All 17 Marketing Categories</h1>
    <p><a class="btn" href="#directory">Explore 18 Sections and Official Websites</a></p>
    <p>Explore the available tools in each category. Sign in to open and use them.</p>
    ${categories.map((c,i)=>`
      <section class="box">
        <h2>${i+1}. ${esc(c)}</h2>
        <ul>
          ${tools.filter(t=>t[0]===c).map(t=>`<li>${esc(t[1])}</li>`).join('') || '<li>More tools planned for this category</li>'}
          ${c==='Design Studio'?'<li>Poster Maker</li>':''}
          ${c==='Lead CRM'?'<li>Lead Tracker</li>':''}
          ${c==='Agency Client Portal'?'<li>Client Task Tracker</li>':''}
          ${c==='Smart Marketing Calendar'?'<li>Content Calendar</li>':''}
        </ul>
      </section>
    `).join('')}
    <section class="box">\n      <h2>18 Website Sections and Official Websites</h2>\n      ${renderDirectory({unlocked:isOwner()})}\n    </section>\n  `,

  pricing:()=>{
    const p=[
      ['India (INR)','₹499','₹4,990','₹1,499','₹14,990','₹3,999','₹39,990'],
      ['International (USD)','$9','$90','$29','$290','$79','$790']
    ];
    return `
      <h1>Pricing</h1>
      <p>Proposed prices. Online payments are not connected.</p>
      <label>Currency
        <select id="region">
          ${p.map((x,i)=>`<option value="${i}" ${i===region?'selected':''}>${x[0]}</option>`).join('')}
        </select>
      </label>
      <div class="grid">
        ${['Starter','Business','Agency'].map((n,i)=>
          box(n,`${p[region][1+i*2]} per month or ${p[region][2+i*2]} per year`)
        ).join('')}
      </div>
    `;
  },

  about:()=>`<h1>About</h1><p>GetMarketNexa provides simple marketing tools for businesses, freelancers and agencies.</p>`,

  contact:()=>`<h1>Contact</h1><p>Contact details will be published before the public launch.</p>`,

  register:()=>`
    <h1>Create Your Account</h1>
    ${form('registerForm',
      field('Full Name','name','text')+
      field('Email','email','email')+
      countrySelect()+
      currencySelect(defaultCurrencyForCountry(''))+
      field('Password','password','password','minlength="8" autocomplete="new-password"'),
      'Create Account'
    )}
    <p><a href="#login">Already registered? Log in</a></p>
  `,

  login:()=>`
    <h1>Customer Login</h1>
    ${form('loginForm',
      field('Email','email','email')+
      field('Password','password','password'),
      'Log in'
    )}
    <p><a href="#register">Create an account</a></p>
  `,

  owner:()=>`
    <h1>Owner Admin Login</h1>
    ${form('ownerForm',
      field('Owner Email','email','email')+
      field('Password','password','password'),
      'Owner Login'
    )}
  `,

  privacy:()=>`<h1>Privacy Policy</h1><p>Preliminary draft. Account information is handled through Supabase. Calendar, lead and client entries are stored only in your browser.</p>`,

  terms:()=>`<h1>Terms and Conditions</h1><p>Preliminary draft. Use the platform responsibly and verify results before making business decisions.</p>`,

  refunds:()=>`<h1>Refund Policy</h1><p>No online payments are connected. Refund terms will be published before paid plans open.</p>`,

  app:()=>side(`
    <section class="hero">
      <h1>Welcome, ${esc(profile?.full_name||user.email)}</h1>
      <p>Choose a category to start.</p>
    </section>
    ${cards()}
  `),

  tools:()=>side(`
    <h1>All Smart Tools</h1>
    <label>Search<input id="search" type="search"></label>
    <label>Category
      <select id="filter">
        <option value="">All categories</option>
        ${categories.map(c=>`<option>${c}</option>`).join('')}
      </select>
    </label>
    <div id="results">${renderTools()}</div>
  `),

  projects:()=>side(`
    <h1>My Projects</h1>
    ${box('Coming Soon','Projects need database storage, which is not built yet.')}
  `),

  saved:()=>side(`
    <h1>Saved Work</h1>
    <p class="mute">Lists saved in this browser only.</p>
    ${[4,14,16].map(i=>renderTools(categories[i])).join('')}
  `),

  subscription:()=>side(`
    <h1>My Subscription</h1>
    ${box(isOwner()?'Owner access':'No paid plan',
      isOwner()?'All currently available tools are free for the owner.':'Payments are not connected yet.')}
  `),

  account:()=>side(`
    <h1>My Account</h1>
    <p>Email: ${esc(user.email)}</p>
    ${form('profileForm',
      field('Full Name','name','text',`value="${esc(profile?.full_name)}"`)+countrySelect(profile?.country||user.user_metadata?.country||'')+currencySelect(profile?.currency||user.user_metadata?.currency||''),
      'Save Name'
    )}
  `),

  help:()=>side(`
    <h1>Help and Support</h1>
    <p>Open a category, fill in the boxes and press Generate. A support contact will be added before public launch.</p>
  `),

  admin:()=>side(isOwner()?`
    <h1>Owner Admin</h1>
    <p>Welcome, Owner. Your account has owner access.</p>
    <p>Use the sections below to access the existing tools in all 17 categories.</p>

    <section class="box" id="owner-purchases">
      <h2>Customer Purchases &amp; Payments</h2>
      <p class="mute">View customer plan purchases, payment status, amounts and transaction references. Records appear here after the payment gateway is connected.</p>
      <p id="purchaseSummary">Payment records not loaded.</p>
      <button type="button" id="refreshPurchases">Refresh Payment Records</button>
      <div class="scroll">
        <table>
          <thead><tr><th>Customer</th><th>Email</th><th>Plan</th><th>Amount</th><th>Status</th><th>Payment date</th><th>Transaction ID</th></tr></thead>
          <tbody id="purchaseRecords"><tr><td colspan="7">Payment gateway and database setup required.</td></tr></tbody>
        </table>
      </div>
    </section>

    <h2>Customer Management</h2>
    <label>Search customers<input id="custSearch" type="search"></label>
    <div class="box scroll">
      <table>
        <thead>
          <tr><th>Name</th><th>Email</th><th>Country</th><th>Currency</th><th>Joined</th></tr>
        </thead>
        <tbody id="customers"></tbody>
      </table>
      ${status}
    </div>

    ${adminCategories()}

    <section class="box" id="owner-website-directory">
      <h2>Owner Access: All 18 Website Sections</h2>
      <p>Owner can open every listed external website and all available built-in tools free of charge. External services may have their own charges.</p>
      ${renderDirectory({unlocked:isOwner()})}
    </section>
  `:'<h1>Access denied</h1>')
};

const open=[
  'home','features','directory','pricing','about','contact',
  'register','login','owner','privacy','terms','refunds'
];

const old={
  calculators:'cat-8',
  utm:'cat-3',
  calendar:'cat-16',
  profile:'account'
};

async function refreshUser(){
  const {data:{session}}=await supabase.auth.getSession();
  user=session?.user||null;
  profile=null;

  if(user){
    const {data,error}=await supabase
      .from('profiles')
      .select('id,full_name,email,role,created_at,country,currency')
      .eq('id',user.id)
      .maybeSingle();

    if(!error)profile=data;
  }

  document.querySelectorAll('[data-guest]').forEach(e=>e.hidden=!!user);
  document.querySelectorAll('[data-user]').forEach(e=>e.hidden=!user);
}

const renderPurchaseRows=records=>{
  const body=$('#purchaseRecords');
  const summary=$('#purchaseSummary');
  if(!body)return;
  const list=records||[];
  body.innerHTML=list.length?list.map(p=>`
    <tr>
      <td>${esc(p.customer_name||'—')}</td>
      <td>${esc(p.customer_email||'—')}</td>
      <td>${esc(p.plan_name||'—')}</td>
      <td>${esc(p.amount)} ${esc((p.currency||'').toUpperCase())}</td>
      <td>${esc(p.payment_status||'—')}</td>
      <td>${esc(p.paid_at?new Date(p.paid_at).toLocaleString():'—')}</td>
      <td>${esc(p.transaction_id||'—')}</td>
    </tr>
  `).join(''):'<tr><td colspan="7">No payment records found yet.</td></tr>';
  if(summary)summary.textContent='Payment records: '+list.length;
};

async function loadPurchaseRecords(){
  const body=$('#purchaseRecords');
  if(!body)return;
  body.innerHTML='<tr><td colspan="7">Loading payment records…</td></tr>';
  const {data,error}=await supabase
    .from('payment_records')
    .select('customer_name,customer_email,plan_name,amount,currency,payment_status,paid_at,transaction_id')
    .order('paid_at',{ascending:false});
  if(error){
    body.innerHTML='<tr><td colspan="7">Payment database setup is still required. This section is ready, but payment records cannot appear until the payment_records table and payment gateway connection are configured.</td></tr>';
    const summary=$('#purchaseSummary');
    if(summary)summary.textContent='Setup required';
    return;
  }
  renderPurchaseRows(data||[]);
}

const rows=q=>{
  const b=$('#customers');
  if(b)b.innerHTML=customers
    .filter(c=>`${c.full_name} ${c.email}`.toLowerCase().includes(q.toLowerCase()))
    .map(c=>`
      <tr>
        <td>${esc(c.full_name)}</td>
        <td>${esc(c.email)}</td>
        <td>${esc(c.country||'—')}</td>
        <td>${esc(c.currency||'—')}</td>
        <td>${esc(new Date(c.created_at).toLocaleDateString())}</td>
      </tr>
    `).join('');
};

async function show(){
  await refreshUser();

  let route=location.hash.slice(1)||'home';
  route=old[route]||route;

  const cat=/^cat-(\d+)$/.exec(route)?.[1];
  const name=categories[cat];

  if(!name&&!Object.hasOwn(pages,route))route='home';

  if((name||!open.includes(route))&&!user){
    location.hash='login';
    return;
  }

  if(user&&(route==='login'||route==='register')){
    location.hash='app';
    return;
  }

  main.innerHTML=name
    ?side(`
      <h1>${name}</h1>
      <p><a href="#app">← All categories</a></p>
      ${renderTools(name)}
      ${soon[cat]?`<p class="mute">Additional features planned: ${soon[cat]}.</p>`:''}
    `)
    :pages[route]();

  scrollTo(0,0);

  if(route==='admin'&&isOwner()){
    await loadPurchaseRecords();
    const {data,error}=await supabase
      .from('profiles')
      .select('full_name,email,created_at,country,currency')
      .order('created_at',{ascending:false});

    if(error){
      say(error.message);
    }else{
      customers=data||[];
      rows('');
      say('Total customers: '+customers.length);
    }
  }
}

initTools(main);

main.addEventListener('submit',async ev=>{
  const f=ev.target;
  const id=f.getAttribute('id');

  if(!['registerForm','loginForm','ownerForm','profileForm'].includes(id))return;

  ev.preventDefault();
  if(busy)return;

  busy=true;
  say('Please wait…');

  const v=Object.fromEntries(new FormData(f));

  try{
    if(id==='registerForm'){
      const {data,error}=await supabase.auth.signUp({
        email:v.email.trim(),
        password:v.password,
        options:{data:{full_name:v.name.trim(),country:v.country,currency:v.currency}}
      });

      if(error)say(error.message);
      else if(data.session)location.hash='app';
      else say('Registration submitted. Check your email for a confirmation link if confirmation is enabled.');

    }else if(id==='profileForm'){
      const {data,error}=await supabase
        .from('profiles')
        .update({full_name:v.name.trim(),country:v.country,currency:v.currency})
        .eq('id',user.id)
        .select();

      if(error)say(error.message);else if(data?.length){profile={...profile,...data[0]};say('Name, country and preferred currency saved.');}else say('Details were not saved. Please check your profile update policy.');

    }else{
      const {error}=await supabase.auth.signInWithPassword({
        email:v.email.trim(),
        password:v.password
      });

      if(error){
        say(error.message);
        return;
      }

      await refreshUser();

      if(user&&!isOwner()){
        const country=user.user_metadata?.country;
        const currency=user.user_metadata?.currency;
        if(country||currency){
          const {data:updatedProfile,error:profileError}=await supabase
            .from('profiles')
            .update({country:country||profile?.country||null,currency:currency||profile?.currency||null})
            .eq('id',user.id)
            .select('id,full_name,email,role,created_at,country,currency')
            .maybeSingle();
          if(!profileError&&updatedProfile)profile=updatedProfile;
        }
      }

      if(id==='ownerForm'&&!isOwner()){
        await supabase.auth.signOut();
        await refreshUser();
        say('Access denied. This account does not have the Owner role.');
      }else{
        location.hash=id==='ownerForm'?'admin':'app';
      }
    }
  }catch{
    say('Could not connect. Please try again.');
  }finally{
    busy=false;
  }
});

main.addEventListener('click',async ev=>{
  const b=ev.target.closest('button');
  if(!b)return;

  if(b.id==='logout'){
    await supabase.auth.signOut();
    location.hash='home';
  }

  if(b.id==='menu'){
    menuOpen=!menuOpen;
    b.parentElement.classList.toggle('closed');
  }

  if(b.id==='refreshPurchases')loadPurchaseRecords();
});

main.addEventListener('input',ev=>{
  if(ev.target.matches('.country-search')){
    const typed=ev.target.value.trim().toLowerCase();
    const field=ev.target.closest('.country-field');
    const list=field?.querySelector('.country-suggestions');
    if(list){
      const matches=typed?countryOptions.filter(c=>c.name.toLowerCase().includes(typed)||c.code.toLowerCase()===typed).slice(0,8):[];
      list.innerHTML=matches.map(c=>`<button type="button" class="country-suggestion" data-country="${c.code}">${esc(c.name)}</button>`).join('');
      list.hidden=matches.length===0;
    }
  }
  if(ev.target.id==='custSearch')rows(ev.target.value);

  if(ev.target.id==='search'||ev.target.id==='filter'){
    const results=$('#results');
    if(results)results.innerHTML=renderTools($('#filter').value,$('#search').value);
  }
});

main.addEventListener('click',ev=>{
  const choice=ev.target.closest('.country-suggestion');
  if(!choice)return;
  const field=choice.closest('.country-field');
  const input=field?.querySelector('.country-search');
  const select=field?.querySelector('select[name="country"]');
  if(!select)return;
  select.value=choice.dataset.country;
  if(input)input.value=countryOptions.find(c=>c.code===choice.dataset.country)?.name||'';
  const currencyField=select.form?.elements.namedItem('currency');
  if(currencyField)currencyField.value=defaultCurrencyForCountry(choice.dataset.country);
  const list=field.querySelector('.country-suggestions');
  if(list){list.hidden=true;list.innerHTML='';}
});

main.addEventListener('change',ev=>{
  if(ev.target.matches('select[name="country"]')){
    const currencyField=ev.target.form?.elements.namedItem('currency');
    if(currencyField)currencyField.value=defaultCurrencyForCountry(ev.target.value);
    const searchField=ev.target.closest('.country-field')?.querySelector('.country-search');
    if(searchField)searchField.value='';
    [...ev.target.options].forEach((option,index)=>{if(index>0)option.hidden=false;});
  }
  if(ev.target.id==='region'){
    region=Number(ev.target.value);
    show();
  }
});

const theme=t=>{
  document.documentElement.dataset.theme=t;
  try{localStorage.setItem('gmnTheme',t)}catch{}
};

let saved='light';
try{saved=localStorage.getItem('gmnTheme')||'light'}catch{}

theme(saved);

$('#theme')?.addEventListener('click',()=>{
  theme(document.documentElement.dataset.theme==='dark'?'light':'dark');
});

function showError(error){
  console.error('GetMarketNexa loading error:',error);
  if(main){
    main.innerHTML=`<section class="box">
      <h1>GetMarketNexa could not load this page.</h1>
      <p>Please share this message with support:</p>
      <pre style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(error?.message||String(error))}</pre>
      <button type="button" onclick="location.reload()">Try Again</button>
    </section>`;
  }
}

const safeShow=()=>show().catch(showError);

window.addEventListener('hashchange',safeShow);

supabase.auth.onAuthStateChange((event,session)=>{
  if(!busy&&event!=='INITIAL_SESSION'&&session?.user?.id!==user?.id){
    setTimeout(safeShow,0);
  }
});

safeShow();
