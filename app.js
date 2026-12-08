(() => {
  const $ = (id) => document.getElementById(id);
  const form=$('chatForm'), input=$('messageInput'), messages=$('messages'), send=$('sendButton');
  const mic=$('micButton'), voiceStatus=$('voiceStatus'), orbState=$('orbState'), soundToggle=$('soundToggle');
  const STORAGE='baymax-chat-v1';
  let history=[], busy=false, soundOn=true, recognition=null;
  try { const saved=JSON.parse(localStorage.getItem(STORAGE)||'[]'); if(Array.isArray(saved)) history=saved.slice(-40); } catch {}
  const escapeText = (value) => String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const timeNow=()=>new Intl.DateTimeFormat('fa-IR',{hour:'2-digit',minute:'2-digit'}).format(new Date());
  function addMessage(role,text,save=true){
    const article=document.createElement('article'); article.className='message '+role;
    article.innerHTML=(role==='assistant'?'<div class="avatar-mini">B</div>':'<div class="avatar-mini">ش</div>')+
      '<div class="bubble"><p>'+escapeText(text)+'</p><time>'+timeNow()+'</time></div>';
    messages.appendChild(article); messages.scrollTop=messages.scrollHeight;
    if(save){history.push({role,text});history=history.slice(-40);try{localStorage.setItem(STORAGE,JSON.stringify(history));}catch{}}
  }
  function showTyping(){
    const node=document.createElement('article');node.className='message assistant';node.id='typingIndicator';
    node.innerHTML='<div class="avatar-mini">B</div><div class="bubble"><div class="typing"><i></i><i></i><i></i></div></div>';
    messages.appendChild(node);messages.scrollTop=messages.scrollHeight;
  }
  function removeTyping(){const node=$('typingIndicator');if(node)node.remove();}
  function setBusy(value){busy=value;send.disabled=value;input.disabled=value;orbState.textContent=value?'در حال فکر کردن...':'در انتظار فرمان تو';}
  function speak(text){
    if(!soundOn||!('speechSynthesis' in window))return;
    speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang='fa-IR';utterance.rate=.92;utterance.pitch=1;
    const voices=speechSynthesis.getVoices();const voice=voices.find(v=>v.lang.toLowerCase().startsWith('fa'));
    if(voice)utterance.voice=voice;speechSynthesis.speak(utterance);
  }
  async function sendMessage(raw){
    const message=raw.trim();if(!message||busy)return;
    $('suggestions').hidden=true;addMessage('user',message);input.value='';input.style.height='auto';setBusy(true);showTyping();
    const previous=history.slice(0,-1).slice(-12);
    try{
      const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,history:previous})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||'ارتباط با سرویس هوش مصنوعی برقرار نشد.');
      if(typeof data.reply!=='string'||!data.reply.trim())throw new Error('پاسخ معتبری دریافت نشد.');
      removeTyping();addMessage('assistant',data.reply);speak(data.reply);
    }catch(error){removeTyping();addMessage('assistant','فعلاً نتونستم پاسخ بگیرم. '+(error.message||'لطفاً دوباره تلاش کن.'));orbState.textContent='اتصال نیاز به بررسی دارد';}
    finally{setBusy(false);input.focus();}
  }
  form.addEventListener('submit',e=>{e.preventDefault();sendMessage(input.value);});
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();form.requestSubmit();}});
  input.addEventListener('input',()=>{input.style.height='auto';input.style.height=Math.min(input.scrollHeight,120)+'px';});
  document.querySelectorAll('.suggestion').forEach(button=>button.addEventListener('click',()=>sendMessage(button.textContent)));
  $('clearChat').addEventListener('click',()=>{if(busy)return;history=[];localStorage.removeItem(STORAGE);messages.innerHTML='';$('suggestions').hidden=false;addMessage('assistant','گفت‌وگوی تازه شروع شد. چه کاری برات انجام بدم؟');if('speechSynthesis'in window)speechSynthesis.cancel();});
  soundToggle.addEventListener('click',()=>{soundOn=!soundOn;soundToggle.style.color=soundOn?'var(--accent)':'#718295';if(!soundOn&&'speechSynthesis'in window)speechSynthesis.cancel();voiceStatus.textContent=soundOn?'پاسخ صوتی روشن است':'پاسخ صوتی خاموش است';});
  if(history.length){messages.innerHTML='';history.forEach(m=>{if(m&&['user','assistant'].includes(m.role)&&typeof m.text==='string')addMessage(m.role,m.text,false);});}
  if(!('speechSynthesis'in window)){soundToggle.disabled=true;voiceStatus.textContent='مرورگر از پخش صدا پشتیبانی نمی‌کند';}
  const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SpeechRecognition){
    recognition=new SpeechRecognition();recognition.lang='fa-IR';recognition.interimResults=false;recognition.maxAlternatives=1;
    recognition.onstart=()=>{mic.classList.add('listening');voiceStatus.textContent='دارم گوش می‌دم...';orbState.textContent='در حال گوش دادن';};
    recognition.onresult=e=>{const transcript=e.results[0][0].transcript;if(transcript){input.value=(input.value+' '+transcript).trim();input.dispatchEvent(new Event('input'));input.focus();}};
    recognition.onerror=e=>{voiceStatus.textContent=e.error==='not-allowed'?'دسترسی میکروفون داده نشد':'تشخیص صدا با خطا روبه‌رو شد';};
    recognition.onend=()=>{mic.classList.remove('listening');orbState.textContent='در انتظار فرمان تو';if(!mic.matches(':hover'))voiceStatus.textContent='برای صحبت، دکمه میکروفون را بزن';};
    mic.addEventListener('click',()=>{try{if(mic.classList.contains('listening'))recognition.stop();else recognition.start();}catch{}});
  }else{mic.disabled=true;voiceStatus.textContent='ورودی صوتی در این مرورگر پشتیبانی نمی‌شود';}
  if('speechSynthesis'in window)speechSynthesis.onvoiceschanged=()=>{};
})();