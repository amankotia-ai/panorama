(() => {
  'use strict';
  const menu = $('#main-nav');
  const toggle = $('#menu-toggle');
  function setMenu(open) {
    menu.toggleAttribute('data-open',open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open ? 'Close navigation' : 'Open navigation');
  }
  toggle.addEventListener('click', () => {
    const opening = !menu.hasAttribute('data-open');
    setMenu(opening);
    if (opening) menu.querySelector('a').focus({preventScroll:true});
  });
  document.addEventListener('click',event => {
    if (!toggle.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin',event => {
    if (!menu.contains(event.target) && !toggle.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape' && menu.hasAttribute('data-open')) {
      setMenu(false);
      toggle.focus({preventScroll:true});
    }
  });
  matchMedia('(max-width:820px)').addEventListener('change',() => setMenu(false));
  all('[data-dismiss]').forEach(button => {
    button.addEventListener('click',() => button.closest('dialog').close());
  });
  all('[data-lab]').forEach(button => {
    button.addEventListener('click',() => openSkill(button.dataset.lab,false,Number(button.dataset.item)));
  });
  all('[data-editable]').forEach(button => {
    button.addEventListener('click',() => reviewHere(button.dataset.editable));
  });

  // The planner is a local brief template. No account, network or storage.
  const planner = $('#planner');
  const form = $('#brief-form');
  const output = $('#brief-output');
  const content = $('#brief-copy');
  const status = $('#brief-message');
  const fields = form.elements;
  const templates = {
    trial: {
      page: 'Show one task a new user can finish on day one. Put “Start a trial” beside a short example of the finished work.',
      reach: 'Post a before-and-after walkthrough on LinkedIn. Link to the trial page, then send new users a welcome email that takes them straight to that task.',
      measure: 'Track trial starts per visitor and how many trial users finish the task within 24 hours. Test a starter template against an empty workspace.'
    },
    demo: {
      page: 'Open with a costly problem the buyer recognizes. Show how the product solves it and put a booking calendar next to a short demo agenda.',
      reach: 'Run a search ad for the problem you solve. Use the same phrase on the booking page. Email each prospect one question about their current process before the call.',
      measure: 'Track attended demos per visitor and the percentage that become qualified opportunities. Test a 15-minute walkthrough against a longer consultation.'
    },
    buy: {
      page: 'Feature one product, show it in use, and put the price, delivery details, and checkout button together.',
      reach: 'Pair a product demonstration with a close-up still in two paid social ads. Send both to the same product page. Follow up with opted-in shoppers who left items in their cart.',
      measure: 'Compare purchases and cost per order for each ad. Check the margin on those orders before increasing spend.'
    },
    return: {
      page: 'Give returning customers a short path back to their last purchase. Show a complementary product alongside a simple reorder option.',
      reach: 'Email opted-in buyers near the time they usually order again. Split them into two groups and compare a reorder reminder with a related product recommendation.',
      measure: 'Compare repeat purchases and revenue per recipient over 30 days. Keep a small group out of the email campaign to estimate how many would have returned anyway.'
    }
  };
  let plainText = '';
  function editBrief() {
    form.hidden = false;
    output.hidden = true;
    planner.setAttribute('aria-labelledby','planner-heading');
    planner.scrollTop = 0;
    fields.business.focus({preventScroll:true});
  }
  all('[data-start]').forEach(button => button.addEventListener('click',() => {
    planner.showModal();
    if (!form.hidden) editBrief();
  }));
  $('#sample-brief').onclick = () => {
    fields.business.value = 'Orbit';
    fields.audience.value = 'Marketing teams';
    fields.benefit.value = 'Plan a launch in one place';
    fields.goal.value = 'trial';
    fields.business.focus();
  };
  $('#edit-brief').onclick = editBrief;
  for (const input of [fields.business,fields.audience,fields.benefit]) {
    input.addEventListener('input',() => input.setCustomValidity(''));
  }
  form.addEventListener('submit',event => {
    event.preventDefault();
    for (const input of [fields.business,fields.audience,fields.benefit]) {
      if (!input.value.trim()) {
        input.setCustomValidity('Please fill out this field.');
        input.reportValidity();
        return;
      }
    }
    const goal = fields.goal.selectedOptions[0].textContent;
    const outline = templates[fields.goal.value];
    const product = fields.business.value.trim();
    const audience = fields.audience.value.trim();
    const benefit = fields.benefit.value.trim().replace(/[.!?]+$/, '') || fields.benefit.value.trim();
    const verb = benefit.replace(/^[A-Z](?=[a-z])/,ch => ch.toLowerCase());
    const variant = {
      trial: ['Start a trial','Try ' + product + ' on your next project.'],
      demo: ['Book a demo','See how it works in a walkthrough built around your questions.'],
      buy: ['Shop now','Explore the collection and find the right fit.'],
      return: ['Order again','Pick up where you left off with your next order.']
    }[fields.goal.value];
    const lines = [
      ['h2',product + ' · Campaign brief'],
      ['p',audience + ' · ' + goal],
      ['h3','Landing page draft'],
      ['p',benefit + ' with ' + product + '.'],
      ['p','For ' + audience.replace(/^[A-Z](?=[a-z])/,ch => ch.toLowerCase()) + '. ' + variant[1]],
      ['p',variant[0]],
      ['h3','Email subject'],
      ['p','Ready to ' + verb + '?'],
      ['h3','What to build'], ['p',outline.page],
      ['h3','How to reach them'], ['p',outline.reach],
      ['h3','How to measure it'], ['p',outline.measure]
    ];
    content.replaceChildren(...lines.map(([tag,text]) => {
      const element = document.createElement(tag);
      element.textContent = text;
      return element;
    }));
    content.firstElementChild.id = 'brief-heading';
    const sample = document.createElement('div');
    sample.className = 'brief-sample';
    const exampleLines = Array.from(content.children).slice(3,6);
    exampleLines[0].before(sample);
    sample.append(...exampleLines);
    plainText = lines.map(([tag,text]) => (tag==='h3' ? '\n' : '')+text).join('\n');
    planner.setAttribute('aria-labelledby','brief-heading');
    form.hidden = true;
    output.hidden = false;
    status.textContent = '';
    planner.scrollTop = 0;
    content.focus({preventScroll:true});
  });
  $('#copy-brief').onclick = async () => {
    try {
      await navigator.clipboard.writeText(plainText);
      status.textContent = 'Brief copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(content);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'The brief is selected. Use Copy or download the text file.';
    }
  };
  $('#save-brief').onclick = () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([plainText+'\n'],{type:'text/plain;charset=utf-8'}));
    link.download = 'Panorama-campaign-brief.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href),30000);
  };
})();
