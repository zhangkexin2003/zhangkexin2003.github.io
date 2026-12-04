
'use strict';
(() => {
  const K=window.Kathy;
  function promptHint(q) {
    return q?.promptZh ? '<p class="question-hint"><strong>中文题意</strong> '+K.escape(q.promptZh)+'</p>' : '';
  }

  function choiceMarkup(q,picked,locked=false) {
    return '<div class="choices">'+q.options.map((choice,i)=>{
      const selected=picked===i;
      const result=locked ? (i===q.answer?' right':selected?' incorrect':'') : '';
      return '<label class="choice'+result+'"><input type="radio" name="answer" value="'+i+'" '+(selected?'checked ':'')+(locked?'disabled':'')+'>'
        +'<span class="choice-index" aria-hidden="true">'+String.fromCharCode(65+i)+'</span><span>'+K.escape(choice)+'</span></label>';
    }).join('')+'</div>';
  }

  function feedback(q,picked) {
    return '<div class="feedback '+(picked===q.answer?'right':'incorrect')+'" id="feedback" tabindex="-1" role="status"><strong>'
      +(picked===q.answer?'回答正确':'回答错误')+'</strong><p>正确答案 <b>'+K.escape(q.options[q.answer])+'</b></p>'
      +'<p>'+K.escape(q.explanation)+'</p><small>对应讲义 · '+K.escape(q.source.heading)+'</small></div>';
  }

  function quizView(topic) {
    const links=[['课程目录','#/'],[topic.name,'#/learn/'+topic.id],['专题练习']];
    const title='<header class="page-head"><div><p class="eyebrow">'+topic.name+'</p><h1>专题练习</h1>'
      +'<p>'+topic.quiz.length+' 道题</p></div><a class="btn secondary" href="#/learn/'+topic.id+'">回到讲解</a></header>';
    const run=K.storage.session(topic.id);
    const index=Math.max(0,Math.min(run.index,topic.quiz.length-1));
    const q=topic.quiz[index];
    const locked=Boolean(run.checked[q.id]);
    const picked=run.answers[q.id];
    const count=Object.keys(run.answers).length;
    return '<div class="wrap page">'+K.crumb(links)+title+'<div class="quiz-layout">'
      +'<aside class="panel quiz-nav"><h2>答题进度</h2><p id="quiz-count">已答 '+count+' / '+topic.quiz.length+' 题</p>'
      +'<progress id="quiz-progress" max="'+topic.quiz.length+'" value="'+count+'" aria-label="已答题数"></progress>'
      +'<nav class="question-grid" aria-label="题号">'+topic.quiz.map((item,i)=>'<button data-question="'+i+'" class="'+(Object.hasOwn(run.answers,item.id)?'answered':'')+'" '+(index===i?'aria-current="step" ':'')+'aria-label="第 '+(i+1)+' 题'+(Object.hasOwn(run.answers,item.id)?'，已作答':'')+'">'+(i+1)+'</button>').join('')+'</nav>'
      +'</aside>'
      +'<section class="panel quiz-card" aria-labelledby="question-title"><div class="question-meta"><span>第 '+(index+1)+' / '+topic.quiz.length+' 题</span>'
      +'<a class="badge" href="#/learn/'+topic.id+'/'+q.tag+'">'+K.escape(q.source.heading)+'</a></div>'
      +'<form id="question-form"><fieldset><legend id="question-title" tabindex="-1">'+K.escape(q.prompt)+'</legend>'
      +promptHint(q)
      +'<p class="muted">'+q.type+' · 选择一项</p>'+choiceMarkup(q,picked,locked)+'</fieldset>'
      +(!locked?'<button class="btn primary" type="submit" '+(!Number.isInteger(picked)?'disabled':'')+'>提交本题</button>':'')
      +'</form>'+(locked?feedback(q,picked):'')
      +'<div class="quiz-controls"><button class="btn secondary" data-question="'+(index-1)+'" '+(index===0?'disabled':'')+'>上一题</button>'
      +'<button class="btn secondary" data-question="'+(index+1)+'" '+(index===topic.quiz.length-1?'disabled':'')+'>下一题</button></div>'
      +'<div class="quiz-submit"><p class="muted" id="quiz-remaining">'+(count<topic.quiz.length?'还有 '+(topic.quiz.length-count)+' 题未答。':'全部题目已作答。')+'</p>'
      +'<button class="btn primary" id="finish-quiz" '+(count<topic.quiz.length?'disabled':'')+'>提交整套练习</button></div></section></div></div>';
  }

  K.quiz={view:quizView,promptHint,choiceMarkup,feedback};
})();
