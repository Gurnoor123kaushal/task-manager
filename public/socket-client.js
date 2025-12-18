// public/socket-client.js
(function () {
  const wsUrl = 'http://localhost:' + (window.WS_PORT || 4000);
  const socket = io(wsUrl);

  socket.on('connect', () => console.log('Connected to WS'));
  socket.on('task-event', (payload) => {
    const { type, data } = payload;
    let txt = 'Task event';
    if (type === 'task-created') txt = `Task added: ${data.title}`;
    if (type === 'task-updated') txt = `Task updated: ${data.title}`;
    if (type === 'task-deleted') txt = `Task deleted`;
    showToast(txt);
  });

  function showToast(msg) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.style.position = 'fixed';
      container.style.top = '20px';
      container.style.right = '20px';
      container.style.zIndex = 9999;
      document.body.appendChild(container);
    }
    const t = document.createElement('div');
    t.textContent = msg;
    t.style.background = '#333';
    t.style.color = '#fff';
    t.style.padding = '8px 12px';
    t.style.marginTop = '8px';
    t.style.borderRadius = '6px';
    container.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; setTimeout(()=>t.remove(), 400); }, 3000);
  }
})();
