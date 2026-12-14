(() => {
  'use strict';
  const form = document.querySelector('#venue-math');
  const results = document.querySelector('#venue-results');
  if (!form || !results) return;
  const fields = [...form.querySelectorAll('input')];
  const currency = new Intl.NumberFormat('en-US', { style:'currency', currency:'USD' });
  const money = value => currency.format(value);
  const fmt = value => value.toLocaleString('en-US', {maximumFractionDigits:2});
  const pct = value => fmt(value * 100) + '%';
  const output = id => results.querySelector('#' + id);
  let counted = false;
  function clear() {
    results.hidden = true;
    document.querySelector('#venue-intro').hidden = false;
  }
  function render() {
    if (!fields.every(el => el.validity.valid && Number.isFinite(el.valueAsNumber))) return clear();
    const [bays, days, hours, rate, occupancy, variable, rent, staff, other, investment] = fields.map(el => el.valueAsNumber);
    const capacity = bays * days * hours;
    const booked = capacity * occupancy / 100;
    const fixed = Math.round((rent + staff + other) * 100) / 100;
    const contribution = (Math.round(rate * 100) - Math.round(variable * 100)) / 100;
    const netAt = utilization => Math.round((capacity * utilization / 100 * contribution - fixed) * 100) / 100;
    const net = netAt(occupancy);
    const gross = Math.round(booked * rate * 100) / 100;
    const values = {
      capacity: fmt(capacity) + ' bay-hours',
      booked: fmt(booked) + ' bay-hours',
      sales: money(gross),
      costs: money(gross - net),
      net: money(net),
      return: pct(12 * net / investment),
      recovery: net > 0 ? (investment / net < 0.1 ? 'Under 0.1 month' : fmt(investment / net) + ' months') : 'No payback at this utilization'
    };
    if (contribution > 0) {
      const threshold = fixed / contribution;
      values.threshold = (threshold > capacity ? 'Above capacity · ' : '') +
        pct(threshold / capacity) + ' (' + fmt(threshold) + ' hours)';
    } else if (contribution === 0 && fixed === 0) {
      values.threshold = 'Break-even at every utilization';
    } else if (fixed === 0) {
      values.threshold = 'Only at zero bookings';
    } else {
      values.threshold = 'Not reachable at this rate';
    }
    for (const [key,val] of Object.entries(values)) output('venue-' + key).textContent = val;
    output('venue-net').classList.toggle('loss',net < 0);
    const range = [...new Set([Math.max(0,occupancy-10),occupancy,Math.min(100,occupancy+10)])];
    const rows = range.map(u => {
      const row = document.createElement('div');
      const label = document.createElement('span');
      const value = document.createElement('strong');
      label.textContent = fmt(u) + '%' + (u === occupancy ? ' · your plan' : '');
      value.textContent = money(netAt(u));
      row.append(label,value);
      return row;
    });
    output('venue-scenarios').replaceChildren(...rows);
    document.querySelector('#venue-intro').hidden = true;
    results.hidden = false;
    if (!counted) {
      window.pgmAnalytics?.event('venue_calculated');
      counted = true;
    }
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    render();
    if (!results.hidden) {
      results.focus({preventScroll:true});
      results.scrollIntoView({block:'nearest'});
    }
  });
  form.addEventListener('input',clear);
  form.addEventListener('reset',clear);
  document.querySelector('#venue-print').addEventListener('click',()=>window.print());
  form.hidden = false;
})();
