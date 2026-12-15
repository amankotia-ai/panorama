// All figures and examples belong to the fictional Orbit campaign.
const openSkill = (() => {
  const body = $('#example-body');
  const money = n => '$' + n.toLocaleString('en-US');
  const icon = path => `<svg viewBox="0 0 24 24" class="pv-icon" aria-hidden="true"><path d="${path}"/></svg>`;
  const envelope = icon('M3 5h18v14H3z M3 6l9 7 9-7');
  const sparkle = icon('M10 3Q10 12 2 12Q10 12 10 21Q10 12 18 12Q10 12 10 3ZM19 2v6m-3-3h6');
  const sources = ['Google', 'LinkedIn', 'Returning'];
  const sourceIcons = [previews.icon('search'), '<b class="in-logo">in</b>', icon('M4 5v6h6 M4 11a8 8 0 1 1 2 7')];
  const pages = [
    ['Plan your next launch.', 'Turn a product launch checklist into a shared plan with owners and deadlines.', 'Start a free trial'],
    ['Bring your team together.', 'Review campaign drafts and collect approvals in one place.', 'Invite your team'],
    ['Welcome back to Orbit.', 'Pick up your launch plan where you left off and review the latest changes.', 'Open workspace']
  ];
  const ads = [
    ['One brief. One team.', 24, 'A shared brief', 'The ad promises a shared brief, but the page opens with a general product tour.'],
    ['Ready for takeoff?', 12, 'A launch checklist', 'The ad and the landing page both invite teams to start a launch checklist.'],
    ['Cut the chaos.', 36, 'Fewer handoffs', 'The ad promises fewer handoffs. Show the approval workflow on the landing page.']
  ];
  const emails = [
    ['Welcome', 'At signup', 'Welcome to Orbit', 'Start your first project with a name and a launch date. You can fill in the details as you go.', 'Create a project'],
    ['Follow-up', 'Day 3', 'Ready for a second pair of eyes?', 'Share your brief with one teammate. They can leave feedback right beside the draft.', 'Invite a teammate'],
    ['Win-back', 'Day 14', 'Your launch plan is waiting', 'Your draft is right where you left it. Pick one task to finish today and get your launch moving again.', 'Resume planning']
  ];
  const channels = ['Google Ads','Meta Ads','Organic'];
  const colors = ['#5b64a8','#e08a4e','#4b8a68'];
  // Trend lines ease between points with flat tangents, over a fill that fades out.
  const smooth = pts => pts.map(([x,y],n) => {
    if (!n) return `M${x} ${y}`;
    const [px,py] = pts[n-1], mx = (px+x)/2;
    return `C${mx} ${py} ${mx} ${y} ${x} ${y}`;
  }).join(' ');
  const spark = (i) => {
    const xs = [0,12,23,36,48,58,68,83,95,110,120];
    const ys = i ? [37,32,34,25,27,22,23,12,15,7,4] : [36,31,32,26,29,24,27,19,22,18,17];
    const line = smooth(xs.map((x,n)=>[x,ys[n]]));
    return `<svg class="trial-line" viewBox="0 0 120 44" aria-hidden="true"><defs><linearGradient id="trial-fill-${i}" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".24"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="${line} V44H0Z" fill="url(#trial-fill-${i})"/><path d="${line}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="120" cy="${ys[10]}" r="3.2" fill="#fff" stroke="currentColor" stroke-width="1.8"/></svg>`;
  };
  // Each creative is a small travel poster: a painting over a title block in the campaign's colours.
  const creative = i => `<span class="ad-print print-${i}"><span class="ad-art"></span><span class="ad-copy"><b>${ads[i][0].replace(/\?$/,'<i>?</i>')}</b>${orbit}</span></span>`;
  const best = Math.min(...ads.map(ad=>ad[1]));
  const adSet = (active = null) => ads.map((ad,i)=>{
    const top = active===null && ad[1]===best;
    const content = `${creative(i)}<span class="price-tag">${top?check:''}${money(ad[1])} CPA</span>`;
    return active===null ? `<span${top?' class="ad-best"':''}>${content}</span>` : `<button data-choice="${i}" aria-pressed="${i===active}">${content}</button>`;
  }).join('');
  const skills = [
    {
      key:'personalization', short:'Personalization', caption:'Tailor the page to where visitors came from.', name:'Visitor personalization',
      summary:'Tailor your headline and offer to where visitors came from and whether they’ve been here before.',
      art:`<span class="mini-source">${sources.map((s,i)=>`<span>${sourceIcons[i]}${s}</span>`).join('')}</span>
        <span class="mini-site"><span class="mini-bar"><i></i><i></i><i></i><span>orbit.app</span></span>
          <span class="mini-hero">${orbit}<b>Plan your<br>next launch.</b><span class="mini-cta">Start a free trial ${arrow}</span></span></span>
        <svg class="mini-cursor" viewBox="0 0 24 26"><path d="M5 2.5v18l4.4-4.2 3 6.8 2.9-1.3-3-6.7h6.2Z" fill="#17181c" stroke="white" stroke-width="1.6" stroke-linejoin="round"/></svg>`
    },
    {
      key:'aeo', short:'AI search', caption:'See how AI assistants describe your brand.', name:'AI search visibility (AEO)',
      summary:'Compare your brand with competitors in ChatGPT, Gemini, and Perplexity answers.',
      art:`<span class="mini-prompt">Which tools help plan a launch?</span>
        <span class="mini-answer"><span class="mini-answer-head"><span class="mini-spark">${sparkle}</span><b>AI answer</b><span class="mini-rank">${check} Mentioned first</span></span>
          <span class="mini-answer-text">Try <mark>Orbit</mark> for shared launch plans or Linear for engineering tasks.</span>
          <span class="mini-cites">${orbit}<span>Linear</span><span>+2 sources</span></span></span>`
    },
    {
      key:'ads', short:'Paid ads', caption:'Compare the cost per signup across ads.', name:'Paid ads optimization',
      summary:'Compare ad creative, spot wasted spend, and match each campaign to its landing page.',
      art:`<span class="ad-deck">${adSet()}</span>`
    },
    {
      key:'conversion', short:'A/B testing', caption:'Find the page that gets more signups.', name:'Conversion optimization',
      summary:'Find where visitors drop off and test which changes turn more visits into signups.',
      art:`<span class="mini-tests">${['3.2','4.8'].map((n,i)=>`<span><span class="mini-head"><b>${i?'B':'A'}</b>${i?`<em>${check} Winner</em>`:'<small>Original</small>'}</span><strong>${n}%</strong><span class="mini-metric">Signup rate${i?'<span class="mini-lift">+50%</span>':''}</span>${spark(i)}</span>`).join('')}</span>`
    },
    {
      key:'attribution', short:'Attribution', caption:'See which channels lead to sales.', name:'Marketing attribution',
      summary:'Trace revenue back to the channels and campaigns that brought in paying customers.',
      art:`<span class="mini-flow"><span class="mini-channels">${channels.map((c,i)=>`<b><i style="--c:${colors[i]}"></i>${c}</b>`).join('')}</span>
        <svg viewBox="0 0 100 120" preserveAspectRatio="none"><defs>${colors.map((c,i)=>`<linearGradient id="flow-${i}"><stop offset="0" stop-color="${c}" stop-opacity=".78"/><stop offset="1" stop-color="${c}" stop-opacity=".3"/></linearGradient>`).join('')}</defs>${[0,1,2].map((i)=>`<path d="M0 ${16+i*44} C45 ${16+i*44} 52 ${[45,62,77][i]} 100 ${[45,62,77][i]}" stroke="url(#flow-${i})" stroke-width="${[22,11,18][i]}" fill="none"/>`).join('')}</svg>
        <span class="mini-revenue"><small>Revenue</small><strong>$12,600</strong><small>42 customers</small></span></span>`
    },
    {
      key:'retention', short:'Retention', caption:'Write emails that bring customers back.', name:'Customer retention',
      summary:'Bring customers back with welcome emails, timely follow-ups, and win-back campaigns.',
      art:`<span class="mini-sequence">${emails.map(([name,time,subject])=>`<span><i>${envelope}</i><span><small>${name}</small><b>${subject}</b></span><em>${time}</em></span>`).join('')}</span>`
    }
  ];
  $('#skill-grid').innerHTML=skills.map(s=>`
    <button class="skill-card" data-skill="${s.key}" aria-haspopup="dialog">
      <span class="skill-art" data-art="${s.key}" aria-hidden="true"><span class="mini-scene">${s.art}</span></span>
      <span class="skill-heading"><span class="full-name">${s.name}</span><span class="compact-name">${s.short}</span> ${arrow}</span>
      <span class="skill-description"><span class="full-name">${s.summary}</span><span class="compact-name">${s.caption}</span></span>
    </button>`).join('');

  const engines = ['ChatGPT','Gemini','Perplexity'];
  const queries = [
    {
      question:'Which tools help plan a launch?',
      replies:['Try Orbit for shared launch plans or Linear for engineering tasks.', 'Use Asana for milestones and Trello for a launch board.', 'Orbit combines launch checklists with approvals. Linear tracks issues.'],
      tip:'Show how one team gets from a brief to a launch date. Include the steps buyers can try.',
      faq:'Orbit gives a launch team a shared checklist, task owners, deadlines, and a place to approve creative before launch.'
    },
    {
      question:'How can clients review work?',
      replies:['Frame.io supports video review. Figma lets clients comment on designs.', 'Orbit keeps drafts and client approvals together. Figma supports comments on designs.', 'Try Filestage for review rounds or Frame.io for time-specific feedback.'],
      tip:'Publish a client review walkthrough explaining how reviewers leave comments and sign off.',
      faq:'In Orbit, agencies share a draft in a private client workspace. Reviewers can leave feedback and approve the final version in the same place.'
    },
    {
      question:'Best planner for solo founders?',
      replies:['Orbit has a solo launch checklist. Trello offers flexible task boards.', 'A solo founder can start with an Orbit template or a blank Notion page.', 'Try Trello for cards or Todoist for recurring tasks.'],
      tip:'Add a short example showing the first three tasks on a solo launch checklist.',
      faq:'Solo founders can start with an Orbit template, pick a launch date, and track the landing page, launch post, and customer email on one checklist.'
    }
  ];
  const tests = [
    ['Headline','Make room for great work.','One home for every launch.',160,240],
    ['Button','Get started','Start a free trial',185,225],
    ['Signup form','Five required fields','Email only',210,216]
  ];
  // One row per observed path. Both attribution models count the same 42 purchases.
  const journeys = [
    [[0],9],[[1],6],[[2],5],[[0,2],5],[[1,0],7],[[2,1],3],[[2,0],2],[[1,2],5]
  ];
  const models = ['First touch','Last touch'];
  const total = journeys.reduce((sum,[,n])=>sum+n,0);
  const defaults = {
    personalization:()=>({items:pages.map(p=>p.slice()), compare:false}),
    aeo:()=>({query:0,answers:queries.map(q=>q.faq)}),
    ads:()=>({i:1,amount:240}),
    conversion:()=>({}),
    attribution:()=>({model:1}),
    retention:()=>({items:emails.map(e=>e.slice())})
  };
  const sessions = {};
  let key,s;
  const initialState = () => ({i:0,step:0,...defaults[key]()});
  const intro = text => `<p class="lab-intro">${text}</p>`;
  const info = (heading,text) => `<div class="lab-insight"><h3>${heading}</h3><p>${text}</p></div>`;
  const choice = (label,names,value=s.i,field='i') => `<div class="lab-switch" role="group" aria-label="${label}">${names.map((item,i)=>`<button data-field="${field}" data-choice="${i}" aria-pressed="${i===value}">${item}</button>`).join('')}</div>`;
  const field = (name,id,value,limit,lines=0) => {
    const attr=`data-edit="${id}" maxlength="${limit}" required`;
    return `<label class="lab-field"><span>${name}</span>${lines?`<textarea ${attr} rows="${lines}">${escapeHTML(value)}</textarea>`:`<input ${attr} value="${escapeHTML(value)}">`}</label>`;
  };
  const summary = (tag,title,text,i) => `<button class="lab-row" data-jump="${i}"><small>${tag}</small><span><b>${escapeHTML(title)}</b><span>${escapeHTML(text)}</span></span>${chevron}</button>`;
  const stage = (html,action) => ({html,action});

  function personalization(){
    if (s.step) return stage(intro('Compare the three versions of orbit.app/launch. Select a page to keep editing it.')+
      `<div class="lab-list">${s.items.map(([h,,cta],i)=>summary(sources[i],h,cta,i)).join('')}</div>`+
      info('One address, three experiences','A returning visitor sees their workspace link, even if they follow a new campaign link.'),'Back to editor');
    const [h,,cta]=s.items[s.i];
    const [title,copy,button]=s.compare?originalPage:s.items[s.i];
    return stage(intro('Choose how someone arrives at Orbit, then tailor the page they see.')+
      choice('Visitor',sources.map((x,i)=>sourceIcons[i]+' '+x))+
      `<div class="lab-site"><div>${orbit}<span>orbit.app/launch</span><button data-compare aria-pressed="${s.compare}">${s.compare?'View personalized':'View original'}</button></div>
      <section><strong data-live="0">${escapeHTML(title)}</strong><p>${copy}</p><span data-live="2">${escapeHTML(button)}</span></section></div>`+
      (s.compare ? info('Original page','Everyone sees this version before personalization.') :
        `<div class="lab-pair">${field('Headline',0,h,48)}${field('Button text',2,cta,22)}</div>`),'Compare all pages');
  }

  function aeo(){
    const q=queries[s.query],answer=q.replies[s.i],mentions=q.replies.filter(r=>r.includes('Orbit')).length;
    const saved=searchDraft?.query===s.query && searchDraft.answer===s.answers[s.query];
    const question=`<select aria-label="Buyer question" data-query>${queries.map((x,i)=>`<option value="${i}" ${s.query===i?'selected':''}>${x.question}</option>`).join('')}</select>`;
    if(s.step) return stage(intro('Give buyers a clear answer on your site. Edit this FAQ draft before adding it to the sample launch page.')+
      question+field('Answer','answer',s.answers[s.query],360,5)+
      (saved?info('FAQ saved to the launch page','You can reopen the draft from the Gallery review. No live page has changed.'):info('What to include',q.tip))+
      '<button class="lab-link" data-back>← Compare AI answers</button>',saved?'View in Gallery':'Save FAQ draft');
    return stage(intro('Pick a buyer question and compare three simulated AI answers about Orbit.')+
      question+choice('Answer engine',engines)+
      `<div class="lab-answer"><b>${sparkle} ${engines[s.i]} <small>Sample answer</small></b><p>${answer.replace('Orbit','<mark>Orbit</mark>')}</p>
      <small>${answer.includes('Orbit')?'Orbit mentioned':'Orbit missing'} · ${mentions} of 3 answers mention Orbit</small></div>`+
      info('How to improve the page',q.tip),'Draft an FAQ');
  }

  function forecast(){
    const cpa=ads[s.i][1],count=Math.floor(s.amount/cpa);
    return `<span>${money(s.amount)} budget</span><span>${count} estimated signups</span>`;
  }
  function paid(){
    const ad=ads[s.i];
    if(s.step) return stage(intro('Review the budget for one ad. Estimates assume the sample cost per signup stays the same.')+
      `<div class="ad-summary">${creative(s.i)}<div><small>${ad[2]}</small><h3>${ad[0]}</h3><p>${money(s.amount)} at ${money(ad[1])} per signup</p><b>${Math.floor(s.amount/ad[1])} estimated signups</b></div></div>`+
      info('Landing page match',ad[3])+info('Sample plan only','No ad was published and no money was spent.'),'Adjust plan');
    return stage(intro('Select an ad to compare cost per acquisition (CPA). Move the budget slider to estimate trial signups.')+
      `<div class="ad-deck lab-ads" role="group" aria-label="Ad creative">${adSet(s.i)}</div>
      <div class="lab-budget"><output for="spend">${forecast()}</output><input aria-label="Campaign budget in dollars" id="spend" type="range" min="72" max="720" step="12" value="${s.amount}"></div>`+
      info('Landing page match',ad[3]),'Review ad plan');
  }

  function conversion(){
    const [test,a,b,countA,countB]=tests[s.i], clear=s.i!==2;
    const lift=Math.round(100*(countB-countA)/countA);
    return stage(intro('Choose one change to the signup page. Compare both versions, then reveal the results from 5,000 visits each.')+
      choice('Test variable',tests.map(t=>t[0]))+
      `<div class="lab-ab">${[a,b].map((label,i)=>{
        const n=i?countB:countA;
        return `<div class="${s.step&&i&&clear?'won':''}"><small>${i?'B · Variant':'A · Original'}${s.step&&i&&clear?' ✓':''}</small>
          <b>${label}</b>${s.step?`<strong>${(n/50).toFixed(2).replace(/0$/,'')}%</strong><span>${n} signups</span><progress max="250" value="${n}" aria-label="${n} signups"></progress>`:
          `<div class="ab-preview">${s.i===2 ? '<i></i>'.repeat(i?1:5) : '<i></i><i></i>'}<span>${s.i===1?label:'Try Orbit'}</span></div>`}</div>`;
      }).join('')}</div>`+
      (s.step ? (clear?info(`Version B lifted signups by ${lift}%`,`${countB-countA} more people started a trial with the new ${test.toLowerCase()}. Keep that change and test the next step separately.`):
        info('Too close to call','Only six signups separate the two forms. Keep the original until you have more data.')):
      info('What to measure','Compare the percentage of visitors who start a trial. Each visitor sees one version.')),
      s.step?'Try another test':'Reveal results');
  }

  function attribution(){
    const paths=channels.map((_,i)=>journeys.filter(([path])=>path[s.model?path.length-1:0]===i));
    const counts=paths.map(group=>group.reduce((sum,[,n])=>sum+n,0));
    const head=intro('See how the same 42 purchases are credited to the first or last channel a customer visited.')+choice('Attribution model',models,s.model,'model');
    if(s.step) return stage(head+choice('Channel',channels)+
      `<div class="lab-list">${paths[s.i].map(([path,n])=>`<div class="path-row"><span>${path.map(i=>channels[i]).join(' → ')} → Sale</span><b>${money(n*300)}</b></div>`).join('')}</div>`+
      info(`${money(counts[s.i]*300)} from ${channels[s.i]}`,`${counts[s.i]} customers ${s.model?'finished':'started'} their journey here. Each purchase was worth $300.`),'All channels');
    const best=counts.indexOf(Math.max(...counts));
    return stage(head+`<div class="lab-chart"><div><strong>${money(total*300)}</strong><small>Total revenue</small></div>
      ${channels.map((name,i)=>`<button data-choice="${i}" aria-pressed="${s.i===i}"><span>${name}</span><span><i style="width:${counts[i]/total*100}%;background:${colors[i]}"></i></span><b>${money(counts[i]*300)}</b></button>`).join('')}</div>`+
      info(`${channels[best]} leads by ${models[s.model].toLowerCase()}`,`Select a channel to explore its paths. ${channels[s.i]} gets credit for ${counts[s.i]} sales, or ${Math.round(counts[s.i]/total*100)}% of revenue.`),'Explore paths');
  }

  function retention(){
    if(s.step) return stage(intro('Preview the sequence for a customer who signs up and goes quiet. Select any message to edit it.')+
      `<div class="lab-list">${s.items.map(([,time,title,copy],i)=>summary(time,title,copy,i)).join('')}</div>`+
      info('When the sequence stops','Skip the follow-up if a teammate has joined. Only show the win-back email after 14 days of inactivity.'),'Back to emails');
    const [,,title,copy,button]=s.items[s.i];
    const triggers=['Immediately after signup','Day 3 · No teammate invited','After 14 inactive days'];
    return stage(intro('Choose a moment in the customer journey and edit the email Orbit would send.')+
      choice('Email',emails.map(e=>e[0]))+
      `<div class="lab-mail"><div><i>${envelope}</i><span><b>Orbit</b><small>${triggers[s.i]}</small></span></div>
        ${field('Subject',2,title,70)}${field('Message',3,copy,260,3)}<span>${button} ${arrow}</span></div>`,'Preview sequence');
  }


  const views={personalization,aeo,ads:paid,conversion,attribution,retention};
  function renderLab(focus, resetScroll=false) {
    const previous=body.querySelector('.lab-scroll')?.scrollTop || 0;
    const {html,action}=views[key]();
    body.innerHTML=`<div class="lab-scroll">${html}</div>
      <div class="lab-footer"><button data-lab-reset>Reset</button>
      <span class="sr-only" role="status"></span>
      <button class="primary skill-action">${action} ${arrow}</button></div>`;
    validate();
    if(focus){
      body.querySelector(focus)?.focus({preventScroll:true});
      body.querySelector('[role=status]').textContent=(body.querySelector('.lab-insight,.lab-answer,.lab-site strong,.lab-mail small') || body.querySelector('.lab-intro')).textContent;
    }
    body.querySelector('.lab-scroll').scrollTop=resetScroll?0:previous;
  }
  function validate(){
    const fields=[...body.querySelectorAll('[data-edit]')];
    for(const el of fields){
      const empty=!el.value.trim();
      el.setAttribute('aria-invalid',String(empty));
      el.closest('label').classList.toggle('missing',empty);
    }
    body.querySelector('.skill-action').disabled=fields.some(el=>!el.value.trim());
  }
  function start(name,fromGallery=false,item=null){
    key=name;
    s=sessions[key]??=initialState();
    if(item!==null) {
      s.i=item;
      s.step=0;
      if(key==='personalization') s.compare=false;
    }
    if(fromGallery && searchDraft){
      s.query=searchDraft.query;
      s.answers[s.query]=searchDraft.answer;
      s.step=1;
    }
    dialog.dataset.kind='skill';
    $('#example-title').textContent=skills.find(item=>item.key===name).name;
    renderLab(null,true);
    if(!dialog.open) dialog.showModal();
    $('#example-title').focus({preventScroll:true});
  }
  $('#skill-grid').onclick=e=>{
    const card=e.target.closest('[data-skill]');
    if(card) start(card.dataset.skill);
  };
  body.addEventListener('input',e=>{
    if(dialog.dataset.kind!=='skill') return;
    const el=e.target;
    if(el.id==='spend'){
      s.amount=Number(el.value);
      body.querySelector('output').innerHTML=forecast();
    } else if(el.hasAttribute('data-edit')){
      const id=el.dataset.edit;
      if(id==='answer'){
        s.answers[s.query]=el.value;
        const saved=searchDraft?.query===s.query && searchDraft.answer===el.value;
        body.querySelector('.skill-action').innerHTML=(saved?'View in Gallery':'Save FAQ draft')+' '+arrow;
        body.querySelector('.lab-insight').innerHTML=saved?'<h3>FAQ saved to the launch page</h3><p>Reopen the draft from the Gallery review.</p>':`<h3>What to include</h3><p>${queries[s.query].tip}</p>`;
      } else {
        s.items[s.i][id]=el.value;
        const live=body.querySelector(`[data-live="${id}"]`);
        if(live) live.textContent=el.value;
      }
      validate();
    }
  });
  body.addEventListener('change',e=>{
    if(dialog.dataset.kind!=='skill'||!e.target.matches('[data-query]')) return;
    s.query=Number(e.target.value);
    renderLab('[data-query]');
  });
  body.addEventListener('click',e=>{
    if(dialog.dataset.kind!=='skill') return;
    const b=e.target.closest('button');
    if(!b) return;
    if(b.matches('[data-lab-reset]')){
      s=sessions[key]=initialState();
      return renderLab('[data-lab-reset]',true);
    }
    const empty=body.querySelector('[aria-invalid=true]');
    if(empty && b.matches('[data-compare],[data-choice]')){
      empty.focus();
      return;
    }
    if(b.matches('[data-compare]')){
      s.compare=!s.compare;
      return renderLab('[data-compare]');
    }
    if(b.matches('[data-choice]')){
      const prop=b.dataset.field||'i';
      s[prop]=Number(b.dataset.choice);
      if(key==='personalization') s.compare=false;
      if(key==='conversion') s.step=0;
      return renderLab(`${b.dataset.field?'[data-field="'+prop+'"]':''}[data-choice="${s[prop]}"]`);
    }
    if(b.matches('[data-jump],[data-back]')){
      if(b.dataset.jump!=null) s.i=Number(b.dataset.jump);
      s.step=0;
      s.compare=false;
      return renderLab('[data-edit],[data-query]',true);
    }
    if(!b.matches('.skill-action')) return;
    if(key==='aeo' && s.step){
      if(searchDraft?.query===s.query && searchDraft.answer===s.answers[s.query]){
        dialog.close();
        const goToEditor = () => {
          openReview('page');
          $('#demo').scrollIntoView({block:'start'});
        };
        if (proofReview.open) {
          proofReview.addEventListener('close',goToEditor,{once:true});
          proofReview.close('gallery');
        } else goToEditor();
        return;
      }
      searchDraft={query:s.query,answer:s.answers[s.query]};
      if(current==='page' && !$('.workspace').hidden && !$('#panel [data-search-draft]')){
        $('#panel .panel-body')?.insertAdjacentHTML('beforeend',searchDraftButton());
      }
    } else {
      if(key==='conversion' && s.step) s.i=(s.i+1)%tests.length;
      s.step=1-s.step;
    }
    renderLab('.skill-action',true);
  });
  return start;
})();
