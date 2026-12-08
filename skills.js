'use strict';

// Each skill starts with Orbit's sample data. Changes stay local until the visitor
// explicitly carries the selected version into the Gallery.
const openSkill = (() => {
  const body = $('#example-body');
  const instructions = {
    analytics:'Explore Orbit’s data to see which marketing task Panorama recommends next.',
    conversion:'Choose an audience, compare the two pages, and edit the draft.',
    seo:'Pick a search term. See how Panorama rewrites the result, then try your own copy.',
    content:'Pick a customer question and schedule the article it inspires.',
    creative:'Pick an angle for Orbit’s X post, then try your own headline.',
    tracking:'Test a visit, a trial signup, and a first project. See which actions reach Orbit’s analytics.'
  };
  const searches = [
    ['product launch planner','Product launch planner for teams | Orbit','Plan campaigns, assign owners, and review creative in one workspace.'],
    ['client approval software','Client approval software for agencies | Orbit','Collect feedback, share new versions, and get client sign-off with one review link.'],
    ['launch checklist','Product launch checklist for solo founders | Orbit','Start with a checklist you can run on your own. Set a date and work back to your first task.']
  ];
  const questions = {
    1:'How often should we revisit our roadmap?',
    2:'What goes in a launch brief?',
    3:'What should we ask after a launch?'
  };
  const reports = [
    ['page','Who starts a trial?', 'Marketing teams lead signups', 'They account for 62 of the last 100 trials. Show how Orbit helps a team plan and review a campaign together.', 'Review launch page'],
    ['email','What happens on day one?', 'Only 38 of 100 people start a project', 'Most people open Orbit, but fewer than half create a project. Give them a direct link to start one in the welcome email.', 'Review welcome email'],
    ['post','Which posts earn clicks?', 'Practical tips get the most clicks', 'A tip earns 6 clicks per 100 impressions, compared with 4 for an update. Lead with advice readers can use today.', 'Review X post']
  ];
  const checks = [
    ['Visit the landing page','page_view'],['Start a trial','trial_started'],['Create a project','project_created']
  ];
  const testSteps = [
    ['Ready to test','Run a sample customer journey. Panorama checks for one event at each step.', 'Run test'],
    ['One event is missing','Orbit records visits and trials, but creating a project sends no event. Connect the event to a successful project save.', 'Connect event'],
    ['Event connected','The sample workspace now sends project_created after a project saves. Run the same test to verify the change.', 'Retest'],
    ['All three events received','The test recorded one event for each action. Orbit can now measure how many people start their first project.', 'View welcome email']
  ];
  const days = ['Monday','Wednesday','Friday'];
  const topics = [2,1,3];
  const originalSearch = ['Orbit','The collaborative workspace for ambitious teams.'];
  let key, index, before, variants, schedule, phase, savedSEO;
  const flowKey = () => key==='creative'?'post':'page';
  const editable = () => ['conversion','creative','seo'].includes(key);
  const editing = () => ['conversion','creative'].includes(key) && drafts[flowKey()].stage==='edit';
  const choice = (label,items,selected=index) => `<div class="lab-switch" role="group" aria-label="${label}">${items.map((item,i)=>`<button data-lab-choice="${i}" aria-pressed="${selected===i}">${item}</button>`).join('')}</div>`;
  const picker = (label,items,icon='') => `<label class="lab-picker">${icon||`<span>${label}</span>`}<select aria-label="${label}" data-lab-select>${items.map((item,i)=>`<option value="${i}" ${i===index?'selected':''}>${item}</option>`).join('')}</select>${previews.icon('down')}</label>`;
  const compare = () => `<div class="lab-switch" role="group" aria-label="Compare versions"><button data-lab-version="current" aria-pressed="${before}">Current</button><button data-lab-version="draft" aria-pressed="${!before}">Draft</button></div>`;
  const result = (title,text) => `<div class="lab-insight"><h3>${title}</h3><p>${text}</p></div>`;
  const intro = () => `<p class="lab-intro">${editing()?'You have an unfinished Gallery edit. You can compare ideas here or resume that edit.':instructions[key]}</p>`;
  const label = (text,n) => `<span>${text}<small data-counter="${n}"></small></span>`;
  function fields() {
    const seo=key==='seo', post=key==='creative';
    const values=before ? (seo?originalSearch:originalPage) : variants[index];
    return `<div class="lab-fields">
      <label>${label(seo?'Page title':post?'Image headline':'Headline',0)}
        <input data-copy="0" required maxlength="${seo?65:52}" value="${escapeHTML(values[0])}" ${before || editing()?'readonly':''}></label>
      <label>${label(seo?'Search description':post?'Post text':'Supporting copy',1)}
        <textarea data-copy="1" required maxlength="${seo?160:post?220:130}" rows="2" ${before || editing()?'readonly':''}>${escapeHTML(values[1])}</textarea></label>
    </div>`;
  }
  function searchView() {
    return `<div class="lab-tools">${picker('Search term',searches.map(s=>s[0]),previews.icon('search'))}${compare()}</div>
      <div class="lab-stage"><div class="lab-result">
        <div class="sample-domain">${orbit} <span>orbit.app › launch</span></div>
        <strong data-live="0"></strong><p data-live="1"></p>
      </div></div>${fields()}`;
  }
  function designView() {
    const post=key==='creative', f=flows[flowKey()];
    const controls=post ? choice('Campaign angle',f.options.map(o=>o[0])) :
      `<div class="lab-tools">${picker('Audience',f.options.map(o=>o[0]))}${compare()}</div>`;
    const page = post ? '' : `<div class="lab-page ${before?'before-art':'launch-art'}">${orbit}<strong data-live="0"></strong>
       <p data-live="1"></p><span class="lab-cta">${before?originalPage[2]:variants[index][2]} ${arrow}</span>
       ${before?$('#dashboard').innerHTML:''}</div>`;
    return `${controls}<div class="lab-stage ${post?'lab-creative':'lab-website'}">
      ${post?previews.poster(index,variants[index][0]):page}</div>${fields()}`;
  }
  function analyticsView() {
    const [id,question,title,explanation]=reports[index], flow=flows[id];
    return `${choice('Data source',['Signups','First day','X posts'])}
      <div class="lab-stage lab-chart"><div><h3>${question}</h3>
      ${flow.metrics.map(([name,n])=>`<div class="lab-bar"><span>${name}</span><i><i style="width:${n/(id==='post'?10:100)*100}%"></i></i><b>${n}${id==='post'?'':'%'}</b></div>`).join('')}
      <small>${id==='post'?'Clicks per 100 impressions · Last 30 days':flow.evidence}</small></div></div>
      ${result(title,explanation)}`;
  }
  function contentView() {
    const story=topics[index], day=schedule.indexOf(story);
    const [,title,excerpt]=journal[story];
    return `${picker('Question',topics.map(i=>questions[i]),previews.icon('comment'))}
      <div class="lab-stage lab-paper"><article><small>Orbit Journal &nbsp; / &nbsp; Draft excerpt</small><h3>${title}</h3><p>${excerpt}</p></article></div>
      <div class="lab-schedule"><h3>Publication day</h3>${choice('Publication day',days,day)}
      <p>${schedule.some((id,i)=>journalSlots[i][1]!==id)?'This week · '+schedule.map(id=>journal[id][0]).join(' · '):'Choose another day to swap the two articles on this week’s calendar.'}</p></div>`;
  }
  function trackingView() {
    return `<div class="lab-events"><div class="lab-events-head"><b>Test journey</b><span>Orbit · Sample events</span></div>
      ${checks.map(([name,event],i)=>{
        const state=phase===0?'Waiting':i<2||phase===3?'Received':phase===1?'Missing':'Retest';
        return `<div class="lab-event" data-state="${state}"><span>${state==='Received'?check:i+1}</span>
          <div><b>${name}</b><code>${event}</code></div><small>${state}</small></div>`;
      }).join('')}</div>${result(...testSteps[phase])}`;
  }
  function actionText() {
    if(key==='tracking') return testSteps[phase][2];
    if(key==='analytics') return reports[index][4];
    if(key==='content') return schedule.some((n,i)=>journalSlots[i][1]!==n)?'Save & view calendar':'View calendar';
    if(key==='seo') return savedSEO?'View landing page':'Save search draft';
    if(editing()) return 'Resume edit';
    if(drafts[flowKey()].stage==='done') return 'Reopen with draft';
    return key==='creative'?'Review X post':'Review page';
  }
  function syncFields() {
    const fields=all('#example [data-copy]');
    for (const field of fields) {
      const i=field.dataset.copy, value=field.value;
      const output=body.querySelector('[data-live="'+i+'"]');
      if (output) {
        output.textContent=value.trim()||(i==='0'?'Untitled':'Add a description');
        output.dataset.long=String(value.length>31);
      }
      body.querySelector('[data-counter="'+i+'"]').textContent=value.length+' / '+field.maxLength;
    }
    const invalid=fields.find(f=>!f.value.trim());
    const note=body.querySelector('.lab-note');
    note.textContent=invalid?'Fill in both fields.':before?'Switch to Draft to edit.':savedSEO?'Saved to the launch page.':editing()?'Finish your Gallery edit first.':'';
    body.querySelector('.skill-action').disabled=!!invalid || before;
  }
  function renderLab(focus) {
    const previousScroll=body.querySelector('.lab-scroll')?.scrollTop || 0;
    const view={analytics:analyticsView,conversion:designView,seo:searchView,content:contentView,creative:designView,tracking:trackingView}[key];
    body.innerHTML=`<div class="lab-scroll">${intro()}${view()}</div>
      <div class="lab-footer"><button data-lab-reset>Reset</button><span class="lab-note" role="status"></span>
      <button class="primary skill-action">${actionText()} ${arrow}</button></div>`;
    if(editable()) syncFields();
    if(focus) {
      const update = body.querySelector('.lab-insight h3,.lab-paper h3,[data-live="0"]');
      if(update) {
        const status=document.createElement('span');
        status.className='sr-only';
        status.setAttribute('role','status');
        body.append(status);
        requestAnimationFrame(()=>{status.textContent=update.textContent;});
      }
      body.querySelector('.lab-scroll').scrollTop=previousScroll;
      body.querySelector(focus)?.focus({preventScroll:true});
    }
  }
  function start(name,reset=false) {
    key=name; before=false; phase=0; index=0; savedSEO=false;
    schedule=journalSlots.map(slot=>slot[1]);
    if(key==='seo') {
      variants=searches.map(s=>s.slice(1));
      if(searchDraft && !reset) {
        index=searchDraft.index;
        variants[index]=[...searchDraft.values];
        savedSEO=true;
      }
    } else if(editable()) {
      const id=flowKey();
      variants=flows[id].options.map((o,i)=>[...(!reset && drafts[id].copies[i] || o.slice(1))]);
      if(!reset) index=drafts[id].option;
    }
    dialog.dataset.kind='skill';
    $('#example-title').textContent=skills.find(s=>s.key===name).name;
    renderLab(reset?'[data-lab-reset]':null);
    if(!dialog.open) dialog.showModal();
    if(!reset) $('#example-title').focus({preventScroll:true});
  }
  function selectVariant(i,focus) {
    if(key==='content') {
      const old=schedule.indexOf(topics[index]);
      [schedule[old],schedule[i]]=[schedule[i],schedule[old]];
    } else index=i;
    before=false;
    savedSEO=key==='seo' && searchDraft?.index===index && variants[index].every((v,n)=>v===searchDraft.values[n]);
    renderLab(focus);
  }
  function reviewDraft(id,option,values) {
    const draft=drafts[id];
    if(values && draft.stage!=='edit') draft.stage='review';
    if(draft.stage==='review' && option!=null) {
      draft.option=option;
      if(id==='page') audience=option;
      if(values) {
        const clean=values.map(v=>v.trim());
        if(clean.every((v,i)=>v===flows[id].options[option][i+1])) delete draft.copies[option];
        else draft.copies[option]=clean;
      }
    }
    dialog.close();
    openReview(id);
    $('#demo').scrollIntoView({block:'start'});
  }
  function finish() {
    if(key==='tracking') {
      if(phase===3) return reviewDraft('email');
      phase++;
      renderLab('.skill-action');
      body.querySelector('.lab-insight').scrollIntoView({block:'nearest'});
      return;
    }
    if(key==='analytics') return reviewDraft(reports[index][0],0);
    if(key==='content') {
      schedule.forEach((id,i)=>{journalSlots[i][1]=id;});
      all('[data-skill=content] .sample-article b').forEach((el,i)=>el.textContent=journal[schedule[i]][0]);
      return openExample('editorial');
    }
    const values=variants[index];
    if(key==='seo') {
      if(savedSEO) return reviewDraft('page');
      searchDraft={index,values:values.map(v=>v.trim())};
      savedSEO=true;
      const card=$('[data-skill=seo]');
      card.querySelector('.sample-query').lastChild.textContent=' '+searches[index][0];
      card.querySelector('.sample-link').textContent=searchDraft.values[0];
      card.querySelector('.sample-link+span').textContent=searchDraft.values[1];
      if(current==='page' && !$('.workspace').hidden && drafts.page.stage==='review' && !$('#panel [data-search-draft]')) {
        $('.sources').insertAdjacentHTML('afterend',searchDraftButton());
      }
      renderLab('.skill-action');
      return;
    }
    reviewDraft(flowKey(),index,values);
  }
  $('#skill-grid').onclick=e=>{
    const button=e.target.closest('[data-skill]');
    if(button) start(button.dataset.skill);
  };
  body.addEventListener('input',e=>{
    if(dialog.dataset.kind!=='skill'|| !e.target.matches('[data-copy]') || before) return;
    variants[index][e.target.dataset.copy]=e.target.value;
    savedSEO=false;
    body.querySelector('.skill-action').innerHTML=actionText()+' '+arrow;
    syncFields();
  });
  body.addEventListener('change',e=>{
    if(dialog.dataset.kind!=='skill' || !e.target.matches('[data-lab-select]')) return;
    const i=Number(e.target.value);
    if(key==='content') { index=i; renderLab('[data-lab-select]'); }
    else selectVariant(i,'[data-lab-select]');
  });
  body.addEventListener('click',e=>{
    if(dialog.dataset.kind!=='skill') return;
    const button=e.target.closest('button');
    if(!button) return;
    if(button.hasAttribute('data-lab-reset')) return start(key,true);
    if(button.hasAttribute('data-lab-choice')) return selectVariant(Number(button.dataset.labChoice),'[data-lab-choice="'+button.dataset.labChoice+'"]');
    if(button.hasAttribute('data-lab-version')) {
      before=button.dataset.labVersion==='current';
      return renderLab('[data-lab-version="'+button.dataset.labVersion+'"]');
    }
    if(button.matches('.skill-action')) finish();
  });
  return start;
})();
