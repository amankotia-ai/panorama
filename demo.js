'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const arrow = '<svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h14m-6-6 6 6-6 6"/></svg>';
const check = '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 4 4 8-9"/></svg>';
const edit = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m3 13 10-10a2 2 0 0 1 3 3L6 16l-4 1 1-4ZM11 5l3 3"/></svg>';
const orbit = '<span class="orbit"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="12" ry="4" transform="rotate(-40 12 12)"/></svg>Orbit</span>';
const flows = {
  page: {
    name: 'Launch page', label: 'Audience', field: 'Headline', body: 'Supporting copy', question: 'Who should we write for?',
    reason: 'Marketing teams started 62 of Orbit’s last 100 trials. This draft shows how they can plan a campaign and review creative together.',
    alternatives: ['Agencies need clients to sign off on work. This draft shows how to collect feedback in one place.', 'Solo founders handle every step themselves. This draft shows how to keep track of tasks and deadlines.'],
    source: 'Trial signups by team type', evidence: 'Orbit signup survey · Last 100 trials',
    metrics: [['Marketing teams',62],['Agencies',24],['Solo founders',14]],
    options: [
      ['Marketing teams', 'One home for every launch.', 'Plan campaigns, review creative, and keep your marketing team in sync.', 'Start a free trial'],
      ['Agencies', 'Client approvals, in one place.', 'Share drafts, collect feedback, and get sign-off without another email thread.', 'Try it with a client'],
      ['Solo founders', 'Your launch, minus the chaos.', 'Keep every idea, task, and deadline in one workspace built for a team of one.', 'Plan my launch']
    ],
    plan: [
      'The original page promised “great work.” The draft shows teams how to plan a campaign and review creative together.',
      'Agencies need client sign-off. The draft shows how to collect feedback and invites visitors to try Orbit with a client.',
      'Solo founders handle every deadline themselves. The draft shows how to keep track of a launch on their own.'
    ],
    destination: 'orbit.app/launch', confirm: 'Approve this page?', action: 'Approve page', done: 'Page approved',
    scope: 'This replaces the launch page in the demo. The rest of Orbit’s site stays the same.',
    receipt: 'Your page is approved for Orbit’s sample launch. No public website changed.'
  },
  email: {
    name: 'Welcome email', label: 'First step', field: 'Subject line', body: 'Message', question: 'What should new users do first?',
    reason: 'Only 38 of 100 trial users created a project on day one. The welcome email takes them straight to that step.',
    alternatives: ['For teams trying Orbit together, the first email helps them invite a teammate.', 'A ready-made checklist gives new users a starting point for their first project.'],
    source: 'First day of a trial', evidence: 'Orbit product analytics · Last 100 trials',
    metrics: [['Opened Orbit',91],['Started a project',38],['Invited a teammate',21]],
    options: [
      ['Start a project', 'Let’s start your first project', 'Your workspace is ready. Start by giving your next launch a name. You can add the details as you go.', 'Create a project'],
      ['Invite a teammate', 'Bring a teammate into Orbit', 'Good work gets easier with a second pair of eyes. Invite someone to review your first brief.', 'Invite a teammate'],
      ['Use a template', 'Your launch plan is ready', 'Start with a checklist for your next launch. Keep the tasks you need and make the timeline your own.', 'Use the template']
    ],
    destination: 'New trial users · Immediately after signup', confirm: 'Approve this email?', action: 'Approve email', done: 'Email approved',
    scope: 'This adds one welcome email to the demo sequence. Existing customers are excluded.',
    receipt: 'Your welcome email is now the first step in the sample onboarding sequence. No email was sent.'
  },
  post: {
    name: 'LinkedIn post', label: 'Angle', field: 'Creative headline', body: 'Post text', question: 'Which angle should we take?',
    reason: 'Launch tips earned twice as many clicks as product updates. This post opens with a tip teams can use today.',
    alternatives: ['This version introduces the product and shows what a team can do in Orbit.', 'A lost brief gives readers a familiar reason to try a shared workspace.'],
    source: 'Clicks per 100 impressions', evidence: 'Orbit LinkedIn analytics · Last 30 days',
    metrics: [['Practical tips',6],['Product updates',4],['Founder stories',2]],
    options: [
      ['Practical tip', 'Launch with a clear plan.', 'Who owns the final review? If two people give different answers, put one name and one due date on the task. Try it in Orbit.', ''],
      ['Product update', 'Meet your launch workspace.', 'Today we’re opening Orbit to everyone. Plan the campaign, review the work, and ship from one shared workspace.', ''],
      ['Founder story', 'We lost the launch brief.', 'It was buried in a thread, three days before launch. That’s why we built Orbit, a home for the work behind every release.', '']
    ],
    destination: 'Orbit on LinkedIn', confirm: 'Schedule this post?', action: 'Approve schedule', done: 'Post scheduled',
    scope: 'Choose when the post should appear on Orbit’s sample calendar. Times use your local time zone.',
    receipt: 'The post is on Orbit’s demo calendar. Nothing was shared on LinkedIn.'
  }
};

const initial = () => ({ option: 0, copies: {}, pending: null, stage: 'review', slot: 'Tomorrow at 9 AM' });
const drafts = Object.fromEntries(Object.keys(flows).map(key => [key, initial()]));
const requested = new URLSearchParams(location.search).get('demo');
let current = Object.hasOwn(flows, requested) ? requested : 'page';
let audience = 0;
const state = () => drafts[current];
const flow = () => flows[current];
function saved(key) {
  const draft = drafts[key];
  return draft.copies[draft.option] || flows[key].options[draft.option].slice(1);
}
const copy = () => state().pending || saved(current);
const escapeHTML = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
function announce(text) { $('#announcement').textContent = text; }

const originalPage = ['Make room for great work.', 'The collaborative workspace for ambitious teams.', 'Get started'];
function preview(values = copy(), previous = false, canvas = $('#canvas')) {
  previews.render(canvas, current, values, previous);
}

function options(list, active, key) {
  return list.map(([label], index) => `<button class="choice" data-${key}="${index}" aria-pressed="${index === active}">
    <span class="radio"></span>${label}${index === 0 ? '<small>Suggested</small>' : ''}</button>`).join('');
}
function review() {
  const f = flow();
  const chosen = state().option;
  const data = f.metrics.map(([name, value]) => `<div class="metric"><span>${name}</span><i><b style="width:${value / f.metrics[0][1] * 100}%"></b></i><strong>${value}%</strong></div>`).join('');
  return `<div class="panel-body"><p class="reason">${f.alternatives[chosen - 1] || f.reason}</p>
    <details class="sources"><summary><svg viewBox="0 0 20 20"><path d="M3 16V9m6 7V4m6 12v-5" stroke-width="2.5"/></svg>View source data <svg viewBox="0 0 20 20"><path d="m5 8 5 5 5-5"/></svg></summary>
      <div><b>${f.source}</b>${data}<small>${f.evidence}</small></div>
    </details>
    <fieldset><legend>${f.question}</legend>${options(f.options, chosen, 'option')}</fieldset></div>
    <div class="controls"><button data-do="edit">${edit} Edit draft</button>
      <button class="primary" data-do="confirm">Review ${arrow}</button></div>`;
}
function editor() {
  const [title, body] = copy().map(escapeHTML);
  const bodyLimit = current === 'page' ? 130 : 220;
  return `<form id="edit-copy" novalidate><div class="panel-body">
    <label><span>${flow().field}<small aria-hidden="true">${copy()[0].length} / 52</small></span><input name="headline" aria-describedby="edit-error" value="${title}" maxlength="52" required></label>
    <label><span>${flow().body}<small aria-hidden="true">${copy()[1].length} / ${bodyLimit}</small></span><textarea name="message" aria-describedby="edit-error" maxlength="${bodyLimit}" rows="4" required>${body}</textarea></label>
    <p class="edit-error" id="edit-error" role="alert"></p></div>
    <div class="controls"><button type="button" data-do="review">Cancel</button><button class="primary">Save draft ${check}</button></div>
  </form>`;
}
function decision(done) {
  const f = flow();
  const d = state();
  const item = f.options[d.option];
  const slots = ['Tomorrow at 9 AM', 'Tomorrow at 2 PM', 'In two days at 9 AM'];
  return `<div class="panel-body"><h3>${done ? f.done : f.confirm}</h3>
    <p class="reason">${done ? f.receipt : f.scope}</p>
    <dl>
    <dt>${f.label}</dt><dd>${item[0]}</dd>
    <dt>${f.field}</dt><dd>${escapeHTML(copy()[0])}</dd>
    <dt>Destination</dt><dd>${f.destination}</dd>
    ${current === 'post' ? `<dt><label for="slot">Scheduled for</label></dt><dd>${done ? d.slot : `<select id="slot">${slots.map(t=>`<option ${t === d.slot ? 'selected' : ''}>${t}</option>`).join('')}</select>`}</dd>` : ''}
    </dl>
    ${done ? '' : '<small class="safe">Demo only. Nothing will be published or sent.</small>'}
    </div>
    ${done ? `<div class="controls"><button data-do="review">Reopen draft</button><button class="primary" data-do="gallery">Gallery ${arrow}</button></div>`
            : `<div class="controls"><button data-do="review">Back</button><button class="primary" data-do="done">${check} ${f.action}</button></div>`}`;
}

function render(focus = false) {
  const stage = state().stage;
  $('#piece').textContent = flow().name;
  $('#status').textContent = {review: state().copies[state().option] ? 'Draft saved' : 'Ready for review', edit: 'Editing draft', confirm: 'Your approval', done: current === 'post' ? 'Scheduled' : 'Approved'}[stage];
  $('#status').dataset.stage = stage;
  setup();
  preview();
  const panel = $('#panel');
  panel.innerHTML = stage === 'review' ? review() : stage === 'edit' ? editor() : decision(stage === 'done');
  if (focus) {
    const target = panel.querySelector('input, h3, .reason');
    target.tabIndex = target.matches('input') ? 0 : -1;
    target.focus({preventScroll:true});
  }
  announce(`${flow().name}. ${$('#status').textContent}.`);
}
function openReview(key) {
  current = key;
  search.value = '';
  setView('review', flow().name);
  render();
  focusView('#piece');
}
$('#reset').onclick = () => {
  const previous = state();
  drafts[current] = initial();
  if (current === 'page') audience = 0;
  render();
  const status = $('#status');
  status.innerHTML = 'Reset · <button id="undo-reset">Undo</button>';
  $('#undo-reset').onclick = () => {
    drafts[current] = previous;
    if (current === 'page') audience = previous.option;
    render(true);
    announce('Draft restored.');
  };
  announce(flow().name + ' demo restarted. Undo is available.');
};
$('#panel').onclick = event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-option')) {
    state().option = Number(button.dataset.option);
    all('#panel .choice').forEach(b => b.setAttribute('aria-pressed', b === button));
    if (current === 'page') { audience = state().option; setup(); }
    $('#status').textContent = state().copies[state().option] ? 'Draft saved' : 'Ready for review';
    $('.reason').textContent = flow().alternatives[state().option - 1] || flow().reason;
    preview();
    announce('Draft updated. ' + copy()[0]);
    return;
  }
  const action = button.dataset.do;
  if (!action) return;
  if (action === 'gallery') return showGallery();
  if (state().stage === 'edit') state().pending = null;
  state().stage = action;
  render(true);
};
$('#panel').onchange = e => { if (e.target.id === 'slot') state().slot = e.target.value; };
function readForm(form) {
  return [form.elements.headline.value.trim(), form.elements.message.value.trim(), copy()[2]];
}
$('#panel').oninput = e => {
  if (!e.target.form) return;
  $('.edit-error').textContent = '';
  e.target.removeAttribute('aria-invalid');
  e.target.closest('label').querySelector('small').textContent = e.target.value.length + ' / ' + e.target.maxLength;
  state().pending = [e.target.form.elements.headline.value, e.target.form.elements.message.value, copy()[2]];
  preview();
};
$('#panel').onsubmit = e => {
  e.preventDefault();
  const values = readForm(e.target);
  if (!values[0] || !values[1]) {
    const field = e.target.elements[!values[0] ? 'headline' : 'message'];
    field.setAttribute('aria-invalid', 'true');
    $('.edit-error').textContent = (!values[0] ? flow().field : flow().body) + ' can’t be empty.';
    field.focus();
    return;
  }
  state().copies[state().option] = values;
  state().pending = null;
  state().stage = 'review';
  render(true);
  announce('Draft saved for this demo.');
};

// The audience comparison stays separate from the Gallery until a draft is opened.
const audienceButtons = $('#audiences');
const audiencePreview = $('#audience-preview');
audienceButtons.innerHTML = flows.page.metrics.map(([name,share],i) =>
  `<button class="choice" data-audience="${i}" aria-controls="audience-preview">
    <span class="radio" aria-hidden="true"></span><span>${name}</span>
    <span class="share" aria-hidden="true"><i style="width:${share}%"></i></span>
    <b>${share}%</b></button>`
).join('');
$('#audience-reason').innerHTML = flows.page.plan.map(text=>`<p>${text}</p>`).join('');

function setup() {
  if (principleStage.dataset.active==='approval') principleStage.innerHTML=approvalExample();
  const page = drafts.page;
  const [label,...suggestion] = flows.page.options[audience];
  const values = page.copies[audience] || suggestion;
  all('#audiences button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===audience)));
  all('#audience-reason p').forEach((p,i)=>p.setAttribute('aria-hidden',String(i!==audience)));
  previews.render(audiencePreview,'page',values,false,audience);
  const action = page.stage==='edit' ? 'Resume editing' : page.stage==='done' ? 'Reopen for review' : 'Open in Gallery';
  $('#draft-for').textContent=page.stage==='edit' ? 'Unsaved edits in Gallery' : 'Draft for '+label.toLowerCase();
  $('#use-plan').innerHTML=action+' '+arrow;
}
audiencePreview.addEventListener('click', e => {
  const version=e.target.closest('[data-version]')?.dataset.version;
  if (!version || drafts.page.stage==='edit') return;
  $('#draft-for').textContent=version==='current' ? 'Current landing page' : 'Draft for '+flows.page.options[audience][0].toLowerCase();
});
audienceButtons.onclick = e => {
  const button = e.target.closest('[data-audience]');
  if (!button) return;
  audience = Number(button.dataset.audience);
  setup();
  announce(flows.page.plan[audience]+' '+audiencePreview.querySelector('h3').textContent);
};
$('#use-plan').onclick = () => {
  const page = drafts.page;
  if (page.stage==='edit') {
    audience = page.option;
    return openReview('page');
  }
  page.option = audience;
  page.stage = 'review';
  current = 'page';
  setup();
  showGallery();
  $('#demo').scrollIntoView({block:'start'});
};

// Collection sizes and the review queue come from the same Orbit inventory.
// Only work with an editable draft can enter the queue.
const collections = [
  { id: 'web', name: 'Web pages', entries: [
    { key: 'page', title: 'Product launch page', type: 'Web page', context: 'orbit.app/launch', action: 'Review page',
      description: 'Show visitors how Orbit fits the way they work.' },
    ['Changelog', 'New in Orbit', 'Click a project name to see its decision history, including who approved the latest draft and when.'],
    ['Pricing', 'Start with one project', 'Try every feature with your team for 14 days. Choose a workspace plan when you’re ready to add a second project.'],
    ['Customer stories', 'How Northwind kept six launches on track', 'Northwind gave each campaign a single brief, a reviewer, and a deadline. Now anyone can see what’s waiting on them.'],
    ['Templates', 'Start with a launch checklist', 'Work backwards from your release date. Assign a writer, a designer, and a reviewer to each deliverable.'],
    ['For agencies', 'Keep client feedback together', 'Give each client a private place to review creative and sign off on the final version.']
  ] },
  { id: 'campaign', name: 'Campaigns', entries: [
    { key: 'post', title: 'LinkedIn launch post', type: 'Campaign', context: 'LinkedIn', action: 'Review post',
      description: 'Give readers a launch tip and a link to try Orbit.' },
    ['Launch thank-you', 'Thank you for launching with us.', 'Every comment this week helped shape our next release. First up, a simpler way to invite a client.'],
    ['Project planning', 'One project. One owner.', 'Open the brief and see who’s moving it forward. Try Orbit with your next launch.'],
    ['Template spotlight', 'A head start on launch day', 'Our launch checklist starts with your release date and works back to the first draft.'],
    ['Customer spotlight', 'Six launches, one calendar', 'See how Northwind plans its release dates and gets feedback before deadlines.'],
    ['Agency campaign', 'Make sign-off simple', 'Share a private review link. Give your client a clear choice between changes and approval.'],
    ['Planning tip', 'Set the review date first', 'Block out a day for feedback before anyone starts the first draft.'],
    ['Launch checklist', 'Three checks before you ship', 'Open every link. Test the form. Confirm that a signup reaches the welcome sequence.'],
    ['Product update', 'Your decisions have a history', 'Open a project to see what changed between the first brief and the final approval.'],
    ['Founder note', 'Why we built Orbit', 'After one too many launches managed in chat threads, we gave the brief a permanent home.'],
    ['Feedback request', 'How did your first project go?', 'You just wrapped up your first project in Orbit. What took longer than you expected? Reply with one thing we could make easier next time.'],
    ['Workshop invitation', 'Plan a launch with us', 'Bring a release date. Leave with a draft calendar, owners, and review dates.']
  ] },
  { id: 'article', name: 'Articles', entries: [
    { title: 'The art of a quieter launch', example: 'article' },
    ['Roadmap rhythm', 'How to find your roadmap rhythm', 'Give each planning cycle a predictable start and finish. At the end, ask what shipped, what slipped, and which promise to revisit.'],
    ['Brief writing', 'A brief your team will read', 'Start with a reader and one decision. Cut every paragraph that doesn’t help the team make that decision.'],
    ['Launch retrospectives', 'What to ask after a launch', 'Trace one signup back to its first visit. Then look for the place where most visitors stopped.']
  ] },
  { id: 'email', name: 'Emails', entries: [
    { key: 'email', title: 'Welcome email', type: 'Email', context: 'Trial onboarding', action: 'Review email',
      description: 'Help new trial users create their first project.' },
    ['Launch announcement', 'Meet a calmer way to ship', 'Orbit brings your roadmap, documents, and delivery together. Start a free trial with your team today.'],
    ['First project', 'Give your project a name', 'Start with the release you’re working on this week. Just add its name and a date.'],
    ['Team invite', 'Sam invited you to Orbit', 'Your team’s launch brief is ready. Join the workspace to leave a comment.'],
    ['Weekly recap', 'Your week in Orbit', 'Your team completed five tasks and approved two drafts. The pricing update is ready for review.'],
    ['Trial ending', 'Three days left on your trial', 'Your workspace is set up. Pick a plan to keep your team working together after the trial.'],
    ['Release notes', 'See your approval history', 'Open any project and select History to see each change and who approved it.'],
    ['Win-back', 'Pick up where you left off', 'Hi Sam, you’ve already written the brief for your spring campaign. Pick up where you left off by inviting a teammate to review it.']
  ] },
  { id: 'research', name: 'Research', entries: [
    { title: 'The launch landscape', example: 'research' },
    ['Trial audience', 'Who starts a trial?', 'Marketing teams accounted for 62 of the last 100 trials, agencies for 24, and solo founders for 14. Source · Orbit’s sample signup survey.'],
    ['First-day activation', 'The first project is the sticking point', 'Of the last 100 trials, 91 opened the app and 38 started a project on day one. Source · Orbit’s sample product analytics.']
  ] },
  { id: 'calendar', name: 'Calendars', entries: [
    { title: 'Launch calendar', headline:'Page, LinkedIn post, and welcome email', example: 'calendar' },
    {title:'Editorial calendar', headline:'Orbit Journal this week', text:'Monday — Brief writing. Wednesday — Roadmap rhythm. Friday — Launch retrospectives.', example:'editorial'}
  ] }
];
const inventory = collections.flatMap(group => group.entries.map(entry => ({
  group, ...(Array.isArray(entry) ? {title:entry[0], headline:entry[1], text:entry[2]} : entry)
})));
const reviews = inventory.filter(item => item.key);
const queue = () => reviews.filter(item => drafts[item.key].stage !== 'done');
const search = $('.search input');
const dialog = $('#example');
const chevron = '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 20 20" aria-hidden="true"><path d="m8 5 5 5-5 5"/></svg>';
const thumbs = new ResizeObserver(entries => {
  for (const {target, contentRect} of entries) {
    target.firstElementChild.style.transform = 'scale(' + contentRect.width / 340 + ')';
  }
});
function thumbnail(group) {
  return `<span class="thumb fit" aria-hidden="true">${$('#art-' + group.id).innerHTML}</span>`;
}
function fitArt(root) {
  root.querySelectorAll('.thumb').forEach(t => thumbs.observe(t));
}
$('#categories').innerHTML = collections.map(group => `
  <button class="collection" data-group="${group.id}">
    ${thumbnail(group)}
    <span class="row-info"><b>${group.name}</b><span>${group.entries.length} pieces <small></small></span></span>
    ${chevron}
  </button>`).join('');
fitArt($('#categories'));
$('#inventory').textContent = `${inventory.length} pieces across ${collections.length} collections`;

const viewButtons = all('.view-switch button');
for (const button of viewButtons) {
  button.onclick = () => {
    const key = button.dataset.view;
    if (key === 'gallery') showGallery(false);
    else openReview(key);
    button.focus({preventScroll:true});
  };
}

function setView(view, name = '') {
  const selected = view === 'review' ? current : 'gallery';
  for (const button of viewButtons) {
    button.setAttribute('aria-pressed', button.dataset.view === selected);
  }
  $('#gallery').hidden = view === 'review';
  $('.featured').hidden = view === 'library';
  $('#library').hidden = view !== 'library';
  $('.workspace').hidden = view !== 'review';
  $('#gallery-label').hidden = view !== 'gallery';
  $('#go-home').hidden = view === 'gallery';
  $('#piece').hidden = !name;
  $('#piece').textContent = name;
  $('#reset').hidden = view !== 'review';
  $('.search').hidden = view === 'review';
}
function focusView(selector) {
  $(selector).focus({preventScroll:true});
  const demo = $('#demo');
  const bounds = demo.getBoundingClientRect();
  // Enter from a link below the demo without nudging an already visible workspace.
  if (bounds.bottom < 1 || bounds.top >= window.innerHeight) {
    demo.scrollIntoView({block:'start', behavior:'instant'});
  }
}
function showGallery(focus = true) {
  search.value = '';
  const entering = $('.featured').hidden || $('#gallery').hidden;
  setView('gallery');
  if (entering) $('#gallery').scrollTop = 0;
  const pending = queue();
  if (!pending.some(item => item.key === current)) current = pending[0]?.key || 'page';
  const index = pending.findIndex(item => item.key === current);
  const item = pending[index];
  $('#count').textContent = pending.length;
  $('.queue').hidden = $('#featured-content').hidden = !item;
  $('.caught-up').hidden = !!item;
  for (const group of collections) {
    const row = $('#categories [data-group="' + group.id + '"]');
    const work = reviews.find(i => i.group === group);
    row.classList.toggle('featured-row', group === item?.group);
    row.removeAttribute('aria-current');
    if (!work) continue;
    const done = drafts[work.key].stage === 'done';
    row.querySelector('small').textContent = done ? (work.key === 'post' ? 'Scheduled' : 'Approved') : '1 to review';
    row.querySelector('small').classList.toggle('approved', done);
    const heading = row.querySelector('h5');
    heading.textContent = saved(work.key)[0];
    heading.dataset.long = String(heading.textContent.length > 30);
  }
  if (item) {
    $('#position').textContent = `${index + 1} of ${pending.length}`;
    $('#choose').innerHTML = pending.map(q => `<option value="${q.key}">${q.title}</option>`).join('');
    $('#choose').value = current;
    $('#previous').disabled = index === 0;
    $('#next').disabled = index === pending.length - 1;
    preview(saved(current), false, $('#stage'));
    $('#feature-title').textContent = item.title;
    $('#feature-meta').textContent = `${item.type}  ·  ${item.context}  ·  ${state().stage === 'edit' ? 'Editing' : 'Updated today'}`;
    $('#feature-description').textContent = item.description;
    $('#review-piece').innerHTML = (state().stage === 'edit' ? 'Continue editing' : item.action) + arrow;
    $('#browse').textContent = `View all ${item.group.entries.length} ${item.group.name.toLowerCase()}`;
  }
  if (focus) focusView('#queue-title');
  announce(item ? `${item.title}, ${$('#position').textContent} ready for review` : 'All drafts approved.');
}
function selectPiece(key) {
  current = key;
  showGallery(false);
}
function step(delta) {
  const pending = queue();
  const next = pending[pending.findIndex(item => item.key === current) + delta];
  if (next) selectPiece(next.key);
}
function queueStep(delta) {
  step(delta);
  const button = delta === 1 ? $('#next') : $('#previous');
  if (button.disabled) $('.queue button:enabled')?.focus({preventScroll:true});
}
$('#previous').onclick = () => queueStep(-1);
$('#next').onclick = () => queueStep(1);
$('#choose').onchange = e => selectPiece(e.target.value);
$('#review-piece').onclick = () => openReview(current);
// The featured preview shares its action with the keyboard-accessible Review button.
previews.connect();
$('#browse').onclick = () => showLibrary(reviews.find(item => item.key === current).group);
$('#go-home').onclick = () => showGallery();
all('a[href="#demo"], a[href="#top"]').forEach(a => a.onclick = () => showGallery(false));
$('#categories').onclick = e => {
  const row = e.target.closest('[data-group]');
  if (row) showLibrary(collections.find(group => group.id === row.dataset.group));
};

function showLibrary(group = null) {
  if (group) search.value = '';
  const query = search.value.trim().toLowerCase();
  if (!query && !group) return showGallery(false);
  const items = inventory.filter(item => {
    if (group) return item.group === group;
    const copy = item.key ? saved(item.key).join(' ') : item.headline;
    return [item.title, item.group.name, copy, item.text, item.context].join(' ').toLowerCase().includes(query);
  });
  setView('library');
  $('#gallery').scrollTop=0;
  for (const row of all('.collection')) {
    const selected=row.dataset.group===group?.id;
    row.classList.toggle('featured-row',selected);
    if(selected) row.setAttribute('aria-current','true');
    else row.removeAttribute('aria-current');
  }
  $('#library-title').textContent = group?.name || 'Search results';
  $('#result-count').textContent = items.length === 1 ? '1 piece' : items.length + ' pieces';
  const list = $('#items');
  list.scrollTop = 0;
  list.querySelectorAll('.thumb').forEach(t => thumbs.unobserve(t));
  list.innerHTML = items.map(item => {
    const draft = drafts[item.key];
    const status = draft ? ({edit:'Editing', done:item.key === 'post' ? 'Scheduled' : 'Approved'})[draft.stage] || 'Ready for review' : 'View';
    const label = draft ? saved(item.key)[0] : item.headline || item.group.name;
    return `<button class="library-row" data-item="${inventory.indexOf(item)}">
      ${thumbnail(item.group)}<span class="row-info"><b>${item.title}</b><span>${escapeHTML(label)}</span></span>
      <small>${status}</small>${chevron}</button>`;
  }).join('') || `<div class="no-results">${previews.icon('search')}
      <h3>No matches for “${escapeHTML(search.value.trim().slice(0,48))}”</h3>
      <p>Try a title, a topic, or a collection like “Emails”.</p>
      <button class="primary" id="clear-search">Clear search</button></div>`;
  list.querySelectorAll('[data-item]').forEach(row => {
    const item = inventory[row.dataset.item];
    const title = row.querySelector('h5');
    title.textContent = item.key ? saved(item.key)[0] : item.title;
    title.dataset.long = String(title.textContent.length > 30);
  });
  fitArt(list);
  if (group) focusView('#library-title');
  else announce($('#result-count').textContent + ' found');
}
search.oninput = () => showLibrary();
$('.search kbd').textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || event.isComposing) return;
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !$('.search').hidden) {
    event.preventDefault();
    search.focus();
    search.select();
    return;
  }
  if (event.key === 'Escape' && !$('#library').hidden) {
    event.preventDefault();
    showGallery();
  }
});
$('.queue').onkeydown = event => {
  if (event.target.matches('select') || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  queueStep(event.key === 'ArrowLeft' ? -1 : 1);
};
$('#items').onclick = e => {
  if (e.target.closest('#clear-search')) {
    showGallery(false);
    search.focus({preventScroll:true});
    return;
  }
  const row = e.target.closest('[data-item]');
  if (!row) return;
  openItem(inventory[row.dataset.item]);
};
all('[data-sample]').forEach(button => {
  const item = inventory.find(entry => entry.title===button.dataset.sample);
  button.onclick = () => openItem(item);
});
function openItem(item) {
  if (item.key) return openReview(item.key);
  if (item.example) return openExample(item.example);
  dialog.dataset.kind='excerpt';
  $('#example-title').textContent = item.title;
  $('#example-body').innerHTML = `<p class="example-meta">Orbit · ${item.group.name} · Sample excerpt</p><h3>${item.headline}</h3><p>${item.text}</p>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('#example-title').focus({preventScroll:true});
};

function launchAgenda() {
  const approved = reviews.filter(item => drafts[item.key].stage === 'done').length;
  const rows = reviews.map(({key}) => {
    const draft = drafts[key];
    const done = draft.stage === 'done';
    const status = done ? (key === 'post' ? 'Scheduled' : 'Approved') : draft.stage === 'edit' ? 'Editing' : 'Needs review';
    const timing = {page: 'orbit.app/launch', post: draft.slot, email: 'At trial signup'}[key];
    const symbol = $('.view-switch [data-view="' + key + '"] svg').outerHTML;
    return `<button class="agenda-row" data-open="${key}">
      <span class="agenda-icon" data-type="${key}" aria-hidden="true">${symbol}</span>
      <span class="agenda-copy">
        <span class="agenda-label">${flows[key].name} <span class="agenda-state" data-done="${done}">${status}</span></span>
        <strong>${escapeHTML(saved(key)[0])}</strong>
        <span class="agenda-time">${timing}</span>
      </span>
      ${chevron}
    </button>`;
  }).join('');
  return `<div class="agenda-summary"><span>Orbit launch</span><span>${approved} of 3 approved</span></div>
    <progress aria-label="Approved launch pieces" max="3" value="${approved}"></progress>
    <div class="agenda-list">${rows}</div>
    <p class="agenda-note">Open any item to review it. Nothing goes live in this demo.</p>`;
}

const journal = collections.find(group => group.id === 'article').entries;
const journalSlots = [['Mon', 2], ['Wed', 1], ['Fri', 3]];
function editorialAgenda() {
  return `<div class="agenda-summary"><span>Orbit Journal</span><span>This week · 3 articles</span></div>
    <div class="agenda-list">${journalSlots.map(([day, index]) => {
      const [topic, title] = journal[index];
      return `<button class="agenda-row" data-article="${index}">
        <span class="agenda-icon day">${day}</span>
        <span class="agenda-copy"><span class="agenda-label">${topic}</span><strong>${title}</strong></span>
        ${chevron}</button>`;
    }).join('')}</div>
    <p class="agenda-note">Select an article to read the draft excerpt.</p>`;
}

const examples = {
  privacy: {
    title: 'What can Panorama access?',
    content: () => `<p class="example-meta">Orbit · Sample workspace</p>
      <h3>Project access</h3><p>Choose the folder that contains your website. Panorama reads the project to understand what your product does and how your site is built.</p>
      <h3>Connected services</h3><p>You decide which accounts to connect. Panorama uses your Claude plan and the services you authorize to carry out the work.</p>
      <h3>In this demo</h3><p>Orbit is fictional. This preview has no access to your files, accounts, or keys.</p>`
  },
  goal: {
    title: 'Get 250 people to try Orbit',
    content: () => `<p class="example-meta">Orbit · Trial signups</p>
      <div class="goal-metric"><strong>161</strong> of 250 trials <span>64% complete</span></div><progress value="161" max="250" aria-label="Trial signups"></progress>
      <p>Orbit needs 89 more trials in three weeks. Last week, 38 people started a trial.</p>
      <h3>What to measure next</h3>
      <p>Track how many visitors from LinkedIn start a trial on the launch page. Then check how many create their first project after the welcome email.</p>
      <small>These are sample numbers. Approving a draft doesn’t change the trial count.</small>
      <button class="event" data-open="page"><b>Review the launch page ${arrow}</b></button>`
  },
  article: {
    title: 'The art of a quieter launch',
    content: () => `<p class="example-meta">Orbit Journal · Draft excerpt</p>
      <p>The most useful question at our last launch meeting was “Which version did we approve?” Three people opened three different links.</p>
      <h3>Give the decision a home</h3><p>Before the next launch, pick one place for the brief, the latest draft, and the decision. Put the link in every handoff. A teammate arriving halfway through should be able to see what changed and who signed off.</p>
      <h3>Try it on one page</h3><p>Start with the launch page. Choose a reviewer, agree on the one action a visitor should take, and put the approved headline beside the draft.</p>`
  },
  research: {
    title: 'The launch landscape',
    content: () => `<p class="example-meta">Orbit research · Sample findings</p>
      <h3>Who is signing up?</h3><p>Of Orbit’s last 100 trials, 62 came from marketing teams, 24 from agencies, and 14 from solo founders. Start with a campaign planning page for marketing teams.</p>
      <small>Source · Orbit signup survey</small>
      <h3>Where do people get stuck?</h3><p>91 people opened Orbit on their first day, but only 38 created a project. Test a welcome email with one action and measure project creation.</p>
      <small>Source · Orbit first-day product analytics</small>
      <h3>What earns a click?</h3><p>Practical tips earned six clicks per 100 impressions, compared with four for product updates and two for founder stories.</p>
      <small>Source · Orbit LinkedIn analytics, last 30 days</small>`
  },
  calendar: { title:'Launch calendar', content:launchAgenda },
  editorial: { title:'Editorial calendar', content:editorialAgenda }
};
function openExample(kind) {
  dialog.dataset.kind=kind;
  $('#example-title').textContent = examples[kind].title;
  $('#example-body').innerHTML = examples[kind].content();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('#example-title').focus({preventScroll:true});
}
all('[data-example]').forEach(button => button.onclick = () => openExample(button.dataset.example));
dialog.onclick = e => {
  const detail = e.target.closest('[data-detail]');
  if (detail) return openExample(detail.dataset.detail);
  const article = e.target.closest('[data-article]');
  if (article) {
    const [topic,title,text] = journal[Number(article.dataset.article)];
    dialog.dataset.kind='journal';
    $('#example-title').textContent=title;
    $('#example-body').innerHTML=`<p class="example-meta">Orbit Journal · ${topic}</p><p>${text}</p>
      <button class="agenda-back" data-calendar-back="${article.dataset.article}">${previews.icon('back')} Editorial calendar</button>`;
    dialog.scrollTop=0;
    $('#example-title').focus({preventScroll:true});
    return;
  }
  const back = e.target.closest('[data-calendar-back]');
  if (back) {
    openExample('editorial');
    dialog.querySelector('[data-article="'+back.dataset.calendarBack+'"]').focus({preventScroll:true});
    return;
  }
  const event = e.target.closest('[data-open]');
  if (event) {
    dialog.close();
    openReview(event.dataset.open);
    if (dialog.dataset.kind === 'skill') $('#demo').scrollIntoView({block:'start'});
  }
};
// Sample outputs from the six marketing skills featured on the site.
const skills = [
  {
    key:'analytics', name:'Understand your audience',
    summary:'Learn who your customers are, how they found you, and where they get stuck.',
    art:`<span class="sample-sheet audience-sheet">
      <b>Who started a trial?</b>
      <span class="sample-ribbon"><i></i><i></i><i></i></span>
      ${flows.page.metrics.map(([label,n])=>`<span class="sample-key">${label}<b>${n}%</b></span>`).join('')}
    </span>`,
    title:'Marketing teams lead signups',
    finding:'Marketing teams started 62 of Orbit’s last 100 trials. Across all audiences, only 38 people created a project on their first day.',
    next:'Show marketing teams how to plan a launch on the landing page. Then give new users a single first step in the welcome email.',
    action:'Read the audience research', example:'research'
  },
  {
    key:'conversion', name:'Improve your website',
    summary:'Tailor a page to what visitors need, whether they’re comparing services or ready to book.',
    art:`<span class="sample-sheet copy-sheet"><span class="sample-browser">orbit.app/launch</span>
      <span class="sample-revision"><del>Make room for great work.</del><ins>One home for every launch.</ins></span>
      <span class="sample-button">Start a free trial ${arrow}</span>
    </span>`,
    title:'Show teams what they can do with Orbit',
    finding:'“Make room for great work” could describe almost any tool. The draft names the work Orbit helps marketing teams do, from planning campaigns to reviewing creative.',
    next:'Compare the current page with the draft. Switch to agencies or solo founders to see how the copy and trial button change.',
    action:'Open the launch page', review:'page'
  },
  {
    key:'seo', name:'Get found in search',
    summary:'Match page titles and descriptions to the questions people search for.',
    art:`<span class="sample-sheet search-sheet">
      <span class="sample-query">${previews.icon('search')} product launch planner</span>
      <span class="sample-domain">${orbit} <span>orbit.app › launch</span></span>
      <span class="sample-link">Product launch planner for teams | Orbit</span>
      <span>Plan campaigns, assign owners, and review creative in one workspace.</span></span>`,
    title:'Help teams find the launch planner',
    finding:'A search result titled “Orbit” leaves the product’s purpose unclear. A more specific title pairs the product name with the task people are searching for.',
    next:'Use “Product launch planner for teams | Orbit” as the page title. Keep the description focused on planning campaigns and reviewing creative.',
    action:'View the landing page', review:'page'
  },
  {
    key:'content', name:'Plan your next articles',
    summary:'Turn customer questions into article briefs and put them on a publishing calendar.',
    art:`<span class="sample-sheet content-sheet"><b>Orbit Journal</b><span class="sheet-week">This week</span>
      ${journalSlots.map(([day,index])=>`<span class="sample-article"><span>${day}</span><b>${journal[index][0]}</b></span>`).join('')}
    </span>`,
    title:'Plan a week of practical articles',
    finding:'Orbit’s launch page explains the product. The journal can answer the questions a team has before it starts a trial.',
    next:'Start with a brief the team will read, follow up with a planning routine, and close the week with questions for a launch retrospective.',
    action:'Open the editorial calendar', example:'editorial'
  },
  {
    key:'creative', name:'Try different ad ideas',
    summary:'Compare headlines and visuals for the same campaign before you spend money on ads.',
    art:`<span class="sample-poster-set"><span class="sample-poster back"><b>One brief.<br>One team.</b></span><span class="sample-poster front">${orbit}<b>Ready for<br>takeoff?</b><span>Plan your launch →</span></span></span>`,
    title:'Two ways to introduce Orbit',
    finding:'One ad invites a team to plan its next launch. The other focuses on keeping everyone on the same brief.',
    next:'Open the LinkedIn draft to compare a practical tip, a product announcement, and a founder story.',
    action:'Open the LinkedIn post', review:'post'
  },
  {
    key:'tracking', name:'Check your analytics',
    summary:'Check that your analytics counts the actions you care about, from inquiries to purchases.',
    art:`<span class="sample-sheet track-sheet"><b>Trial signup events</b>
      ${[['page_view','Received'],['trial_started','Received'],['project_created','Check setup']].map(([event,status],i)=>`<span class="sample-event"><code>${event}</code><span>${i===2?'<i aria-hidden="true">!</i>':check}${status}</span></span>`).join('')}</span>`,
    title:'Can Orbit tell when someone creates a project?',
    finding:'Orbit can count visits and trial signups. It still needs to verify that the first project shows up in analytics.',
    next:'Start a test project from the welcome email. In a connected workspace, look for a single project_created event tied to that trial.',
    action:'Explore the welcome email', review:'email'
  }
];

function skillArt(skill) {
  return `<span class="skill-art" data-art="${skill.key}" aria-hidden="true">${skill.art}</span>`;
}
$('#skill-grid').innerHTML=skills.map(skill=>`
  <button class="skill-card" data-skill="${skill.key}" aria-haspopup="dialog">
    ${skillArt(skill)}
    <span class="skill-heading">${skill.name} ${arrow}</span>
    <span class="skill-description">${skill.summary}</span>
  </button>`).join('');
$('#skill-grid').onclick = e => {
  const button=e.target.closest('[data-skill]');
  if (!button) return;
  const skill=skills.find(s=>s.key===button.dataset.skill);
  dialog.dataset.kind='skill';
  $('#example-title').textContent=skill.name;
  $('#example-body').innerHTML=`${skillArt(skill)}
    <h3>${skill.title}</h3><p>${skill.finding}</p><p>${skill.next}</p>
    <button class="primary skill-action" ${skill.review?`data-open="${skill.review}"`:`data-detail="${skill.example}"`}>${skill.action} ${arrow}</button>`;
  dialog.showModal();
  dialog.scrollTop=0;
  $('#example-title').focus({preventScroll:true});
};

// Each principle illustrates the same Orbit launch. Only the Gallery can approve drafts.
const principleStage = $('#principle-stage');
const principleButtons = all('[data-principle]');
const principleNotes = all('.principle-description p');
const principleIcons = {
  context: '<path d="M4 5h16v14H4zM4 9h16M7 7h.1M9 7h.1"/>',
  code: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5M14 4l-4 16"/>',
  data: '<path d="M5 19v-6m7 6V5m7 14v-9"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  folder: '<path d="M3 7V5a1 1 0 0 1 1-1h6l2 3h8a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm0 3h18"/>',
  goal: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  device: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M2 20h20"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  test: '<path d="M8 3h8m-6 0v7L4 20q-.5 1 1 1h14q1.5 0 1-1l-6-10V3M8 14h8"/>'
};
const principleIcon = key => `<svg class="principle-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${principleIcons[key]}</svg>`;
const proofLabel = (icon,name) => `<div class="proof-label">${principleIcon(icon)}${name}</div>`;
const proofLink = (target,label) => `<button class="proof-link" data-proof="${target}">${label} ${arrow}</button>`;
const proofRow = (icon,name,value) => `<div class="proof-row">${principleIcon(icon)}<span>${name}</span><small>${value}</small></div>`;

function approvalExample() {
  const draft = drafts.page;
  const [title, body] = saved('page').map(escapeHTML);
  const approved = draft.stage === 'done';
  const action = {edit:'Continue editing',review:'Review draft',confirm:'Continue review',done:'View approval'}[draft.stage];
  return `<div class="proof-stack"><div class="proof-card approval-card">
    <div class="proof-top">${orbit}<span class="proof-status" data-approved="${approved}">${approved?'Approved':draft.stage==='edit'?'Editing':'Needs review'}</span></div>
    <div class="proof-flight"><strong>${title}</strong></div>
    <div class="proof-info"><strong>Product launch page</strong><p>${body}</p></div>
    <div class="proof-foot"><span>orbit.app/launch</span><button class="primary" data-proof="page">${action} ${arrow}</button></div>
  </div></div>`;
}
function contextExample() {
  return `<div class="proof-sources">
    ${proofRow('context','orbit.app','Website')}
    ${proofRow('code','orbit-web','Repository')}
    ${proofRow('data','Last 100 trials','Signup survey')}
    <div class="proof-card">${proofLabel('data','Audience insight')}
      <strong>62% of trials came from marketing teams.</strong>
      <p>Lead with the work they do every day, from planning campaigns to reviewing creative.</p>
      ${proofLink('research','See the research')}
    </div></div>`;
}
function checkExample() {
  return `<div class="proof-card">${proofLabel('check','Launch page checks')}
    <strong>orbit.app/launch</strong><p>Sample verification report</p>
    <div class="proof-checks">
      ${proofRow('check','Page loads','Passed')}
      ${proofRow('check','Trial button opens signup','Passed')}
      ${proofRow('check','Signup tracking','Passed')}
    </div>
    ${proofLink('checks','Simulate a failed check')}
  </div>`;
}
function goalExample() {
  return `<div class="proof-card">${proofLabel('goal','Orbit’s launch goal')}
    <div class="proof-total"><strong>161</strong> of 250 trials</div>
    <progress value="161" max="250" aria-label="Trials started"></progress>
    <div class="proof-pair"><div><b>38</b>New trials last week</div><div><b>89</b>Trials to go</div></div>
    ${proofLink('goal','View goal details')}
  </div>`;
}
function evidenceExample() {
  const sample = (name, count) => `<span>${name}<b>${count} of 50</b></span>
    <div aria-hidden="true">${'<i class="signup"></i>'.repeat(count)}${'<i></i>'.repeat(50-count)}</div>`;
  return `<div class="proof-card">${proofLabel('test','Trial signups · Sample experiment')}
    <strong>Which headline works better?</strong>
    <div class="proof-test">
      ${sample('Original', 4)}
      ${sample('New headline', 5)}
    </div>
    <div class="proof-result"><b>Too early to tell</b><p>One extra trial isn’t enough to say the new headline performs better.</p></div>
  </div>`;
}
function localExample() {
  return `<div class="proof-card">${proofLabel('device','Local workspace')}
    <strong>Orbit</strong><p>Project settings</p>
    <div class="proof-settings">
      ${proofRow('folder','Project folder','~/Sites/orbit')}
      ${proofRow('code','Claude','Your plan')}
      ${proofRow('lock','Credentials','On this device')}
    </div>
    ${proofLink('privacy','How access works')}
  </div>`;
}
const principleViews = {approval:approvalExample, context:contextExample, checks:checkExample, goal:goalExample, evidence:evidenceExample, local:localExample};

function selectPrinciple(button) {
  const key=button.dataset.principle;
  if (principleStage.dataset.active===key) return;
  principleButtons.forEach((item,i)=>{
    item.setAttribute('aria-pressed',String(item===button));
    principleNotes[i].setAttribute('aria-hidden',String(item!==button));
  });
  principleStage.dataset.active=key;
  principleStage.innerHTML=principleViews[key]();
}
for (const button of principleButtons) button.onclick=()=>selectPrinciple(button);
principleStage.onclick = e => {
  const button=e.target.closest('[data-proof]');
  if(!button) return;
  const key=button.dataset.proof;
  if(key==='page') {
    openReview('page');
  } else if(key==='checks') {
    const row=principleStage.querySelector('.proof-checks .proof-row:last-child');
    const failed=row.classList.toggle('failed');
    row.querySelector('small').textContent=failed?'Event missing':'Passed';
    row.querySelector('svg').innerHTML=failed?'<path d="M12 5v9m0 4v.2"/>':principleIcons.check;
    button.innerHTML=(failed?'Restore passing check':'Simulate a failed check')+' '+arrow;
    announce(failed?'The sample signup event is missing.':'All three sample checks passed.');
  } else {
    openExample(key);
  }
};
selectPrinciple(principleButtons[0]);

setup();
showGallery(false);
