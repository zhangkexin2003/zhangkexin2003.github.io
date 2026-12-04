
'use strict';
(() => {
  const K=window.Kathy;
  const {groups,topics}=window.KathyCourse;
  const main=document.querySelector('main');
  const escChars={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
  K.escape=value=>String(value??'').replace(/[&<>"']/g,char=>escChars[char]);
  K.crumb=items=>'<nav class="breadcrumbs" aria-label="页面位置">'+items.map(([name,href])=>
    href?'<a href="'+href+'">'+K.escape(name)+'</a>':'<span aria-current="page">'+K.escape(name)+'</span>').join('<span aria-hidden="true">/</span>')+'</nav>';

  let view,topic,retryQuestion,retryAnswer;
  let previousRoute;
  function paint(options={}) {
    const hash=location.hash;
    if (hash==='#main-content' && previousRoute) {
      history.replaceState(null,'',previousRoute);
      main.focus();
      return;
    }
    const [,route='',id='',detail='']=hash.split('/');
    if (hash!==previousRoute) retryAnswer=undefined;
    previousRoute=hash||'#/';
    view=route;
    topic=topics.find(t=>t.id===id);
    const group=groups.find(g=>g.id===id);
    retryQuestion=topic?.quiz.find(q=>q.id===detail);
    let html;
    if (route==='group'&&group) html=K.groupPage(group);
    else if (route==='learn'&&topic) html=K.learning(topic,detail);
    else if (route==='quiz'&&topic) html=K.quiz.view(topic);
    else if (route==='report'&&topic) html=K.reportView(topic);
    else if (route==='progress') html=K.progressPage();
    else if (route==='wrong') html=K.wrongBook(id);
    else if (route==='retry'&&retryQuestion) html=K.retryView(topic,retryQuestion,retryAnswer);
    else html=K.home();
    main.innerHTML=html;
    document.querySelector('#storage-warning').hidden=K.storage.available();

    const nav=route==='wrong'||route==='retry'?'wrong':route==='progress'||route==='report'?'progress':'course';
    for (const link of document.querySelectorAll('[data-nav]')) {
      if (link.dataset.nav===nav) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }

    const anchor=hash==='#/catalog'?'catalog':route==='learn'?detail:'';
    if (options.feedback) document.getElementById('feedback')?.focus();
    else if (options.question) document.getElementById('question-title')?.focus();
    else if (anchor) {
      const target=document.getElementById(anchor);
      if (target) {
        target.scrollIntoView();
        const focus=target.querySelector('summary, h2');
        if (focus) {focus.tabIndex=-1;focus.focus({preventScroll:true});}
      }
    } else if (!options.keepScroll) {
      window.scrollTo(0,0);
      main.focus({preventScroll:true});
    }
  }

  main.addEventListener('change',event=>{
    const input=event.target;
    if (input.name!=='answer') return;
    if (view==='retry') {
      main.querySelector('#retry-form button[type=submit]').disabled=false;
      return;
    }
    if (view!=='quiz'||!topic) return;
    const session=K.storage.session(topic.id);
    const q=topic.quiz[session.index];
    K.storage.choose(topic.id,q.id,Number(input.value));
    const count=Object.keys(K.storage.session(topic.id).answers).length;
    const remaining=topic.quiz.length-count;
    document.querySelector('#quiz-count').textContent='已答 '+count+' / '+topic.quiz.length+' 题';
    document.querySelector('#quiz-progress').value=count;
    document.querySelector('#quiz-remaining').textContent=remaining?'还有 '+remaining+' 题未答。':'全部题目已作答。';
    document.querySelector('#finish-quiz').disabled=remaining!==0;
    const current=main.querySelector('[aria-current="step"]');
    current.classList.add('answered');
    current.setAttribute('aria-label','第 '+(session.index+1)+' 题，已作答');
    const submit=main.querySelector('#question-form button[type=submit]');
    if (submit) submit.disabled=false;
  });

  main.addEventListener('submit',event=>{
    event.preventDefault();
    const answer=new FormData(event.target).get('answer');
    if (answer===null) return;
    if (view==='quiz') {
      K.storage.check(topic,topic.quiz[K.storage.session(topic.id).index]);
      paint({feedback:true});
    } else if (view==='retry') {
      retryAnswer=Number(answer);
      K.storage.retry(topic,retryQuestion,retryAnswer);
      paint({feedback:true});
    }
  });

  main.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if (!button||button.disabled) return;
    if (button.dataset.fold) {
      for (const card of main.querySelectorAll('.lesson-card')) card.open=button.dataset.fold==='open';
    } else if (button.hasAttribute('data-question')&&view==='quiz') {
      const index=Number(button.dataset.question);
      if (topic.quiz[index]) {
        K.storage.move(topic.id,index);
        paint({question:true});
      }
    } else if (button.id==='finish-quiz'&&view==='quiz') {
      if (K.storage.finish(topic)) location.hash='#/report/'+topic.id;
    } else if (button.id==='retry-again'&&view==='retry') {
      retryAnswer=undefined;
      paint({question:true});
    }
  });

  document.querySelector('.skip-link').addEventListener('click',event=>{
    event.preventDefault();
    main.focus();
  });
  window.addEventListener('hashchange',()=>paint());
  window.addEventListener('storage',()=>paint({keepScroll:true}));
  paint();
})();
