import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const base=path.resolve(import.meta.dirname,'..');
const read=f=>fs.readFileSync(path.join(base,f),'utf8').replaceAll('\r\n','\n');
const save=(f,s)=>{fs.mkdirSync(path.dirname(path.join(base,f)),{recursive:true});fs.writeFileSync(path.join(base,f),s)};
const today='2026-12-14',site='https://mypgmgolf.com/';
const facts=JSON.parse(read('scripts/pgm-catalog-facts.json'));
const prices=facts.packages.map(p=>p.amount);
assert.deepEqual(prices,[13300,15100,19400],'Check USD equipment examples before changing prices');
const usd=n=>'$'+n.toLocaleString('en-US');
const garage='solutions/garage-golf-simulator/index.html',guide='guides/golf-simulator-room-size/index.html';
const updated=new Set();
function load(f){return read(f).replace(/<!-- organic-planning -->[\s\S]*?<!-- end-organic -->/g,'')}
function put(s,before,body){
  assert(s.includes(before),'Missing insertion point '+before);
  return s.replace(before,()=>`<!-- organic-planning -->${body}<!-- end-organic -->`+before);
}
function asset(s,file,prefix){
  const href=prefix+'assets/'+file+'?v='+createHash('sha256').update(read('assets/'+file)).digest('hex').slice(0,12);
  return put(s,'</head>',file.endsWith('js')?`<script defer src="${href}"></script>`:`<link rel="stylesheet" href="${href}">`);
}
function head(s,title,desc,h1){
  const esc=x=>x.replaceAll('&','&amp;');
  return s.replace(/<title>.*?<\/title>/,()=>'<title>'+esc(title)+'</title>')
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?description" content=")[^"]+/g,(_,a)=>a+esc(desc))
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)title" content=")[^"]+/g,(_,a)=>a+esc(title))
    .replace(/<h1>.*?<\/h1>/,()=>'<h1>'+esc(h1)+'</h1>')
    .replace(/<script type="application\/ld\+json">(.+?)<\/script>/g,(_,text)=>{
      const schema=JSON.parse(text);
      for(const o of schema['@graph'])if(['Article','WebPage','CollectionPage'].includes(o['@type'])){
        o.name=title;o.description=desc;o.dateModified=today;
        if(o.headline)o.headline=h1;
      }
      return '<script type="application/ld+json">'+JSON.stringify(schema)+'</script>';
    });
}
function publish(f,s){save(f,s);updated.add(site+f.replace(/index\.html$/,''))}
function extend(f,anchor,body){publish(f,put(load(f),anchor,body))}
extend('index.html','</p></div><div class="planning-faq-grid">',' <a href="solutions/#home-packages" style="color:#a4ffaf;text-underline-offset:4px">Compare home golf simulator packages</a>, <a href="solutions/garage-golf-simulator/" style="color:#a4ffaf;text-underline-offset:4px">plan a garage setup</a> or <a href="projects.html" style="color:#a4ffaf;text-underline-offset:4px">see simulator layouts and project photos</a>.');
const p8='products/pgm-p8-golf-simulator/index.html';
let product=put(load(p8),'<p>The catalog uses descriptive computer grades','<p><a href="../hitting-mats.html">Compare PGM hitting mat sizes and turf height</a> before you specify the finished floor level. Confirm the model supplied in your quote.</p>');
publish(p8,put(product,'<div class="buyer-next" id="system-buying-route">','<p>For a home studio, <a href="../../solutions/#home-packages">compare home packages by use</a>. For a shared space, <a href="../../solutions/garage-golf-simulator/">check the garage door and parking layout</a> before choosing a projector.</p>'));
extend('solutions/index.html','<p>For a home quote, include','<div class="actions"><a class="button" href="garage-golf-simulator/">Plan a garage golf simulator →</a><a href="garage-golf-simulator/#checklist">Print the garage survey sheet</a></div>');
extend('products/quick-assembly-enclosure-mkpc002.html','<section class="section alt" id="floor">','<div class="wrap"><p class="note">Ask which screen is included in your quote. For a replacement, <a href="impact-screen.html">check impact screen dimensions and mounting points</a> against your existing frame.</p></div>');
const matFile='products/hitting-mats.html';
let mats=head(load(matFile),'PGM Golf Hitting Mats | DJD039 vs DJD036 Sizes & Turf','Compare two PGM golf hitting mats in inches and centimetres. Choose stripe alignment practice or long-grass tee-up and check the floor recess before ordering.','PGM golf hitting mats for alignment and tee-up');
mats=mats.replace(/<p class="lead">.*?<\/p>/,()=>'<p class="lead">Choose the narrow DJD039 for alignment drills or the square DJD036 for tee-up practice. Both measure 150 cm along one edge. The space you need on the other side differs by 90 cm.</p>')
.replace(/<a class="button" href="[^"]+">Discuss your configuration →<\/a>/,'<a class="button" href="#mat-comparison">Compare mat sizes ↓</a>');
mats=put(mats,'<section class="section" id="djd039">',`<section class="section alt" id="mat-comparison"><div class="wrap">
<div class="section-intro"><div class="eyebrow">PGM golf mat comparison</div><h2>Which mat fits your practice area?</h2><p>Both outlines use the same scale. Allow additional space for stance and swing.</p></div><div class="grid two">
${[['DJD039',60,'Stripe · alignment','59.1 × 23.6 in','NBR, nylon turf and rubber','Check the full thickness before cutting a recess.'],['DJD036',150,'Long grass · tee-up','59.1 × 59.1 in','EVA, PE turf and 3D adhesive','The turf is about 2.5 cm (1 in) high. Ask for the full thickness including the backing.']].map(([id,w,use,inch,material,note])=>`<article class="card">
<svg width="100%" viewBox="0 0 320 190" aria-hidden="true"><rect x="85" y="${95-w/2}" width="150" height="${w}" fill="#174837" stroke="#60ed81" stroke-width="2"/><path d="M85 10h150M85 6v8m150-8v8" stroke="#a9cfc1"/><g font-size="13" fill="#ceefde" text-anchor="middle"><text x="160" y="100">150 cm</text><text x="274" y="100">${w} cm</text></g></svg>
<h3>${id} · ${use}</h3><p><strong>150 × ${w} cm</strong> (about ${inch})</p><p>${material}. ${note}</p><a href="#${id.toLowerCase()}">Check ${id} specifications and request a quote ↓</a></article>`).join('')}
</div><p class="note">Measure the floor opening, its depth and the surrounding turf. For an <a href="ball-return.html">automatic ball return</a>, show where the return path meets the hitting surface. Confirm compatibility with your installer.</p></div></section>`);
publish(matFile,mats);
const commercial='solutions/commercial-golf-simulator/index.html';
publish(commercial,load(commercial).replace('installation.html#commercial-installation">See a two-bay example','installation.html#budget">Calculate a multi-bay budget'));
let room=load(guide);
const guideForm=room.match(/<form id="contentInquiry"[\s\S]*?<\/form>/)[0];
const budgetForm=guideForm.replace('<p data-inquiry-summary','<span id="estimate-status" role="status"></span><p data-inquiry-summary').replace('data-form-id="guide"','data-form-id="installation"').replace('data-source-id="guide"','data-source-id="installation"')
.replace('data-space="Room planning"','data-space="Installation budget"').replace('Golf simulator room planning inquiry','Simulator installation budget inquiry')
.replace('Room dimensions and planning questions','Project details and installation questions').replace('Ask about my room →','Request an installation quote →')
.replace(/placeholder="Clear depth[^"]+"/,'placeholder="Venue type, destination, bay count, room measurements and what your local installer will handle."');
let install=head(load('installation.html'),'Golf Simulator Installation Cost Calculator & Setup | PGM','Calculate P8 equipment costs for one or more golf simulator bays. Enter local installation and delivery estimates, separate annual fees and request a quote.','Golf simulator installation and cost calculator');
install=install.replace(/<a class="button" href="[^"]*">Discuss your installation brief →<\/a>/,'<a class="button" href="#budget">Calculate my budget ↓</a>');
install=install.replace(/<section class="section alt" id="inquiry">[\s\S]*?<\/section>/,()=>`<section class="section alt" id="inquiry"><div class="wrap inquiry-layout"><div><div class="eyebrow">Your project</div><h2>Get a site-specific installation quote</h2><p>Include your destination, preferred P8 packages and clear dimensions. Tell us which tasks you plan to handle locally. We will confirm scope and availability for your location.</p><p><a href="mailto:tracy@pgmgolf.com">Email PGM</a> · <a href="#budget">Edit budget</a></p><p class="fine-print">We use these details to respond to your inquiry. See <a href="./privacy.html">privacy information</a>.</p></div>${budgetForm}</div></section>`);
const charges=[['labor','Installation per bay','Mounting, alignment and commissioning'],['site','Shared venue work','Power, room preparation and site work'],['delivery','Delivery and import charges','Combined amount for the entire order'],['annual','Annual recurring costs','All bays combined, including licensing or support']];
install=put(install,'<section class="section" id="measure">',`<section class="section alt" id="budget"><div class="wrap">
<div class="section-intro"><div class="eyebrow">Project planning · USD</div><h2>What will your golf simulator setup cost?</h2><p>Choose one P8 package per bay and add the quotes you already have. Leave unknown costs blank. Enter zero only for confirmed zero charges.</p></div>
<form id="bay-budget" class="calc-layout" hidden>
<div><fieldset><legend>01　Choose your equipment</legend>
${facts.packages.map(({name,amount},i)=>`<label class="cost-row"><span>${name}<small>${usd(amount)} per bay</small></span><input data-price="${amount}" name="qty${i}" type="number" inputmode="numeric" min="0" max="999" step="1" value="${i===0?2:0}" required aria-label="${name} bay count"></label>`).join('')}</fieldset>
<fieldset><legend>02　Add estimates in USD <small>Optional</small></legend>
${charges.map(([id,title,hint])=>`<label class="cost-row"><span>${title}<small>${hint}</small></span><input name="${id}" type="number" inputmode="decimal" min="0" max="999999999" step="0.01" placeholder="Unknown"></label>`).join('')}</fieldset>
<button class="budget-reset" type="reset">Reset to two Standard bays</button></div>
<div class="estimate"><div class="eyebrow">Your estimate · USD</div><div role="status" aria-live="polite" aria-atomic="true" id="budget-results"></div>
<div id="budget-actions"><a class="button" href="#inquiry" data-budget-add>Add budget to my inquiry →</a><p class="fine-print">Review and edit the details before sending. Calculating alone sends no inquiry.</p></div>
<p id="budget-feedback" role="status"></p></div></form>
<h3>Equipment examples for one to eight bays</h3><div class="table-scroll" tabindex="0" role="region" aria-label="Equipment examples in US dollars"><table><caption>P8 catalog equipment prices · USD</caption><thead><tr><th scope="col">Bays</th><th scope="col">Standard</th><th scope="col">Flagship</th><th scope="col">Performance</th></tr></thead><tbody>
${[1,2,4,6,8].map(n=>`<tr><th scope="row">${n}</th>${prices.map(v=>'<td>'+usd(n*v)+'</td>').join('')}</tr>`).join('')}</tbody></table></div>
<p>Two Standard bays and one Flagship bay total <strong>$41,700 USD</strong> in equipment. Multiply per-bay installation by three and add shared work and delivery once. Keep annual fees separate. Check which costs your supplier has already included.</p>
<p class="note">These figures are planning estimates. Your final quote depends on specifications, freight, duties, site work and commercial rights. <a href="./solutions/commercial-golf-simulator/#packages">Review commercial package contents</a> or check <a href="./assets/pgm-golf-simulator-catalog.pdf#page=9">PGM catalog page 08 (PDF)</a>.</p></div></section>`);
install=put(install,'<section class="section alt" id="handover">','<div class="wrap"><p class="note">Before the floor is finished, <a href="./products/hitting-mats.html#mat-comparison">compare hitting mat footprints</a>. Before ordering the screen, <a href="./products/impact-screen.html">measure the frame opening and mounting space</a>. For a garage, <a href="./solutions/garage-golf-simulator/#checklist">record door travel and overhead clearance</a>.</p></div>');
publish('installation.html',asset(asset(install,'planning-tools.css','./'),'bay-budget.js','./'));

// The same catalog limits drive the room illustrations and garage examples.
function drawing(side=false){
  const label=side?'Side view · lowest obstruction':'Top view · usable floor';
  return `<figure class="room-drawing"><svg viewBox="0 0 370 255" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
  <defs><pattern id="grid-${side}" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#24413a"/></pattern></defs>
  <rect width="370" height="255" fill="url(#grid-${side})"/>
  <g font-family="Arial,sans-serif" font-size="14" fill="#ebfff2">
  ${side?`<path d="M35 212V38H335V212Z" stroke="#8ca8a5" stroke-width="2" fill="none"/>
  <path d="M275 39V74H156" fill="none" stroke="#ffbc75" stroke-width="5"/>
  <rect x="211" y="68" width="48" height="24" rx="4" fill="#d59552"/>
  <text x="154" y="25" fill="#ffd097">Door track &amp; opener</text>
  <path d="M58 68V201" stroke="#dbe9e4" stroke-width="6"/>
  <path d="M74 205H314" stroke="#6fcb92" stroke-width="6"/>
  <path d="M96 92H260M96 200H260" stroke="#a0edb2" stroke-dasharray="5 4"/>
  <path d="M110 92V200m-5-101 5-7 5 7m-10 94 5 7 5-7" stroke="#7fff9a" fill="none" stroke-width="2"/>
  <text x="127" y="142">Lowest clear height</text><text x="127" y="161" fill="#9cbfb0">above finished floor</text>
  <text x="103" y="237" fill="#b1d6c5">Mat and floor build-up</text>`:
  `<rect x="59" y="42" width="254" height="166" fill="#103128" stroke="#87a79a" stroke-width="2"/>
  <path d="M80 55V195" stroke="#f5fff6" stroke-width="6"/><text x="101" y="150" transform="rotate(-90,101,150)">Screen</text>
  <path d="M60 30H312m-245-5-7 5 7 5m238-10 7 5-7 5M46 42V208m-5-159 5-7 5 7m-10 152 5 7 5-7" stroke="#7fff9a" fill="none" stroke-width="2"/>
  <text x="147" y="21">Clear depth</text><text x="33" y="163" transform="rotate(-90,33,163)">Clear width</text>
  <rect x="164" y="91" width="76" height="68" rx="4" fill="#286045" stroke="#a1fcb8"/><circle cx="190" cy="126" r="5" fill="white"/>
  <path d="M119 126H178m-52-5-7 5 7 5" stroke="#e4f6ed" stroke-width="2" fill="none"/>
  <text x="158" y="181">Hitting mat</text><path d="M310 72V180" stroke="#ffbc75" stroke-width="6"/>
  <path d="M310 183H280V218" stroke="#ffbc75" fill="none"/><text x="218" y="237" fill="#ffce94">Door opening</text>`}
  </g></svg><figcaption><strong>${label}</strong>. ${side?'Measure below the lowest track, beam or motor in the proposed bay.':'Measure between obstructions. Mark the screen and mat separately.'} Schematic only, not to scale.</figcaption></figure>`;
}
room=room.replace('<option value="m">Metres</option></select>','<option value="m">Metres</option><option value="mixed">Feet + inches</option></select>');
room=put(room,'<section class="section" id="single-bay-plan">',`<section class="section alt" id="room-examples"><div class="wrap">
<div class="section-intro"><div class="eyebrow">Floor plan and side view</div><h2>How much clear space do you have?</h2><p>Read each example as depth × width × height. Use the shortest usable measurement in each direction.</p></div>
<div class="grid two">${drawing()}${drawing(true)}</div>
<div class="grid two room-examples"><article class="card"><h3>18 × 12 × 9 ft</h3><p>This room clears all three minimum catalog dimensions for a single screen without ball return. It falls about 20 in short in depth, 13.5 in in width and 10.1 in in height against the standard layout.</p><button type="button" class="button secondary" data-room-example="18 12 9" hidden>Try the 9 ft example ↑</button></article>
<article class="card"><h3>20 × 14 × 10 ft</h3><p>This room meets the standard 6 × 4 × 3 m reference. It leaves only 1.9 in of height above that reference. If a track takes away 4 in, the usable height is 9 ft 8 in, below the standard.</p><button type="button" class="button secondary" data-room-example="20 14 10" hidden>Try the 10 ft example ↑</button></article></div>
<p class="note">These are dimension checks only. Have the full swing, screen clearance and mounting positions reviewed for your players. <a href="../../solutions/garage-golf-simulator/">Check a garage with a moving door</a> or <a href="../../solutions/#home-packages">compare home packages</a>.</p></div></section>`);
publish(guide,asset(room,'planning-tools.css','../../'));
const guideURL=site+'guides/golf-simulator-room-size/',garageURL=site+'solutions/garage-golf-simulator/';
let shell=asset(room.slice(0,room.indexOf('<main')),'planning-tools.css','../../').replace(/<script defer src="[^"]*room-size-check.js[^"]*"><\/script>/,'')
.replaceAll(guideURL,garageURL).replace('aria-current="page">Planning','>Planning').replace('href="../../guides/golf-simulator-room-size/" >','href="../../guides/golf-simulator-room-size/">')
.replace('"datePublished":"2026-11-10"','"datePublished":"'+today+'"')
.replace('"position":2,"name":"Room guide"','"position":2,"name":"Solutions","item":"'+site+'solutions/"},{"@type":"ListItem","position":3,"name":"Garage golf simulator"');
const footer=room.slice(room.indexOf('</main>'));
const checklist=[
 ['Clear depth and width','Measure wall to wall, then mark cabinets, columns and the screen position.'],
 ['Lowest clear height','Record the underside of each rail, opener, beam and light above the finished floor.'],
 ['Door movement','Draw the open and closed positions and the area swept between them.'],
 ['Parking and storage','Mark the space a parked car and open car doors use. List what must move after play.'],
 ['Players and equipment','Note handedness, tallest player, longest club, existing components and desired ball return.'],
 ['Photos and destination','Prepare a view toward the screen, a side view and a view of the ceiling. Include delivery country and postcode.']
];
const garageBody=`<main id="main"><div class="wrap">
<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="../../">Home</a><span>/</span><a href="../">Solutions</a><span>/</span><span aria-current="page">Garage</span></nav>
<div class="hero-grid"><div><div class="eyebrow">Garage layout guide · PGM P8</div><h1>Garage golf simulator setup and packages</h1>
<p class="lead">Start with the floor you can keep clear and the height below the garage door hardware. Then decide whether the bay can stay in place between sessions.</p>
<div class="actions"><a class="button" href="#checklist">Get the garage checklist ↓</a><a href="../../guides/golf-simulator-room-size/#room-size-check">Check room dimensions →</a></div>
<nav class="jump-links" aria-label="On this page"><a href="#bay-layout">Parking and door travel</a><a href="#garage-options">Package prices</a><a href="#questions">Questions</a></nav></div>${drawing(true)}</div></div>
<section class="section alt" id="bay-layout"><div class="wrap"><div class="section-intro"><h2>One-car or two-car garage?</h2><p>Parking capacity says little about the usable bay. Make two floor plans at the same scale, one for parking and one for play. Mark the tracks and motor on both plans.</p></div>
<div class="grid two"><article class="card"><h3>One-car garage · shared space</h3><p>Draw the parked vehicle with its doors open. Identify a parking-free storage area for any equipment you plan to move. Check how the screen, mat, wiring and tracking equipment would return to their correct positions.</p><p>If a permanent frame would block the car or door path, request a layout review before choosing a package. The P8 catalog does not establish that the enclosure retracts.</p></article>
<article class="card"><h3>Two-car garage · dedicated bay</h3><p>Measure the proposed bay between the nearest obstacles, including a parked car, a centre column or shelves. Check the space for both right- and left-handed players. Keep vehicle access and spectator circulation separate from play.</p><p>Confirm the intended screen position and the projector and detector mounting points with an installer before fixing the layout.</p></article></div>
<p class="note">For a flat screen, the PGM standard reference is 6 × 4 × 3 m (about 19.7 × 13.1 × 9.8 ft). The smaller 4.5 × 3 × 2.6 m reference excludes ball return. A dimensional match alone cannot confirm swing clearance.</p>
<div class="split">${drawing()}<div class="prose"><h3>What changes when the door opens?</h3><p>Take a garage with a 10 ft ceiling and a track that runs 8 inches below it over the bay. Its clear height there is 9 ft 4 in (2.84 m) before any raised flooring. That is about 6.1 in below the standard reference.</p><p>Mark the obstruction on your plan and have the mounting layout reviewed. A higher equipment tier will not restore missing clearance.</p><p><a href="../../guides/golf-simulator-room-size/#room-size-check">Try feet and inches in the room calculator →</a></p></div></div></div></section>
<section class="section" id="garage-options"><div class="wrap"><div class="section-intro"><div class="eyebrow">Equipment only · USD</div><h2>Compare garage golf simulator packages</h2><p>All three P8 options require a separate garage survey. Choose projection and floor equipment after checking the usable space.</p></div>
<div class="grid three">${facts.packages.map((p,i)=>`<article class="card"><h3>${p.name}</h3><strong>${usd(p.amount)} USD</strong><p>${['2K laser projector. Check mounting distance and the intended screen size.','4K laser projector. Confirm the computer model, image area and ambient light control.','4K projection and an eight-way motion plate. Include the finished platform height in the ceiling check.'][i]}</p></article>`).join('')}</div>
<p>Allow separately for freight, duties, preparation, installation and any additional services. Confirm enclosure contents, software terms and local availability in writing.</p>
<div class="actions"><a class="button" href="../../support/request-a-quote/?product=P8&amp;from=garage&amp;type=installation#inquiry">Request a garage layout quote →</a><a href="../../products/pgm-p8-golf-simulator/#packages">Compare included equipment</a><a href="../../installation.html#budget">Estimate setup costs</a></div>
<p class="fine-print">Source · <a href="../../assets/pgm-golf-simulator-catalog.pdf#page=9">PGM catalog, printed page 08</a>. The examples are planning scenarios, not completed installations.</p></div></section>
<section class="section alt" id="checklist"><div class="wrap"><div class="eyebrow">PGM · mypgmgolf.com</div><h2>Garage golf simulator survey sheet</h2><p>Use one unit throughout. Record dimensions as depth × width × height. Print the sheet to add notes by hand or save it as a PDF.</p>
<ul class="garage-check">${checklist.map(([heading,body],i)=>`<li><input id="survey-${i}" type="checkbox"><label for="survey-${i}"><strong>${heading}</strong>${body}<span class="writing"></span></label></li>`).join('')}</ul>
<div class="actions"><button class="button" type="button" id="print-garage" hidden>Print or save as PDF</button><a href="../../support/request-a-quote/?product=P8&amp;from=garage&amp;type=installation#inquiry">Discuss my garage measurements →</a></div>
<p class="fine-print">The checklist stays on this page. Enter your measurements separately in the inquiry. Reference · mypgmgolf.com/solutions/garage-golf-simulator/</p></div></section>
<section class="section faq" id="questions"><div class="wrap"><h2>Garage planning questions</h2>
<details><summary>Is a 9 ft ceiling enough?</summary><p>9 ft is about 2.74 m. That clears the smaller catalog height without ball return but falls short of 3 m. Account for rails, the floor build-up and each player’s swing. <a href="../../guides/golf-simulator-room-size/#room-examples">Compare the two examples</a>.</p></details>
<details><summary>Can I reuse an existing screen or mat?</summary><p>Measure the frame opening, mounting points, mat recess and finished surrounding floor. Send those details with the model numbers so the supplier can check compatibility. See <a href="../../products/impact-screen.html">screen measurements</a> and <a href="../../products/hitting-mats.html#mat-comparison">mat sizes</a>.</p></details>
<details><summary>Which photos will help with the layout?</summary><p>Prepare front, side and overhead views with the door in each position. Include fixed obstacles and equipment. Ask the team where to send photos when you submit the dimensions.</p></details></div></section>
<script>const printGarage=document.getElementById('print-garage');printGarage.hidden=false;printGarage.addEventListener('click',()=>window.print());</script>`;
publish(garage,head(shell+garageBody+footer,'Garage Golf Simulator Setup, Dimensions & Packages | PGM','Plan a one-car or two-car garage golf simulator. Check door tracks and ceiling height, compare P8 package prices and print a garage measurement checklist.','Garage golf simulator setup and packages'));

extend('projects.html','<section class="section alt" id="brief">',`<section class="section" id="layout-references"><div class="wrap"><div class="section-intro"><div class="eyebrow">Catalog photographs · page 26</div><h2>What to mark on a venue drawing</h2><p>Use these two PGM reference photos to decide which measurements to collect. The photographs do not establish exact dimensions, the installed model or a project budget.</p></div><div class="grid two">
<article class="card"><img src="./assets/optimized/pgm-catalog-adjacent-bays.jpg" width="516" height="309" style="max-width:100%;height:auto" loading="lazy" alt="Adjacent simulator screens, dividers and consoles"><h3>Several hitting bays</h3><p>Number each proposed bay on your drawing. Record its clear width, depth and lowest overhead point, then mark columns, dividers and the shared entrance route. Separate per-bay costs from work shared by the venue.</p><a href="./installation.html#budget">Estimate equipment for several bays →</a></article>
<article class="card"><img src="./assets/optimized/pgm-catalog-bay-with-seating.jpg" width="516" height="309" style="max-width:100%;height:auto" loading="lazy" alt="Simulator bay and nearby seating in a catalog venue"><h3>One screen with lounge seating</h3><p>Draw the seated area and its access route separately from the hitting area. Mark doors, fixed tables and circulation space before measuring the available bay. Ask the installer to review the separation.</p><a href="./solutions/commercial-golf-simulator/#bay-quote">Prepare a one-bay quote brief →</a></article>
</div><p>Source · <a href="./assets/pgm-golf-simulator-catalog.pdf#page=27">PGM catalog, PDF page 27</a>. Planning a residential space? <a href="./solutions/garage-golf-simulator/#checklist">Print the garage survey sheet</a>.</p></div></section>`);
const {venuePages}=await import('./venue-pages.mjs');
const venuePaths=venuePages({shell,footer,garageURL,site,head,asset,publish,read,facts});
let xml=read('sitemap.xml');
for (const route of venuePaths) {
  if (!xml.includes('<loc>'+site+route+'</loc>')) xml=xml.replace('</urlset>','  <url><loc>'+site+route+'</loc><lastmod>'+today+'</lastmod></url>\n</urlset>');
}
if (!xml.includes('<loc>'+garageURL+'</loc>')) xml=xml.replace('</urlset>',`  <url><loc>${garageURL}</loc><lastmod>${today}</lastmod></url>\n</urlset>`);
xml=xml.replace(/<loc>([^<]+)<\/loc>\s*<lastmod>[^<]+/g,(entry,url)=>updated.has(url) && entry.split('<lastmod>').pop() < today ? '<loc>'+url+'</loc><lastmod>'+today : entry);
save('sitemap.xml',xml);
