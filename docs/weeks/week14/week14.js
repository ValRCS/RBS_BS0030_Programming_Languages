/* Week 14: isolated browser demonstrations. No arbitrary-code evaluation. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const on = (id, type, fn) => $(id).addEventListener(type, fn);
  const click = (id, fn) => on(id, "click", fn);
  const write = (id, value) => { $(id).textContent = String(value); };
  const makeLog = (id, initial) => {
    let lines = [];
    return {
      add(line) { lines.push(String(line)); lines = lines.slice(-14); write(id, lines.join("\n")); },
      reset() { lines = []; write(id, initial); }
    };
  };

  // Classroom mode: shared main.js owns the toggle; this file adds navigation.
  const sections = [...document.querySelectorAll(".lecture-section")];
  const navLinks = [...document.querySelectorAll("#section-nav a")];
  let activeSection = 0;
  function showPosition(index) {
    activeSection = Math.max(0, Math.min(sections.length - 1, index));
    navLinks.forEach((a,i) => {
      if (i === activeSection) a.setAttribute("aria-current","location");
      else a.removeAttribute("aria-current");
    });
    write("class-position", (activeSection + 1) + " / " + sections.length);
    $("prev-section").disabled = activeSection === 0;
    $("next-section").disabled = activeSection === sections.length - 1;
  }
  function go(index) {
    if (index < 0 || index >= sections.length) return;
    showPosition(index);
    history.replaceState(null, "", "#" + sections[index].id);
    sections[index].scrollIntoView({block:"start",behavior:"auto"});
  }
  let scrollPending = false;
  function syncScroll() {
    scrollPending = false;
    let index = 0;
    const threshold = Math.min(160, innerHeight * .25);
    sections.forEach((s,i) => { if (s.getBoundingClientRect().top <= threshold) index = i; });
    showPosition(index);
  }
  addEventListener("scroll", () => {
    if (!scrollPending) { scrollPending = true; requestAnimationFrame(syncScroll); }
  }, {passive:true});
  function syncMode() {
    const enabled = document.body.classList.contains("classroom");
    $("class-controls").hidden = !enabled;
    try { localStorage.setItem("bs0030-week14-classroom", enabled ? "1" : "0"); } catch {}
    syncScroll();
  }
  click("present", syncMode);
  click("exit-class", () => $("present").click());
  click("prev-section", () => go(activeSection - 1));
  click("next-section", () => go(activeSection + 1));
  try {
    if (localStorage.getItem("bs0030-week14-classroom") === "1" && !document.body.classList.contains("classroom")) $("present").click();
  } catch {}
  syncMode();
  if (!document.fullscreenEnabled) $("fullscreen").disabled = true;
  click("fullscreen", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { write("fullscreen", "Fullscreen unavailable"); }
  });
  document.addEventListener("fullscreenchange", () => write("fullscreen", document.fullscreenElement ? "Exit fullscreen" : "Fullscreen"));
  document.addEventListener("keydown", e => {
    if (!document.body.classList.contains("classroom") || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented ||
        e.target.closest("input,textarea,select,button,a,summary,[contenteditable]")) return;
    if (e.key === "ArrowRight") { e.preventDefault(); go(activeSection + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(activeSection - 1); }
  });
  function revealHash() {
    const id = location.hash.slice(1);
    const target = $(id);
    if (!target) return;
    if (target.tagName === "DETAILS") target.open = true;
    for (let p = target.parentElement; p; p = p.parentElement) if (p.tagName === "DETAILS") p.open = true;
    const section = target.closest(".lecture-section");
    if (section) showPosition(sections.indexOf(section));
    if (target.tagName === "DETAILS") target.scrollIntoView({block:"start"});
  }
  addEventListener("hashchange", revealHash);
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener("click", () => {
    const target = $(a.hash.slice(1));
    if (target && target.tagName === "DETAILS") target.open = true;
  }));
  revealHash();


  // Each demo owns its lifetime. Tokens reject outdated UI updates; controllers
  // cancel actual timer operations. No arbitrary source evaluation.
  const text = (id, value) => write(id, value);
  const append = (id, s) => text(id, ($(id).textContent === "Ready." ? "" : $(id).textContent + "\n") + s);
  const deferred = () => {
    let resolve, reject;
    const promise = new Promise((yes,no) => {resolve=yes; reject=no;});
    return {promise,resolve,reject};
  };
  const display = value => value === undefined ? "undefined" : value instanceof Error ? value.name + ": " + value.message : JSON.stringify(value);
  function scope() {
    let generation=0, controller;
    return {
      start(){ if(controller)controller.abort(); controller=new AbortController(); const mine=++generation; return {signal:controller.signal, current:()=>mine===generation}; },
      reset(){++generation; if(controller)controller.abort(); controller=null;}
    };
  }
  function delay(ms, signal) {
    return new Promise((resolve,reject)=>{
      if(signal?.aborted){reject(signal.reason);return;}
      let timer;
      const clean=()=>{clearTimeout(timer);signal?.removeEventListener("abort",abort);};
      const abort=()=>{clean();reject(signal.reason);};
      timer=setTimeout(()=>{clean();resolve();},ms);
      signal?.addEventListener("abort",abort,{once:true});
    });
  }
  function controlled(signal) {
    const d=deferred(); let active=true;
    const finish=(ok,value)=>{
      if(!active)return false;
      active=false;signal?.removeEventListener("abort",abort);
      (ok?d.resolve:d.reject)(value);return true;
    };
    const abort=()=>finish(false,signal.reason);
    if(signal?.aborted)abort();else signal?.addEventListener("abort",abort,{once:true});
    return {promise:d.promise,complete:value=>finish(true,value),fail:reason=>finish(false,reason),get active(){return active;}};
  }
  // 1: actual Promise resolving functions, handlers always attached.
  let p, pEpoch=0, pLocked;
  function paintState(s){["pending","fulfilled","rejected"].forEach(x=>{$("state-"+x).classList.toggle("active",x===s); if(x===s)$("state-"+x).setAttribute("aria-current","true");else $("state-"+x).removeAttribute("aria-current");});}
  function newPromise(){
    if(p&&!pLocked)p.resolve(undefined);
    const mine=++pEpoch;p=deferred();pLocked=false;paintState("pending");text("p-output","Pending — no settlement yet.");
    p.promise.then(v=>{if(mine===pEpoch){paintState("fulfilled");append("p-output","Observed fulfillment: "+display(v));}},e=>{if(mine===pEpoch){paintState("rejected");append("p-output","Observed rejection: "+display(e));}});
  }
  function settle(ok){append("p-output",pLocked?"Additional resolving call ignored.":"First resolving call: "+(ok?"resolve(42)":"reject(Error)"));pLocked=true;ok?p.resolve(42):p.reject(new Error("demo failure"));}
  click("p-resolve",()=>settle(true));click("p-reject",()=>settle(false));click("p-reset",newPromise);newPromise();
  // 2: real chains and controlled dependency.
  const chainScope=scope(), returnScope=scope();
  on("chain-value","input",()=>text("chain-number",$("chain-value").value));
  click("chain-run",async()=>{
    const run=chainScope.start(), x=Number($("chain-value").value), fail=$("chain-fail").checked,recover=$("chain-recover").checked;
    text("chain-output","Initial: "+x);
    const log=s=>{if(run.current())append("chain-output",s);};
    let p=Promise.resolve(x).then(v=>{log("Double: "+v*2);return v*2;}).then(v=>{if(fail){log("Throw Error");throw new Error("second transform");}log("Add one: "+(v+1));return v+1;});
    if(recover)p=p.catch(e=>{log("Recover: "+e.message);return 0;});
    try{log("Fulfilled: "+display(await p));}catch(e){log("Rejected: "+display(e));}
  });
  click("chain-reset",()=>{chainScope.reset();$("chain-value").value=3;text("chain-number",3);$("chain-fail").checked=$("chain-recover").checked=false;text("chain-output","Ready.");});
  click("return-run",async()=>{
    const run=returnScope.start(), returned=$("return-mode").value==="returned", d=controlled(run.signal);let outerDone=false;
    text("return-output","Start dependent operation");
    const log=s=>{if(run.current())append("return-output",s);};
    const inner=d.promise.then(x=>{log("Dependent completed: "+x);return x;},()=>undefined);
    const outer=Promise.resolve().then(()=>{if(returned)return inner;}).then(x=>{outerDone=true;log("Outer completed: "+display(x));});
    // Wait for the handler and the following reaction without releasing the dependency.
    await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
    log("Before release: outer completed = "+outerDone);
    d.complete(42);await Promise.all([inner,outer]);log("All observed work settled.");
  });
  click("return-reset",()=>{returnScope.reset();text("return-output","Ready.");});
  // 3: real trace plus separate conceptual stepper.
  const traceScope=scope();let traceStep=0;
  click("trace-run",async()=>{
    const run=traceScope.start(), prediction=$("trace-prediction").value, lines=[];
    text("trace-output","");
    const log=x=>{lines.push(String(x));if(run.current())text("trace-output",lines.join(" → "));};
    async function demo(){log("start");const x=await Promise.resolve(42);log(x);}
    const task=demo();log("outside");await task;
    if(run.current())append("trace-output",!prediction?"Predict before next run.":prediction===lines.join(",")?"Correct prediction.":"Compare with observed order.");
  });
  click("trace-reset",()=>{traceScope.reset();$("trace-prediction").value="";text("trace-output","Ready.");});
  const traceStates=["Stack: run() starts | Output: start","Stack: await suspends run; continuation queued | Output: start","Stack: caller prints outside | Output: start, outside","Stack empty; microtask resumes run | Output: start, outside, 42"];
  click("trace-step",()=>{text("step-output",traceStates[traceStep++]);$("trace-step").disabled=traceStep===traceStates.length;});
  click("step-reset",()=>{traceStep=0;$("trace-step").disabled=false;text("step-output","Call stack ready; no continuation queued.");});
  // Charts use text nodes and CSS, not injected markup.
  function scheduleChart(id, entries, total, time=total){
    const root=$(id);root.replaceChildren();
    for(const entry of entries){
      const row=document.createElement("div");row.className="schedule-row";
      const label=document.createElement("span");label.textContent=entry.name;
      const track=document.createElement("div");track.className="track";
      const bar=document.createElement("span");bar.className="bar"+(time<entry.start?" waiting":time<entry.end?" running":" finished");
      bar.style.left=(100*entry.start/Math.max(1,total))+"%";bar.style.width=(100*(entry.end-entry.start)/Math.max(1,total))+"%";
      bar.textContent=entry.end-entry.start+" ms";track.append(bar);row.append(label,track);root.append(row);
    }
    const note=document.createElement("p");note.className="chart-caption";note.textContent="Model time "+time+" / "+total+" ms";root.append(note);
  }
  // 4: idealized model and actual timer observations.
  const overlapScope=scope();
  function overlapPlan(){
    const a=Number($("duration-a").value),b=Number($("duration-b").value),parallel=$("overlap-mode").value==="overlap";
    const start=parallel?0:a,total=Math.max(a,start+b);
    return {a,b,parallel,total,entries:[{name:"A",start:0,end:a},{name:"B",start,end:start+b}]};
  }
  function updateOverlap(){
    overlapScope.reset();const p=overlapPlan();text("duration-a-val",p.a);text("duration-b-val",p.b);scheduleChart("overlap-chart",p.entries,p.total);
    text("overlap-output","Idealized duration "+p.total+" ms; peak active "+(p.parallel?2:1)+".");
  }
  ["duration-a","duration-b","overlap-mode"].forEach(id=>on(id,id==="overlap-mode"?"change":"input",updateOverlap));
  click("overlap-reset",()=>{$("duration-a").value=600;$("duration-b").value=400;$("overlap-mode").value="overlap";updateOverlap();});
  click("overlap-run",async()=>{
    const p=overlapPlan(),run=overlapScope.start(),start=performance.now();let active=0,peak=0; text("overlap-output","Timer run:");
    const log=s=>{if(run.current())append("overlap-output",s);};
    async function job(name,ms){active++;peak=Math.max(peak,active);log("Start "+name+" | active "+active);try{await delay(ms,run.signal);log("Finish "+name);}finally{active--;}}
    try{if(p.parallel)await Promise.all([job("A",p.a),job("B",p.b)]);else{await job("A",p.a);await job("B",p.b);}log("Observed ~"+Math.round(performance.now()-start)+" ms; peak "+peak+" (not a benchmark).");}catch(e){if(run.current())log(display(e));}
  });updateOverlap();
  // 5: deterministic toy schedule; no assessed batch implementation.
  const workerScope=scope();let workerTime=0,workerPlan;
  function makeSchedule(durations,mode,limit){
    const entries=[],lanes=Array(mode==="sequential"?1:limit).fill(0);
    for(let i=0;i<durations.length;i++){
      const lane=mode==="batch"?i%lanes.length:lanes.indexOf(Math.min(...lanes));
      if(mode==="batch"&&i%lanes.length===0)lanes.fill(Math.max(...lanes));
      const start=lanes[lane],end=start+durations[i];lanes[lane]=end;
      entries.push({name:"Job "+(i+1)+" · slot "+(lane+1),start,end});
    }
    const total=Math.max(0,...lanes),times=[...new Set([0,...entries.flatMap(x=>[x.start,x.end])])].sort((a,b)=>a-b);
    const counts=times.map(t=>entries.filter(e=>e.start<=t&&t<e.end).length);
    return {entries,total,times,peak:Math.max(...counts)};
  }
  function paintWorker(){
    const p=workerPlan, t=p.times[workerTime];scheduleChart("worker-chart",p.entries,p.total,t);
    const active=p.entries.filter(e=>e.start<=t&&t<e.end).length,done=p.entries.filter(e=>e.end<=t).length;
    text("worker-output","At "+t+" ms: active "+active+", completed "+done+"/5\nIdealized total "+p.total+" ms; peak "+p.peak+".");
    $("worker-step").disabled=workerTime===p.times.length-1;
  }
  function resetWorker(){workerScope.reset();workerTime=0;workerPlan=makeSchedule([500,200,400,300,600],$("worker-mode").value,Number($("worker-limit").value));paintWorker();}
  ["worker-mode","worker-limit"].forEach(id=>on(id,"change",resetWorker));
  click("worker-reset",resetWorker);
  click("worker-step",()=>{workerScope.reset();if(workerTime<workerPlan.times.length-1)workerTime++;paintWorker();});
  click("worker-run",async()=>{
    resetWorker();const run=workerScope.start(), p=workerPlan;
    try{while(run.current()&&workerTime<p.times.length-1){await delay(Math.max(100,p.times[workerTime+1]-p.times[workerTime]),run.signal);if(!run.current())return;workerTime++;paintWorker();}}catch(e){if(run.current())append("worker-output",display(e));}
  });resetWorker();
  // 6: all inputs have rejection handlers before controls become usable.
  let aggEpoch=0,agg=[],aggDone=[];
  function resetAgg(){
    const mine=++aggEpoch;
    agg.forEach((d,i)=>{if(!aggDone[i])d.resolve("discarded");});
    agg=[deferred(),deferred(),deferred()];aggDone=[false,false,false];text("agg-output","Pending: A, B, C");
    const log=s=>{if(mine===aggEpoch)append("agg-output",s);};
    const ps=agg.map(d=>d.promise);
    ps.forEach((p,i)=>p.then(v=>log("Input "+"ABC"[i]+" fulfilled: "+display(v)),e=>log("Input "+"ABC"[i]+" rejected: "+e.message)));
    const mode=$("aggregate-mode").value;
    Promise[mode](ps).then(v=>log("Aggregate fulfilled: "+JSON.stringify(v,(k,val)=>val instanceof Error?val.message:val)),e=>log("Aggregate rejected: "+display(e)));
    for(let i=0;i<3;i++)["ok","no"].forEach(k=>$("agg-"+k+"-"+i).disabled=false);
  }
  function completeAgg(i,ok){if(aggDone[i])return;aggDone[i]=true;["ok","no"].forEach(k=>$("agg-"+k+"-"+i).disabled=true);ok?agg[i].resolve("ABC"[i]):agg[i].reject(new Error("failure "+"ABC"[i]));}
  for(let i=0;i<3;i++){click("agg-ok-"+i,()=>completeAgg(i,true));click("agg-no-"+i,()=>completeAgg(i,false));}
  click("agg-reset",resetAgg);on("aggregate-mode","change",resetAgg);resetAgg();
  // 7: error policies.
  const errorScope=scope();
  click("error-run",async()=>{
    const run=errorScope.start(),policy=$("error-policy").value;
    text("error-output","Initial rejection: failed");
    const log=s=>{if(run.current())append("error-output",s);};
    let p=Promise.reject(new Error("failed"));
    if(["fallback","rethrow","log"].includes(policy))p=p.catch(e=>{log("Caught: "+e.message);if(policy==="fallback")return 0;if(policy==="rethrow")throw e;});
    if(policy==="finally"||policy==="finallyFail")p=p.finally(()=>{log("Cleanup");if(policy==="finallyFail")throw new Error("cleanup failed");});
    try{log("Final fulfillment: "+display(await p));}catch(e){log("Final rejection: "+display(e));}
  });click("error-reset",()=>{errorScope.reset();text("error-output","Ready.");});
  // 8: controlled requests, real AbortSignal and actual handlers.
  let raceEpoch=0,raceIndex=0,raceGeneration=0,raceJobs=[],raceMode, raceBusy=false;
  function resetRace(){
    raceEpoch++;raceJobs.forEach(j=>j.controller.abort());raceJobs=[];raceIndex=0;raceGeneration=0;raceBusy=false;raceMode=$("race-mode").value;
    text("race-query","—");text("race-display","—");text("race-output","Ready: start A, start B, complete B, complete A.");$("race-step").disabled=false;
  }
  function startSearch(name){
    const mine=raceEpoch, g=++raceGeneration,controller=new AbortController(),op=controlled(controller.signal);
    text("race-query",name);append("race-output","Start "+name);
    const task=op.promise.then(result=>{
      if(mine!==raceEpoch)return;
      if(raceMode==="none"||g===raceGeneration){text("race-display",result);append("race-output","Display "+result);}else append("race-output","Ignore stale "+result);
    },e=>{if(mine===raceEpoch)append("race-output",name+" rejected: "+e.name+"; active="+op.active);});
    const j={controller,op,task};raceJobs.push(j);return j;
  }
  click("race-step",async()=>{
    if(raceBusy||raceIndex>=4)return;
    const mine=raceEpoch;raceBusy=true;$("race-step").disabled=true;
    try{
      switch(raceIndex++){
        case 0:startSearch("History (A)");break;
        case 1:startSearch("Programming (B)");if(raceMode==="abort"){raceJobs[0].controller.abort();await raceJobs[0].task;}break;
        case 2:raceJobs[1].op.complete("Programming (B)");await raceJobs[1].task;break;
        case 3:if(!raceJobs[0].op.complete("History (A)"))append("race-output","A already settled; late completion ignored.");await raceJobs[0].task;if(mine===raceEpoch)append("race-output","Active operations: "+raceJobs.filter(j=>j.op.active).length);break;
      }
    }finally{if(mine===raceEpoch){raceBusy=false;$("race-step").disabled=raceIndex===4;}}
  });
  on("race-mode","change",resetRace);click("race-reset",resetRace);resetRace();
  const timeoutScope=scope();
  click("timeout-run",async()=>{
    const run=timeoutScope.start(),operation=controlled(run.signal),timeout=deferred();
    text("timeout-output","Operation started. Triggering controlled timeout.");
    const log=s=>{if(run.current())append("timeout-output",s);};
    const observation=operation.promise.then(v=>log("Underlying operation later completed: "+v),()=>{});
    const result=Promise.race([operation.promise,timeout.promise]);timeout.reject(new Error("timeout"));
    try{await result;}catch(e){log("Race rejected: "+e.message+"; operation still active="+operation.active);}
    operation.complete(42);await observation;log("All observed outcomes handled.");
  });click("timeout-reset",()=>{timeoutScope.reset();text("timeout-output","Ready.");});
  // 9: actual DOM EventTarget stream with named listener, optional debounce.
  const source=new EventTarget();let subscribed=false,streamTimer=null,last,streamValues=[];
  const cancelDebounce=()=>{clearTimeout(streamTimer);streamTimer=null;};
  function consume(x){
    const y=x*2;
    if(y<4){append("stream-output","Filter "+y);return;}
    if(y===last){append("stream-output","Suppress repeated "+y);return;}
    last=y;streamValues.push(y);append("stream-output","Output: "+streamValues.join(", "));
  }
  function streamListener(e){cancelDebounce();if($("stream-debounce").checked){const v=e.detail;streamTimer=setTimeout(()=>{streamTimer=null;if(subscribed)consume(v);},300);}else consume(e.detail);}
  function subscribe(){if(!subscribed){source.addEventListener("reading",streamListener);subscribed=true;append("stream-output","Subscribed.");}}
  function unsubscribe(){if(subscribed){source.removeEventListener("reading",streamListener);subscribed=false;cancelDebounce();append("stream-output","Unsubscribed; pending debounce cleared.");}}
  click("stream-emit",()=>{const v=$("stream-value").valueAsNumber;if(!Number.isInteger(v)||v<0||v>10){append("stream-output","Enter an integer from 0 to 10.");return;}append("stream-output","Emit "+v+(subscribed?"":" (no listener)"));source.dispatchEvent(new CustomEvent("reading",{detail:v}));});
  click("stream-subscribe",subscribe);click("stream-unsubscribe",unsubscribe);on("stream-debounce","change",cancelDebounce);
  click("stream-reset",()=>{unsubscribe();last=undefined;streamValues=[];$("stream-value").value=2;$("stream-debounce").checked=false;text("stream-output","Ready.");subscribe();});subscribe();
  // 10: scenario checks; 14 original quiz items, no private keys.
  function setupChecks(selector,buttonClass,feedbackClass,resetId,allId,scoreId){
    const items=[...document.querySelectorAll(selector)];
    function check(item){const selected=item.querySelector("input:checked"),correct=!!selected&&selected.value===item.dataset.correct;item.querySelector(feedbackClass).textContent=!selected?"Choose first.":correct?"Good fit / correct.":"Compare your reasoning with the explanation.";if(selected)item.querySelector("details").open=true;return {answered:!!selected,correct};}
    items.forEach(item=>{item.querySelector(buttonClass).addEventListener("click",()=>check(item));item.addEventListener("change",()=>{item.querySelector(feedbackClass).textContent="";item.querySelector("details").open=false;if(scoreId)text(scoreId,"");});});
    if(allId)click(allId,()=>{const results=items.map(check);text(scoreId,results.filter(x=>x.correct).length+" / "+items.length+" correct · "+results.filter(x=>x.answered).length+" answered");});
    click(resetId,()=>{items.forEach(item=>{item.querySelectorAll("input").forEach(i=>i.checked=false);item.querySelector(feedbackClass).textContent="";item.querySelector("details").open=false;});if(scoreId)text(scoreId,"");});
  }
  setupChecks(".scenario",".scenario-check",".scenario-feedback","scenario-reset");
  setupChecks(".quiz-item",".quiz-one",".quiz-feedback","quiz-reset","quiz-check","quiz-score");
  // 11: student weights; no numerical ratings assigned to languages.
  const weightNames=["Readability","Writability","Reliability","Execution cost","Ecosystem fit"],weights=[...document.querySelectorAll(".weight")],weightValues=[...document.querySelectorAll(".weight-value")];
  function updateWeights(){
    const values=weights.map(w=>Number(w.value)),total=values.reduce((a,b)=>a+b,0),root=$("weight-bars");root.replaceChildren();
    values.forEach((v,i)=>{weightValues[i].textContent=v+"/10";const row=document.createElement("div");row.className="schedule-row";const label=document.createElement("span");label.textContent=weightNames[i];const track=document.createElement("div");track.className="track";const bar=document.createElement("span");bar.className="weight-bar";bar.style.width=(total?100*v/total:0)+"%";track.append(bar);const percent=document.createElement("span");percent.textContent=(total?Math.round(v/total*100):0)+"%";row.append(label,track,percent);root.append(row);});
  }
  weights.forEach(w=>w.addEventListener("input",updateWeights));click("weight-reset",()=>{weights.forEach((w,i)=>w.value=[7,6,9,5,8][i]);updateWeights();});updateWeights();
  // Local checklist with graceful storage fallback.
  const checks=[...document.querySelectorAll(".a7-check")],key="bs0030-week14-a7";
  function updateChecks(){const values=checks.map(c=>c.checked),n=values.filter(Boolean).length;$("a7-progress").value=n;text("a7-count",n+"/"+checks.length);try{localStorage.setItem(key,JSON.stringify(values));}catch{}}
  try{const values=JSON.parse(localStorage.getItem(key));if(Array.isArray(values))checks.forEach((c,i)=>c.checked=values[i]===true);}catch{}
  checks.forEach(c=>c.addEventListener("change",updateChecks));click("a7-reset",()=>{checks.forEach(c=>c.checked=false);updateChecks();});updateChecks();
  // Dispose pending activity on page exit; reset on BFCache restore.
  addEventListener("pagehide",()=>{[chainScope,returnScope,traceScope,overlapScope,workerScope,errorScope,timeoutScope].forEach(s=>s.reset());resetRace();unsubscribe();resetAgg();newPromise();});
  addEventListener("pageshow",e=>{if(e.persisted){updateOverlap();resetWorker();resetRace();subscribe();}});
})();
