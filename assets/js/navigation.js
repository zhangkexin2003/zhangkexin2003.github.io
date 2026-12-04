
'use strict';
(() => {
  const K=window.Kathy;
  const {groups,topics}=window.KathyCourse;
  function status(record) {
    if (record?.report) return '<span class="badge done">已完成</span>';
    if (record?.visited) return '<span class="badge active">学习中</span>';
    return '<span class="badge">未开始</span>';
  }
  function catalogCard(group) {
    const list=topics.filter(t=>t.group===group.id);
    return '<article class="panel group-card"><header><div><div class="group-en" lang="en">'+group.english+'</div><h3><a href="#/group/'+group.id+'">'+group.name+'</a></h3></div>'
      +'<a class="badge topic-count" href="#/group/'+group.id+'" aria-label="查看'+group.name+'">'+list.length+' 个专题</a></header><p>'+group.description+'</p>'
      +'<ul>'+list.map(t=>'<li><a href="#/learn/'+t.id+'"><span>'+t.name+'</span><span>'+t.minutes+' 分钟</span></a></li>').join('')+'</ul>'
      +'<a class="group-link" href="#/group/'+group.id+'">进入板块</a></article>';
  }

  function home() {
    const state=K.storage.read();
    const complete=topics.filter(t=>state.topics[t.id]?.report).length;
    const percentage=Math.round(complete/topics.length*100);
    const next=topics.find(t=>state.topics[t.id]?.visited&&!state.topics[t.id]?.report) ?? topics.find(t=>!state.topics[t.id]?.report);
    const cards=groups.map(catalogCard);
    return '<div class="wrap">'
      +'<section class="hero"><div class="hero-copy"><p class="eyebrow">三色语法笔记</p>'
      +'<h1>初中英语<br>语法知识重构</h1><p class="hero-subtitle">从基础认知，到灵活运用。</p>'
      +'<div class="hero-actions">'+(next?'<a class="btn primary" href="#/learn/'+next.id+'">'+(state.topics[next.id]?.visited?'继续学习':'开始学习')+'</a>':'<a class="btn primary" href="#/progress">查看学习记录</a>')
      +'<a class="btn secondary" href="#/catalog">浏览课程</a></div></div>'
      +'<aside class="hero-progress"><p>整体学习进度</p><div class="hero-metric"><strong>'+complete+'</strong><span>/ '+topics.length+' 个专题</span></div>'
      +'<progress max="100" value="'+percentage+'" aria-label="整体学习进度"></progress><div class="hero-progress-footer"><span>已完成专题</span><strong>'+percentage+'%</strong></div><a href="#/progress">查看学习记录</a></aside></section>'
      +'<section class="catalog" id="catalog"><div class="section-line"><h2>课程目录</h2><p>'+groups.length+' 大板块 · '+topics.length+' 个专题</p></div>'
      +'<div class="catalog-grid"><div class="catalog-pair catalog-pair-opening">'+cards.slice(0,2).join('')
      +'<figure class="panel study-note"><p class="eyebrow">学习寄语</p><p class="study-note-en" lang="en">A little practice goes a long way.</p><figcaption>每天练一点，日积月累就会有收获。</figcaption></figure>'
      +'</div><div class="catalog-pair">'+cards.slice(2).join('')+'</div></div></section></div>';
  }

  function groupPage(group) {
    const list=topics.filter(t=>t.group===group.id);
    const state=K.storage.read();
    return '<div class="wrap page">'+K.crumb([['课程目录','#/'],[group.name]])
      +'<header class="page-head"><div><p class="eyebrow" lang="en">'+group.english+'</p><h1>'+group.name+'</h1><p>'+group.description+'</p></div><span class="badge">'+list.length+' 个专题</span></header>'
      +'<div class="topic-list">'+list.map(t=>'<article class="panel topic-row"><div><h2>'+t.name+'</h2><p>'+t.goal+'</p></div>'
        +'<div class="topic-meta"><span>'+t.minutes+' 分钟</span>'+status(state.topics[t.id])+'</div>'
        +'<a class="btn primary" href="#/learn/'+t.id+'">进入学习<span class="sr-only"> '+t.name+'</span></a></article>').join('')+'</div></div>';
  }

  function progressPage() {
    const state=K.storage.read();
    const visited=topics.filter(t=>state.topics[t.id]?.visited).length;
    const complete=topics.filter(t=>state.topics[t.id]?.report).length;
    const percent=Math.round(complete/topics.length*100);
    return '<div class="wrap page">'+K.crumb([['课程目录','#/'],['学习记录']])
      +'<header class="page-head"><div><h1>学习记录</h1><p>查看各专题的进度和最近一次成绩。</p></div></header>'
      +'<div class="stat-grid"><div class="panel stat"><span>已学习</span><strong>'+visited+' / '+topics.length+'</strong></div>'
      +'<div class="panel stat"><span>已完成</span><strong>'+complete+' / '+topics.length+'</strong></div><div class="panel stat"><span>整体完成率</span><strong>'+percent+'%</strong></div></div>'
      +groups.map(group=>'<section class="record-group"><h2>'+group.name+'</h2><div class="panel record-list">'
        +topics.filter(t=>t.group===group.id).map(t=>{const r=state.topics[t.id];return '<div class="record-row"><a href="#/learn/'+t.id+'">'+t.name+'</a>'+status(r)
          +(r?.report?'<a href="#/report/'+t.id+'">最近 '+r.report.percent+'%<span class="sr-only">，查看报告</span></a>':'<span class="muted">待完成练习</span>')+'</div>';}).join('')
        +'</div></section>').join('')+'</div>';
  }
  K.status=status;
  K.home=home;
  K.groupPage=groupPage;
  K.progressPage=progressPage;
})();
