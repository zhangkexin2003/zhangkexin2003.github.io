
'use strict';
window.Kathy = {};
(() => {
  const key = 'luoyuni-english-learning-v1';
  const blank = () => ({topics:{},wrong:{},sessions:{}});
  let available = true;
  let state = blank();

  function latest() {
    if (!available) return state;
    try {
      const stored = JSON.parse(localStorage.getItem(key));
      return stored && typeof stored === 'object'
        ? {...blank(), ...stored} : blank();
    } catch {
      available = false;
      return state;
    }
  }

  state = latest();

  function update(change) {
    state = latest();
    change(state);
    if (available) {
      try {
        localStorage.setItem(key, JSON.stringify(state));
      } catch {
        available = false;
      }
    }
    const warning = document.getElementById('storage-warning');
    if (warning) warning.hidden = available;
  }

  function recordTopic(data,id) {
    return data.topics[id] ??= {};
  }
  function visit(id) {
    if (latest().topics[id]?.visited) return;
    update(data => { recordTopic(data,id).visited = new Date().toISOString(); });
  }

  function recordAnswer(data,topic,question,answer) {
    const entry = data.wrong[question.id];
    if (answer !== question.answer) {
      data.wrong[question.id] = {
        topicId:topic.id, questionId:question.id, prompt:question.prompt,
        correct:question.options[question.answer], explanation:question.explanation,
        selected:question.options[answer], times:(entry?.times ?? 0)+1,
        mastered:false, updatedAt:new Date().toISOString(),
      };
    } else if (entry) {
      entry.mastered = true;
      entry.updatedAt = new Date().toISOString();
    }
  }

  function results(topic, answers) {
    const tags = {};
    const wrong = [];
    let correct = 0;
    for (const q of topic.quiz) {
      const group = tags[q.tag] ??= {total:0,correct:0};
      group.total++;
      if (answers[q.id] === q.answer) {
        correct++;
        group.correct++;
      } else wrong.push(q.id);
    }
    const total = topic.quiz.length;
    return {total,correct,incorrect:wrong.length,percent:total?Math.round(correct/total*100):0,tags,wrong};
  }

  const sessionKey = id => id+'/practice';
  const fresh = () => ({index:0,answers:{},checked:{}});
  function setSession(id,change) {
    update(data => change(data.sessions[sessionKey(id)] ??= fresh()));
  }

  function choose(id,qid,answer) {
    setSession(id,session => {
      if (!session.checked[qid]) session.answers[qid]=answer;
    });
  }

  function check(topic,q) {
    update(data=>{
      const session = data.sessions[sessionKey(topic.id)];
      const answer = session?.answers[q.id];
      if (!Number.isInteger(answer) || session.checked[q.id]) return;
      session.checked[q.id] = true;
      recordAnswer(data,topic,q,answer);
    });
  }

  function finish(topic) {
    let report = null;
    update(data=>{
      const keyId = sessionKey(topic.id);
      const session = data.sessions[keyId];
      if (!session || topic.quiz.some(q=>!Number.isInteger(session.answers[q.id]))) return;
      for (const q of topic.quiz) {
        if (!session.checked[q.id]) recordAnswer(data,topic,q,session.answers[q.id]);
      }
      report = {...results(topic,session.answers), answers:session.answers, time:new Date().toISOString()};
      const r = recordTopic(data,topic.id);
      r.visited ??= report.time;
      r.report = report;
      delete data.sessions[keyId];
    });
    return report;
  }

  window.Kathy.storage = {
    read:latest, available:()=>available, visit, results, choose, check, finish,
    session:id=>latest().sessions[sessionKey(id)] ?? fresh(),
    move:(id,index)=>setSession(id,s=>{s.index=index;}),
    retry:(topic,q,answer)=>update(data=>recordAnswer(data,topic,q,answer)),
  };
})();
