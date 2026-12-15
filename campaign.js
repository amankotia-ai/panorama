(() => {
  'use strict';

  const find = selector => document.querySelector(selector);
  const getAll = selector => Array.from(document.querySelectorAll(selector));
  const dialog = find('#detail');
  const evidence = {
    visitors: {
      source: 'Google Analytics',
      icon: 'analytics',
      title: 'Who visits Orbit?',
      caption: '25,000 visitors · September',
      columns: ['Audience', 'Visitors', 'Share'],
      rows: [['Marketing teams', '7,750', '31%'], ['Agencies', '9,250', '37%'], ['Solo founders', '8,000', '32%']],
      summary: 'Marketing teams account for just under a third of visits. Panorama compares that share with the people who actually started trials.'
    },
    signups: {
      source: 'HubSpot',
      icon: 'hubspot',
      title: 'Who starts a trial?',
      caption: '400 trials · September',
      columns: ['Audience', 'Trials', 'Share'],
      rows: [['Marketing teams', '248', '62%'], ['Agencies', '96', '24%'], ['Solo founders', '56', '14%']],
      summary: 'Of the 7,750 marketing team visitors, 248 started a trial. That’s a 3.2% signup rate, twice the 1.6% average across the site.'
    },
    messages: {
      source: 'Intercom',
      icon: 'intercom',
      title: 'What do teams ask about?',
      caption: '86 conversations with marketing teams · September',
      columns: ['Most discussed topic', 'Chats'],
      rows: [['Shared launch plans', '44'], ['Reviewing creative', '25'], ['Reporting', '17']],
      quote: '“Our launch brief is in a doc, dates are in a spreadsheet, and approvals are in chat. Can we keep the whole launch in Orbit?”'
    }
  };

  // The team experiment is historical. Comparing a different brief never
  // changes its baseline, chart or proposed follow-up.
  const testedPage = find('#page .team-art').cloneNode(true);
  const campaigns = [
    {
      brief:'Show teams how to plan a launch together.',
      headline:['One home for','every launch.'],
      features:['Shared briefs','Task owners','Approvals'],
      post:'Brief in a doc, approvals in chat? Give your team one place to plan the launch.',
      art:['One team.','One plan.'], link:'Plan a launch together',
      subject:['Your next launch,','all in one place.'],
      email:'Bring the team into one shared plan. Assign owners, review drafts, and see what’s ready to go.',
      action:'Plan a launch'
    },
    {
      brief:'Help agencies get faster client approvals.',
      headline:['Client approvals,','in one place.'],
      features:['Review links','Comments','Sign-off'],
      post:'Which version did the client approve? Put feedback and sign-off beside the draft.',
      art:['One link.','One review.'], link:'Get client sign-off',
      subject:['One link for','client feedback.'],
      email:'Send your client a private review link. They can comment on the draft and approve the final version there.',
      action:'Start a review'
    },
    {
      brief:'Help solo founders run their first launch.',
      headline:['Your launch,','minus the chaos.'],
      features:['Checklists','Due dates','Reminders'],
      post:'Launching solo? Set a date and work back from it with a checklist you can reuse.',
      art:['One founder.','One plan.'], link:'Build a launch checklist',
      subject:['Ready for','launch day?'],
      email:'Pick a launch date and add your tasks. Orbit keeps the next deadline in view, from first draft to launch day.',
      action:'Plan my launch'
    }
  ];
  function headline(element,lines) {
    const emphasis = document.createElement('em');
    emphasis.textContent = lines[1];
    element.replaceChildren(lines[0], document.createElement('br'), emphasis);
  }
  let activeAudience;
  function showCampaign(index) {
    if (index === activeAudience) return;
    activeAudience = index;
    const c = campaigns[index];
    getAll('.outputs .preview').forEach(card => card.dataset.orbitVariant = index);
    const [name,,description,action] = flows.page.options[index];
    find('.brief span').textContent = c.brief;
    find('.brief').setAttribute('aria-label',name + '. ' + c.brief + ' Change audience.');
    headline(find('#page h3'), c.headline);
    find('#page .team-art p').textContent = description;
    find('#page .orbit-button').firstChild.textContent = action + ' ';
    getAll('#page .features span').forEach((el,i) => el.textContent = c.features[i]);
    find('#post .social p').textContent = c.post;
    headline(find('#post .post-art strong'),c.art);
    find('#post .post-link').firstChild.textContent = c.link + ' ';
    headline(find('#email h3'),c.subject);
    find('#email .stationery p + p').textContent = c.email;
    find('#email .orbit-button').firstChild.textContent = c.action + ' ';
  }
  document.addEventListener('orbit:audience',event => showCampaign(event.detail));
  showCampaign(drafts.page.option);

  // Narrow screens show one full-size draft beneath the same three branches.
  const switcher = getAll('.draft-switch button');
  switcher.forEach(button => button.addEventListener('click', () => {
    switcher.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    find('.outputs').dataset.selected = button.getAttribute('aria-controls');
  }));

  const sourceIds = Object.keys(evidence);
  const pieceIds = ['page', 'post', 'email'];
  const pieceNames = {page:'Landing page', post:'LinkedIn post', email:'Launch email'};
  const detailTitle = find('#detail-title');
  const content = find('#detail-content');
  let currentGroup;
  let currentIndex;

  function sourceView(id) {
    const data = evidence[id];
    detailTitle.innerHTML = '<svg aria-hidden="true" class="source-logo"><use href="#' + data.icon + '"/></svg>' + data.source;
    const labels = data.columns.map(name => '<th scope="col">' + name + '</th>').join('');
    const rows = data.rows.map(([label, ...values]) =>
      '<tr><th scope="row">' + label + '</th>' +
      values.map(value => '<td>' + value + '</td>').join('') + '</tr>').join('');
    content.innerHTML = '<div class="evidence"><small>' + data.caption + '</small><h3>' + data.title + '</h3>' +
      '<table><thead><tr>' + labels + '</tr></thead><tbody>' + rows + '</tbody></table>' +
      (data.quote ? '<blockquote>' + data.quote + '</blockquote>' : '<p>' + data.summary + '</p>') + '</div>';
  }

  function showDetail(group, id) {
    currentGroup = group;
    currentIndex = group.indexOf(id);
    const isSource = group === sourceIds;
    if (isSource) {
      sourceView(id);
    } else {
      detailTitle.textContent = pieceNames[id];
      const clone = find('#' + id).cloneNode(true);
      clone.removeAttribute('id');
      content.replaceChildren(clone);
    }
    find('#detail-step').textContent = 'Orbit · Sample ' + (isSource ? 'data' : 'draft') + ' · ' + (currentIndex + 1) + ' of 3';
    find('#next-detail span').textContent = isSource ? 'Next source' : 'Next draft';
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  getAll('[data-draft]').forEach(button => button.addEventListener('click', () => showDetail(pieceIds, button.dataset.draft)));
  getAll('[data-source]').forEach(button => button.addEventListener('click', () => showDetail(sourceIds, button.dataset.source)));
  getAll('[data-review]').forEach(button => button.addEventListener('click', () => showDetail(pieceIds, button.dataset.review)));
  find('#next-detail').addEventListener('click', () => showDetail(currentGroup, currentGroup[(currentIndex + 1) % currentGroup.length]));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });

  // Both series use cumulative visitors and signups through the end of each day.
  const visitors = [320,685,1060,1390,1810,2120,2490,2860,3200,3540,3930,4310,4660,5000];
  const teamTrials = [9,22,33,50,69,79,103,115,141,150,179,198,216,240];
  const originalTrials = [8,18,32,39,58,64,75,92,97,106,125,133,147,160];
  const rates = trials => trials.map((count,i) => 100 * count / visitors[i]);
  const team = rates(teamTrials);
  const original = rates(originalTrials);
  const plot = find('#plot');
  const day = find('#day');
  const readout = find('#readout');
  const performancePanel = find('#performance');
  const last = visitors.length - 1;
  let points = [];
  let tickCenters = [];

  // The previews belong to the completed test, even after edits in the Gallery.
  const originalHero = testedPage.cloneNode(true);
  originalHero.querySelector('h3').textContent = originalPage[0];
  originalHero.querySelector('p').textContent = originalPage[1];
  originalHero.querySelector('.orbit-button').textContent = originalPage[2];
  originalHero.append(find('#dashboard').content.cloneNode(true));
  find('.original-image').append(originalHero);
  find('.team-image').append(testedPage.cloneNode(true));

  // With equally spaced days, harmonic-mean slopes preserve each observed
  // peak and trough without inventing a higher or lower signup rate.
  function curve(coords, start = 'M') {
    const slopes = coords.slice(1).map((point,i) => point.y - coords[i].y);
    const tangent = i => {
      if (i === 0) return slopes[0];
      if (i === slopes.length) return slopes[i-1];
      const a = slopes[i-1], b = slopes[i];
      return a*b > 0 ? 2*a*b/(a+b) : 0;
    };
    const step = (coords[1].x - coords[0].x) / 3;
    return coords.reduce((path, point, i) => {
      if (!i) return start + point.x + ',' + point.y;
      const prev = coords[i-1];
      return path + 'C' + (prev.x + step) + ',' + (prev.y + tangent(i-1)/3) + ' ' +
        (point.x - step) + ',' + (point.y - tangent(i)/3) + ' ' + point.x + ',' + point.y;
    }, '');
  }

  function chart() {
    const {width,height} = plot.getBoundingClientRect();
    if (!width || !height) return;
    const small = width <= 425;
    const left = small ? 27 : 32, right = small ? 54 : 62;
    const bottom = height - 30;
    const x = i => left + i * (width - left - right) / last;
    const y = rate => 12 + (5 - rate) / 3 * (bottom - 12);
    const coords = series => series.map((rate,i) => ({x:x(i),y:y(rate)}));
    const base = coords(original), variant = coords(team);
    const ticks = width < 310 ? [0,6,last] : small ? [0,4,9,last] : [0,3,6,9,last];
    const grid = [2,3,4,5].map(rate =>
      '<text x="0" y="' + (y(rate)+4) + '">' + rate + '%</text>' +
      '<path class="gridline" d="M' + left + ' ' + y(rate) + 'H' + x(last) + '"/>');
    const labels = ticks.map(i =>
      '<text class="date-tick" x="' + x(i) + '" y="' + (height-4) + '" text-anchor="' +
        (i === 0 ? 'start' : i === last ? 'end' : 'middle') + '">Oct ' + (i+1) + '</text>');
    const gap = '<path d="' + curve(variant) + curve([...base].reverse(),'L') + 'Z" fill="var(--team)" fill-opacity=".075"/>';
    const lines = [base,variant].map((data,i) => {
      const {x:cx, y:cy} = data[last];
      return '<g class="' + (i ? 'leader' : 'comparison') + '">' +
        '<path class="curve" d="' + curve(data) + '"/>' +
        (i ? '<circle cx="' + cx + '" cy="' + cy + '" r="10" fill="var(--team)" opacity=".12"/>' : '') +
        '<circle class="endpoint" cx="' + cx + '" cy="' + cy + '" r="5.25"/></g>';
    });
    day.style.setProperty('--plot-start',left+'px');
    day.style.setProperty('--plot-end',right+'px');
    points = variant.map((point,i) => ({x:point.x,team:point.y,original:base[i].y}));
    plot.innerHTML = [...grid,...labels,gap,...lines,'<g id="cursor"></g>'].join('');
    tickCenters = getAll('#plot .date-tick').map(tick => {
      const box = tick.getBBox();
      return {tick, center:box.x + box.width/2};
    });
    renderDay(Number(day.value)-1,!dateTag.hidden);
  }

  // Keep the labels on the lines and the report totals on the same day.
  const period = find('#test-period');
  const rows = getAll('#performance .page-result');
  const lift = find('.lift span');
  const rateTags = readout.querySelectorAll('b');
  const dateTag = readout.querySelector('time');
  const number = new Intl.NumberFormat('en-US');

  function renderDay(i, active) {
    if (!points.length) return;
    const point = points[i];
    const date = 'Oct ' + (i + 1);
    const values = [team[i],original[i]].map(v => v.toFixed(1) + '%');
    const totals = [teamTrials[i],originalTrials[i]];
    const delta = Math.round(100 * (teamTrials[i] - originalTrials[i]) / originalTrials[i]);
    const isFinal = i === last;
    day.setAttribute('aria-valuetext', date + ', team page ' + values[0] + ' (' + totals[0] +
      ' trials), original ' + values[1] + ' (' + totals[1] + ' trials), ' + delta + '% lift.');
    period.textContent = i ? 'Oct 1–' + (i + 1) : date;
    lift.textContent = delta + '% lift';
    rows.forEach((row,j) => {
      row.querySelector('.result-copy span').textContent = values[j] + ' of ' + number.format(visitors[i]) + ' visitors';
      row.querySelector('strong span').textContent = totals[j];
    });

    // On days where the rates almost coincide, separate the two labels
    // while leaving the dots on the actual measured values.
    const extra = Math.max(0, 29 - (point.original - point.team)) / 2;
    const y = [point.team - extra,point.original + extra];
    rateTags.forEach((tag,j) => {
      tag.textContent = values[j];
      tag.style.left = point.x + 12 + 'px';
      tag.style.top = y[j] + 'px';
    });
    dateTag.hidden = !active;
    dateTag.textContent = date;
    dateTag.style.left = Math.max(30,point.x) + 'px';
    for (const {tick,center} of tickCenters) {
      tick.style.visibility = active && Math.abs(center - point.x) < 54 ? 'hidden' : '';
    }
    const dim = !isFinal ? '<rect x="' + point.x + '" width="' + (plot.clientWidth-point.x) +
      '" height="' + (plot.clientHeight-24) + '" fill="white" opacity=".69"/>' : '';
    const marks = active ?
      '<path d="M' + point.x + ' 8V' + (plot.clientHeight-25) + '" stroke="#a4a8bd" stroke-dasharray="3 3"/>' +
      '<circle cx="' + point.x + '" cy="' + point.team + '" r="5.5" stroke="white" stroke-width="2" fill="var(--team)"/>' +
      '<circle cx="' + point.x + '" cy="' + point.original + '" r="5" stroke="white" stroke-width="2" fill="var(--original)"/>' : '';
    find('#cursor').innerHTML = dim + marks;
  }

  function inspectDay() { renderDay(Number(day.value)-1,true); }
  function hideDay() {
    day.value = String(last+1);
    renderDay(last,false);
  }
  day.addEventListener('input', inspectDay);
  day.addEventListener('focus', inspectDay);
  day.addEventListener('blur', hideDay);
  day.addEventListener('keydown', event => {
    if (event.key === 'Escape') hideDay();
  });
  day.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const rect = day.getBoundingClientRect();
    const value = String(1 + Math.round(last * (event.clientX - rect.left) / rect.width));
    if (value === day.value && !dateTag.hidden) return;
    day.value = value;
    inspectDay();
  });
  day.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse') day.focus({preventScroll:true});
  });
  day.addEventListener('pointercancel', hideDay);
  day.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && !day.matches(':focus-visible')) hideDay();
  });
  new ResizeObserver(chart).observe(plot);
  chart();

  const testPanel = find('#test-panel');
  const compare = find('#compare');
  function offer(index) {
    const page = testedPage.cloneNode(true);
    if (index === 1) {
      page.querySelector('h3').innerHTML = 'Your launch plan,<br><em>ready to use.</em>';
      page.querySelector('p').textContent = 'Start a trial with a shared checklist of tasks, owners, and deadlines.';
      page.querySelector('.orbit-button').firstChild.textContent = 'Get the launch template ';
    }
    find('#proposed').replaceChildren(page);
    getAll('[data-offer]').forEach(option => option.setAttribute('aria-pressed', Number(option.dataset.offer) === index));
  }

  function setTest(open) {
    const report = find('.report');
    hideDay();
    if (open) {
      report.style.minHeight = report.getBoundingClientRect().height + 'px';
      offer(1);
    } else {
      report.style.minHeight = '';
    }
    performancePanel.hidden = open;
    testPanel.hidden = !open;
    compare.setAttribute('aria-expanded', open);
    compare.querySelector('span').textContent = open ? 'Back to results' : 'Preview the next test';
    if (open && report.getBoundingClientRect().top < 0) report.scrollIntoView({block:'center'});
  }

  compare.addEventListener('click', () => setTest(testPanel.hidden));
  getAll('[data-offer]').forEach(button => button.addEventListener('click', () => offer(Number(button.dataset.offer))));
  window.addEventListener('resize', () => {
    if (!testPanel.hidden) find('.report').style.minHeight = '';
  });
})();
