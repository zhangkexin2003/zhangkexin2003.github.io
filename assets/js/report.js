
'use strict';
(() => {
  const K=window.Kathy;
  const {topics}=window.KathyCourse;
  function detail(q,answer) {
    return '<details class="review-item '+(answer===q.answer?'':'missed')+'"><summary>第 '+q.number+' 题 · '+K.escape(q.prompt)
      +'<span class="badge '+(answer===q.answer?'done':'active')+'">'+(answer===q.answer?'正确':'错误')+'</span></summary>'
      +'<div>'+K.quiz.promptHint(q)+'<p>你的答案 <b>'+K.escape(q.options[answer]??'未作答')+'</b></p><p>正确答案 <b>'+K.escape(q.options[q.answer])+'</b></p>'
      +'<p>'+K.escape(q.explanation)+'</p><small>对应讲义 · '+K.escape(q.source.heading)+'</small></div></details>';
  }

  function reportView(topic) {
    const report=K.storage.read().topics[topic.id]?.report;
    const start='<div class="wrap page">'+K.crumb([['课程目录','#/'],[topic.name,'#/learn/'+topic.id],['学习报告']]);
    if (!report) {
      return start+'<header class="page-head"><div><h1>学习报告</h1><p>完成本专题的练习后，即可查看报告。</p></div><a class="btn primary" href="#/quiz/'+topic.id+'">进入练习</a></header></div>';
    }
    const sections=[topic.concept,...topic.sections];
    const stats=[['总题数',report.total],['正确题数',report.correct],['错误题数',report.incorrect],['正确率',report.percent+'%']];
    const mistakes=topic.quiz.filter(q=>report.wrong.includes(q.id));
    return start+'<header class="page-head"><div><p class="eyebrow">'+topic.name+'</p><h1>学习报告</h1>'
      +'<p>最近一次作答 · '+new Date(report.time).toLocaleDateString('zh-CN')+'</p></div>'
      +'<a class="btn primary" href="#/quiz/'+topic.id+'">再练一套</a></header>'
      +'<div class="stat-grid">'+stats.map(([label,value])=>'<div class="panel stat"><span>'+label+'</span><strong>'+value+'</strong></div>').join('')+'</div>'
      +'<section class="panel report-panel"><h2>知识点掌握情况</h2><p>依据本次各知识点的实际答题结果判断。有错题的知识点可回到讲义复习。</p>'
      +'<div class="mastery-list">'+sections.map(s=>{
        const stat=report.tags[s.id];
        const count=stat ? stat.correct+' / '+stat.total+' 题正确' : '本次未覆盖';
        const badge=!stat?'未检测':stat.correct===stat.total?'本次掌握较好':'需要加强';
        return '<div class="mastery-row"><a href="#/learn/'+topic.id+'/'+s.id+'">'+K.escape(s.title)+'</a><span>'+count+'</span><span class="badge '+(!stat?'':stat.correct===stat.total?'done':'active')+'">'+badge+'</span></div>';
      }).join('')+'</div></section>'
      +'<section class="panel report-panel"><div class="section-line"><h2>错题列表</h2><a href="#/wrong">打开错题本</a></div>'
      +(mistakes.length?mistakes.map(q=>detail(q,report.answers[q.id])).join(''):'<p>本套题全部答对。</p>')+'</section>'
      +'<section class="panel report-panel"><h2>整套解析</h2>'+topic.quiz.map(q=>detail(q,report.answers[q.id])).join('')+'</section></div>';
  }

  function wrongBook(filter) {
    const entries=Object.values(K.storage.read().wrong).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
    const sets={pending:entries.filter(e=>!e.mastered),mastered:entries.filter(e=>e.mastered),all:entries};
    const labels={pending:'待巩固',mastered:'已掌握',all:'全部'};
    const selected=sets[filter] ?? sets.pending;
    return '<div class="wrap page">'+K.crumb([['课程目录','#/'],['错题本']])
      +'<header class="page-head"><div><h1>错题本</h1><p>回看错因，重新作答。答对后自动标记为已掌握。</p></div></header>'
      +'<nav class="filter-bar" aria-label="筛选错题">'+Object.keys(labels).map(key=>'<a class="btn '+((filter||'pending')===key?'primary':'secondary')+'" '+((filter||'pending')===key?'aria-current="page" ':'')+'href="#/wrong/'+key+'">'+labels[key]+' '+sets[key].length+'</a>').join('')+'</nav>'
      +(selected.length?'<div class="topic-list">'+selected.map(entry=>{
        const topic=topics.find(t=>t.id===entry.topicId);
        const question=topic.quiz.find(q=>q.id===entry.questionId);
        return '<article class="panel wrong-card"><header><span class="eyebrow">'+K.escape(topic.name)+'</span><span class="badge '+(entry.mastered?'done':'active')+'">累计错 '+entry.times+' 次</span></header><h2>'+K.escape(entry.prompt)+'</h2>'
          +K.quiz.promptHint(question)
          +'<details class="review-item"><summary>查看答案与解析</summary><div><p>上次错选 <b>'+K.escape(entry.selected)+'</b></p><p>正确答案 <b>'+K.escape(entry.correct)+'</b></p>'
          +'<p>'+K.escape(entry.explanation)+'</p></div></details><a class="btn secondary" href="#/retry/'+entry.topicId+'/'+entry.questionId+'">重新练习</a></article>';
      }).join('')+'</div>':'<div class="panel empty"><h2>'+(!entries.length?'暂无错题':filter==='mastered'?'暂无已掌握错题':'没有待巩固的错题')+'</h2><a class="btn secondary" href="#/">返回课程目录</a></div>')+'</div>';
  }

  function retryView(topic,q,answer) {
    const graded=Number.isInteger(answer);
    return '<div class="wrap page narrow">'+K.crumb([['错题本','#/wrong'],['重练']])
      +'<header class="page-head"><div><p class="eyebrow">'+topic.name+'</p><h1>错题重练</h1></div></header>'
      +'<div class="panel quiz-card"><form id="retry-form"><fieldset><legend id="question-title">'+K.escape(q.prompt)+'</legend>'
      +K.quiz.promptHint(q)+K.quiz.choiceMarkup(q,answer,graded)+'</fieldset>'
      +(!graded?'<button type="submit" class="btn primary" disabled>提交答案</button>':'')+'</form>'
      +(graded?K.quiz.feedback(q,answer)+'<p>'+(answer===q.answer?'已标记为掌握。':'已记录本次错误。')+'</p>':'')
      +'<div class="quiz-controls"><a class="btn secondary" href="#/wrong">返回错题本</a>'
      +(graded?'<button class="btn secondary" id="retry-again">再试一次</button>':'')+'</div></div></div>';
  }
  Object.assign(K,{reportView,wrongBook,retryView});
})();
