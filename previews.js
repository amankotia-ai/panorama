// Local recipient views. Keep the review draft separate from actions taken as a reader.
const previews = (() => {
  const paths = {
    expand:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',
    back:'M20 12H4m7-7-7 7 7 7', down:'m6 9 6 6 6-6',
    cross:'m6 6 12 12M6 18 18 6', arrow:'M4 12h16m-7-7 7 7-7 7',
    star:'m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1Z',
    like:'M12 21C10 19 2 14 2 8.5a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3C22 14 14 19 12 21Z',
    reply:'M12 3C6 3 2 6.5 2 11.5 2 16 5.5 19 10 19v3c7-3 12-6 12-11C22 6.5 18 3 12 3Z',
    repost:'m2 8 4-4 4 4M6 5v11a3 3 0 0 0 3 3h4m9-3-4 4-4-4m4 3V8a3 3 0 0 0-3-3h-4',
    bookmark:'M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-5-7 5Z',
    stats:'M4 20V9m5 11V3m6 17V7m5 13v-7',
    share:'M12 16V3m-5 5 5-5 5 5M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5',
    tick:'m5 12 4 4 10-10', lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
    calendar:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4'
  };
  const icon = name => `<svg class="pv-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  const tool = (action,label,symbol) => `<button type="button" class="pv-tool" data-pv="${action}" aria-label="${label}" title="${label}">${icon(symbol)}</button>`;
  const mark = () => `<span class="pv-avatar">${orbit.slice(orbit.indexOf('<svg'), orbit.indexOf('</svg>')+6)}</span>`;
  const clean = text => escapeHTML(String(text));
  const expand = () => tool('expand','Enlarge preview','expand');
  const tasks = [
    ['Write the launch brief','Approve the landing page','Schedule the launch post'],
    ['Send the first concept','Collect client feedback','Approve final artwork'],
    ['Pick a launch date','Publish the landing page','Email the first customers']
  ];
  const plans = ['Product launch','Client review','Solo launch'];
  const reader = {star:false, follow:false, like:false, repost:false, bookmark:false, replies:[], saved:true, name:'', done:[true,false,false], project:0};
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
  // Orbit is rendered at several independent widths, from a Gallery tile to a full browser.
  const orbitWordmark = `<span class="orbit"><svg viewBox="0 0 32 32" aria-hidden="true">
    <circle cx="16" cy="16" r="11.3" stroke-width="3.2"/><ellipse cx="16" cy="16" rx="17" ry="5.6" transform="rotate(-40 16 16)" stroke-width="2.3"/></svg>Orbit</span>`;
  const customerMarks = [
    ['Fjord', '<path d="M1 23 12 2h6L7 23Zm9 0L20 4l4 8-6 11Z"/>'],
    ['Morrow', '<path d="M1 12a11 11 0 0 1 22 0H1Zm0 2h22v2H1zm2 4h18v2H3zm4 4h10v1H7z"/>'],
    ['Forma', '<path d="m12 1 12 6-12 6L0 7zm0 14 10-5 2 1-12 6-12-6 2-1zm0 4 10-5 2 1-12 6-12-6 2-1z"/>'],
    ['Tandem', '<path fill-rule="evenodd" d="M0 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0Zm4 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0Zm6 0a7 7 0 1 0 14 0 7 7 0 1 0-14 0Zm4 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0Z"/>'],
    ['Alto', Array.from({length:8},(_,i)=>`<rect x="10.4" y="0" width="3.2" height="10" rx="1.6" transform="rotate(${i*45} 12 12)"/>`).join('')]
  ];
  const customers = `<div class="or-customers"><span>Teams using Orbit</span><div>${customerMarks.map(([name,mark])=>`<span><svg aria-hidden="true" viewBox="0 0 24 24">${mark}</svg>${name}</span>`).join('')}</div></div>`;
  const highlights = ['every launch.', 'in one place.', 'minus the chaos.'];
  function titleSize(text) {
    return text.length>31?'long':text.length>26?'medium':'short';
  }
  function pageHeadline(text) {
    const value=text.trim()||'Untitled draft';
    const tail=highlights.find(end=>value.endsWith(end));
    return tail ? clean(value.slice(0,-tail.length))+`<em>${tail}</em>` : clean(value);
  }
  const walkthrough=[
    ['Plan','A clear owner for every task.','Give each task a deadline and a teammate. Check off a task to see your plan take shape.'],
    ['Review','Feedback beside the work.','Keep the latest draft and the decision together. Approve the artwork when it’s ready.'],
    ['Launch','See what’s ready to go.','Catch anything still waiting on a reviewer before you share your launch.']
  ];
  const templateIntros=['Bring the brief, launch page, and announcement together.', 'Collect feedback and get the final sign-off in one place.', 'Go from a launch date to your first customer email.'];
  function tourPanel(s,option) {
    const finished=s.checks.filter(Boolean).length;
    const review=s.approved?'Approved':'In review';
    const views=[
      `<div class="or-progress"><strong>${plans[option]}</strong><span>${finished} of 3 done</span></div>
       <progress aria-label="Tasks completed" value="${finished}" max="3"></progress>
       ${tasks[option].map((task,i)=>`<button class="task-row" data-pv="check-demo" data-i="${i}" aria-pressed="${s.checks[i]}">
         <span class="task-check">${icon('tick')}</span><span>${task}</span><b class="initials">${['SK','JM','AL'][i]}</b><span>${['Today','Tue','Fri'][i]}</span></button>`).join('')}`,
      `<div class="or-progress"><strong>Launch artwork</strong><span>${review}</span></div>
       <div class="or-review-art" role="img" aria-label="Orbit’s campaign artwork"></div>
       <div class="or-feedback"><span>Sam · Final crop is in.</span><button data-pv="signoff" aria-pressed="${s.approved}">${s.approved?'Reopen':'Approve'}</button></div>`,
      `<div class="or-progress"><strong>Launch readiness</strong><span>${finished===3&&s.approved?'All set':'In progress'}</span></div>
       <button class="or-readiness" data-pv="walk" data-i="0">Project tasks <b>${finished} of 3 ${icon('arrow')}</b></button>
       <button class="or-readiness" data-pv="walk" data-i="1">Launch artwork <b>${review} ${icon('arrow')}</b></button>
       <button class="or-readiness" data-pv="template" data-i="${option}">Start your own plan <b>Use template ${icon('arrow')}</b></button>`
    ];
    return `<div class="or-tour-text"><h4>${walkthrough[s.step][1]}</h4><p>${walkthrough[s.step][2]}</p>
      <button class="pv-link" data-pv="templates">Browse templates ${icon('arrow')}</button></div>
      <div class="or-tour-canvas"><div class="or-sheet">${views[s.step]}</div></div>`;
  }
  function orbitPage(s,option,v){
    return `<div class="page-art ${s.before?'before-art':'launch-art'}">
        <div class="orbit-nav">${orbitWordmark}
          <button data-pv="product">Product</button><button data-pv="templates">Templates</button><button data-pv="pricing">Pricing</button>
          <button data-pv="app">Open app ${icon('arrow')}</button>
        </div>
        <div class="page-copy"><h3 data-size="${titleSize(v[0])}">${s.before?headline(v):pageHeadline(v[0])}</h3>
          <p>${clean(v[1])}</p><div class="or-actions">
          <button data-pv="trial" class="orbit-cta">${clean(v[2])} ${icon('arrow')}</button>
          ${s.before?'':`<button class="or-tour-link" data-pv="product">How it works ${icon('down')}</button>`}</div>
        </div>
        ${s.before?$('#dashboard').innerHTML:''}
      </div>
      ${customers}
      <div class="pv-product" data-region="product">
        <div class="or-steps" role="group" aria-label="Product tour">
          ${walkthrough.map(([name],i)=>`<button data-pv="walk" data-i="${i}" aria-pressed="${s.step===i}">${name}</button>`).join('')}
        </div>
        <div class="or-tour-panel">${tourPanel(s,option)}</div>
      </div>
      <div data-region="templates" class="pv-templates">
        <h4>Start with a <em>template.</em></h4>
        <div>${plans.map((name,i)=>`<button data-pv="template" data-i="${i}"><span class="or-cover"></span>
          <b>${name} ${icon('arrow')}</b><span>${templateIntros[i]}</span></button>`).join('')}</div>
      </div>
      <div data-region="pricing" class="pv-pricing">
        <h4>Simple plans. <em>Room to grow.</em></h4>
        <div class="or-plans">
          <div><b>Personal</b><p><strong>Free</strong> for one person</p>
            <span>${icon('tick')} One active project</span><span>${icon('tick')} All launch templates</span>
            <button data-pv="trial">Start free ${icon('arrow')}</button></div>
          <div><b>Team</b><p><strong>$12</strong> per person / month</p>
            <span>${icon('tick')} Unlimited projects</span><span>${icon('tick')} Shared reviews and approvals</span>
            <button data-pv="team">Try Team ${icon('arrow')}</button></div>
        </div>
      </div>
      <div class="pv-end">${orbitWordmark}<button data-pv="top">Back to top ${icon('arrow')}</button></div>`;
  }

  function webpage(el,s) {
    const v=s.before ? originalPage : s.values;
    const option=s.before ? 0 : (s.audience ?? drafts.page.option);
    const compare = !s.linked && el.id!=='stage' && (s.audience!=null || drafts.page.stage==='review');
    const back = s.linked ? tool('return','Back to X post','back') : '<i class="pv-lights"></i>';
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
        ${orbitPage(s,option,v)}
      </div>
    </div>`;
  }
  function poster(option,title) {
    const labels = [['Launch brief','Creative review','Go live'],['Plan together','Review the work','Ship on time'],['One brief','One owner','One deadline']][option];
    return `<span class="campaign-poster" data-angle="${option}">
          <span class="campaign-brand">${orbit}</span>
          <span class="poster-title" data-live="0" data-long="${title.length>31}">${clean(title) || 'Untitled draft'}</span>
          <span class="poster-board">${labels.map((label,i)=>`<span><i>${i===0?icon('tick'):''}</i>${label}<b class="initials">${['SK','JM','AL'][i]}</b></span>`).join('')}</span>
        </span>`;
  }
  const xActions = [
    ['reply','Reply'], ['repost','Repost',true], ['like','Like',true],
    ['stats','View past post performance'], ['bookmark','Bookmark',true], ['share','Copy demo link']
  ];
  function xPost(el,s) {
    const [title,body] = s.values;
    const logo = $('.view-switch .x-mark').outerHTML;
    const actions=xActions.map(([id,label,toggle])=>
      `<button data-pv="${id}" aria-label="${label}" title="${label}" ${toggle?`aria-pressed="${reader[id]}"`:''}>
        ${icon(id)}${id==='reply'?`<span>${reader.replies.length||''}</span>`:''}</button>`).join('');
    return `<div class="pv-social" role="region" aria-label="X post preview">
      <article class="x-post">
        <div class="x-author">${mark()}<div><b>Orbit</b><span>@orbitapp</span></div>
          <button class="x-follow" data-pv="follow" aria-pressed="${reader.follow}">${reader.follow?'Following':'Follow'}</button>
          ${logo}${expandButton(el)}
        </div>
        <p class="x-copy">${clean(body)} <button data-pv="visit">orbit.app/launch</button></p>
        <button class="x-card" data-pv="visit" aria-label="Open Orbit’s launch page preview">
          ${poster(drafts.post.option,title)}
        </button>
        <div class="x-actions" role="group" aria-label="Try X post actions">${actions}</div>
        <button class="x-compose" data-pv="reply"><span class="initials">SK</span><span>Post your reply</span><b>Reply</b></button>
        <div class="x-thread" hidden></div>
      </article>
      <div class="x-notice" role="status" hidden></div>
    </div>`;
  }
  function feedback(el,message) {
    const note=el.querySelector('.x-notice');
    if (!note) return;
    clearTimeout(note.hideTimer);
    note.textContent=message;
    note.hidden=false;
    note.hideTimer=setTimeout(()=>note.hidden=true,2000);
  }
  async function shareDemo(el) {
    const url=new URL('https://www.trypanorama.xyz/?demo=post#demo');
    try {
      await navigator.clipboard.writeText(url.href);
      feedback(el,'Demo link copied');
    } catch {
      subview(el,'Share this demo',`<label>Copy the preview link<input readonly value="${url.href}"></label>`,'Back to X post');
      el.querySelector('input').select();
    }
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
          <button type="button" class="pv-tool" data-pv="star" title="Star message" aria-label="Star message" aria-pressed="${reader.star}">${icon('star')}</button></div>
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
    el.innerHTML=({page:webpage,email:mail,post:xPost})[el.dataset.flow](el,s);
    if(el.id==='large-preview') $('#viewer-title').textContent=flows[el.dataset.flow].name;
  }
  function render(el,key,values,before,audience) {
    // Patch visible copy during typing so browser, feed, and inbox scroll positions survive.
    const last=scope(el);
    if(el.id==='canvas' && last?.key===key && values===drafts[key].pending && !last.linked && !last.before) {
      const [heading,text]={
        page:['.page-copy h3','.page-copy p'],post:['.poster-title','.x-copy'],email:['.mail-subject h3','.mail-letter p']
      }[key];
      const titleNode=el.querySelector(heading), message=el.querySelector(text);
      if(titleNode && message) {
        last.values=values;
        if(key==='page') {
          titleNode.innerHTML=pageHeadline(values[0]);
          titleNode.dataset.size=titleSize(values[0]);
        } else {
          titleNode.textContent=values[0]||'Untitled draft';
          titleNode.dataset.long=String(values[0].length>31);
        }
        if(key==='post') message.firstChild.textContent=values[1]+' ';
        else message.textContent=values[1];
        if(key==='email') el.querySelector('.mail-details b:last-child').textContent=titleNode.textContent;
        return;
      }
    }
    roots.set(el,{key,values,before,audience,linked:false,step:0,checks:[true,false,false],approved:false});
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
    const area=el.querySelector('.x-thread');
    el.querySelector('.x-compose').hidden=true;
    area.hidden=false;
    area.innerHTML=`${reader.replies.map(c=>`<p><b>Sam <span>@sam</span></b>${clean(c)}</p>`).join('')}
      <form data-form="reply">
        <input name="reply" aria-label="Post your reply" placeholder="Post your reply" maxlength="280" required>
        <button class="pv-primary" disabled>Reply</button>
        ${tool('dismiss','Close replies','cross')}
      </form><small>Only visible in this demo.</small>`;
    const input=area.querySelector('input');
    input.oninput=()=>area.querySelector('.pv-primary').disabled=!input.value.trim();
    const feed=area.closest('.pv-social');
    feed.scrollTop=feed.scrollHeight;
    input.focus({preventScroll:true});
  }
  function submit(el,e) {
    const f=e.target, kind=f.dataset.form;
    if(!kind) return;
    e.preventDefault();
    const data=new FormData(f);
    if(kind==='reply') {
      const reply=data.get('reply').trim();
      if(!reply) return;
      reader.replies.push(reply);
      all('.x-actions [data-pv=reply] span').forEach(label=>label.textContent=reader.replies.length);
      thread(el);
      announce('Reply added in this demo.');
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
      $('#viewer').dataset.source=s.linked?'page':s.key;
      roots.set(large,{...s,checks:[...s.checks]});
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
    } else if(['walk','check-demo','signoff'].includes(a)) {
      const i=Number(button.dataset.i);
      const product=el.querySelector('.pv-product');
      const fromSteps=button.closest('.or-steps');
      if(a==='walk') s.step=i;
      if(a==='check-demo') s.checks[i]=!s.checks[i];
      if(a==='signoff') s.approved=!s.approved;
      product.querySelectorAll('.or-steps button').forEach((b,n)=>b.setAttribute('aria-pressed', n===s.step));
      product.querySelector('.or-tour-panel').innerHTML=tourPanel(s,s.before?0:(s.audience??drafts.page.option));
      if(!fromSteps) moveFocus(el,a==='walk'?'.or-steps [aria-pressed=true]':a==='signoff'?'[data-pv=signoff]':'[data-pv=check-demo][data-i="'+i+'"]');
      announce(product.querySelector('.or-progress').innerText);
    } else if(a==='visit') {
      s.linked=true;s.values=saved('page');s.before=false;
      draw(el);moveFocus(el,'[data-pv=return]');
    } else if(a==='return' || a==='back') {
      if(a==='return') { s.linked=false;s.values=copyFor(el,s.key); }
      draw(el);moveFocus(el,a==='return'?'.x-card':'button');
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
    } else if(['star','follow','like','repost','bookmark'].includes(a)) {
      reader[a]=!reader[a];
      for (const control of all('[data-pv="'+a+'"]')) {
        control.setAttribute('aria-pressed',reader[a]);
        if(a==='follow') control.textContent=reader.follow?'Following':'Follow';
      }
      if(a==='repost') feedback(el,reader.repost?'Reposted in this demo':'Repost undone');
      if(a==='bookmark') feedback(el,reader.bookmark?'Bookmarked in this demo':'Bookmark removed');
    } else if(a==='address') {
      const details=el.querySelector('.mail-details');
      details.hidden=!details.hidden;
      button.setAttribute('aria-expanded',!details.hidden);
    } else if(a==='prefs') {
      subview(el,'Email preferences',`<form data-form="prefs"><p>Choose what Orbit sends to Sam in this demo.</p>
        <label class="pref-check"><input type="checkbox" name="updates" ${reader.saved?'checked':''}> Product tips and launch checklists</label><button class="pv-primary">Save preferences</button></form>`);
    } else if(a==='reply') thread(el);
    else if(a==='dismiss') {
      el.querySelector('.x-thread').hidden=true;
      el.querySelector('.x-compose').hidden=false;
      moveFocus(el,'.x-actions [data-pv=reply]');
    } else if(a==='share') shareDemo(el);
    else if(a==='stats') {
      const [angle,n]=flows.post.metrics[drafts.post.option];
      subview(el,'Past performance on X',`<p>${flows.post.evidence}</p>
        <div class="preview-note"><b>${angle}</b><p>${n} clicks per 100 impressions</p></div>
        <p>This draft hasn’t been posted. These figures come from Orbit’s earlier posts.</p>`, 'Back to X post');
    }
  }
  function copyFor(el,key) { return el.id==='stage'?saved(key):drafts[key].pending||saved(key); }
  function connect() {
    for(const el of [$('#canvas'),$('#stage'),$('#large-preview'),$('#audience-preview')]) {
      el.addEventListener('click', e=>{
        const button=e.target.closest('button[data-pv]');
        if(button) act(el,button);
        else if(el.id==='stage'&&!e.target.closest('form,button,.pv-subview,.x-thread')&&!window.getSelection().toString()) openReview(current);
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
