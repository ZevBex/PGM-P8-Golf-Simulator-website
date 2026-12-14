(() => {
  'use strict';
  const menu = document.getElementById('contentNav');
  const toggle = document.getElementById('contentMenu');
  const closeMenu = () => { menu?.classList.remove('open'); toggle?.setAttribute('aria-expanded', 'false'); };
  toggle?.addEventListener('click', () => { const open = menu.classList.toggle('open'); toggle.setAttribute('aria-expanded', String(open)); });
  menu?.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && menu?.classList.contains('open')) { closeMenu(); toggle.focus(); } });
  const form = document.getElementById('contentInquiry');
  if (!form) return;
  const status = document.getElementById('inquiryStatus');
  const submit = form.querySelector('[type="submit"]');
  const context = window.pgmInquiry?.attach(form);
  const production = location.protocol === 'https:' && ['mypgmgolf.com', 'www.mypgmgolf.com'].includes(location.hostname) && !window.__PGM_LOCAL_PREVIEW__;
  let widget, loading, busy = false;
  function message(text, error = false) { status.textContent = text; status.classList.toggle('error', error); }
  const messageBox = form.querySelector('textarea[name="message"]');
  const product = form.querySelector('[name="product_id"]');
  if (messageBox && product) {
    const originalHint = messageBox.placeholder;
    const hint = document.createElement('small');
    hint.className = 'model-hint';
    hint.id = 'returnHint';
    hint.textContent = 'New bay or retrofit? Include the number of bays, clear dimensions per bay, floor level changes, return path and any existing tee-up equipment. Estimates are fine.';
    messageBox.before(hint);
    const syncHint = () => {
      hint.hidden = product.value !== 'MNQHQJ002';
      messageBox.placeholder = hint.hidden ? originalHint : 'Describe the hitting area and how the ball should return.';
      if (hint.hidden) messageBox.removeAttribute('aria-describedby');
      else messageBox.setAttribute('aria-describedby', hint.id);
    };
    product.addEventListener('change', syncHint);
    form.addEventListener('reset', () => queueMicrotask(syncHint));
    syncHint();
  }

  const brief = document.querySelector('[data-add-brief]');
  if (brief && messageBox) {
    brief.dataset.ready = 'true';
    const itemized = 'Please itemize one commercial P8 bay. List the detector, projector, computer, screen, enclosure and playing surface. Separate one-time equipment costs, recurring software or support fees, delivery and installation. Identify exclusions and work for a local contractor.';
    brief.addEventListener('click', () => {
      const feedback = document.getElementById('briefStatus');
      if (product.value !== 'P8' || form.elements.inquiry_type.value !== 'system') {
        feedback.textContent = 'Select the P8 complete system in the form to use this brief. Your current selection is unchanged.';
        return;
      }
      if (!messageBox.value.includes(itemized)) {
        const next = [messageBox.value, itemized].filter(Boolean).join('\n\n');
        if (next.length > messageBox.maxLength) {
          feedback.textContent = 'Please shorten your project notes to make room for the quote brief.';
          return;
        }
        messageBox.value = next;
        window.pgmAnalytics?.event('quote_brief_added');
      }
      feedback.textContent = 'One-bay brief added. Edit the project details and add your destination before sending.';
    });
    form.addEventListener('reset', () => { document.getElementById('briefStatus').textContent = ''; });
  }
  function loadVerification() {
    if (!production) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise((resolve, reject) => {
      const render = () => {
        try {
          widget = window.turnstile.render('#inquiryVerification', { sitekey: '0x4AAAAAAFxdTlGHk155eZ73', action: 'inquiry', theme: 'dark', size: 'flexible' });
          resolve();
        } catch (error) { loading = null; reject(error); }
      };
      if (window.turnstile) return render();
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; script.async = true;
      const timer = setTimeout(() => { script.remove(); loading = null; reject(new Error('Verification could not load. Please try again.')); }, 15000);
      script.onload = () => { clearTimeout(timer); render(); };
      script.onerror = () => { clearTimeout(timer); script.remove(); loading = null; reject(new Error('Verification could not load. Please check your connection.')); };
      document.head.append(script);
    });
    return loading;
  }
  if (production) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); loadVerification().catch(error => message(error.message, true)); }
    }, { rootMargin: '150px' });
    observer.observe(form);
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || !form.reportValidity()) return;
    if (!production) return message('Local preview only — no inquiry was sent.');
    busy = true; submit.disabled = true; form.setAttribute('aria-busy', 'true'); message('Sending your inquiry…');
    const original = submit.textContent; submit.textContent = 'SENDING…';
    const controller = new AbortController();
    let timer;
    let reason = 'verification';
    try {
      await loadVerification();
      const token = window.turnstile.getResponse(widget);
      if (!token) throw new Error('Please complete the verification above the send button.');
      const values = new FormData(form);
      const country = String(values.get('country') || '').trim();
      const company = String(values.get('companyInfo') || '').trim();
      const selection = context?.read();
      const selectionText = selection ? `Product: ${selection.productName}\nProduct ID: ${selection.productId}\nInquiry type: ${selection.inquiryLabel}\nOrigin page: https://mypgmgolf.com/${selection.sourcePath}\n` : '';
      const payload = {
        kind: 'inquiry', token,
        name: String(values.get('name') || '').trim(), email: String(values.get('email') || '').trim(),
        message: `${selectionText}Country / market: ${country}\nCompany / website: ${company || 'Not provided'}\n\n${String(values.get('message') || '').trim()}`,
        spaceType: selection ? selection.inquiryLabel : form.dataset.space,
        interest: selection ? selection.productName : form.dataset.interest,
        inquiry_source: form.dataset.source, source_page: document.querySelector('meta[property="og:title"]')?.content || document.title,
        source_button: original.trim(), source_url: location.origin + location.pathname
      };
      timer = setTimeout(() => controller.abort(), 30000);
      reason = 'network';
      const response = await fetch('https://catalog-api.mypgmgolf.com/', {
        method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(window.pgmInquiry.submission(form, { ...payload, country, company,
          product_id: selection?.productId, inquiry_type: selection?.inquiryLabel,
          origin_page: selection ? 'https://mypgmgolf.com/' + selection.sourcePath : payload.source_url })), signal: controller.signal
      });
      reason = 'response';
      let result;
      try { result = await response.json(); } catch { throw new Error('The service returned an unexpected response.'); }
      if (!response.ok || ![true, 'true'].includes(result.success)) throw new Error('The inquiry could not be confirmed. Please email tracy@pgmgolf.com for help.');
      window.pgmInquiry.complete(form);
      window.pgmAnalytics?.event('generate_lead', { form_id: form.dataset.formId, ...(selection ? { product_id: selection.productId, inquiry_type: selection.inquiryType, source_page_id: selection.sourceId } : {}) });
      form.reset(); message(selection ? `Thank you — your inquiry about ${selection.productName} has been received. The PGM team will reply by email.` : 'Thank you — your inquiry has been received. The PGM team will reply by email.');
      if (result.inquiry_id) status.append(' Reference: ' + result.inquiry_id);
    } catch (error) {
      window.pgmAnalytics?.event('inquiry_error', { form_id: form.dataset.formId, reason });
      message(error.name === 'AbortError' || error instanceof TypeError
        ? 'Delivery could not be confirmed. Please contact tracy@pgmgolf.com before submitting again.' : error.message, true);
    } finally {
      clearTimeout(timer); busy = false; submit.disabled = false; form.removeAttribute('aria-busy'); submit.textContent = original;
      if (widget !== undefined) { try { window.turnstile.reset(widget); } catch { /* A later attempt can reload verification. */ } }
    }
  });
})();
