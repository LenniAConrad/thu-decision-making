/* Latest board notes: bases as points, the optimality theorem and the canonical tableau. */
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
 // Board numbers, with the corrections stated as corrections.
 const pts=topic('bases-as-points');
 assert.ok(pts.body.includes('1600-30x_2-40x_3')&&pts.body.includes('-40+5x_2+4x_3'));
 assert.match(prose(pts),/40\/3\\approx13\.33/);
 const fixes=pts.sections.find(s=>/Corrections/.test(s.title));
 assert.ok(fixes&&!fixes.origin,'Corrections are about the board itself');
 assert.match(fixes.body,/D is not a feasible corner/);assert.match(fixes.body,/E is not feasible/);
 const rows=pts.tables[0].rows;
 assert.equal(rows.length,6);
 assert.deepEqual(rows.map(r=>r[0]),['O','A','B','C','D','E']);
 assert.deepEqual(rows.map(r=>r[3]),['Yes','Yes','Yes','Yes','No','No']);
 assert.match(rows.find(r=>r[0]==='B')[4],/1,360 \(best\)/);
 assert.match(rows.find(r=>r[0]==='D')[4],/not reachable/);
 assert.match(pts.tables[0].caption,/only row A was on the board/);
 // Everything not on the board carries an "added" label.
 const added=ids.flatMap(id=>topic(id).sections.filter(s=>s.origin));
 assert.equal(added.length,3);
 for(const s of added)assert.match(s.origin,/not written on the board/);
 assert.match(prose(topic('optimality-theorem')),/c_N\^T-c_B\^TB\^\{-1\}N/);
 assert.match(prose(topic('optimality-theorem')),/-30\\\) and \\\(-40\\\)/);
 assert.deepEqual(topic('canonical-tableau').tables[3].rows[2].slice(2),['0','0','-16','-6']);

 // Rendering: typeset math, both native pictures, added tags, check question.
 let p=await page('lectures.html','#simplex/bases-as-points');
 assert.equal(p.d.querySelectorAll('.katex-error').length,0);
 assert.equal(p.d.querySelectorAll('.native-figure svg').length,2,'Both board pictures are redrawn');
 const svgs=[...p.d.querySelectorAll('.native-figure svg')];
 assert.match(svgs[0].getAttribute('aria-label'),/D at the origin and E at \(40,-40\)/);
 assert.match(svgs[1].getAttribute('aria-label'),/cuts off the corner around D/);
 assert.equal(p.d.querySelectorAll('.lecture-added .origin-tag').length,1);
 assert.equal(p.d.querySelectorAll('img').length,0,'No photographs on the page');
 assert.equal(p.errors.length,0);p.close();
 p=await page('lectures.html','#simplex/optimality-theorem');
 assert.ok(p.d.querySelector('.lecture-check'));
 const choice=p.d.querySelector('.lecture-check [data-choice="1"]')||p.d.querySelectorAll('.lecture-check button')[1];
 choice.click();assert.match(p.d.querySelector('.lecture-check .feedback').textContent,/^Correct/);
 assert.equal(p.d.querySelectorAll('.katex-error').length,0);p.close();
 p=await page('lectures.html','#simplex/canonical-tableau');
 assert.equal(p.d.querySelectorAll('.lecture-table-wrap table').length,5,'Four tableaux plus notation');
 assert.equal(p.d.querySelectorAll('.katex-error').length,0);p.close();
 p=await page('lectures.html','#simplex/all');event(p.w,p.w,'beforeprint');
 assert.equal(p.d.querySelectorAll('.lecture-topic').length,simplex.topics.length);
 event(p.w,p.w,'afterprint');p.close();

 // Practice: three hint-based questions, the made-up model is labeled, graph only in the solution.
 const ex=['board-bases-small-lp','board-optimality-check','board-canonical-tableau'].map(id=>practice.exercises.find(e=>e.id===id));
 for(const e of ex){assert.ok(e,'exercise exists');assert.equal(e.hints.length,3);assert.ok(e.sources.some(s=>/written for this site/.test(s)));}
 assert.match(ex[0].prompt,/made up for practice/);
 p=await page('practice.html','#simplex/board-bases-small-lp');
 assert.equal(p.d.querySelector('#practice-solution').hidden,true);
 assert.equal(p.d.querySelectorAll('.practice-question svg').length,0,'No solved graph in the question');
 for(let i=0;i<3;i++)p.d.querySelector('[data-next-hint]').click();
 p.d.querySelector('[data-compare]').click();
 assert.ok(p.d.querySelector('#practice-solution svg'),'Comparison graph after reveal');
 assert.equal(p.d.querySelectorAll('.katex-error').length,0);p.close();

 // Inventory and privacy: photos are listed by hash only, never shipped.
 const photos=coverage.sources.filter(s=>s.file.startsWith('board-2026-12-01-'));
 assert.equal(photos.length,10);
 for(const s of photos){assert.match(s.sha256,/^[a-f0-9]{64}$/);assert.ok(s.pages[0].topicIds.every(id=>ids.includes(id)));assert.doesNotMatch(s.context,/archived/i);}
 assert.ok(materials.items.some(m=>m.id==='board-correctness'&&m.links.some(l=>l.href==='lectures.html#simplex/bases-as-points')));
 const shipped=fs.readFileSync('build-site.cjs','utf8');
 assert.doesNotMatch(shipped,/board-notes|\.png'|\.jpe?g'/);
 const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(f=>f.name==='node_modules'||f.name==='.git'?[]:f.isDirectory()?walk(d+'/'+f.name):[d+'/'+f.name]);
 for(const f of walk('.'))assert.doesNotMatch(f,/board-2026|board-pre-midterm|board-notes/i,'No board photo inside the repository: '+f);
 console.log('PASS: latest board notes, both redrawn pictures, corrected D/E labels, added-content tags, theorem check, canonical tableaux, three hint-based exercises and photo-free inventory.');
})().catch(e=>{console.error(e);process.exit(1)});
