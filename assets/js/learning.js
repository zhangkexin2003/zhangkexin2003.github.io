
'use strict';
(() => {
  const K = window.Kathy;
  function rich(runs) {
    return runs.map(run=>{
      let value = K.escape(run.text);
      if (run.italic) value = '<em>'+value+'</em>';
      if (run.bold) value = '<strong>'+value+'</strong>';
      if (run.underline) value = '<u>'+value+'</u>';
      if (run.highlight) value = '<mark>'+value+'</mark>';
      return run.tone ? '<span class="tone-'+run.tone+'">'+value+'</span>' : value;
    }).join('');
  }

  function lineMarkup(lines) {
    return lines.map(line=>'<div>'+rich(line)+'</div>').join('');
  }

  function display(block) {
    const style = block.tone ? ' '+block.tone : '';
    const ref = ' data-source-block="'+block.ref+'"';
    if (block.type==='table') {
      const [header,...body] = block.rows;
      return '<div class="table-scroll" tabindex="0" role="region" aria-label="讲义表格"'+ref+'><table><thead><tr>'
        +header.map(cell=>'<th scope="col">'+lineMarkup(cell)+'</th>').join('')
        +'</tr></thead><tbody>'+body.map(row=>'<tr>'+row.map(cell=>'<td>'+lineMarkup(cell)+'</td>').join('')+'</tr>').join('')
        +'</tbody></table></div>';
    }
    if (block.type==='callout') return '<aside class="callout'+style+'"'+ref+'>'+lineMarkup(block.lines)+'</aside>';
    if (block.type==='subheading') return '<h3'+ref+'>'+rich(block.runs)+'</h3>';
    return '<p class="'+style.trim()+'"'+ref+'>'+rich(block.runs)+'</p>';
  }

  function blocksMarkup(blocks) {
    let html = '';
    for (let index=0;index<blocks.length;index++) {
      const block = blocks[index];
      if (block.type!=='list') {
        html += display(block);
        continue;
      }
      const tag = block.numbered ? 'ol' : 'ul';
      const items = [];
      while (blocks[index]?.type==='list' && blocks[index].numbered===block.numbered) {
        const item = blocks[index++];
        items.push('<li class="'+item.tone+'" data-source-block="'+item.ref+'">'+rich(item.runs)+'</li>');
      }
      index--;
      html += '<'+tag+'>'+items.join('')+'</'+tag+'>';
    }
    return html;
  }

  function sectionMarkup(section,index,open,sections,base) {
    const prev = sections[index-1];
    const next = sections[index+1];
    return '<details class="lesson-card" id="'+section.id+'" '+(open?'open':'')+'><summary>'
      +'<span class="section-index">'+String(index+1).padStart(2,'0')+'</span><span>'+K.escape(section.title)+'</span>'
      +'<span class="disclosure" aria-hidden="true"></span></summary><div class="lesson-content">'
      +blocksMarkup(section.blocks)+'<nav class="lesson-step" aria-label="同专题知识点切换">'
      +(prev?'<a href="'+base+'/'+prev.id+'">上一小节</a>':'')
      +'<a href="'+base+'/'+(next?.id??'example')+'">'+(next?'下一小节':'查看例句拆解')+'</a></nav></div></details>';
  }

  function learning(topic,anchor) {
    const {topics,groups} = window.KathyCourse;
    const group = groups.find(item=>item.id===topic.group);
    const sections = [topic.concept,...topic.sections];
    const groupTopics = topics.filter(item=>item.group===group.id);
    const index = groupTopics.indexOf(topic);
    const previous = groupTopics[index-1];
    const next = groupTopics[index+1];
    const base = '#/learn/'+topic.id;
    const example = K.escape(topic.example.text).replaceAll(K.escape(topic.example.highlight),'<mark>'+K.escape(topic.example.highlight)+'</mark>');
    K.storage.visit(topic.id);
    return '<div class="wrap page">'
      +K.crumb([['课程目录','#/'],[group.name,'#/group/'+group.id],[topic.name]])
      +'<header class="page-head"><div><p class="eyebrow">'+group.name+'</p><h1>'+topic.name+'</h1><p>'+topic.goal+'</p></div>'
      +'<a class="btn primary" href="#/quiz/'+topic.id+'">开始练习</a></header>'
      +'<div class="lesson-layout"><aside class="lesson-nav panel" aria-label="知识目录"><h2>知识目录</h2>'
      +sections.map(s=>'<a '+(anchor===s.id?'aria-current="location" ':'')+'href="'+base+'/'+s.id+'">'+K.escape(s.title)+'</a>').join('')
      +'<a href="'+base+'/keys">重点归纳</a><a href="'+base+'/example">例句拆解</a><a href="'+base+'/check">学习检查</a>'
      +'<small>讲义与用时</small><span>'+topic.minutes+' 分钟（含练习）</span><a class="source-link" href="source/original/'+encodeURIComponent(topic.sourceName)+'" download>下载原始 Word 讲义（可打印）</a></aside>'
      +'<div class="lesson-main"><section class="study-route panel"><h2>学习路径</h2>'
      +'<ol>'+topic.guide.map(step=>'<li>'+K.escape(step)+'</li>').join('')+'</ol></section>'
      +'<div class="section-line"><h2>知识概念与规则</h2><div><button class="text-button" data-fold="open">展开全部</button><button class="text-button" data-fold="close">折叠全部</button></div></div>'
      +sections.map((s,i)=>sectionMarkup(s,i,i===0||anchor===s.id,sections,base)).join('')
      +'<section class="panel example-card" id="keys"><h2>重点归纳</h2><ul class="key-list">'+topic.keyPoints.map(point=>'<li><a href="'+base+'/'+point.section+'">'+K.escape(point.text)+'</a></li>').join('')+'</ul></section>'
      +'<section class="panel example-card" id="example"><h2>例句拆解</h2><p class="example-text" lang="en">'+example+'</p><p>'+K.escape(topic.example.explanation)+'</p></section>'
      +'<section class="panel check-card" id="check"><h2>学习检查</h2>'
      +(topic.recap?display(topic.recap):'')
      +'<p>'+topic.quiz.length+' 道题，提交本题后即可查看答案和解析。</p><a class="btn primary" href="#/quiz/'+topic.id+'">进入练习</a></section>'
      +'<nav class="pager" aria-label="切换专题">'
      +(previous?'<a class="btn secondary" href="#/learn/'+previous.id+'">上一专题 · '+previous.name+'</a>':'<a class="btn secondary" href="#/group/'+group.id+'">返回板块</a>')
      +(next?'<a class="btn secondary" href="#/learn/'+next.id+'">下一专题 · '+next.name+'</a>':'<a class="btn secondary" href="#/">返回课程目录</a>')
      +'</nav></div></div></div>';
  }

  K.learning = learning;
})();
