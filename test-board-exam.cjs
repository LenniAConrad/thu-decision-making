const assert=require('node:assert/strict'),fs=require('node:fs');
const {page,event}=require('./test-reader.cjs');
const lectures=require('./content/lectures.json');
const topics=lectures.flatMap(l=>l.topics);
function clean(value){
 if(typeof value==='string')assert.doesNotMatch(value,/[\x00-\x09\x0b-\x1f]/,'No corrupted TeX control characters');
 else if(Array.isArray(value))value.forEach(clean);
 else if(value&&typeof value==='object')Object.values(value).forEach(clean);
}
clean(lectures);clean(require('./content/practice.json'));
(async()=>{
 let p=await page('lectures.html','#simplex/simplex-tableau');
 assert.equal(p.d.querySelectorAll('.lecture-table-wrap table').length,4,'Three tableaux plus notation');
 assert.ok(p.d.querySelector('thead .katex'),'Mathematical column headers are typeset');
 for(const th of p.d.querySelectorAll('thead th'))assert.doesNotMatch(th.textContent,/\\[()]/);
 p.close();
 p=await page('lectures.html','#simplex/all');
 event(p.w,p.w,'beforeprint');
 assert.equal(p.d.querySelectorAll('.lecture-topic').length,lectures.find(l=>l.id==='simplex').topics.length);
 assert.ok(p.d.querySelector('svg[aria-label*="simplex routes"]'));
 event(p.w,p.w,'afterprint');p.close();
 p=await page('index.html');
 assert.match(p.d.querySelector('.course-update').textContent,/midterm/);
 for(const route of ['simplex','modeling-examples/quarterly-financing','exam-review'])assert.ok(p.d.querySelector(`.course-update a[href="lectures.html#${route}"]`));
 p.close();
 for(const id of ['quarterly-financing','past-exam-cakes','midterm-feed','midterm-studio']){
  const s=lectures.find(s=>s.topics.some(t=>t.id===id));
  p=await page('lectures.html','#'+s.id+'/'+id);
  assert.ok(p.d.querySelector('.native-figure svg'),id+' has its native diagram');
  assert.equal(p.errors.length,0);p.close();
 }
 const refs=JSON.stringify(require('./content/materials.json'));
 assert.match(refs,/5 November 2025/);assert.match(refs,/official answers/i);
 assert.match([topics.find(t=>t.id==='basic-solutions')].map(t=>t.body+t.sections.map(s=>s.body).join(''))[0],/basic variable may also be zero/);
 assert.match([topics.find(t=>t.id==='rank-and-basis')].map(t=>t.body+t.sections.map(s=>s.body).join(''))[0],/upper bound on the number of bases/);
 assert.equal(fs.readFileSync('assets/examples/midterm-cashflow.lp','utf8').includes('startQ4:'),true);
 console.log('PASS: board-note navigation, typeset tableau headers, simplex print content, native figures, source distinctions and clean mathematical markup.');
})().catch(e=>{console.error(e);process.exit(1)});
