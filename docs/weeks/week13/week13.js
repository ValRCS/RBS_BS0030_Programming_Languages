/* Week 13: isolated browser demonstrations. No arbitrary-code evaluation. */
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
    sections[index].scrollIntoView({block:"start",behavior:"instant"});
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
    try { localStorage.setItem("bs0030-week13-classroom", enabled ? "1" : "0"); } catch {}
    syncScroll();
  }
  click("present", syncMode);
  click("exit-class", () => $("present").click());
  click("prev-section", () => go(activeSection - 1));
  click("next-section", () => go(activeSection + 1));
  try {
    if (localStorage.getItem("bs0030-week13-classroom") === "1" && !document.body.classList.contains("classroom")) $("present").click();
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

  // 1. DOM click listener: same function identity for attach/remove.
  const eventLog = makeLog("event-output", "Waiting for events…");
  let registered = false, clickNumber = 0;
  const eventSource = $("event-fire");
  eventSource.addEventListener("click", () => eventLog.add("Click " + (++clickNumber) + ": event dispatched"));
  function handleClick() { eventLog.add("  → Registered handler invoked"); }
  function setRegistered(value) {
    if (value) eventSource.addEventListener("click", handleClick);
    else eventSource.removeEventListener("click", handleClick);
    registered = value;
    $("event-toggle").setAttribute("aria-pressed", String(value));
    write("event-toggle", value ? "Unsubscribe" : "Subscribe");
    write("event-state", value ? "Listener registered." : "Listener removed. Source clicks still occur.");
  }
  setRegistered(true);
  click("event-toggle", () => { setRegistered(!registered); eventLog.add(registered ? "Listener registered" : "Listener removed"); });
  click("event-reset", () => { setRegistered(true); clickNumber = 0; eventLog.reset(); });

  // 2. Actual lexical closures.
  function makeCounter() { let count = 0; return () => ++count; }
  let a = makeCounter(), b = makeCounter();
  const closureLog = makeLog("closure-output", "No calls yet.");
  click("call-a", () => { const n = a(); write("count-a", n); closureLog.add("a() → " + n); });
  click("call-b", () => { const n = b(); write("count-b", n); closureLog.add("b() → " + n); });
  click("closure-reset", () => { a = makeCounter(); b = makeCounter(); write("count-a",0); write("count-b",0); closureLog.reset(); });

  // 3. Native browser EventTarget; not a polyfill for Node EventEmitter.
  const bus = new EventTarget();
  const busLog = makeLog("bus-output", "Waiting for dispatch…");
  const handlerA = () => busLog.add("  A invoked");
  const handlerB = () => busLog.add("  B invoked");
  let order = [];
  function registerBus(next) {
    bus.removeEventListener("notice", handlerA);
    bus.removeEventListener("notice", handlerB);
    order = next.slice();
    order.forEach(name => bus.addEventListener("notice", name === "A" ? handlerA : handlerB));
    write("bus-state", order.length ? "Registered: " + order.join(" → ") : "No listeners registered.");
  }
  click("bus-ab", () => { registerBus(["A","B"]); busLog.add("Registered A → B"); });
  click("bus-ba", () => { registerBus(["B","A"]); busLog.add("Registered B → A"); });
  click("bus-remove", () => { bus.removeEventListener("notice", handlerA); order = order.filter(x=>x!=="A"); write("bus-state", order.length ? "Registered: " + order.join(" → ") : "No listeners registered."); busLog.add("Removed A by identity"); });
  click("bus-emit", () => { busLog.add("Before dispatch"); bus.dispatchEvent(new Event("notice")); busLog.add("After dispatch"); });
  click("bus-reset", () => { registerBus([]); busLog.reset(); });

  // 4. Fixed real traces and independent hand-authored conceptual models.
  // Each step: current execution, microtask queue, pending timer, output, explanation.
  const start = ["Script ready","Empty","Empty","—","Start the synchronous task."];
  const end = output => ["Empty","Empty","Empty",output,"This trace is complete."];
  const scenarios = {
    mixed: {
      code: 'console.log("A");\nqueueMicrotask(() => console.log("M"));\nsetTimeout(() => console.log("T"), 0);\nconsole.log("B");',
      options:["A M B T","A B T M","A B M T"],
      run(log,done) { log("A"); queueMicrotask(()=>log("M")); setTimeout(()=>{log("T");done();},0); log("B"); },
      steps:[start,["log A","Empty","Empty","A","A executes synchronously."],["queueMicrotask","M","Empty","A","M is queued, not invoked."],["setTimeout","M","T","A","The host schedules T; it cannot interrupt this task."],["log B","M","T","A → B","The synchronous task finishes."],["M callback","Empty","T","A → B → M","At the microtask checkpoint M executes."],["T callback","Empty","Empty","A → B → M → T","The timer task runs when eligible."],end("A → B → M → T")]
    },
    timer: {
      code:'console.log("A");\nsetTimeout(() => console.log("B"), 0);\nconsole.log("C");',
      options:["A B C","B A C","A C B"],
      run(log,done){log("A");setTimeout(()=>{log("B");done();},0);log("C");},
      steps:[start,["log A","Empty","Empty","A","First synchronous log."],["setTimeout","Empty","B","A","B is deferred."],["log C","Empty","B","A → C","The current task finishes."],["B callback","Empty","Empty","A → C → B","The timer task runs later."],end("A → C → B")]
    },
    nested:{
      code:'console.log("A");\nsetTimeout(() => {\n  console.log("B");\n  setTimeout(() => console.log("D"), 0);\n  console.log("C");\n}, 0);\nconsole.log("E");',
      options:["A B C D E","A E B C D","A E B D C"],
      run(log,done){log("A");setTimeout(()=>{log("B");setTimeout(()=>{log("D");done();},0);log("C");},0);log("E");},
      steps:[start,["log A","Empty","Empty","A","First synchronous log."],["setTimeout","Empty","B/C","A","Outer timer scheduled."],["log E","Empty","B/C","A → E","Current task finishes."],["outer timer: log B","Empty","Empty","A → E → B","Outer callback starts."],["inner setTimeout","Empty","D","A → E → B","Inner timer scheduled."],["outer timer: log C","Empty","D","A → E → B → C","Outer callback finishes."],["inner timer","Empty","Empty","A → E → B → C → D","Inner callback runs later."],end("A → E → B → C → D")]
    },
    chain:{
      code:'console.log("A");\nqueueMicrotask(() => {\n  console.log("M1");\n  queueMicrotask(() => console.log("M2"));\n});\nsetTimeout(() => console.log("T"), 0);\nconsole.log("B");',
      options:["A B M1 T M2","A M1 M2 B T","A B M1 M2 T"],
      run(log,done){log("A");queueMicrotask(()=>{log("M1");queueMicrotask(()=>log("M2"));});setTimeout(()=>{log("T");done();},0);log("B");},
      steps:[start,["log A","Empty","Empty","A","First log."],["queueMicrotask","M1","Empty","A","M1 queued."],["setTimeout","M1","T","A","Timer scheduled."],["log B","M1","T","A → B","Current task completes."],["M1 callback","M2","T","A → B → M1","M1 schedules M2 during the checkpoint."],["M2 callback","Empty","T","A → B → M1 → M2","The checkpoint drains the remaining microtask."],["T callback","Empty","Empty","A → B → M1 → M2 → T","Timer can now run."],end("A → B → M1 → M2 → T")]
    },
    sync:{
      code:'console.log("A");\nconsole.log("B");\nconsole.log("C");',
      options:["B A C","A B C","A C B"],
      run(log,done){log("A");log("B");log("C");done();},
      steps:[start,["log A","Empty","Empty","A","First statement."],["log B","Empty","Empty","A → B","Second statement."],["log C","Empty","Empty","A → B → C","Third statement."],end("A → B → C")]
    }
  };
  let step = 0, traceEpoch = 0;
  const currentScenario = () => scenarios[$("scenario").value];
  function renderStep() {
    const steps = currentScenario().steps;
    const values = steps[step];
    ["step-stack","step-micro","step-timer","step-log","step-note"].forEach((id,i)=>write(id,values[i]));
    write("step-position",(step+1)+" / "+steps.length);
    $("step-back").disabled = step === 0;
    $("step-next").disabled = step === steps.length - 1;
  }
  function resetTrace() {
    traceEpoch++;
    $("run-actual").disabled = false;
    $("prediction").value = "";
    write("trace-output","Output will appear here.");
    write("trace-feedback","");
    step=0;
    renderStep();
  }
  function loadScenario() {
    const scenario=currentScenario();
    write("trace-code", scenario.code);
    $("prediction").replaceChildren(new Option("Choose before running",""), ...scenario.options.map(o=>new Option(o,o)));
    resetTrace();
  }
  on("scenario","change",loadScenario);
  click("trace-reset",resetTrace);
  click("step-reset",()=>{step=0;renderStep();});
  click("step-back",()=>{step=Math.max(0,step-1);renderStep();});
  click("step-next",()=>{step=Math.min(currentScenario().steps.length-1,step+1);renderStep();});
  click("run-actual",()=>{
    const epoch=++traceEpoch, prediction=$("prediction").value, output=[];
    $("run-actual").disabled=true;
    write("trace-feedback","");
    const log=x=>{if(epoch!==traceEpoch)return;output.push(x);write("trace-output",output.join(" → "));};
    const done=()=>{if(epoch!==traceEpoch)return;$("run-actual").disabled=false;write("trace-feedback",prediction?(prediction===output.join(" ")?"Correct prediction.":"Compare your prediction with the observed order."):"Try predicting before the next run.");};
    currentScenario().run(log,done);
  });
  loadScenario();

  // 5. Bounded responsiveness demo: no unbounded computation or microtasks.
  let heartbeat=null, count=0, last=0, maxGap=0, delayTimer=null, blockEpoch=0;
  const blockLog=makeLog("block-output","Start the heartbeat, then run an experiment.");
  function stopHeartbeat(){if(heartbeat!==null)clearInterval(heartbeat);heartbeat=null;write("heartbeat-toggle","Start heartbeat");}
  click("heartbeat-toggle",()=>{
    if(heartbeat!==null){stopHeartbeat();return;}
    last=performance.now();
    heartbeat=setInterval(()=>{const now=performance.now();maxGap=Math.max(maxGap,now-last);last=now;write("heartbeat-count",++count);write("heartbeat-gap",Math.round(maxGap)+" ms");},100);
    write("heartbeat-toggle","Stop heartbeat");
  });
  click("block-run",()=>{
    const epoch=blockEpoch;
    $("block-run").disabled=true;
    blockLog.add("Blocking work scheduled; main thread will be busy for 600 ms.");
    // Give the browser a chance to paint the status first.
    setTimeout(()=>{
      if(epoch!==blockEpoch)return;
      const startTime=performance.now();
      while(performance.now()-startTime<600){ /* intentionally bounded */ }
      blockLog.add("Blocking work finished after "+Math.round(performance.now()-startTime)+" ms.");
      $("block-run").disabled=false;
    },50);
  });
  click("delay-run",()=>{
    $("delay-run").disabled=true;
    blockLog.add("Simulated I/O waiting (timer, not real I/O).");
    delayTimer=setTimeout(()=>{delayTimer=null;blockLog.add("Deferred result delivered.");$("delay-run").disabled=false;},600);
  });
  click("ping",()=>blockLog.add("Ping processed at "+Math.round(performance.now())+" ms (page clock)."));
  click("block-reset",()=>{
    blockEpoch++;
    stopHeartbeat();
    if(delayTimer!==null)clearTimeout(delayTimer);
    delayTimer=null;count=0;maxGap=0;
    $("block-run").disabled=false;$("delay-run").disabled=false;
    write("heartbeat-count",0);write("heartbeat-gap","—");blockLog.reset();
  });
  click("fetch-run",async()=>{
    $("fetch-run").disabled=true;write("fetch-output","Request pending…");
    try{const response=await fetch("reading.json");if(!response.ok)throw new Error("HTTP "+response.status);write("fetch-output",JSON.stringify(await response.json(),null,2));}
    catch(error){write("fetch-output","Request failed: "+error.message+". Serve docs over HTTP rather than file://.");}
    finally{$("fetch-run").disabled=false;}
  });

  // 6. Callback error boundary.
  click("error-run",()=>{
    $("error-run").disabled=true;
    const lines=[];
    const log=x=>{lines.push(x);write("error-output",lines.join("\n"));};
    try {
      setTimeout(()=>{
        try{throw new Error("failure");}
        catch(error){log("Inner catch: "+error.message);}
        finally{$("error-run").disabled=false;}
      },0);
      log("Timer registered; outer try finishes.");
    } catch(error){log("Outer catch: "+error.message);}
  });

  // 7. Real operator behavior over fixed, selectable operands.
  const operands=[["Number 3",3],['String "3"',"3"],["Number 0",0],['String "0"',"0"],["false",false],["true",true],['Empty string ""',""],["null",null],["undefined",undefined]];
  for(const id of ["left-value","right-value"]){
    $(id).replaceChildren(...operands.map(([label],i)=>new Option(label,String(i))));
    on(id,"change",coerce);
  }
  $("left-value").value="1";$("right-value").value="0";
  on("operator","change",coerce);
  function represent(x){return typeof x==="string"?JSON.stringify(x):String(x);}
  function coerce(){
    const a=operands[Number($("left-value").value)][1], b=operands[Number($("right-value").value)][1], op=$("operator").value;
    let result;
    switch(op){case "+":result=a+b;break;case "-":result=a-b;break;case "*":result=a*b;break;case "==":result=a==b;break;case "===":result=a===b;break;}
    write("coercion-output",represent(a)+" "+op+" "+represent(b)+" → "+represent(result)+"\nResult type: "+typeof result);
  }
  coerce();

  // 8. Toy-domain guard; not the assessed lending guard.
  function isReading(x){return typeof x==="object"&&x!==null&&!Array.isArray(x)&&typeof x.sensor==="string"&&x.sensor.trim().length>0&&typeof x.degrees==="number"&&Number.isFinite(x.degrees);}
  click("validate-run",()=>{
    try{const parsed=JSON.parse($("json-input").value);write("validate-output",isReading(parsed)?"Valid sensor reading.":"Valid JSON, invalid reading shape or values.");}
    catch{write("validate-output","Invalid JSON syntax.");}
  });
  on("json-input","input",()=>write("validate-output","Not validated."));
  click("validate-invalid",()=>{$("json-input").value='{"sensor":"Riga","degrees":"12"}';write("validate-output","Not validated.");});
  click("validate-reset",()=>{$("json-input").value='{"sensor":"Riga","degrees":12}';write("validate-output","Not validated.");});

  // Original self-checks, with individual feedback and batch scoring.
  const items=[...document.querySelectorAll(".quiz-item")];
  function checkItem(item,reveal){
    const selected=item.querySelector("input:checked");
    const feedback=item.querySelector(".quiz-feedback");
    const correct=selected!==null&&selected.value===item.dataset.correct;
    feedback.textContent=!selected?"Choose an answer first.":correct?"Correct.":"Not quite — compare with the explanation.";
    if(selected&&reveal)item.querySelector("details").open=true;
    return {answered:!!selected,correct};
  }
  items.forEach(item=>{
    item.querySelector(".quiz-one").addEventListener("click",()=>checkItem(item,true));
    item.addEventListener("change",()=>{item.querySelector(".quiz-feedback").textContent="";item.querySelector("details").open=false;write("quiz-score","");});
  });
  click("quiz-check",()=>{
    const results=items.map(item=>checkItem(item,true));
    write("quiz-score",results.filter(x=>x.correct).length+" / "+items.length+" correct · "+results.filter(x=>x.answered).length+" answered");
  });
  click("quiz-reset",()=>{
    items.forEach(item=>{item.querySelectorAll("input").forEach(input=>input.checked=false);item.querySelector(".quiz-feedback").textContent="";item.querySelector("details").open=false;});
    write("quiz-score","");
  });
})();
