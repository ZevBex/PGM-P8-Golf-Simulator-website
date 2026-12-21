import fs from 'node:fs';
import { componentBuyingPages } from './component-buying-content.mjs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { commercialInstallationSection, packagePriceSection } from './purchase-planning-content.mjs';

// Apply after enhance-buyer-pages.mjs, before preparing the attributed inquiry links.
const root = path.resolve(import.meta.dirname, '..');
const origin = 'https://mypgmgolf.com';
const facts = JSON.parse(fs.readFileSync(path.join(root, 'scripts/pgm-catalog-facts.json'), 'utf8'));
assert.equal(facts.priceCurrency, 'USD', 'Only use the owner-confirmed catalog currency');
const b = '../../';
const source = `${b}${facts.source}#page=${facts.packagePdfPage}`;
const worksheet = `${b}assets/pgm-room-measurement-worksheet.pdf`;
const section = (id, title, intro, body, alt = false) => `<section class="section${alt ? ' alt' : ''}" id="${id}"><div class="wrap"><div class="section-intro"><h2>${title}</h2><p>${intro}</p></div>${body}</div></section>`;
function insert(html, name, content, before) {
  const start = `<!-- system-buying:${name}:start -->`, end = `<!-- system-buying:${name}:end -->`;
  const block = start + content + end;
  if (html.includes(start)) {
    const a = html.indexOf(start), z = html.indexOf(end, a);
    assert.ok(z > a, `Unclosed block ${name}`);
    return html.slice(0, a) + block + html.slice(z + end.length);
  }
  assert.ok(html.includes(before), `Missing insertion point ${before}`);
  return html.replace(before, () => block + before);
}
// Attribute replacement callbacks preserve dollar signs as literal copy.
function updateHead(html, title, description, heading, modified) {
  const attr = s => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
  html = html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${attr(title)}</title>`);
  for (const key of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
    html = html.replace(new RegExp(`(<meta ${key} content=")[^"]*`), (_, p) => p + attr(description));
  }
  for (const key of ['property="og:title"', 'name="twitter:title"']) {
    html = html.replace(new RegExp(`(<meta ${key} content=")[^"]*`), (_, p) => p + attr(title));
  }
  html = html.replace(/<h1>[\s\S]*?<\/h1>/, () => `<h1>${heading}</h1>`);
  return html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (_, text) => {
    const data = JSON.parse(text);
    for (const node of data['@graph'] || [data]) {
      if (['WebPage', 'ItemPage', 'CollectionPage', 'Article'].includes(node['@type'])) {
        node.name = title; node.description = description; node.dateModified = modified;
      }
      if (node['@type'] === 'Article') node.headline = heading;
      if (node['@type'] === 'Product') node.description = description;
    }
    return `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`;
  });
}

const p8File = 'products/pgm-p8-golf-simulator/index.html';
let p8 = fs.readFileSync(path.join(root, p8File), 'utf8');
p8 = updateHead(p8, 'PGM P8 Golf Simulator Prices & Packages | From $13,300',
  'Compare PGM P8 equipment packages from $13,300 USD. See what each includes, check room dimensions and request a quote for delivery, installation and software rights.',
  'PGM P8 complete golf simulator packages.', '2026-12-14');
p8 = p8.replace(/<p class="lead">[\s\S]*?<\/p>/, () => '<p class="lead">P8 equipment starts at $13,300 USD. Compare three packages for home or commercial use. Ask for delivery, installation and software rights to be itemized for your location.</p>');
p8 = p8.replace('<a class="button" href="#inquiry">Request a P8 configuration →</a>', '<a class="button" href="#inquiry">Request a complete-system quote →</a>');
p8 = p8.replace('<button class="button" type="submit">Request a complete-system quote →</button>', '<button class="button" type="submit">Request a P8 configuration →</button>');
p8 = p8.replace('<h2>Confirm the final order and installation scope.</h2>', '<h2>What to confirm in a complete golf simulator system.</h2>');
const route = `<div class="buyer-next" id="system-buying-route"><h3>Buying a whole system? Start with your space and intended use.</h3><p>For a home studio, use the <a href="${b}guides/golf-simulator-room-size/">room-size guide</a> to record the full swing area and equipment positions. For a paid venue, review <a href="${b}solutions/commercial-golf-simulator/#packages">commercial packages and project costs</a>, including software rights, circulation and local installation work.</p><p>The catalog equipment list is the starting point for the supplied system. The room itself, transport arrangements and installation responsibilities still need an agreed project scope.</p><a class="button secondary" href="#inquiry">Ask which complete package fits →</a></div>`;
p8 = insert(p8, 'buying-route', route, '<p class="fine-print">Source: <a href="../../assets/pgm-golf-simulator-catalog.pdf#page=9">');
fs.writeFileSync(path.join(root, p8File), p8);

const commercialFile = 'solutions/commercial-golf-simulator/index.html';
let commercial = fs.readFileSync(path.join(root, commercialFile), 'utf8');
commercial = updateHead(commercial, 'Commercial Golf Simulator Prices & Bay Costs | PGM P8',
  'Compare three PGM P8 commercial golf simulator packages from $13,300 to $19,400 USD. Estimate equipment per bay, then budget for software, delivery and site work.',
  'Commercial golf simulator packages for your venue.', '2026-12-21');
commercial = commercial.replace(/<p class="lead">[\s\S]*?<\/p>/, () => '<p class="lead">At catalog prices, two P8 Standard packages cost $26,600 USD for equipment ($13,300 per bay). Budget separately for commercial software rights, shipping, duties and installation. <a href="#packages">Compare all three packages</a>.</p>');
commercial = commercial.replace('<a class="button" href="#inquiry">Discuss a commercial project →</a>', '<a class="button" href="#inquiry">Request a commercial system quote →</a>');
commercial = commercial.replace('<button class="button" type="submit">Request a commercial system quote →</button>', '<button class="button" type="submit">Discuss a commercial project →</button>');
commercial = commercial.replace(/<nav class="jump-links" aria-label="On this page">[\s\S]*?<\/nav>/, () => '<nav class="jump-links" aria-label="On this page"><a href="#packages">Packages & cost</a><a href="#bay-quote">Single-bay budget</a><a href="#applications">Venue types</a><a href="#catalog-projects">Layout photos</a><a href="#planning">Bay planning</a><a href="#operation">Daily operation</a><a href="#venue-brief">Prepare a quote brief</a></nav>');
if (!commercial.includes('href="../../assets/buyer-planning.css')) commercial = commercial.replace('</head>', '<link rel="stylesheet" href="../../assets/buyer-planning.css?v=20261116"></head>');

commercial = commercial.replace(/(assets\/buyer-planning\.css\?v=)\d+/, (_, prefix) => prefix + '20261118');

const priceRows = facts.packages.map((p, i) => `<tr><th scope="row">${p.name}</th><td><strong>${p.printedPrice} USD</strong></td><td>${i === 0 ? '2K laser projector' : '4K laser projector'}</td><td>${i === 2 ? 'PGM 8-way motion swing plate listed' : 'Motion swing plate not listed'}</td></tr>`).join('');
const standardPackage = facts.packages.find(pack => pack.name === 'Standard Version');
assert.ok(standardPackage, 'Standard package required for the one-bay budget');
const budgetItems = [
  ['P8 Standard equipment', `${standardPackage.printedPrice} USD catalog price`, 'Ask PGM to confirm the current price, exact models and quantities for one bay.'],
  ['Freight and delivery', 'Freight quote needed', 'Give PGM or your forwarder the delivery postcode and unloading access. Ask which destination charges the delivery terms cover.'],
  ['Import duties and taxes', 'Destination estimate needed', 'Give your customs broker the destination, equipment list and delivery terms. Ask which import charges you will pay locally.'],
  ['Room preparation', 'Local site quote needed', 'Give your contractor the measured plan, floor finish, ceiling obstructions and available power. Ask for an itemized site-work quote.'],
  ['Installation and commissioning', 'Scope and fee to confirm', `Ask PGM and your installer who mounts the equipment, calibrates the system and tests each bay. Use the <a href="${b}installation.html#commercial-installation">commercial installation cost example</a> to request separate prices for bay work and shared venue work.`],
  ['Commercial software', 'Licence and fees to confirm', 'Tell PGM whether customers will pay to play. Ask for written usage rights and separate any setup fee from recurring charges.']
];
const budgetRows = budgetItems.map(([item, allowance, instruction]) =>
  `<tr><th scope="row">${item}</th><td><strong>${allowance}</strong><br>${instruction}</td></tr>`
).join('');
const budget = `<div class="buyer-next" id="one-bay-budget"><h3>What will one commercial golf simulator bay cost to open?</h3>
<p>For one P8 Standard bay, start your equipment budget at ${standardPackage.printedPrice} USD. Use the lines below to turn that figure into an opening budget for your venue.</p>
<div class="table-scroll one-bay-table"><table><caption>One-bay budget worksheet · P8 Standard</caption><thead><tr><th scope="col">Budget item</th><th scope="col">Amount or quote to obtain</th></tr></thead><tbody>${budgetRows}</tbody></table></div>
<p><strong>Opening budget:</strong> Start with the confirmed equipment quote. Add only one-time charges outside its scope. If delivery or installation is bundled, count it once. Keep monthly and annual software fees in a separate operating budget.</p>
<p><a href="${b}guides/golf-simulator-room-size/#room-size-check">Compare your bay dimensions with the PGM catalog →</a></p></div>`;
const packages = section('packages', 'Commercial golf simulator cost: start with the equipment package.',
  'The PGM catalog lists three P8 system packages. Use these equipment prices as a starting point for an itemized commercial project quotation.',
  `<div class="table-scroll" role="region" aria-label="P8 commercial equipment package references, scroll to compare" tabindex="0"><table><caption>PGM P8 catalog package prices · USD · scroll to compare →</caption><thead><tr><th scope="col">Package</th><th scope="col">Catalog equipment price</th><th scope="col">Projection</th><th scope="col">Motion option</th></tr></thead><tbody>${priceRows}</tbody></table></div>
<div class="grid two"><article class="card"><h3>What the three system packages include</h3><ul class="list"><li>PGM four-lens high-speed detector and P8 Genuine System.</li><li>Automatic tee-up and a 23.5-inch mirror touchscreen kiosk.</li><li>Stereo sound and a double-layer impact screen.</li><li>Professional hitting mat and artificial grass floor.</li><li>A laser projector and computer, with specifications varying by package.</li></ul><p>All three lists state permanent free OTA updates. Commercial-use rights, course access and separately supplied services need confirmation.</p></article><article class="card"><h3>Which costs belong to the venue?</h3><p>The same P8 package can have a different opening cost in a finished studio and in an empty unit that needs power, flooring and mounting work. Start with the <a href="#one-bay-budget">single-bay budget worksheet</a> and ask each supplier to identify the work covered by their quote.</p></article></div>
${budget}
<p class="note">Source: <a href="${source}">PGM catalog, PDF page ${facts.packagePdfPage} / printed page ${facts.packagePrintedPage}</a>, reviewed 16 November 2026. PGM confirmed USD on 17 November 2026. Confirm the current quotation and commercial configuration before ordering.</p>
<div class="actions"><a class="button" href="#inquiry">Request my commercial P8 quote →</a><a class="button secondary" href="${b}products/pgm-p8-golf-simulator/#packages">Full P8 package comparison →</a></div>`, true);
commercial = insert(commercial, 'commercial-packages', packages, '<section class="section alt" id="planning">');

const brief = section('venue-brief', 'Prepare a brief for your complete simulator system.',
  'Give the team the information needed to compare configurations and define the work at your venue.',
  `<div class="split"><div class="prose"><ol class="list"><li><strong>Venue and destination:</strong> country, venue type, intended use and preferred number of bays.</li><li><strong>Usable space:</strong> clear depth, width and height for each proposed bay, with units, floor plan and photos of beams, doors and access.</li><li><strong>Players and operation:</strong> left- and right-handed use, coaching or social play, supervision and any booking requirements.</li><li><strong>System preference:</strong> P8 package, projection resolution, motion plate and exact models of equipment you already own.</li><li><strong>Delivery and installation:</strong> target opening date, receiving access, local contractor availability and the support you want quoted.</li></ol><p>Review <a href="${b}guides/golf-simulator-room-size/">golf simulator room dimensions</a> before choosing the bay count. The catalog's 6.0 × 4.0 × 3.0 m layout is a reference configuration; safe swing clearance and the finished layout require a project review.</p></div><aside class="buyer-download" aria-labelledby="commercial-worksheet-title"><span class="eyebrow">Site information</span><h3 id="commercial-worksheet-title">Bring your bay measurements together.</h3><p>Use the existing one-page room worksheet for each proposed bay. Include a separate plan for walkways, waiting areas and other venue functions.</p><a class="button" href="${worksheet}" download>Download room worksheet · PDF</a><p class="fine-print">1 printable page · no sign-up</p><a href="#inquiry">Send my project brief →</a></aside></div>`);
commercial = insert(commercial, 'venue-brief', brief, '<section class="section alt" id="process">');

const projects = section('catalog-projects', 'Commercial golf simulator layouts from the PGM catalog',
  'A row of practice bays and a bay beside lounge seating call for different floor plans. Use the photographs below to prepare a drawing for your venue quote.',
  `<div class="grid two">
<article class="card"><img src="${b}assets/optimized/pgm-catalog-adjacent-bays.jpg" width="516" height="309" alt="A row of simulator screens with dividers between adjacent hitting areas and consoles beside the bays" loading="lazy" decoding="async"><h3>Side-by-side practice bays</h3><p>The screens in this installation sit side by side, with dividers between playing areas. On your plan, mark the proposed hitting positions, the divider lines and the route players will take to enter each bay.</p><p><strong>For your quote</strong> · Give the usable width and lowest clear height of each bay. Identify any columns or overhead obstructions and which bays need to accommodate both left- and right-handed players.</p></article>
<article class="card"><img src="${b}assets/optimized/pgm-catalog-bay-with-seating.jpg" width="516" height="309" alt="A simulator screen and hitting surface beside a lounge with sofas and a floor-to-ceiling column" loading="lazy" decoding="async"><h3>A simulator bay beside lounge seating</h3><p>Here, sofas face the screen and a column stands beside the playing area. A room's total floor area alone tells the installer little about the space available for a swing.</p><p><strong>For your quote</strong> · Mark the furniture footprint, columns, doors and guest walkway on the drawing. Ask the installer to review the swing area and impact protection before fixing seat positions.</p></article>
</div><p class="fine-print">Photographs from the <a href="${b}${facts.source}#page=${facts.projectPdfPage}">PGM catalog, printed page ${facts.projectPrintedPage}</a>, captioned “Indoor Golf Simulator” and “Commercial Project”. Site dimensions and installed package versions are unspecified.</p>
<div class="actions"><a class="button secondary" href="#inquiry">Discuss a similar layout →</a><a href="#one-bay-budget">Review the single-bay budget →</a></div>`);
commercial = insert(commercial, 'catalog-projects', projects, '<section class="section" id="questions">');
const costFaq = `<details><summary>How much does a complete commercial golf simulator cost?</summary><p>The PGM catalog lists P8 Standard at $13,300 USD, Flagship at $15,100 USD and Performance at $19,400 USD. These are catalog equipment-package references. Your commercial quote must also identify software rights, freight, destination charges, site preparation, installation and any ongoing costs.</p></details><details><summary>What is included in the complete P8 system?</summary><p>The catalog lists shot tracking, P8 software, automatic tee-up, a mirror touchscreen kiosk, sound, an impact screen, playing surfaces, a projector and a computer. Projection, computer grade and the motion plate vary by package. Compare the <a href="#packages">three packages</a> and confirm the supplied models and local work in writing.</p></details>`;
commercial = insert(commercial, 'commercial-faq', costFaq, '<details><summary>Can PGM P8 be discussed for a commercial golf venue?</summary>');
commercial = commercial.replace('<h2>Let’s work through your venue.</h2>', '<h2>Request a complete commercial system quote.</h2>');
const outline = `<section class="wrap" id="bay-quote"><div class="quote-outline">
<div class="eyebrow">Single-bay budget</div><h2>What will you pay now and after opening?</h2>
<div class="quote-costs">
<div><h3>Equipment · from $13,300 USD</h3><p>Start with the P8 Standard catalog price. Confirm the detector, computer, projector, screen, enclosure and flooring line by line.</p></div>
<div><h3>Ongoing costs</h3><p>Ask which commercial rights, courses and support services need a separate fee or renewal. <a href="../../support/software-and-warranty/">Check software terms</a>.</p></div>
<div><h3>Delivery and site work</h3><p>Give the destination and clear room dimensions. Split freight, duties, preparation and installation by who pays and who performs the work. <a href="../../installation.html#commercial-installation">See a two-bay example</a>.</p></div>
</div><div class="actions"><a class="button" href="#inquiry" data-add-brief>Add a one-bay brief to my inquiry →</a><a href="#one-bay-budget">View the full budget worksheet ↓</a></div>
</div></section>`;
commercial = insert(commercial, 'quote-outline', outline, '<section class="section" id="applications">');
if (!commercial.includes('id="briefStatus"')) commercial = commercial.replace('<div class="field full inquiry-selection">', '<div class="field full inquiry-selection"><span role="status" id="briefStatus"></span>');
fs.writeFileSync(path.join(root, commercialFile), commercial);

const directoryFile = 'products/index.html';
const directoryHeading = 'Golf simulator packages and prices';
const [standard, , performance] = facts.packages;
const catalogRange = `${standard.printedPrice} to ${performance.printedPrice} USD`;
let directory = fs.readFileSync(path.join(root, directoryFile), 'utf8');
directory = updateHead(directory, 'Golf Simulator Packages, Prices & Components | PGM',
  `Compare PGM P8 golf simulator packages from ${catalogRange}. See what each price includes, plan installation and find components for an existing bay.`,
  directoryHeading, '2026-12-07');
const showroomPhoto = 'assets/optimized/seo-commercial-golf-experiences-630w-2120b829bd5f.webp';
const showroomSmall = 'assets/optimized/seo-commercial-golf-experiences-384w-72eee2112744.webp';
const heroPhoto = `<img src="../${showroomPhoto}" srcset="../${showroomSmall} 384w, ../${showroomPhoto} 630w" sizes="(max-width:760px) calc(100vw - 36px), (max-width:1250px) 46vw, 565px" alt="A player in a PGM simulator bay with a ceiling-mounted projector, impact screen and hitting mat" width="630" height="355" decoding="async" fetchpriority="high">`;
directory = directory.replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*/g, (_, prefix) => prefix + origin + '/' + showroomPhoto);
const datedStyles = /(assets\/seo-enhancements\.css\?v=)[\w-]+/;
directory = directory.replace(datedStyles, (_, prefix) => prefix + '20261207');
const directoryHero = `<div class="hero-grid"><div><div class="eyebrow">PGM P8 equipment</div><h1>${directoryHeading}</h1>
<p class="lead">PGM P8 equipment packages range from ${catalogRange} per bay. Compare projection and playing surfaces below, or <a href="#components">browse components for an existing bay</a>.</p>
<div class="actions"><a class="button" href="#systems">Compare package prices ↓</a><a class="button secondary" href="../support/request-a-quote/?product=OTHER&amp;from=products#inquiry">Discuss your equipment →</a></div></div>
<figure class="hero-image package-bay-photo">${heroPhoto}</figure></div></div>`;
const breadcrumbs = /(<nav class="breadcrumbs"[^>]*>[\s\S]*?<\/nav>)[\s\S]*?<section class="section" id="systems">[\s\S]*?<\/section>/;
assert.ok(breadcrumbs.test(directory), 'The product directory header or system section is missing');
directory = directory.replace(breadcrumbs, (_, nav) => nav + directoryHero + packagePriceSection(facts));
fs.writeFileSync(path.join(root, directoryFile), directory);

const installationFile = 'installation.html';
let installation = fs.readFileSync(path.join(root, installationFile), 'utf8');
installation = installation.replace(datedStyles, (_, prefix) => prefix + '20261207');
installation = updateHead(installation, 'Golf Simulator Installation & Commercial Bay Planning | PGM',
  'Plan your PGM golf simulator installation. See a two-bay equipment budget, measure the room and request itemized costs for site work, setup and handover.',
  'Plan your golf simulator installation.', '2026-12-07');
installation = installation.replace(/<p class="lead">[\s\S]*?<\/p>/, '<p class="lead">For a home studio, measure the clear room and mark the hitting position. For a commercial venue, map each bay and the routes that players and equipment will share. Use that plan to agree on site work and commissioning with your installer.</p>');
if (!installation.includes('href="#commercial-installation"')) {
  const heroActions = /(<p class="lead">[\s\S]*?<\/p>\s*<div class="actions">[\s\S]*?)(<\/div>)/;
  assert.ok(heroActions.test(installation), 'The installation guide hero actions are missing');
  installation = installation.replace(heroActions, (_, actions, end) => actions + '<a class="button secondary" href="#commercial-installation">See the two-bay cost example ↓</a>' + end);
}
installation = insert(installation, 'commercial-installation', commercialInstallationSection(facts), '<section class="section alt" id="scope">');
installation = installation.replace('<a href="./installation.html"><strong>Installation planning →</strong><span>Prepare dimensions, site work and handover information.</span></a>', '<a href="./solutions/commercial-golf-simulator/#catalog-projects"><strong>Commercial bay layouts →</strong><span>Compare side-by-side bays and a bay with lounge seating.</span></a>');
fs.writeFileSync(path.join(root, installationFile), installation);

const componentDate = '2026-12-09';
for (const page of componentBuyingPages) {
  const file = path.join(root, page.file);
  let html = updateHead(fs.readFileSync(file, 'utf8'), page.title, page.description, page.heading, componentDate);
  const lead = /<p class="lead">[\s\S]*?<\/p>/;
  assert.ok(lead.test(html), `Missing product introduction in ${page.file}`);
  html = html.replace(lead, () => `<p class="lead">${page.lead}</p>`);
  const details = section('buying-guide', page.sectionHeading, page.intro, `<div class="prose">${page.body}</div>`);
  html = insert(html, 'buying-guide', details, `<section class="section alt" id="${page.before}">`);
  fs.writeFileSync(file, html);
}

const sitemapFile = path.join(root, 'sitemap.xml');
let sitemap = fs.readFileSync(sitemapFile, 'utf8');
for (const [file, modified] of [[p8File, '2026-12-14'], [commercialFile, '2026-12-21'], [directoryFile, '2026-12-07'], [installationFile, '2026-12-07'], ...componentBuyingPages.map(page => [page.file, componentDate])]) {
  const url = origin + '/' + file.replace(/index\.html$/, '');
  const re = new RegExp(`(<loc>${url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc>\\s*<lastmod>)[^<]+`);
  assert.ok(re.test(sitemap), `Sitemap URL missing: ${url}`);
  sitemap = sitemap.replace(re, (_, p) => p + modified);
}
fs.writeFileSync(sitemapFile, sitemap);
console.log('Updated the system and component buying pages.');

await import('./enhance-organic-planning.mjs');
await import('./finalize-buyer-flow.mjs');
