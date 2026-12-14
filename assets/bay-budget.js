(() => {
  const form = document.getElementById('bay-budget');
  const message = document.getElementById('inquiryMessage');
  if (!form || !message) return;
  const results = document.getElementById('budget-results');
  const actions = document.getElementById('budget-actions');
  const feedback = document.getElementById('budget-feedback');
  const counts = [...form.querySelectorAll('[name^="qty"]')];
  const cents = input => Math.round(input.valueAsNumber * 100);
  const usd = n => n == null ? 'To confirm' : '$' + (n / 100).toLocaleString('en-US', {maximumFractionDigits:2,minimumFractionDigits:n % 100 ? 2 : 0});
  let copied = '', summary = '', interacted = false;
  function draw() {
    feedback.textContent = '';
    const values = counts.map(el => el.valueAsNumber);
    const bays = values.reduce((a,b) => a + b, 0);
    const invalid = form.querySelector('input:invalid');
    actions.hidden = !!invalid || !bays;
    summary = '';
    if (actions.hidden) {
      results.textContent = invalid ? 'Check bay counts (whole numbers from 0 to 999) and costs (non-negative USD, up to two decimals).' : 'Choose at least one bay to calculate your estimate.';
      return;
    }
    const equipment = values.reduce((sum,n,i)=>sum + n * Number(counts[i].dataset.price) * 100,0);
    const [labor,site,delivery,annual] = ['labor','site','delivery','annual'].map(name=>{
      const field = form.elements.namedItem(name);
      return field.value === '' ? null : cents(field);
    });
    const charges = [
      ['Equipment', equipment],
      ['Installation × ' + bays, labor === null ? null : labor * bays],
      ['Shared work',site], ['Delivery & import',delivery]
    ];
    const known = charges.reduce((sum,[,v])=>v == null ? sum : sum+v,0);
    const pending = charges.filter(([,v])=>v == null).length;
    const label = pending ? 'Known one-time subtotal' : 'Estimated one-time cost';
    const title = document.createElement('h3');
    title.textContent = bays + (bays===1?' bay':' bays');
    const list = document.createElement('dl');
    for (const [item,price] of [...charges,[label,known],['Annual costs (separate)',annual]]) {
      const term = document.createElement('dt'), amount = document.createElement('dd');
      term.textContent = item;
      amount.textContent = usd(price);
      list.append(term,amount);
    }
    const note = document.createElement('p');
    note.textContent = pending ? pending + ' one-time cost ' + (pending===1?'category still needs':'categories still need') + ' a quote.' : 'Includes the one-time estimates you entered. Confirm all costs with suppliers.';
    results.replaceChildren(title,list,note);
    const packages = values.map((n,i)=>n? n+' × '+['Standard','Flagship','Performance'][i]:'').filter(Boolean).join(', ');
    summary = 'P8 planning estimate (USD) — ' + packages + '. ' + [...charges,[label,known],['Annual costs (separate)',annual]].map(([k,v])=>k+': '+usd(v)).join('. ') + '. Please confirm package contents, delivery and installation scope.';
  }
  form.addEventListener('input',()=>{
    draw();
    if (summary && !interacted) {
      interacted = true;
      window.pgmAnalytics?.event('budget_calculated');
    }
  });
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('reset',()=>setTimeout(draw,0));
  actions.querySelector('a').addEventListener('click',event=>{
    if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    draw();
    if (!summary) return event.preventDefault();
    const quote = message.form;
    if (quote.elements.product_id.value !== 'P8' || !['installation','system'].includes(quote.elements.inquiry_type.value)) {
      event.preventDefault();
      feedback.textContent = 'Choose P8 and installation planning or a complete system in the inquiry first. Your current selection is unchanged.';
      return;
    }
    const lines = message.value.split('\n');
    const index = copied ? lines.indexOf(copied) : -1;
    if (index !== -1) lines[index] = summary;
    const next = index !== -1 ? lines.join('\n') : [message.value,summary].filter(Boolean).join('\n\n');
    if (next.length > message.maxLength) {
      event.preventDefault();
      feedback.textContent = 'Please shorten your project details to make room for this estimate.';
      return;
    }
    if (next !== message.value) window.pgmAnalytics?.event('budget_added');
    message.value = next;
    copied = summary;
    document.getElementById('estimate-status').textContent = 'Your editable estimate is in Project details below. Add your destination and site notes before sending.';
  });
  message.form.addEventListener('reset',()=>{
    copied = '';
    document.getElementById('estimate-status').textContent = '';
  });
  form.hidden = false;
  draw();
})();
