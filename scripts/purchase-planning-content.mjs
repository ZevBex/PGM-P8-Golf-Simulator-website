export function packagePriceSection(catalog) {
  const [standard, flagship, performance] = catalog.packages;
  return `<section class="section" id="systems"><div class="wrap">
<div class="section-intro"><h2>Compare P8 package prices</h2>
<p>Every package includes P8 shot tracking and software, a computer, a laser projector, a double-layer impact screen, a hitting mat and automatic tee-up.</p></div>
<div class="grid three">
  <article class="card"><h3>Standard · ${standard.printedPrice} USD</h3><p>Choose Standard for a 2K picture and a fixed hitting surface. This is the starting equipment budget for one P8 bay.</p></article>
  <article class="card"><h3>Flagship · ${flagship.printedPrice} USD</h3><p>Step up to 4K projection and the catalog’s higher-specification computer while keeping a fixed hitting surface. Ask for the projector and PC models with your quote.</p></article>
  <article class="card"><h3>Performance · ${performance.printedPrice} USD</h3><p>Pair 4K projection with the eight-way motion swing plate for sloped lies. Ask your installer to check the finished floor height before you choose this option.</p></article>
</div>
<p class="fine-print">Equipment prices in US dollars from the <a href="../${catalog.source}#page=${catalog.packagePdfPage}">PGM catalog, printed page ${catalog.packagePrintedPage}</a>. For an installed price, give PGM your destination and room dimensions and ask for freight, local work and setup to be itemized.</p>
<div class="actions"><a class="button" href="../support/request-a-quote/?product=P8&amp;from=products#inquiry">Request a P8 package quote →</a><a class="button secondary" href="../products/pgm-p8-golf-simulator/#packages">View the full equipment lists →</a></div>
</div></section>`;
}

export function commercialInstallationSection(catalog) {
  const standard = catalog.packages[0];
  const twoBays = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: catalog.priceCurrency, maximumFractionDigits: 0
  }).format(standard.amount * 2);
  return `<section class="section" id="commercial-installation"><div class="wrap">
<div class="section-intro"><h2>What does a commercial golf simulator installation cost?</h2>
<p>Two P8 Standard bays have a catalog equipment subtotal of <strong>${twoBays} USD</strong> (2 × ${standard.printedPrice}). To estimate the installed cost at your venue, ask for a price per bay and a separate total for work shared across the site.</p></div>
<div class="grid two">
  <article class="card"><h3>Quote each playing bay</h3><ul class="list"><li>List the P8 package, screen size, hitting surface and any equipment you will reuse.</li><li>Ask who mounts and aligns the projector and detector, fits the screen and prepares the floor.</li><li>Price setup and calibration for each bay. Agree on a handover check for tracking, image alignment and automatic tee-up.</li></ul></article>
  <article class="card"><h3>Quote shared venue work once</h3><ul class="list"><li>Use the receiving address and access route to price freight, unloading and moving the equipment indoors.</li><li>Have the local contractor quote shared electrical and network work, partitions and circulation space from the same drawing.</li><li>Record destination charges, travel or site labor already covered by either quote. Confirm commercial software rights and any recurring charges separately.</li></ul></article>
</div>
<p>Send your destination, bay count, opening date and a floor plan with the clear width, depth and lowest ceiling height of each playing area. Identify your local installer if you have one. Ask PGM to confirm the equipment and services available for your location in writing.</p>
<p class="fine-print">Equipment reference from the <a href="./${catalog.source}#page=${catalog.packagePdfPage}">PGM catalog, printed page ${catalog.packagePrintedPage}</a>. The local scope and rates determine the final installation quote.</p>
<div class="actions"><a class="button" href="./solutions/commercial-golf-simulator/?type=installation&amp;from=installation#inquiry">Request a commercial bay quote →</a><a class="button secondary" href="./solutions/commercial-golf-simulator/#one-bay-budget">See the one-bay opening budget →</a></div>
</div></section>`;
}
