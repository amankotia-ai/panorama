// Local recipient views. Keep the review draft separate from actions taken as a reader.
const previews = (() => {
  const paths = {
    expand:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',
    back:'M20 12H4m7-7-7 7 7 7', down:'m6 9 6 6 6-6',
    cross:'m6 6 12 12M6 18 18 6', arrow:'M4 12h16m-7-7 7 7-7 7',
    globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM3 12h18m-9-9a14 14 0 0 0 0 18 14 14 0 0 0 0-18Z',
    star:'m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1Z',
    like:'M7 21H3V10h4Zm0-10 5-6 1-3c2 0 3 1.5 2 5L14 9h5c2 0 2.5 1.5 2 3l-2 7q-.5 2-3 2H7',
    comment:'M21 11a9 8 0 1 0-5.2 7.3L21 21l-1.5-5.6Q21 13.5 21 11ZM8 9h8m-8 4h5',
    repost:'m2 8 4-4 4 4M6 5v10c0 2 1 3 3 3h3m10-2-4 4-4-4m4 3V9c0-2-1-3-3-3h-3',
    send:'m2 10 20-8-8 20-3-9-9-3Zm9 3L22 2', plus:'M5 12h14M12 5v14',
    tick:'m5 12 4 4 10-10', lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
    calendar:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4'
  };
  const icon = name => `<svg class="pv-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  const tool = (action,label,symbol) => `<button class="pv-tool" data-pv="${action}" aria-label="${label}" title="${label}">${icon(symbol)}</button>`;
  const mark = () => `<span class="pv-avatar">${orbit.slice(orbit.indexOf('<svg'), orbit.indexOf('</svg>')+6)}</span>`;
  const clean = text => escapeHTML(String(text));
  const expand = () => tool('expand','Enlarge preview','expand');
  const tasks = [
    ['Write the launch brief','Approve the landing page','Schedule the launch post'],
    ['Send the first concept','Collect client feedback','Approve final artwork'],
    ['Pick a launch date','Publish the landing page','Email the first customers']
  ];
  const plans = ['Product launch','Client review','Solo launch'];
  const audienceTitles = ['One plan for the whole team.', 'Keep client feedback together.', 'A checklist you can finish alone.'];
  const reader = {star:false, follow:false, like:false, comments:[], saved:true, name:'', done:[true,false,false], project:0};
  const roots = new WeakMap();
  const scope = el => roots.get(el);
  const expandButton = el => el.id === 'large-preview' ? '' : expand();
  const headline = values => clean(values[0]) || 'Untitled draft';
  const url = label => `<span class="pv-url">${icon('lock')}${label}</span>`;
  function taskRows(names, interactive=false) {
    return names.map((name,i) => `<${interactive?'button':'div'} class="task-row" ${interactive?`data-pv="task" data-i="${i}" aria-pressed="${reader.done[i]}"`:''}>
      <span class="task-check">${i===0 || interactive ? icon('tick'):''}</span><span>${clean(name)}</span>
      <span class="initials">${['SK','JM','AL'][i]}</span><span>${['Today','Tue','Fri'][i]}</span>
    </${interactive?'button':'div'}>`).join('');
  }
  function webpage(el,s) {
    const v=s.before ? originalPage : s.values;
    const option=s.before ? 0 : (s.audience ?? drafts.page.option);
    const compare = !s.linked && el.id!=='stage' && (s.audience!=null || drafts.page.stage==='review');
    const back = s.linked ? tool('return','Back to LinkedIn post','back') : '<i class="pv-lights"></i>';
    const toolbar = `<div class="pv-chrome">${compare?`<div class="compare" role="group" aria-label="Compare page versions">
        <button aria-pressed="${s.before}" data-version="current" data-pv="version">Current</button>
        <button aria-pressed="${!s.before}" data-version="draft" data-pv="version">Draft</button></div>`:back}
        ${el.id==='audience-preview'?'':url('orbit.app/launch')}${expandButton(el)}</div>`;
    // Show an excerpt in the walkthrough. Expanding it opens the full interactive site.
    if (el.id==='audience-preview') return `${toolbar}
      <div class="page-copy" tabindex="0" aria-label="Landing page copy">
        <h3>${headline(v)}</h3><p>${clean(v[1])}</p>
      </div>`;
    return `<div class="pv-site">${toolbar}
      <div class="site-scroll" tabindex="0" aria-label="Orbit website">
        <div class="page-art ${s.before?'before-art':'launch-art'}">
          <div class="orbit-nav">${orbit}<button data-pv="product">Product</button><button data-pv="templates">Templates</button><button data-pv="pricing">Pricing</button><button data-pv="app">Open app ↗</button></div>
          <div class="page-copy"><h3 data-long="${v[0].length>31}">${headline(v)}</h3><p>${clean(v[1])}</p>
            <button data-pv="trial" class="orbit-cta">${clean(v[2])} ${icon('arrow')}</button></div>
          ${s.before?$('#dashboard').innerHTML:''}
        </div>
        <div class="pv-product" data-region="product">
          <div><small>HOW ORBIT WORKS</small><h4>${audienceTitles[option]}</h4>
            <p>${['Give every task an owner and a due date. See what’s ready for review before launch day.', 'Share a single review link. See who signed off and which changes are still open.', 'Start with the essentials. Check off each step as you go, from a date to your first customer.'][option]}</p>
            <button class="pv-link" data-pv="templates">Browse templates ${icon('arrow')}</button></div>
          <div class="mini-board"><strong>${plans[option]}</strong><span>1 of 3 done</span>${taskRows(tasks[option])}</div>
        </div>
        <div data-region="templates" class="pv-templates"><small>START WITH A TEMPLATE</small><h4>What are you working on?</h4>
          <div>${plans.map((name,i)=>`<button data-pv="template" data-i="${i}"><b>${name} ${icon('arrow')}</b><span>${tasks[i][0]}</span><span>${tasks[i][1]}</span><span>${tasks[i][2]}</span></button>`).join('')}</div>
        </div>
        <div data-region="pricing" class="pv-pricing"><small>PRICING</small><h4>Start free. Invite your team later.</h4>
          <div><p><b>Personal · Free</b>One project for your next launch.</p><button data-pv="trial">Start free ${icon('arrow')}</button></div>
          <div><p><b>Team · $12 per person / month</b>Unlimited projects and shared approvals.</p><button data-pv="team">Try Team ${icon('arrow')}</button></div>
        </div>
        <div class="pv-end">${orbit}<button data-pv="top">Back to top ↑</button></div>
      </div>
    </div>`;
  }
  function poster(option,title) {
    const labels = [['Launch brief','Creative review','Go live'],['Plan together','Review the work','Ship on time'],['One brief','One owner','One deadline']][option];
    return `<span class="li-poster" data-angle="${option}">
          <span class="li-brand">${orbit}</span>
          <span class="poster-title" data-live="0" data-long="${title.length>31}">${clean(title) || 'Untitled draft'}</span>
          <span class="poster-board">${labels.map((label,i)=>`<span><i>${i===0?icon('tick'):''}</i>${label}<b class="initials">${['SK','JM','AL'][i]}</b></span>`).join('')}</span>
        </span>`;
  }
  function linkedin(el,s) {
    const [title,body] = s.values;
    return `<div class="pv-social">
      <div class="li-author">${mark()}<div><b>Orbit</b><span>2,418 followers</span><span>Just now · ${icon('globe')}</span></div>
        <button class="li-follow" data-pv="follow" aria-pressed="${reader.follow}">${icon(reader.follow?'tick':'plus')}${reader.follow?'Following':'Follow'}</button>${expandButton(el)}</div>
      <p class="li-copy">${clean(body)} <button data-pv="visit">orbit.app/launch</button></p>
      <button class="li-card" data-pv="visit" aria-label="Open Orbit’s launch page preview">
        ${poster(drafts.post.option,title)}
        <span class="li-link"><b>${clean(saved('page')[0])}</b><span>orbit.app</span></span>
      </button>
      <div class="li-actions">${[['like',reader.like?'Liked':'Like'],['comment','Comment'],['repost','Repost'],['send','Send']].map(([id,text])=>`<button data-pv="${id}" ${id==='like'?`aria-pressed="${reader.like}"`:''}>${icon(id)}<span>${text}</span></button>`).join('')}</div>
      <button class="quick-comment" data-pv="compose"><span class="initials">SK</span><span>Add a comment…</span></button>
      <div class="li-thread" hidden></div>
    </div>`;
  }
  function mail(el,s) {
    const [,message,cta]=s.values;
    const [greeting,hint,signoff] = [
      ['Welcome to Orbit, Sam!', 'Start with one task. Give it an owner and a due date so everyone knows what happens next.', 'What are you launching? Reply and tell us.'],
      ['Bring your team along, Sam.', 'Your teammate will see the brief and can leave feedback before you publish.', 'Need help setting up permissions? Just reply.'],
      ['Your first launch is mapped out.', 'The template includes a brief, a review deadline, and a launch day checklist.', 'You can change every task in the template.']
    ][drafts.email.option];
    return `<div class="pv-mail">
      <div class="mail-head">
        <div class="mail-subject"><h3>${headline(s.values)}</h3><span>Inbox</span>${expandButton(el)}</div>
        <div class="mail-from">${mark()}<div><strong>Orbit</strong> <span>&lt;hello@orbit.app&gt;</span>
          <button data-pv="address" aria-expanded="false">to me ${icon('down')}</button></div><time>Just now</time>
          <button class="pv-tool" data-pv="star" title="Star message" aria-label="Star message" aria-pressed="${reader.star}">${icon('star')}</button></div>
        <div class="mail-details" hidden>From <b>Orbit &lt;hello@orbit.app&gt;</b><br>To <b>Sam &lt;sam@example.com&gt;</b><br>Subject <b>${headline(s.values)}</b></div>
      </div>
      <div class="message-paper">
        <div class="mail-banner">${orbit}</div>
        <div class="mail-letter"><h4>${greeting}</h4><p>${clean(message)}</p>
          <button class="mail-cta" data-pv="onboard">${clean(cta)} ${icon('arrow')}</button>
          <div class="mail-tip"><b>${['Your first project','A quick tip','Inside the template'][drafts.email.option]}</b><p>${hint}</p></div>
          <p>${signoff}</p><p>See you in Orbit,<br><b>The Orbit team</b></p>
        </div>
        <div class="mail-bottom">You received this email because you started an Orbit trial.<br><button data-pv="prefs">Manage email preferences</button></div>
      </div>
    </div>`;
  }
  function draw(el) {
    const s=scope(el);
    el.dataset.flow=s.linked?'page':s.key;
    el.innerHTML=({page:webpage,email:mail,post:linkedin})[el.dataset.flow](el,s);
    if(el.id==='large-preview') $('#viewer-title').textContent=flows[el.dataset.flow].name;
  }
  function render(el,key,values,before,audience) {
    // Patch visible copy during typing so browser, feed, and inbox scroll positions survive.
    const last=scope(el);
    if(el.id==='canvas' && last?.key===key && values===drafts[key].pending && !last.linked && !last.before) {
      const [heading,text]={
        page:['.page-copy h3','.page-copy p'],post:['.poster-title','.li-copy'],email:['.mail-subject h3','.mail-letter p']
      }[key];
      const titleNode=el.querySelector(heading), message=el.querySelector(text);
      if(titleNode && message) {
        last.values=values;
        titleNode.textContent=values[0]||'Untitled draft';
        titleNode.dataset.long=String(values[0].length>31);
        if(key==='post') message.firstChild.textContent=values[1]+' ';
        else message.textContent=values[1];
        if(key==='email') el.querySelector('.mail-details b:last-child').textContent=titleNode.textContent;
        return;
      }
    }
    roots.set(el,{key,values,before,audience,linked:false});
    draw(el);
  }
  function moveFocus(el, selector) {
    const target = el.querySelector(selector);
    if (!target) return;
    if (!target.matches('input,button,textarea')) target.tabIndex=-1;
    target.focus({preventScroll:true});
  }
  function subview(el,title,html,back='Back to preview') {
    el.innerHTML=`<div class="pv-subview"><div class="pv-subbar"><button data-pv="back">${icon('back')} ${back}</button><span>Orbit demo</span></div>
      <div class="pv-screen"><h3>${title}</h3>${html}</div></div>`;
    moveFocus(el,'.pv-screen h3');
  }
  function setupProject(el,type,i=0) {
    const team = type==='invite', template = type==='template';
    const title=team?'Invite a teammate':template?'Use a project template':type==='trial'?'Start your Orbit trial':'Create your first project';
    const next=team?'Preview invitation':template?'Use this template':'Create project';
    subview(el,title,`<form data-form="setup" data-i="${i}" data-mode="${type}">
      <p>${team?'Choose a sample teammate to review your launch brief. No invitation will be sent.':template?'Start with three tasks you can change in your workspace.':'Name your first launch to try Orbit with sample tasks. No account is created.'}</p>
      ${team?`<label>Teammate<select name="person"><option>Jamie Chen</option><option>Alex Lee</option></select></label>`:
        `<label>Project name<input name="project" value="${plans[i]}" maxlength="50" required></label>`}
      ${template?`<div class="mini-board">${taskRows(tasks[i])}</div>`:''}
      <button class="pv-primary">${next} ${icon('arrow')}</button></form>`);
  }
  function project(el) {
    const s=scope(el);
    subview(el, clean(reader.name||plans[reader.project]),`<p>${reader.name?'Your sample project is ready.':'Your Orbit workspace.'} Select a task to update its status.</p>
      <div class="mini-board"><strong>Launch checklist</strong><span data-progress>${reader.done.filter(Boolean).length} of 3 done</span>
        ${taskRows(tasks[reader.project],true)}</div><button class="pv-primary" data-pv="back">Return to ${s.linked?'launch page':flows[s.key].name.toLowerCase()}</button>`);
  }
  function thread(el) {
    const area=el.querySelector('.li-thread');
    el.querySelector('.quick-comment').hidden=true;
    area.hidden=false;
    area.innerHTML=`${reader.comments.map(c=>`<p><b>Sam · You</b>${clean(c)}</p>`).join('')}<form data-form="comment">
      <input name="comment" aria-label="Add a sample comment" placeholder="Add a sample comment…" maxlength="180" required><button class="pv-primary">Add</button></form><small>Only visible in this demo.</small>`;
    area.closest('.pv-social').scrollTop=area.closest('.pv-social').scrollHeight;
    moveFocus(el,'[name="comment"]');
  }
  function submit(el,e) {
    const f=e.target, kind=f.dataset.form;
    if(!kind) return;
    e.preventDefault();
    const data=new FormData(f);
    if(kind==='comment') {
      const comment=data.get('comment').trim();
      if(comment) reader.comments.push(comment);
      thread(el);
    } else if(kind==='setup') {
      if(f.dataset.mode==='invite') {
        subview(el,'Invitation preview',`<p>To ${clean(data.get('person'))}</p><div class="preview-note"><b>Sam invited you to Orbit</b><p>Our launch brief is ready. Join the project to review the first draft and leave a comment.</p></div><p>Demo only. No invitation was sent.</p><button class="pv-primary" data-pv="back">Return to email</button>`);
      } else {
        reader.project=Number(f.dataset.i);
        reader.name=data.get('project').trim()||plans[reader.project];
        reader.done=[false,false,false];
        project(el);
      }
    } else if(kind==='prefs') {
      reader.saved=data.has('updates');
      subview(el,'Preferences updated','<p>Your choice applies only to this preview.</p><button class="pv-primary" data-pv="back">Return to email</button>');
    }
  }
  function act(el,button) {
    const a=button.dataset.pv, s=scope(el);
    if(a==='expand') {
      const large=$('#large-preview');
      roots.set(large,{...s});
      draw(large);
      $('#viewer').showModal();
    } else if(a==='version') {
      s.before=button.dataset.version==='current';
      draw(el);
      moveFocus(el,'.compare [aria-pressed=true]');
      announce((s.before?'Current page. ':'Draft. ')+el.querySelector('.page-copy h3').textContent);
    } else if(['product','templates','pricing','top'].includes(a)) {
      const page=el.querySelector('.site-scroll');
      const region=a==='top'?page.querySelector('.page-art'):page.querySelector('[data-region='+a+']');
      page.scrollTop+=region.getBoundingClientRect().top-page.getBoundingClientRect().top;
      moveFocus(el,a==='top'?'.orbit-nav button':'[data-region='+a+'] h4');
    } else if(a==='visit') {
      s.linked=true;s.values=saved('page');s.before=false;
      draw(el);moveFocus(el,'[data-pv=return]');
    } else if(a==='return' || a==='back') {
      if(a==='return') { s.linked=false;s.values=copyFor(el,s.key); }
      draw(el);moveFocus(el,a==='return'?'.li-card':'button');
    } else if(a==='onboard') {
      setupProject(el,['project','invite','template'][drafts.email.option]);
    } else if(a==='app') project(el);
    else if(a==='template') setupProject(el,'template',Number(button.dataset.i));
    else if(a==='trial'||a==='team') setupProject(el,'trial',a==='team'||s.before?0:(s.audience ?? drafts.page.option));
    else if(a==='task') {
      const idx=Number(button.dataset.i);
      reader.done[idx]=!reader.done[idx];
      button.setAttribute('aria-pressed',reader.done[idx]);
      el.querySelector('[data-progress]').textContent=reader.done.filter(Boolean).length+' of 3 done';
    } else if(a==='star'||a==='follow'||a==='like') {
      reader[a]=!reader[a];
      for (const control of all('[data-pv="'+a+'"]')) {
        control.setAttribute('aria-pressed',reader[a]);
        if(a==='follow') control.innerHTML=icon(reader.follow?'tick':'plus')+(reader.follow?'Following':'Follow');
        if(a==='like') control.querySelector('span').textContent=reader.like?'Liked':'Like';
      }
    } else if(a==='address') {
      const details=el.querySelector('.mail-details');
      details.hidden=!details.hidden;
      button.setAttribute('aria-expanded',!details.hidden);
    } else if(a==='prefs') {
      subview(el,'Email preferences',`<form data-form="prefs"><p>Choose what Orbit sends to Sam in this demo.</p>
        <label class="pref-check"><input type="checkbox" name="updates" ${reader.saved?'checked':''}> Product tips and launch checklists</label><button class="pv-primary">Save preferences</button></form>`);
    } else if(a==='comment'||a==='compose') thread(el);
    else if(a==='send'||a==='repost') {
      subview(el,a==='send'?'Message preview':'Repost preview',`<p>${a==='send'?'To Jamie Chen':'Sam · Shared with your network'}</p>
        <div class="preview-note"><b>Orbit</b><p>${clean(s.values[1])}</p><button class="pv-link" data-pv="visit">orbit.app/launch ${icon('arrow')}</button></div>
        <p>This is a preview. Nothing is sent or shared.</p><button class="pv-primary" data-pv="back">Return to post</button>`, 'Back to post');
    }
  }
  function copyFor(el,key) { return el.id==='stage'?saved(key):drafts[key].pending||saved(key); }
  function connect() {
    for(const el of [$('#canvas'),$('#stage'),$('#large-preview'),$('#audience-preview')]) {
      el.addEventListener('click', e=>{
        const button=e.target.closest('button[data-pv]');
        if(button) act(el,button);
        else if(el.id==='stage'&&!e.target.closest('form,button,.pv-subview,.li-thread')&&!window.getSelection().toString()) openReview(current);
      });
      el.addEventListener('submit',e=>submit(el,e));
    }
    $('#viewer').addEventListener('close',()=>{
      const large=$('#large-preview');
      if(!$('#viewer').open) large.replaceChildren();
    });
  }
  return {render,connect,icon,poster};
})();
