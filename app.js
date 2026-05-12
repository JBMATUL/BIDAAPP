const form = document.getElementById('feedback-form');
const statusEl = document.getElementById('status');
const historyEl = document.getElementById('history');
const clearBtn = document.getElementById('clear-btn');
const template = document.getElementById('history-item-template');

const STORAGE_KEY = 'pulsebox-feedback-v1';

const loadItems = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
};

const saveItems = (items) => localStorage.setItem(STORAGE_KEY, JSON.stringify(items));

const formatDate = (isoString) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(isoString));

const renderHistory = () => {
  const items = loadItems();
  historyEl.innerHTML = '';

  if (!items.length) {
    historyEl.innerHTML = '<li class="history-item">No submissions yet.</li>';
    return;
  }

  items.forEach((item) => {
    const node = template.content.firstElementChild.cloneNode(true);
    node.querySelector('[data-field="name"]').textContent = item.name;
    node.querySelector('[data-field="type"]').textContent = item.type;
    node.querySelector('[data-field="message"]').textContent = item.message;
    node.querySelector('[data-field="time"]').textContent = formatDate(item.createdAt);
    historyEl.appendChild(node);
  });
};

form.addEventListener('submit', (event) => {
  event.preventDefault();
  statusEl.classList.remove('error');

  const formData = new FormData(form);
  const name = (formData.get('name') || '').toString().trim();
  const type = (formData.get('type') || '').toString();
  const message = (formData.get('message') || '').toString().trim();

  if (!name || !message) {
    statusEl.textContent = 'Please provide your name and message.';
    statusEl.classList.add('error');
    return;
  }

  const newItem = { name, type, message, createdAt: new Date().toISOString() };
  const items = [newItem, ...loadItems()].slice(0, 8);
  saveItems(items);

  form.reset();
  statusEl.textContent = 'Thanks! Your feedback has been recorded.';
  renderHistory();
});

clearBtn.addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY);
  statusEl.textContent = 'Submission history cleared.';
  renderHistory();
});

renderHistory();
