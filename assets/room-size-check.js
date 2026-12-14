(() => {
  'use strict';

  const form = document.getElementById('room-size-form');
  const inquiry = document.getElementById('inquiryMessage');
  const addToInquiry = document.getElementById('room-size-add-to-inquiry');
  const feedback = document.getElementById('room-size-feedback');
  const dimensions = ['depth', 'width', 'height'];
  const metresPerFoot = 0.3048;
  const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

  // Single-screen layouts from the PGM catalog, in clear depth, width and height.
  const references = [
    { output: document.getElementById('room-size-standard'), label: 'Standard single-screen layout', metres: [6, 4, 3] },
    { output: document.getElementById('room-size-minimum'), label: 'Minimum single-screen layout without ball return', metres: [4.5, 3, 2.6] }
  ];
  let measurementLine = '';
  let copiedLine = '';

  const units = document.getElementById('room-unit');
  const fields = dimensions.map(name => form.elements.namedItem(name));
  const inches = fields.map((field,i)=>{
    const label = document.createElement('label');
    label.htmlFor = field.id + '-in';
    label.textContent = 'Additional inches';
    const inch = document.createElement('input');
    Object.assign(inch, { id:label.htmlFor, type:'number', min:'0', step:'any', inputMode:'decimal', placeholder:'0' });
    inch.setAttribute('aria-label', dimensions[i] + ' in additional inches');
    field.after(label,inch);
    return inch;
  });
  let previous = units.value;
  const round = n => String(Number(n.toFixed(8)));
  function changeUnits() {
    const next = units.value;
    fields.forEach((field,i)=>{
      const inch = inches[i], label = inch.previousElementSibling;
      const wasValid = field.value && field.validity.valid && (previous!=='mixed' || inch.validity.valid);
      const ft = previous === 'mixed' ? Number(field.value)+Number(inch.value)/12 :
        previous === 'm' ? Number(field.value)/metresPerFoot : Number(field.value);
      field.step = next==='mixed' ? '1' : 'any';
      field.min = next==='mixed' ? '1' : '0.01';
      if(previous!==next) inch.setCustomValidity('');
      inch.hidden = label.hidden = inch.disabled = next !== 'mixed';
      if (previous !== next) {
        field.value = wasValid ? next === 'mixed' ? String(Math.floor(Number(round(ft)))) :
          round(next==='m'?ft*metresPerFoot:ft) : '';
        inch.value = wasValid && next==='mixed'?round(Math.max(0,(ft-Number(field.value))*12)):'';
      }
      field.placeholder = next==='m'?'Metres':'Feet';
      field.previousElementSibling.textContent = ['Clear depth','Clear width','Lowest clear ceiling height'][i]+(next==='m'?' (m)':' (ft)');
    });
    previous = next;
  }
  changeUnits();
  units.addEventListener('change',changeUnits);
  for(const example of document.querySelectorAll('[data-room-example]')){
    example.hidden = false;
    example.addEventListener('click',()=>{
      units.value='ft';
      changeUnits();
      const values=example.dataset.roomExample.split(' ');
      fields.forEach((field,i)=>{field.value=values[i]});
      form.requestSubmit();
      form.scrollIntoView({block:'start'});
    });
  }
  form.hidden = false;
  form.addEventListener('input', e => {
    if (inches.includes(e.target)) e.target.setCustomValidity(e.target.valueAsNumber>=12 ? 'Enter less than 12 inches. Add whole feet to the field above.' : '');
    references.forEach(({ output }) => { output.hidden = true; });
    feedback.hidden = true;
    addToInquiry.hidden = true;
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const unit = form.elements.namedItem('unit').value;
    const measurements = fields.map((field,i) => field.valueAsNumber + (unit==='mixed'?Number(inches[i].value)/12:0));
    const unitInMetres = unit === 'm' ? 1 : metresPerFoot;
    for (const { output, label, metres } of references) {
      const shortages = [];
      measurements.forEach((value, index) => {
        const deficit = metres[index] / unitInMetres - value;
        if (deficit <= 1e-8) return;
        const amount = deficit < 0.01 ? 'less than 0.01' : number.format(deficit);
        shortages.push(`${dimensions[index]} short by ${amount} ${unit==='mixed'?'ft':unit}`);
      });
      output.textContent = shortages.length
        ? `${label}: ${shortages.join(', ')}.`
        : `${label}: your room meets all three catalog dimensions.`;
      output.hidden = false;
    }

    const values = fields.map((field,i) => unit==='mixed' ? field.value+' ft '+(inches[i].value||'0')+' in' : field.value).join(' × ') + (unit==='mixed' ? '' : ' '+unit);
    measurementLine = `Clear room dimensions (depth × width × lowest height): ${values}.`;
    feedback.hidden = true;
    addToInquiry.hidden = false;
    window.pgmAnalytics?.event('room_check_complete');
  });

  addToInquiry.addEventListener('click', () => {
    const existing = inquiry.value;
    const lines = existing.split('\n');
    const measurementIndex = copiedLine ? lines.indexOf(copiedLine) : -1;
    if (measurementIndex >= 0) lines[measurementIndex] = measurementLine;
    const nextMessage = measurementIndex >= 0
      ? lines.join('\n')
      : [existing, measurementLine].filter(Boolean).join('\n\n');
    if (nextMessage.length > inquiry.maxLength) {
      feedback.textContent = 'There is not enough room in your inquiry message to add these dimensions. Shorten your message and try again.';
      feedback.hidden = false;
      return;
    }

    inquiry.value = nextMessage;
    copiedLine = measurementLine;
    window.pgmAnalytics?.event('room_check_added');
    feedback.textContent = 'Measurements added to your inquiry. Review them before sending.';
    feedback.hidden = false;
    inquiry.focus();
  });
})();
