/* Course reader with readings and board notes. State stays in the current tab. */
(()=>{
 const root=document.getElementById('lecture-root'),esc=MathView.escape;
 const all=CourseLectures.flatMap(lecture=>lecture.topics.map(topic=>({lecture,topic})));
 const cache=new Map();let state={};try{const stored=JSON.parse(sessionStorage.getItem('dm-lecture-session')||'{}');if(stored&&typeof stored==='object'&&!Array.isArray(stored))state=stored;}catch{}
 const record=id=>state[id]&&typeof state[id]==='object'&&!Array.isArray(state[id])?state[id]:(state[id]={});
 function save(){try{sessionStorage.setItem('dm-lecture-session',JSON.stringify(state));}catch{}}
 function prose(body,words={},points={}){return body.split('\n').filter(s=>s.trim()).map(line=>line.startsWith('$$')?MathView.equation(line.slice(2,-2),words[line.slice(2,-2)]):`<p>${MathView.inline(line)}</p>${MathView.points(points[line])}`).join('');}
 // Include native tables, captions and rendered math in the same search index.
 const searchText=new Map();
 const normalize=s=>s.normalize('NFKC').toLocaleLowerCase().replace(/\b(?:homework|hw)\s*(\d+)/g,'assignment $1').replace(/[_{}\\]/g,'');
 function searchable(lecture,topic){
  if(!searchText.has(topic.id)){
   const scratch=document.createElement('div');
   scratch.innerHTML=prose(topic.body,topic.equationWords,topic.pointReadings)+(topic.sections||[]).map(s=>prose(s.body,topic.equationWords,topic.pointReadings)).join('')+materialExtras(topic)+materialExtras({tables:topic.notation?[topic.notation]:[]})+LectureVisuals.html(topic.id);
   scratch.querySelectorAll('svg,annotation,.katex-mathml').forEach(el=>el.remove());
   searchText.set(topic.id,normalize([lecture.id,topic.id,lecture.title,topic.title,topic.body,topic.warning||'',...(topic.sections||[]).flatMap(s=>[s.title,s.body]),scratch.textContent].join(' ')));
  }
  return searchText.get(topic.id);
 }
 function materialExtras(topic){
  return (topic.tables||[]).map(table=>`<div class="lecture-table-wrap" tabindex="0" role="region" aria-label="${esc(table.caption)}"><table><caption>${esc(table.caption)}</caption><thead><tr>${table.headers.map(h=>`<th scope="col">${MathView.inline(String(h))}</th>`).join('')}</tr></thead><tbody>${table.rows.map(row=>`<tr>${row.map((cell,i)=>i?`<td>${MathView.inline(String(cell))}</td>`:`<th scope="row">${MathView.inline(String(cell))}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`).join('')
   +(topic.code||[]).map(code=>`<figure class="code-example"><figcaption>${esc(code.title)}</figcaption><pre tabindex="0"><code>${esc(code.body)}</code></pre></figure>`).join('')
   +(topic.downloads?.length?`<ul class="material-downloads">${topic.downloads.map(file=>`<li><a href="${esc(file.href)}" download>${esc(file.title)}</a></li>`).join('')}</ul>`:'');
 }
 function symbolGuide(topic){
  if(!topic.notation)return '';
  return `<details class="symbol-guide"><summary>Symbols and units in this lesson</summary><p>These meanings apply to this model. The same letter can mean something different in another lesson.</p>${materialExtras({tables:[topic.notation]})}</details>`;
 }
 function practiceLink(lecture,topic){
  const group=CoursePracticeIndex.groups.find(g=>g.id===lecture.id);
  if(!group)return '';
  const matching=topic?group.exercises.filter(e=>e.topicIds.includes(topic.id)):group.exercises;
  if(!matching.length)return '';
  if(topic&&matching.length>1)return `<details class="topic-practice-links"><summary>Practice this topic · ${matching.length} questions</summary><ul>${matching.map(e=>`<li><a href="practice.html#${group.id}/${e.id}">${esc(e.title)}</a></li>`).join('')}</ul></details>`;
  return `<a class="button practice-entry" href="practice.html#${group.id}${topic?'/'+matching[0].id:''}">${topic?'Practice this topic':'Practice this lecture'} → <span>${matching.length} question${matching.length===1?'':'s'}</span></a>`;
 }
 const href=(lecture,topic)=>`#${lecture.id}/${topic.id}`;
 function topicArticle(lecture,topic,{temporary=false}={}){
  if(!temporary&&cache.has(topic.id))return cache.get(topic.id);
  const article=document.createElement('article');article.className='lesson-card lecture-topic';article.id='topic-'+topic.id;const r=temporary?JSON.parse(JSON.stringify(record(topic.id))):record(topic.id),index=all.findIndex(x=>x.topic===topic);
  const savedAnswer=topic.check&&Number.isInteger(r.answer)&&r.answer>=0&&r.answer<topic.check.options.length;
  const feedback=savedAnswer?(r.answer===topic.check.answer?'Correct. ':'Not quite. ')+topic.check.explanation:'';
  article.innerHTML=`<p class="topic-meta">${esc(lecture.subtitle)}</p><h2 tabindex="-1">${esc(topic.title)}</h2>${practiceLink(lecture,topic)}${symbolGuide(topic)}${prose(topic.body,topic.equationWords,topic.pointReadings)}${topic.experiment?`<section data-experiment="${topic.experiment}" aria-label="Explore this relationship"></section>`:''}${topic.sections?.map(section=>`<section class="lecture-worked${section.origin?' lecture-added':''}"><h3>${esc(section.title)}</h3>${section.origin?`<p class="origin-tag">${esc(section.origin)}</p>`:''}${prose(section.body,topic.equationWords,topic.pointReadings)}</section>`).join('')||''}${materialExtras(topic)}${LectureVisuals.html(topic.id)}${topic.check?`<form class="lecture-check check"><h3>Check your understanding</h3><p>${MathView.inline(topic.check.question)}</p><div class="lecture-choices">${topic.check.options.map((option,i)=>`<button type="button" data-choice="${i}" aria-pressed="${r.answer===i}">${MathView.inline(option)}</button>`).join('')}</div><p class="feedback" role="status">${MathView.inline(feedback)}</p><details><summary>Explain the answer</summary><p>${MathView.inline(topic.check.explanation)}</p></details></form>`:''}${topic.sources?.length?`<details class="source-reference"><summary>Course references</summary><ul>${topic.sources.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></details>`:''}<footer class="lesson-footer">${index?`<a class="button" href="${href(all[index-1].lecture,all[index-1].topic)}">← ${esc(all[index-1].topic.title)}</a>`:'<a class="button" href="#">← Course reader</a>'}${index<all.length-1?`<a class="button" href="${href(all[index+1].lecture,all[index+1].topic)}">${esc(all[index+1].topic.title)} →</a>`:'<a class="button" href="#">Course reader →</a>'}</footer>`;
  article.querySelectorAll('[data-choice]').forEach(button=>button.onclick=()=>{r.answer=Number(button.dataset.choice);const correct=r.answer===topic.check.answer;r.feedback=(correct?'Correct. ':'Not quite. ')+topic.check.explanation;article.querySelector('.feedback').innerHTML=MathView.inline(r.feedback);article.querySelector('.feedback').className='feedback '+(correct?'good':'bad');article.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));if(!temporary)save();});
  article.mountExperiment=()=>{if(topic.experiment&&!article.experimentController)article.experimentController=LessonExperiments.mount(article.querySelector('[data-experiment]'),topic.experiment,r.experiment||{},values=>{if(!temporary){r.experiment=values;save();}});};
  if(!temporary)cache.set(topic.id,article);return article;
 }
 function library(){
  root.innerHTML=`<header class="reader-heading"><p class="eyebrow">Introduction to Decision Making</p><h1>Course reader</h1><p>Read the course chapters, follow the COPT tutorial, and practice with the assignments.</p></header><div class="lecture-search"><label for="course-search">Find a topic or formula</label><input id="course-search" type="search" placeholder="Try shadow price, COPT, Homework 5…" autocomplete="off"><p id="search-count" role="status"></p></div><div id="lecture-catalog"></div><a class="button practice-entry" href="practice.html">Practice with hints and hidden solutions →</a><a class="text-link" href="#all">Read all course notes on one page →</a>`;
  const catalog=root.querySelector('#lecture-catalog'),search=root.querySelector('input');
  function filter(){const query=normalize(search.value.trim()),terms=query.split(/\s+/).filter(Boolean);let count=0;catalog.innerHTML=CourseLectures.map((l,i)=>{const topics=l.topics.filter(t=>terms.every(term=>searchable(l,t).includes(term)));count+=topics.length;return topics.length?`<section class="lecture-catalog-entry"><p class="eyebrow">${i+1} · ${esc(l.subtitle)}</p><h2><a href="#${l.id}">${esc(l.title)}</a></h2><p>${esc(l.outcomes.join(' '))}</p>${query?`<ul>${topics.map(t=>`<li><a href="${href(l,t)}">${esc(t.title)}</a></li>`).join('')}</ul>`:`<a class="text-link" href="#${l.id}">${topics.length} topics · Open section →</a>`}</section>`:'';}).join('');root.querySelector('#search-count').textContent=query?`${count} matching topic${count===1?'':'s'}`:'';}
  search.oninput=filter;filter();let last;try{last=JSON.parse(sessionStorage.getItem('dm-last-lecture')||'null');}catch{}const found=all.find(x=>x.lecture.id===last?.lecture&&x.topic.id===last?.topic);if(found){const resume=document.createElement('a');resume.className='resume-reading';resume.href=href(found.lecture,found.topic);resume.textContent='Continue '+found.topic.title+' →';root.querySelector('.reader-heading').append(resume);}document.title='Course reader · THU Decision Making';
 }
 function pause(){root.querySelectorAll('article').forEach(article=>article.experimentController?.pause());}
 function render(){pause();const [chapter,topicId]=location.hash.slice(1).split('/'),lecture=CourseLectures.find(l=>l.id===chapter),topic=lecture?.topics.find(t=>t.id===topicId),full=chapter==='all'||(lecture&&topicId==='all');
  if(!lecture&&!full){library();return;}
  const set=chapter==='all'?CourseLectures:[lecture];
  root.innerHTML=`<a class="back-link" href="#">← Course reader</a><header class="reader-heading"><p class="eyebrow">${full?'Full reading':esc(lecture.subtitle)}</p><h1>${chapter==='all'?'All course notes':esc(lecture.title)}</h1>${!topic&&!full?`<ul>${lecture.outcomes.map(s=>`<li>${esc(s)}</li>`).join('')}</ul><a class="button primary" href="${href(lecture,lecture.topics[0])}">Start this lecture →</a>`:''}</header>${lecture?practiceLink(lecture):''}${lecture?.id==='assignments'?'<a class="button practice-entry" href="practice.html#all">Try the homework with hints →</a>':''}${lecture?`<details class="reader-outline" ${!topic&&!full?'open':''}><summary>Topics in this section</summary><nav class="lecture-outline" aria-label="Lecture topics">${lecture.topics.map((t,i)=>`<a href="${href(lecture,t)}" ${topic===t?'aria-current="step"':''}><span>${i+1}</span>${esc(t.title)}</a>`).join('')}</nav><a class="text-link" href="#${lecture.id}/all">Read the whole section →</a></details>`:''}<div class="lecture-tools"><button type="button" data-print>Print ${chapter==='all'?'all course notes':'section'}</button><p role="status" data-print-status></p></div><div class="lecture-body ${full?'full-reading':''}"></div>`;
  const body=root.querySelector('.lecture-body');
  if(lecture&&topicId&&!topic&&!full){body.innerHTML=`<section class="missing-topic"><h2>Topic not found</h2><p>This link does not identify a topic in this section.</p><a class="button" href="#${esc(lecture.id)}">Browse this section →</a></section>`;}
  for(const entry of full?set.flatMap(l=>l.topics.map(t=>({lecture:l,topic:t}))):topic?[{lecture,topic}]:[]){const article=topicArticle(entry.lecture,entry.topic);body.append(article);article.mountExperiment();}
  if(topic)try{sessionStorage.setItem('dm-last-lecture',JSON.stringify({lecture:lecture.id,topic:topic.id}));}catch{}
  root.querySelector('[data-print]').onclick=printLecture;document.title=(topic?.title||lecture?.title||'All course notes')+' · THU Decision Making';
 }
 let printState;
 function preparePrint(){if(printState)return;pause();const [chapter]=location.hash.slice(1).split('/'),lecture=CourseLectures.find(l=>l.id===chapter),set=lecture?[lecture]:CourseLectures;
  printState={nodes:[...root.childNodes],title:document.title,focus:document.activeElement,scrollY:window.scrollY};root.replaceChildren();root.classList.add('printing-lecture');for(const l of set){const h=document.createElement('h1');h.textContent=l.title;root.append(h);for(const t of l.topics){const article=topicArticle(l,t,{temporary:true});root.append(article);article.mountExperiment();article.querySelectorAll('details').forEach(d=>d.open=true);}}
 }
 function restorePrint(){if(!printState)return;root.querySelectorAll('article').forEach(a=>a.experimentController?.destroy());root.replaceChildren(...printState.nodes);root.classList.remove('printing-lecture');document.title=printState.title;const previous=printState;printState=undefined;if(previous.focus?.isConnected)previous.focus.focus({preventScroll:true});window.scrollTo(0,previous.scrollY);}
 function printLecture(){
  preparePrint();
  // Some print implementations return before the dialog closes. Keep the full
  // lecture mounted until afterprint, which also fires when printing is canceled.
  try{window.print();}catch{
   restorePrint();const status=root.querySelector('[data-print-status]');
   if(status)status.textContent='Printing could not open. Try your browser’s Print command.';
  }
 }
 window.addEventListener('beforeprint',preparePrint);window.addEventListener('afterprint',restorePrint);
 window.addEventListener('hashchange',()=>{restorePrint();render();const heading=root.querySelector('.lecture-topic h2')||root.querySelector('h1');heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'});});render();
})();
