import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import path from 'node:path';
const root = path.resolve(import.meta.dirname,'..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const write = (file,s) => { if (s!==read(file)) fs.writeFileSync(path.join(root,file),s); };
const files = execFileSync('git',['ls-files','*.html'],{cwd:root,encoding:'utf8'}).trim().split(/\r?\n/);
const revision = asset => createHash('sha256').update(read(asset).replaceAll('\r\n','\n')).digest('hex').slice(0,12);
for(const file of files){
  let html = read(file);
  html = html.replace(/(<h2 id="analyticsChoiceTitle"[^>]*>[^<]*<\/h2>\s*)<p>[^<]*<\/p>/,
    (_,title)=>title+'<p>Allow Google Analytics to measure visits? You can inquire either way.</p>');
  html = html.replace('Only predefined marketing channel labels are retained in this tab for up to 30 minutes after analytics consent.',
    'With consent, we keep recognized channel labels and a site landing path in this tab for up to 30 minutes. An inquiry may include a recognized referral or campaign label.');
  if(file==='index.html'){
    html = html.replace('Practice, play and connect year-round. Explore a PGM P8 setup for your home studio, training facility or commercial golf venue.',
      'Build a home studio or plan a commercial venue. <a class="price-link" href="products/pgm-p8-golf-simulator/#packages">Compare P8 equipment packages from $13,300 USD →</a>');
    html = html.replace("}catch(err){const reason=err.name==='AbortError'?'The mail service timed out.'",
      "}catch(err){window.pgmAnalytics?.event('inquiry_error',{form_id:isModal?'demo':'contact',reason:err.name==='AbortError'||err instanceof TypeError?'network':'response'});const reason=err.name==='AbortError'?'The mail service timed out.'");
  }
  if(file==='privacy.html'){
    html = html.replace('Recognized AI referral labels may be used in the same way as other known marketing channels.',
      'With consent, we can recognize selected search, social and AI referral sites. We use fixed labels for these referrals and the first eligible page in this tab. The sales team may see a channel label with an inquiry. A referral alone does not identify the search query or whether a visit was paid.');
    html = html.replace('Accepted campaign labels are kept','Recognized channel labels and the landing page path are kept');
    html = html.replace('such as contact clicks and confirmed form submissions','such as package comparisons, room checks, form starts, error categories and confirmed submissions');
  }
  if(file==='support/request-a-quote/index.html'){
    html = html.replace(/<div class="text-hero"><div><div class="eyebrow">Product & project enquiries[\s\S]*?<\/div><\/div><\/div><section/,
      '<div class="quote-intro"><h1>Request a quote</h1><p class="lead">Check your equipment selection and tell us about your project.</p></div></div><section');
    html = html.replace('<div class="section-intro"><h2>Your equipment and project.</h2></div>','');
    html = html.replace('<div class="prose"><h3>Prepare a useful enquiry.</h3>','<details class="prose"><summary>What should I include?</summary>')
      .replace('Compare products first →</a></p></div><form','Compare products first →</a></p></details><form');
  }
  if(file==='index.html'||file==='privacy.html')html=html.replace(/("dateModified"\s*:\s*")[0-9-]+"/g,'$12026-12-14"');
  html=html.replace(/(assets\/(?:site-analytics\.(?:css|js)|content-pages\.(?:css|js)|room-size-check\.js))\?v=[\w-]+/g,(_,asset)=>asset+'?v='+revision(asset));
  write(file,html);
}
write('sitemap.xml',read('sitemap.xml').replace(/(<loc>https:\/\/mypgmgolf\.com\/(?:privacy\.html)?<\/loc>\s*<lastmod>)[^<]+/g,(_,start)=>start+'2026-12-14'));
