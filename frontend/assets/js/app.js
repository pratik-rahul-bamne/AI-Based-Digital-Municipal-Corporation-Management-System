(function(){
  // Minimal frontend glue: notices, language toggle, chatbot widget
  if (typeof document === 'undefined') return;

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // Language toggle
  function initLanguageToggle(){
    const toggles = $$('.lang-toggle');
    let current = localStorage.getItem('sm_lang') || 'en';
    function applyLang(lang){
      $$('[data-en]').forEach(el=>{
        const en = el.getAttribute('data-en');
        const mr = el.getAttribute('data-mr');
        el.textContent = (lang==='mr' && mr) ? mr : en;
      });
      $$('.lang-toggle #langText').forEach(el=>{
        el.textContent = (lang==='mr') ? el.getAttribute('data-mr') || 'English' : el.getAttribute('data-en') || 'Marathi';
      });
      localStorage.setItem('sm_lang', lang);
    }
    toggles.forEach(btn=>{
      btn.addEventListener('click', ()=>{
        current = (current==='en') ? 'mr' : 'en';
        applyLang(current);
      });
    });
    applyLang(current);
  }

  // Notices loader
  async function loadNotices(){
    const container = document.getElementById('noticesContainer');
    if (!container) return;
    container.innerHTML = '<div class="text-center"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div></div>';
    try{
      if (typeof FrontendAPI === 'undefined') throw new Error('FrontendAPI not available');
      const res = await FrontendAPI.getNotices();
      if (res && res.ok){
        const data = res.data && res.data.data ? res.data.data : res.data;
        if (Array.isArray(data) && data.length){
          container.innerHTML = '';
          data.slice(0,5).forEach(n=>{
            const div = document.createElement('div');
            div.className = 'notice-item mb-3 p-3 border rounded bg-white';
            const title = n.title || n.heading || n.subject || 'Notice';
            const body = n.body || n.description || n.content || n.text || '';
            div.innerHTML = `<h5 class="mb-1">${title}</h5><p class="mb-0 text-muted">${body.substring(0,220)}</p>`;
            container.appendChild(div);
          });
          return;
        }
      }
      // Fallback: try static file
      const resp = await fetch('/uploads/notices/notices.json').catch(()=>null);
      if (resp && resp.ok){
        const list = await resp.json();
        container.innerHTML = '';
        list.slice(0,5).forEach(n=>{
          const div = document.createElement('div');
          div.className = 'notice-item mb-3 p-3 border rounded bg-white';
          div.innerHTML = `<h5 class="mb-1">${n.title||n.heading||'Notice'}</h5><p class="mb-0 text-muted">${(n.body||n.content||'').substring(0,220)}</p>`;
          container.appendChild(div);
        });
        return;
      }
      container.innerHTML = '<p class="text-center text-muted">No notices available</p>';
    }catch(err){
      container.innerHTML = `<p class="text-center text-danger">Failed to load notices: ${err.message}</p>`;
    }
  }

  // Chatbot widget
  function createChatbotWidget(){
    // Do not recreate
    if (document.getElementById('chatbotWidget')) return;

    const wrapper = document.createElement('div');
    wrapper.id = 'chatbotWidget';
    wrapper.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:1100;max-width:360px;';
    wrapper.innerHTML = `
      <div class="card shadow-sm">
        <div class="card-header d-flex justify-content-between align-items-center">
          <strong>Help / Chatbot</strong>
          <div>
            <button class="btn btn-sm btn-light" id="chatMinBtn" title="Minimize">_</button>
          </div>
        </div>
        <div class="card-body p-2" id="chatBody" style="height:320px;overflow:auto;background:#f8f9fa;">
          <div id="chatMessages" style="display:flex;flex-direction:column;gap:8px;">
            <div class="text-center text-muted small">Ask me about services, complaints or notices</div>
          </div>
        </div>
        <div class="card-footer p-2">
          <div class="input-group">
            <input type="text" id="chatInput" class="form-control form-control-sm" placeholder="Type your message..." aria-label="Chat message">
            <button class="btn btn-primary btn-sm" id="chatSend">Send</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrapper);

    const chatMessages = document.getElementById('chatMessages');
    const chatInput = document.getElementById('chatInput');
    const chatSend = document.getElementById('chatSend');
    const chatBody = document.getElementById('chatBody');
    const chatMinBtn = document.getElementById('chatMinBtn');

    function appendMessage(who, text){
      const m = document.createElement('div');
      if (who === 'user'){
        m.className = 'align-self-end bg-primary text-white p-2 rounded';
      } else {
        m.className = 'align-self-start bg-light p-2 rounded';
      }
      m.style.maxWidth = '85%';
      m.textContent = text;
      chatMessages.appendChild(m);
      chatBody.scrollTop = chatBody.scrollHeight;
    }

    chatSend.addEventListener('click', async ()=>{
      const msg = chatInput.value && chatInput.value.trim();
      if (!msg) return;
      appendMessage('user', msg);
      chatInput.value = '';
      try{
        if (typeof FrontendAPI === 'undefined') throw new Error('FrontendAPI not loaded');
        const payload = { message: msg, language: (localStorage.getItem('sm_lang')==='mr'?'mr':'en') };
        const res = await FrontendAPI.sendChatMessage(payload);
        if (res && res.ok){
          const data = res.data || res;
          // support different response shapes
          const text = (data.response || (data.data && data.data.response) || JSON.stringify(data)).toString();
          appendMessage('bot', text);
        } else {
          appendMessage('bot', res && res.message ? res.message : 'No response from server');
        }
      }catch(err){
        appendMessage('bot', 'Chat error: '+err.message);
      }
    });

    chatInput.addEventListener('keydown', (e)=>{ if (e.key === 'Enter') chatSend.click(); });

    chatMinBtn.addEventListener('click', ()=>{
      const body = wrapper.querySelector('.card-body');
      const footer = wrapper.querySelector('.card-footer');
      if (body.style.display === 'none'){
        body.style.display = '';
        footer.style.display = '';
      } else {
        body.style.display = 'none';
        footer.style.display = 'none';
      }
    });
  }

  // Init
  document.addEventListener('DOMContentLoaded', ()=>{
    initLanguageToggle();
    loadNotices();
    createChatbotWidget();
  });
})();
