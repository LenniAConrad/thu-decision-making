/* Class notes after the midterm: bases as points, the optimality test, the canonical tableau, and the 2 December class (given basis, minimization, Big M, infeasible and unbounded). */
const assert=require('node:assert/strict'),fs=require('node:fs');
const {page,event}=require('./test-reader.cjs');
const lectures=require('./content/lectures.json'),practice=require('./content/practice.json');
const materials=require('./content/materials.json'),coverage=require('./content/source-coverage.json');
const simplex=lectures.find(l=>l.id==='simplex');
const ids=['bases-as-points','optimality-theorem','canonical-tableau'];
const topic=id=>simplex.topics.find(t=>t.id===id);
const prose=t=>[t.body,...(t.sections||[]).map(s=>s.body)].join('\n');
(async()=>{
 // Order: the new lessons follow the existing basis lesson.
 const order=simplex.topics.map(t=>t.id);
 assert.deepEqual(order.slice(order.indexOf('basic-solutions')+1,order.indexOf('basic-solutions')+4),ids);
 // Numbers of the pottery bases, and no talk about where notes came from.
 const pts=topic('bases-as-points');
 assert.match(prose(pts),/1600-30x_2-40x_3/);assert.match(prose(pts),/-40\+5x_2\+4x_3/);
 assert.match(prose(pts),/40\/3/);
 const rows=pts.tables[0].rows;
 assert.equal(rows.length,6);
 assert.deepEqual(rows.map(r=>r[0]),['O','A','B','C','D','E']);
 assert.deepEqual(rows.map(r=>r[3].slice(0,2)),['Ye','Ye','Ye','Ye','No','No']);
 assert.match(rows.find(r=>r[0]==='B')[4],/1,360 \(best\)/);
 assert.match(rows.find(r=>r[0]==='D')[4],/not reachable/);
 const newIds=['tableau-from-a-basis','minimization','big-m','infeasible-unbounded'];
 const all=[...ids,...newIds].map(topic);
 for(const t of all){
  assert.ok(t,'lesson exists');assert.ok(t.check,t.id+' has a check question');
  assert.equal(t.sections.filter(s=>s.origin).length,0,'No origin tags');
  assert.doesNotMatch(prose(t),/\bthe board\b|\bphoto|added for study|not confirmed|this companion/i,t.id+' teaches directly');
 }
 assert.match(prose(topic('optimality-theorem')),/c_N\^T-c_B\^TB\^\{-1\}N/);
 assert.deepEqual(topic('canonical-tableau').tables[4].rows[0].slice(2).map(v=>v.replace('−','-')),['0','0','-16','-6']);
 // 2 December class: new lessons follow the canonical tableau in order, with the class numbers.
 assert.deepEqual(order.slice(order.indexOf('canonical-tableau')+1,order.indexOf('canonical-tableau')+5),newIds);
 assert.match(prose(topic('tableau-from-a-basis')),/950/);
 assert.match(prose(topic('minimization')),/-136|−136/);
 const bigm=topic('big-m'),last=bigm.tables[bigm.tables.length-1];
 assert.deepEqual(last.rows.slice(1).map(r=>r[1]),['5','1','11']);
 assert.match(last.rows[0][1],/^[−-]3$/);
 assert.match(prose(topic('infeasible-unbounded')),/4013/);

 // Table captions are plain text, so they must not contain math markup.
 assert.doesNotMatch(JSON.stringify([lectures,practice]),/"caption":"[^"]*\\\\\(/,'No math markup in captions');
 // Rendering: typeset math, both native pictures, no origin tags, check question.
 let p=await page('lectures.html','#simplex/bases-as-points');
 assert.equal(p.d.querySelectorAll('.katex-error').length,0);
 assert.equal(p.d.querySelectorAll('.native-figure svg').length,2,'Both pictures are drawn');
 const svgs=[...p.d.querySelectorAll('.native-figure svg')];
 assert.match(svgs[0].getAttribute('aria-label'),/D at the origin and E at \(40,-40\)/);
 assert.match(svgs[1].getAttribute('aria-label'),/cuts off the corner around D/);
  assert.equal(p.d.querySelectorAll('.origin-tag').length,0);
 assert.equal(p.d.querySelectorAll('img').length,0,'No photographs on the page');
 assert.equal(p.errors.length,0);p.close();
 p=await page('lectures.html','#simplex/optimality-theorem');
 assert.ok(p.d.querySelector('.lecture-check'));
 const choice=p.d.querySelectorAll('.lecture-check [data-choice]')[topic('optimality-theorem').check.answer];
 choice.click();assert.match(p.d.querySelector('.lecture-check .feedback').textContent,/^Correct/);
 assert.equal(p.d.querySelectorAll('.katex-error').length,0);p.close();
 p=await page('lectures.html','#simplex/canonical-tableau');
 assert.equal(p.d.querySelectorAll('.lecture-table-wrap table').length,topic('canonical-tableau').tables.length+1,'Tableaux plus notation');
 assert.equal(p.d.querySelectorAll('.katex-error').length,0);p.close();
 p=await page('lectures.html','#simplex/all');event(p.w,p.w,'beforeprint');
 assert.equal(p.d.querySelectorAll('.lecture-topic').length,simplex.topics.length);
 event(p.w,p.w,'afterprint');p.close();

 // Practice: three hint-based questions, the made-up model is labeled, graph only in the solution.
 const ex=['board-bases-small-lp','board-optimality-check','board-canonical-tableau'].map(id=>practice.exercises.find(e=>e.id===id));
 const ex2=['practice-tableau-from-basis','practice-minimization','practice-big-m','practice-infeasible-unbounded'].map(id=>practice.exercises.find(e=>e.id===id));
 for(const e of [...ex,...ex2]){assert.ok(e,'exercise exists');assert.equal(e.hints.length,3);assert.equal(new Set(e.hints.map(h=>h.body)).size,3);assert.ok(e.lectureIds.includes('simplex'));}
 p=await page('practice.html','#simplex/board-bases-small-lp');
 assert.equal(p.d.querySelector('#practice-solution').hidden,true);
 assert.equal(p.d.querySelectorAll('.practice-question svg').length,0,'No solved graph in the question');
 for(let i=0;i<3;i++)p.d.querySelector('[data-next-hint]').click();
 p.d.querySelector('[data-compare]').click();
 assert.ok(p.d.querySelector('#practice-solution svg'),'Comparison graph after reveal');
 assert.equal(p.d.querySelectorAll('.katex-error').length,0);p.close();

 // Inventory and privacy: photos are listed by hash only, never shipped.
 for(const [prefix,n,allowed] of [['board-2026-12-01-',10,ids],['board-2026-12-02-',9,newIds]]){
  const photos=coverage.sources.filter(s=>s.file.startsWith(prefix));
  assert.equal(photos.length,n);
  for(const s of photos){assert.match(s.sha256,/^[a-f0-9]{64}$/);assert.ok(s.pages[0].topicIds.every(id=>allowed.includes(id)));assert.doesNotMatch(s.context,/archived/i);}
 }
 assert.ok(materials.items.some(m=>m.id==='board-2026-12-02'&&m.links.some(l=>l.href==='lectures.html#simplex/big-m')));
 assert.ok(materials.items.some(m=>m.id==='board-correctness'&&m.links.some(l=>l.href==='lectures.html#simplex/bases-as-points')));
 const shipped=fs.readFileSync('build-site.cjs','utf8');
 assert.doesNotMatch(shipped,/board-notes|\.png'|\.jpe?g'/);
 const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(f=>f.name==='node_modules'||f.name==='.git'?[]:f.isDirectory()?walk(d+'/'+f.name):[d+'/'+f.name]);
 for(const f of walk('.'))assert.doesNotMatch(f,/board-2026|board-pre-midterm|board-notes/i,'No board photo inside the repository: '+f);
 console.log('PASS: late-November and 2 December lessons, both pottery pictures, D/E infeasible, Big M and tableau numbers, check questions, seven hint-based exercises and photo-free inventory.');
})().catch(e=>{console.error(e);process.exit(1)});
