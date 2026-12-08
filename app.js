(() => {
  const $=id=>document.getElementById(id);
  const form=$('chatForm'),input=$('messageInput'),messages=$('messages'),send=$('sendButton');
  const mic=$('micButton'),voiceStatus=$('voiceStatus'),voiceTitle=$('voiceTitle'),orbState=$('orbState'),soundToggle=$('soundToggle');
  const STORAGE='baymax-chat-v1';
  let history=[],busy=false,soundOn=true,recognition=null,listening=false;
  try{const saved=JSON.parse(localStorage.getItem(STORAGE)||'[]');if(Array.isArray(saved))history=saved.slice(-40);}catch{}
  const escapeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const timeNow=()=>new Intl.DateTimeFormat('fa-IR',{hour:'2-digit',minute:'2-digit'}).format(new Date());
  function setState(state,label){
    window.dispatchEvent(new CustomEvent('baymax-state',{detail:state}));
    if(label)orbState.textContent=label;
    document.querySelector('.conversation').classList.toggle('is-speaking',state==='speaking');
  }
  function addMessage(role,text,save=true){
    const article=document.createElement('article');article.className='message '+role;
    article.innerHTML='<div class="bubble"><p>'+escapeText(text)+'</p><time>'+timeNow()+'</time></div>';
    messages.appendChild(article);messages.scrollTop=messages.scrollHeight;
    if(save){history.push({role,text});history=history.slice(-40);try{localStorage.setItem(STORAGE,JSON.stringify(history));}catch{}}
  }
  function showTyping(){const node=document.createElement('article');node.className='message assistant';node.id='typingIndicator';node.innerHTML='<div class="bubble"><p>دارم فکر می‌کنم...</p></div>';messages.appendChild(node);messages.scrollTop=messages.scrollHeight;}
  function removeTyping(){const node=$('typingIndicator');if(node)node.remove();}
  function setBusy(value){busy=value;send.disabled=value;input.disabled=value;if(value){setState('thinking','دارم به حرفت فکر می‌کنم');voiceTitle.textContent='بی‌مکس در حال فکر کردن است';}else{setState('idle','منتظر صدای تو هستم');voiceTitle.textContent='برای صحبت با من، لمس کن';}}
  function speak(text){
    if(!soundOn||!('speechSynthesis'in window))return;
    speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang='fa-IR';utterance.rate=.9;utterance.pitch=1;
    const voices=speechSynthesis.getVoices();const voice=voices.find(v=>v.lang.toLowerCase().startsWith('fa'));if(voice)utterance.voice=voice;
    utterance.onstart=()=>{setState('speaking','بی‌مکس در حال صحبت است');voiceTitle.textContent='دارم باهات صحبت می‌کنم';voiceStatus.textContent='برای قطع صدا، دکمهٔ صدا را بزن';};
    utterance.onend=()=>{setState('idle','منتظر صدای تو هستم');voiceTitle.textContent='نوبت توئه؛ می‌تونی صحبت کنی';voiceStatus.textContent='مکالمهٔ صوتی فارسی';};
    speechSynthesis.speak(utterance);
  }
  async function sendMessage(raw){
    const message=raw.trim();if(!message||busy)return;
    if('speechSynthesis'in window)speechSynthesis.cancel();
    addMessage('user',message);input.value='';input.style.height='auto';setBusy(true);showTyping();
    const previous=history.slice(0,-1).slice(-12);
    try{
      const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,history:previous})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||'ارتباط با سرویس هوش مصنوعی برقرار نشد.');
      if(typeof data.reply!=='string'||!data.reply.trim())throw new Error('پاسخ معتبری دریافت نشد.');
      removeTyping();addMessage('assistant',data.reply);speak(data.reply);
    }catch(error){removeTyping();addMessage('assistant','فعلاً نتونستم پاسخ بگیرم. '+(error.message||'لطفاً دوباره تلاش کن.'));setState('idle','اتصال نیاز به بررسی دارد');voiceStatus.textContent='اتصال هوش مصنوعی در دسترس نیست';}
    finally{setBusy(false);input.focus();}
  }
  form.addEventListener('submit',e=>{e.preventDefault();sendMessage(input.value);});
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();form.requestSubmit();}});
  input.addEventListener('input',()=>{input.style.height='auto';input.style.height=Math.min(input.scrollHeight,90)+'px';});
  $('clearChat').addEventListener('click',()=>{if(busy)return;history=[];localStorage.removeItem(STORAGE);messages.innerHTML='';addMessage('assistant','گفت‌وگوی تازه شروع شد. چطور می‌تونم کمکت کنم؟');if('speechSynthesis'in window)speechSynthesis.cancel();});
  soundToggle.addEventListener('click',()=>{soundOn=!soundOn;soundToggle.style.color=soundOn?'#6da99e':'#aab5b0';if(!soundOn&&'speechSynthesis'in window){speechSynthesis.cancel();setState('idle','صدای پاسخ خاموش است');}voiceStatus.textContent=soundOn?'پاسخ صوتی روشن است':'پاسخ صوتی خاموش است';});
  if(history.length){messages.innerHTML='';history.forEach(m=>{if(m&&['user','assistant'].includes(m.role)&&typeof m.text==='string')addMessage(m.role,m.text,false);});}
  const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SpeechRecognition){
    recognition=new SpeechRecognition();recognition.lang='fa-IR';recognition.interimResults=false;recognition.maxAlternatives=1;
    recognition.onstart=()=>{listening=true;mic.classList.add('listening');voiceTitle.textContent='دارم گوش می‌دم...';voiceStatus.textContent='حرفت رو بگو؛ بعد از مکث پاسخ می‌دم';setState('listening','بی‌مکس داره گوش می‌ده');};
    recognition.onresult=e=>{const transcript=e.results[0][0].transcript;if(transcript)sendMessage(transcript);};
    recognition.onerror=e=>{voiceStatus.textContent=e.error==='not-allowed'?'اجازهٔ استفاده از میکروفون داده نشد':'تشخیص صدا با خطا روبه‌رو شد';};
    recognition.onend=()=>{listening=false;mic.classList.remove('listening');if(!busy){setState('idle','منتظر صدای تو هستم');voiceTitle.textContent='برای صحبت با من، لمس کن';}};
    mic.addEventListener('click',()=>{if(busy)return;try{if(listening)recognition.stop();else recognition.start();}catch{}});
  }else{mic.disabled=true;voiceTitle.textContent='ورودی صوتی در این مرورگر پشتیبانی نمی‌شود';voiceStatus.textContent='از مرورگر دیگری استفاده کن';}
  if(!('speechSynthesis'in window)){soundToggle.disabled=true;voiceStatus.textContent='پخش صوت در این مرورگر پشتیبانی نمی‌شود';}
  if('speechSynthesis'in window)speechSynthesis.onvoiceschanged=()=>{};
})();