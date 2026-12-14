// Generate static pages from the same header, consent panel and footer as the room guide.
export function venuePages({shell, footer, garageURL, site, head, asset, publish, read, facts}) {
  const library='guides/golf-simulator-resources/', roi='guides/golf-simulator-roi-calculator/';
  const room='../golf-simulator-room-size/';
  const budget='../../installation.html#budget';
  function page(slug, label, title, description, body) {
    const url=site+slug;
    let top=head(shell.replaceAll(garageURL,url),title,description,label);
    top=top.replace(/<script type="application\/ld\+json">(.+?)<\/script>/,(_,text)=>{
      const json=JSON.parse(text);
      const graph=json['@graph'];
      const obj=graph.find(x=>x['@type']==='Article');
      obj['@type']=slug===library?'CollectionPage':'WebPage';
      graph.find(x=>x['@type']==='BreadcrumbList').itemListElement=[
        {'@type':'ListItem',position:1,name:'Home',item:site},
        {'@type':'ListItem',position:2,name:label,item:url}
      ];
      return '<script type="application/ld+json">'+JSON.stringify(json)+'</script>';
    });
    top=asset(top,'venue-guides.css','../../');
    if(slug===roi)top=asset(top,'venue-roi.js','../../');
    const trail='<main id="main"><div class="wrap"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="../../">Home</a><span>/</span><span aria-current="page">'+label+'</span></nav>';
    publish(slug+'index.html',top+trail+body+footer);
  }
  const price=facts.packages.map(p=>p.name+' $'+p.amount.toLocaleString('en-US')).join(' · ');
  const links=items=>'<div class="ref-list">'+items.map(([url,title,text])=>'<a href="'+url+'">'+title+' →<small>'+text+'</small></a>').join('')+'</div>';
  page(library,'Golf simulator technical resources','PGM P8 Golf Simulator Specs, Layout & Installation Resources',
    'Download the PGM P8 equipment catalog and site worksheets. Check room dimensions, compare equipment packages and prepare an installation brief.',
    `<div class="ref-head"><div class="eyebrow">PGM P8 · For installers, dealers and owners</div><h1>Golf simulator technical resources</h1>
    <p class="lead">Take the measurements on site, then match the drawing to the equipment list. Start with the lowest clear height and the shortest usable depth.</p>
    <div class="actions"><a class="button" href="../../assets/pgm-room-measurement-worksheet.pdf" download>Download room worksheet · PDF</a><a href="#equipment">Equipment specifications ↓</a></div></div>
    <div class="ref-layout"><figure class="ref-drawing card"><svg viewBox="0 0 420 330" role="img" aria-labelledby="layout-label" xmlns="http://www.w3.org/2000/svg"><title id="layout-label">Top and side views of the standard single-screen room, 6 metres deep, 4 metres wide and 3 metres clear height</title>
    <g fill="#e7f1ef" font-family="system-ui" font-size="14"><text x="16" y="23">PLAN</text><text x="236" y="23">SIDE</text>
    <g fill="#122828" stroke="#98b8b4" stroke-width="1.5"><rect x="16" y="42" width="144" height="216"/><rect x="203" y="150" width="204" height="108"/></g>
    <g stroke="#63f07c" stroke-width="5"><path d="M25 55H151 M216 160V250"/></g>
    <text x="88" y="82" text-anchor="middle">Screen</text><text x="88" y="165" text-anchor="middle">Clear floor</text><text x="88" y="187" text-anchor="middle">area</text>
    <path d="M16 268v9h144v-9 M170 42h10v216h-10 M396 160h-10v90h10" fill="none" stroke="#96aaa7"/>
    <text x="88" y="302" text-anchor="middle">Width · 4 m</text><text transform="translate(198 149) rotate(-90)" text-anchor="middle">Depth · 6 m</text>
    <text x="305" y="131" text-anchor="middle">Lowest obstruction</text><text x="300" y="211" text-anchor="middle">Height · 3 m</text><text x="305" y="302" text-anchor="middle">Finished floor</text></g></svg>
    <figcaption>Standard single-screen room envelope. Schematic only. Screen offset, anchors and hitting position require a site-specific drawing.</figcaption></figure>
    <div><h2>01　Survey the room</h2><p>Record depth × width × clear height. Measure from the finished floor below the lowest beam, track or other obstruction.</p>
    <p><strong>Standard</strong> · 6 × 4 × 3 m<br><strong>Minimum without ball return</strong> · 4.5 × 3 × 2.6 m</p>
    <p>The smaller reference excludes the return system. Confirm swing clearance for the intended players and left- and right-handed swings before fixing any equipment.</p>
    ${links([[room+'#room-size-check','Check dimensions in metres or feet and inches','Compare your usable space with both P8 layouts.'],['../../assets/pgm-garage-survey.pdf','Garage measurement sheet · PDF','One page for door tracks, parking and overhead obstructions.'],['../../solutions/garage-golf-simulator/#bay-layout','Garage layout guide','Compare a shared parking space with a dedicated bay.']])}</div></div></div>
    <section class="section alt" id="equipment"><div class="wrap"><div class="section-intro"><h2>02　Specify the equipment</h2><p>Catalog equipment prices in USD. ${price}. Confirm freight, taxes, site work and software rights separately.</p></div>
    <div class="grid two"><article class="card"><h3>System specifications</h3>${links([['../../assets/pgm-golf-simulator-catalog.pdf#page=9','PGM catalog · PDF page 9','Original package comparison with equipment lists.'],['../../products/pgm-p8-golf-simulator/#packages','Compare the P8 packages','Check projector, computer and platform differences.'],['../../support/software-and-warranty/','Software and service questions','Confirm commercial use and support terms in writing.']])}</article>
    <article class="card"><h3>Screen, floor and return</h3>${links([['../../products/impact-screen.html','Measure an impact screen','Record the opening, mounting points and attachment method.'],['../../products/hitting-mats.html#mat-comparison','Compare hitting mats','Check DJD039 and DJD036 dimensions before preparing the floor.'],['../../products/ball-return.html','Review the ball return','Confirm floor build-up and routing with your installer.']])}</article></div></div></section>
    <section class="section"><div class="wrap"><div class="section-intro"><h2>03　Prepare the installation brief</h2><p>Number each bay on the floor plan. Include the usable dimensions, door travel, floor levels, ceiling photos and utility locations. Ask the installer to identify which work is shared across bays and which is repeated.</p></div>
    ${links([['../../projects.html#layout-references','Venue reference photos','Mark circulation and seating separately from the hitting area.'],[budget,'Build an equipment and installation budget','Separate equipment, site work, delivery and annual charges.'],['../golf-simulator-roi-calculator/','Check the business case','Test break-even utilization using local rates and costs.']])}</div></section>`);
  const fields=(title,items)=>'<h2>'+title+'</h2><div class="venue-group">'+items.map(([id,label,min=0,max=100000000,step=0.01])=>
    '<label>'+label+'<input id="v-'+id+'" required type="number" inputmode="'+(step===1?'numeric':'decimal')+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>').join('')+'</div>';
  const outputs=[['capacity','Available / month'],['booked','Paid / month'],['sales','Monthly revenue'],['costs','Monthly operating costs'],['threshold','Break-even utilization'],['return','Simple annual ROI'],['recovery','Simple payback']];
  page(roi,'Golf simulator ROI calculator','Golf Simulator Business ROI & Break-Even Calculator | PGM',
    'Estimate monthly bay revenue, operating profit, break-even utilization and simple payback for an indoor golf business using your own prices and operating costs.',
    `<div class="ref-head"><div class="eyebrow">Commercial planning · USD</div><h1>Golf simulator business ROI calculator</h1>
    <p class="lead">How many paid hours would cover your monthly costs? Enter the figures for your venue to see break-even utilization and how profit changes with bookings.</p></div>
    <div class="ref-layout"><form hidden id="venue-math" class="card" autocomplete="off">
    ${fields('01　Bay bookings',[['bays','Number of bays',1,999,1],['days','Open days per month',1,31,1],['hours','Open hours per day',0.01,24],['rate','Average price per paid bay-hour ($)',0,100000],['utilization','Paid utilization (%)',0,100],['variable','Variable cost per paid bay-hour ($)',0,100000]])}
    ${fields('02　Monthly fixed costs',[['rent','Rent ($)'],['staff','Payroll ($)'],['other','Other fixed costs ($)']])}
    ${fields('03　Initial investment',[['capital','Total opening investment ($)',0.01,1000000000]])}
    <p>All fields are required. Use 0 only for costs you know are zero. Include equipment, fit-out and opening costs once. Allocate annual fees to the monthly budget.</p>
    <div class="actions"><button class="button" type="submit">Calculate ROI</button><button class="button secondary" type="reset">Clear</button></div>
    </form>
    <div class="ref-results"><div id="venue-intro"><h2>Before you calculate</h2>
    <noscript>Enable JavaScript to calculate, or use the formulas below.</noscript>
    <p><strong>Paid utilization</strong> is paid bay-hours divided by all available bay-hours. A group sharing one bay for an hour uses one paid bay-hour.</p>
    <p><strong>Variable costs</strong> increase with bookings. Include transaction fees and hourly consumables. Put flat monthly software charges and insurance in other fixed costs.</p>
    <p>Enter the average hourly price after discounts. Leave out food, beverages and sales taxes collected for others.</p>
    <a href="${budget}">Estimate your opening budget →</a></div>
    <div hidden id="venue-results" tabindex="-1" role="region" aria-label="Your operating estimate"><h2>Monthly operating profit</h2><strong id="venue-net"></strong>
    <dl>${outputs.map(([id,label])=>'<div><dt>'+label+'</dt><dd id="venue-'+id+'"></dd></div>').join('')}</dl>
    <h3>Utilization vs. monthly profit</h3><div id="venue-scenarios"></div><p>Compare a change of ten percentage points, within 0–100%. The estimate assumes the same month repeats.</p>
    <button id="venue-print" type="button" class="button secondary">Print estimate</button></div>
    <p>Figures stay in this browser. This model excludes financing, depreciation, income taxes and resale value. Results depend on your assumptions.</p></div></div></div>
    <section class="section alt"><div class="wrap"><div class="section-intro"><h2>How the calculation works</h2></div>
    <div class="grid two"><article class="card"><h3>Bookings and break-even</h3><p>Multiply bays × days × hours for capacity, then multiply by utilization for paid hours. Revenue equals paid hours × average price.</p>
    <p>Subtract variable cost per paid hour from the hourly price. Divide monthly fixed costs by this hourly margin to find break-even hours. If this margin is zero or negative, more bookings cannot cover positive fixed costs.</p></article>
    <article class="card"><h3>ROI and payback</h3><p>Monthly operating profit equals revenue minus variable costs and monthly fixed costs. Simple annual ROI is 12 times monthly operating profit divided by opening investment, expressed as a percentage.</p>
    <p>Divide opening investment by positive monthly operating profit for payback in months. A loss or zero profit gives no payback. The model assumes steady demand and excludes ramp-up time.</p></article></div>
    <p>For example, two Standard P8 packages cost $26,600 in equipment alone. Add your delivery and site costs before using that figure in an investment estimate.</p>
    <div class="actions"><a class="button" href="../../solutions/commercial-golf-simulator/#bay-quote">Plan a commercial bay →</a><a href="../golf-simulator-resources/">Technical resources →</a></div></div></section>`);
  for(const [file,before,content] of [
    ['installation.html','commercial-installation','After estimating installation, <a href="./'+roi+'">calculate break-even bay hours and ROI</a>. For site visits, <a href="./'+library+'">download the measurement sheets</a>.'],
    ['solutions/commercial-golf-simulator/index.html','operation','<a href="../../'+roi+'">Calculate monthly revenue, break-even utilization and payback</a> using your venue’s own costs and hourly rate.'],
    ['partners/golf-simulator-distributor/index.html','process','<a href="../../'+library+'">PGM technical resources for dealers and installers</a> include site worksheets, layout references and equipment lists.'],
    ['products/pgm-p8-golf-simulator/index.html','space','<a href="../../'+library+'">Download room survey sheets and review P8 equipment specifications</a> before finalizing the room.'],
    ['guides/golf-simulator-room-size/index.html','room-worksheet','For installation planning, use the <a href="../golf-simulator-resources/">P8 technical library and printable survey sheets</a>.']
  ]){
    const html=read(file).replace(/<!-- venue-link -->[\s\S]*?<!-- end-venue-link -->/g,'');
    const marker=new RegExp('<section [^>]*id="'+before+'">');
    if(!marker.test(html))throw Error('Missing link location '+file);
    publish(file,html.replace(marker,match=>'<!-- venue-link --><div class="wrap"><p class="note">'+content+'</p></div><!-- end-venue-link -->'+match));
  }
  return [library,roi];
}
