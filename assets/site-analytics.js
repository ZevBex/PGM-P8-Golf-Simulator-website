(() => {
  'use strict';
  const id = 'G-T2VTP5TWQL';
  const key = 'pgm-analytics-choice-v1';
  const production = location.protocol === 'https:' && ['mypgmgolf.com', 'www.mypgmgolf.com'].includes(location.hostname);
  const panel = document.getElementById('analyticsChoice');
  const settings = document.getElementById('analyticsSettings');
  if (!panel || !settings) return;
  let allowed = false;
  let loaded = false;
  let returnFocus = null;
  const campaignKey = 'pgm-campaign-v1';
  // Fixed marketing labels only: never retain arbitrary query values or personal data.
  const campaignValues = {
    utm_source: ['whatsapp', 'email-sig', 'cold-email', 'catalog-pdf', 'alibaba', 'tradeshow', 'parcel-insert', 'linkedin', 'youtube', 'reddit', 'facebook', 'instagram', 'google', 'bing', 'chatgpt.com', 'perplexity.ai', 'claude.ai', 'copilot.microsoft.com', 'gemini.google.com'],
    utm_medium: ['email', 'referral', 'social', 'video', 'cpc', 'qr', 'partner'],
    utm_campaign: ['always-on', 'dealer-outreach', 'p8-launch', 'commercial-project', 'room-planning']
  };
  const campaignFields = { utm_source: 'campaign_source', utm_medium: 'campaign_medium', utm_campaign: 'campaign_name' };
  const aiSources = new Set(['chatgpt.com', 'perplexity.ai', 'claude.ai', 'copilot.microsoft.com', 'gemini.google.com']);
  const aiAliases = { chatgpt: 'chatgpt.com', perplexity: 'perplexity.ai', claude: 'claude.ai' };
  function cleanCampaign(input) {
    input = { ...input, utm_source: Object.hasOwn(aiAliases, input.utm_source) ? aiAliases[input.utm_source] : input.utm_source };
    if (aiSources.has(input.utm_source) && !input.utm_medium) input.utm_medium = 'referral';
    const result = {};
    for (const [field, values] of Object.entries(campaignValues)) {
      const value = input[field];
      if (values.includes(value)) result[campaignFields[field]] = value;
    }
    return result.campaign_source && result.campaign_medium ? result : null;
  }
  const query = new URLSearchParams(location.search);
  let internalTest = false;
  try {
    if (query.get('pgm_test') === '1') sessionStorage.setItem('pgm-internal-test', '1');
    if (query.get('pgm_test') === '0') sessionStorage.removeItem('pgm-internal-test');
    internalTest = sessionStorage.getItem('pgm-internal-test') === '1';
  } catch { internalTest = query.get('pgm_test') === '1'; }
  if (internalTest) document.documentElement.dataset.pgmInternalTest = 'true';
  const landingCampaign = cleanCampaign(Object.fromEntries(Object.keys(campaignValues).map(field => [field, query.get(field)])));
  // Keep referral hints separate from GA's campaign settings. A Google referrer
  // alone does not distinguish an ad from a search result.
  const visitKey = 'pgm-visit-v1';
  const visitPages = new Set([
    "/about.html",
    "/guides/golf-simulator-resources/",
    "/guides/golf-simulator-roi-calculator/",
    "/guides/golf-simulator-room-size/",
    "/",
    "/installation.html",
    "/partners/golf-simulator-distributor/",
    "/products/ball-return.html",
    "/products/hitting-mats.html",
    "/products/impact-screen.html",
    "/products/",
    "/products/mirror-console.html",
    "/products/motion-platform.html",
    "/products/pgm-p8-golf-simulator/",
    "/products/quick-assembly-enclosure-mkpc001.html",
    "/products/quick-assembly-enclosure-mkpc002.html",
    "/projects.html",
    "/solutions/commercial-golf-simulator/",
    "/solutions/",
    "/solutions/garage-golf-simulator/",
    "/support/request-a-quote/",
    "/support/software-and-warranty/"
]);
  const referrals = new Map([
    ['google.com', 'google'], ['www.google.com', 'google'], ['www.google.ca', 'google'],
    ['www.google.co.uk', 'google'], ['www.google.com.au', 'google'], ['www.google.de', 'google'],
    ['bing.com', 'bing'], ['www.bing.com', 'bing'], ['cn.bing.com', 'bing'],
    ['www.linkedin.com', 'linkedin'], ['www.youtube.com', 'youtube'],
    ...Array.from(aiSources, site => [site, site])
  ]);
  let visit;
  function startVisit() {
    let source = '';
    try { source = new URL(document.referrer).hostname; } catch { /* No available referrer. */ }
    const tagged = ['gclid','gbraid','wbraid','msclkid','utm_medium','utm_source'].some(k => query.has(k));
    const external = source && !['mypgmgolf.com', 'www.mypgmgolf.com'].includes(source);
    try {
      const saved = JSON.parse(sessionStorage.getItem(visitKey));
      if (!external && !tagged && saved && saved.expires > Date.now() && visitPages.has(saved.path)) {
        return { path: saved.path, hint: [...referrals.values()].includes(saved.hint) ? saved.hint : '', expires: saved.expires };
      }
      if (external || tagged) sessionStorage.removeItem(campaignKey);
    } catch { /* Storage is optional. */ }
    const path = location.pathname.replace(/\/index\.html$/, '/');
    const next = { path: visitPages.has(path) ? path : '', hint: tagged ? '' : referrals.get(source) || '', expires: Date.now() + 1800000 };
    try { sessionStorage.setItem(visitKey, JSON.stringify(next)); } catch { /* Current page only. */ }
    return next;
  }
  function readCampaign() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(campaignKey));
      if (!saved || saved.expires <= Date.now()) { sessionStorage.removeItem(campaignKey); return null; }
      return cleanCampaign(Object.fromEntries(Object.entries(campaignFields).map(([input, output]) => [input, saved.values?.[output]])));
    } catch { return null; }
  }
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  const consent = state => ({ analytics_storage: state, ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  gtag('consent', 'default', consent('denied'));

  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      return saved && saved.expires > Date.now() && ['accepted', 'declined'].includes(saved.state) ? saved.state : null;
    } catch { return null; }
  }
  function clearAnalyticsCookies() {
    const host = location.hostname;
    const domains = new Set(['', host, '.' + host, 'mypgmgolf.com', '.mypgmgolf.com']);
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.trim().split('=')[0];
      if (!/^(_ga(?:_|$)|_gid$|_gat(?:_|$))/.test(name)) continue;
      for (const domain of domains) document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax' + (domain ? '; domain=' + domain : '');
    }
  }
  function apply(state) {
    allowed = state === 'accepted' && production && !window.__PGM_LOCAL_PREVIEW__ && !internalTest;
    window['ga-disable-' + id] = !allowed;
    gtag('consent', 'update', consent(allowed ? 'granted' : 'denied'));
    if (!allowed) {
      clearAnalyticsCookies();
      visit = null;
      try { sessionStorage.removeItem(visitKey); sessionStorage.removeItem(campaignKey); } catch { /* Storage unavailable. */ }
      return;
    }
    if (!visit) visit = startVisit();
    if (loaded) return;
    loaded = true;
    gtag('js', new Date());
    let referrer = '';
    try { const url = new URL(document.referrer); referrer = url.origin + (url.origin === location.origin ? url.pathname : '/'); } catch { /* No referrer. */ }
    const campaign = landingCampaign || readCampaign();
    if (landingCampaign) {
      try { sessionStorage.setItem(campaignKey, JSON.stringify({ values: campaign, expires: Date.now() + 30 * 60 * 1000 })); } catch { /* Current-page attribution still works. */ }
    }
    gtag('config', id, {
      page_location: location.origin + location.pathname,
      page_referrer: referrer,
      page_title: document.querySelector('meta[property="og:title"]')?.content || document.title,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      ...(campaign || {})
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  function hide() {
    panel.hidden = true;
    panel.classList.remove('review-choice');
    panel.querySelector('details').open = false;
    if (panel.contains(document.activeElement)) (returnFocus?.isConnected ? returnFocus : settings).focus({ preventScroll: true });
  }
  function save(state) {
    try { localStorage.setItem(key, JSON.stringify({ state, expires: Date.now() + 180 * 86400000 })); } catch { /* Current-page choice still works. */ }
    apply(state);
    hide();
  }
  settings.addEventListener('click', () => {
    returnFocus = settings;
    panel.classList.add('review-choice');
    panel.hidden = false;
    panel.querySelector('h2').focus({ preventScroll: true });
  });
  panel.querySelector('[data-analytics-accept]').addEventListener('click', () => save('accepted'));
  panel.querySelector('[data-analytics-decline]').addEventListener('click', () => save('declined'));
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape' && readChoice()) { event.preventDefault(); hide(); }
  });
  window.addEventListener('storage', event => {
    if (event.key !== key) return;
    const state = readChoice();
    apply(state);
    panel.hidden = !!state;
  });

  // Only fixed labels are allowed. Never pass form values, email addresses or link URLs.
  const formIds = ['demo', 'contact', 'partner', 'product', 'commercial', 'guide', 'installation', 'quote'];
  const labels = {
    inquiry_open: { target: ['inline', 'quote', 'dialog'] },
    inquiry_start: { form_id: formIds },
    inquiry_error: { form_id: formIds, reason: ['validation','verification','network','response'] },
    venue_calculated: {},
    budget_calculated: {},
    budget_added: {},
    room_check_complete: {},
    room_check_added: {},
    quote_brief_added: {},
    package_compare: {},
    generate_lead: { form_id: ['demo', 'contact', 'partner', 'product', 'commercial', 'guide', 'installation', 'quote'], product_id: window.pgmInquiry?.productIds || [], inquiry_type: ['system', 'component', 'installation', 'dealer'], source_page_id: window.pgmInquiry?.sourceIds || [] },
    catalog_request_success: {},
    contact_click: { method: ['whatsapp', 'email', 'phone'] }
  };
  window.pgmAnalytics = Object.freeze({
    channel() {
      if (!allowed || readChoice() !== 'accepted') return '';
      const campaign = readCampaign();
      if (campaign) return campaign.campaign_source + '/' + campaign.campaign_medium;
      return visit?.hint && visit.expires > Date.now() ? visit.hint + '/referral' : '';
    },
    event(name, params = {}) {
      if (!allowed || !Object.hasOwn(labels, name)) return;
      const clean = {};
      if (visit?.path && visit.expires > Date.now()) clean.landing_path = visit.path;
      for (const [field, values] of Object.entries(labels[name])) if (values.includes(params[field])) clean[field] = params[field];
      gtag('event', name, clean);
    }
  });
  for (const form of document.querySelectorAll('#contentInquiry,#inlineContactForm,#demoForm')) {
    const form_id = form.dataset.formId || (form.id === 'demoForm' ? 'demo' : 'contact');
    let started = false, invalid = false;
    form.addEventListener('input', event => {
      if (started || !allowed || event.target.type === 'hidden') return;
      started = true;
      window.pgmAnalytics.event('inquiry_start', { form_id });
    });
    form.addEventListener('invalid', () => {
      if (invalid) return;
      invalid = true;
      window.pgmAnalytics.event('inquiry_error', { form_id, reason: 'validation' });
      queueMicrotask(() => { invalid = false; });
    }, true);
    form.addEventListener('reset', () => { started = false; });
  }
  document.addEventListener('click', event => {
    if (event.target.closest('[data-demo]')) window.pgmAnalytics.event('inquiry_open', {target:'dialog'});
    const link = event.target.closest('a[href]');
    if (!link) return;
    let method;
    try {
      const url = new URL(link.href);
      if (url.origin === location.origin) {
        if (url.pathname === '/support/request-a-quote/' || ['#inquiry','#contact'].includes(url.hash)) {
          window.pgmAnalytics.event('inquiry_open', {target: url.pathname === '/support/request-a-quote/' ? 'quote' : 'inline'});
        }
        if (['#packages', '#systems'].includes(url.hash)) window.pgmAnalytics.event('package_compare');
      }
      if (['wa.me', 'api.whatsapp.com', 'web.whatsapp.com'].includes(url.hostname)) method = 'whatsapp';
      else if (url.protocol === 'mailto:') method = 'email';
      else if (url.protocol === 'tel:') method = 'phone';
    } catch { return; }
    if (method) window.pgmAnalytics.event('contact_click', { method });
  });
  // In flow on first visit. The footer opens the same control in place.
  document.querySelector('header')?.after(panel);
  const saved = readChoice();
  apply(saved);
  panel.hidden = !!saved;
})();
