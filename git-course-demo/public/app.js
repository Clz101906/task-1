const subjectSelect = document.getElementById('subject');
const gradeSelect = document.getElementById('grade');
const questionInput = document.getElementById('question');
const chatForm = document.getElementById('chat-form');
const submitBtn = document.getElementById('submit-btn');
const formError = document.getElementById('form-error');
const formStatus = document.getElementById('form-status');
const welcome = document.getElementById('welcome');
const conversation = document.getElementById('conversation');
const chatScroll = document.getElementById('chat-scroll');
const historyList = document.getElementById('history-list');
const historyEmpty = document.getElementById('history-empty');
const refreshHistoryBtn = document.getElementById('refresh-history');
const favoritesList = document.getElementById('favorites-list');
const favoritesEmpty = document.getElementById('favorites-empty');
const clearFavoritesBtn = document.getElementById('clear-favorites');
const newChatBtn = document.getElementById('new-chat');
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebar-toggle');
const sidebarBackdrop = document.getElementById('sidebar-backdrop');

const FAVORITES_STORAGE_KEY = 'subject-ai-favorites-v1';
let favorites = [];
let historyRecords = [];
let pending = false;

function showError(message) {
  formError.hidden = !message;
  formError.textContent = message || '';
}

function showStatus(message) {
  formStatus.hidden = !message;
  formStatus.textContent = message || '';
}

function favoriteId({ subject, grade, question }) {
  return JSON.stringify([subject, grade, question]);
}

function isFavorite(item) {
  const id = favoriteId(item);
  return favorites.some((favorite) => favoriteId(favorite) === id);
}

function loadStoredFavorites() {
  try {
    const stored = JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY) || '[]');
    favorites = Array.isArray(stored)
      ? stored.filter(
          (item) =>
            item &&
            typeof item.subject === 'string' &&
            typeof item.grade === 'string' &&
            typeof item.question === 'string' &&
            typeof item.summary === 'string' &&
            typeof item.createdAt === 'string'
        )
      : [];
  } catch {
    favorites = [];
    showError('收藏数据读取失败，已使用空收藏列表。');
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    return true;
  } catch {
    showError('收藏保存失败，请检查浏览器存储空间或隐私设置。');
    return false;
  }
}

function createFavoriteButton(item, compact = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = compact ? 'favorite-button compact' : 'favorite-button';
  button.textContent = isFavorite(item) ? '★ 已收藏' : '☆ 收藏';
  button.setAttribute('aria-pressed', String(isFavorite(item)));
  button.addEventListener('click', () => toggleFavorite(item));
  return button;
}

function createSidebarItem(item, subtitle, favorite) {
  const li = document.createElement('li');
  const openButton = document.createElement('button');
  openButton.type = 'button';
  openButton.className = 'record-button';

  const title = document.createElement('span');
  title.className = 'record-title';
  title.textContent = item.question;
  const meta = document.createElement('span');
  meta.className = 'record-meta';
  meta.textContent = subtitle;
  openButton.append(title, meta);
  openButton.addEventListener('click', () => useSavedQuestion(item));

  li.append(openButton, createFavoriteButton(favorite, true));
  return li;
}

function renderFavorites() {
  favoritesList.replaceChildren();
  favoritesEmpty.hidden = favorites.length > 0;
  clearFavoritesBtn.hidden = favorites.length === 0;

  for (const favorite of favorites) {
    favoritesList.appendChild(
      createSidebarItem(favorite, `${favorite.subject} · ${favorite.grade}`, favorite)
    );
  }
}

function subjectLabel(code) {
  const option = [...subjectSelect.options].find((item) => item.value === code);
  return option?.textContent || code;
}

function renderHistory() {
  historyList.replaceChildren();
  historyEmpty.hidden = historyRecords.length > 0;

  for (const record of historyRecords) {
    const favorite = {
      subject: record.subject,
      grade: record.grade,
      question: record.question,
      summary: '历史记录未提供答案摘要。',
    };
    historyList.appendChild(
      createSidebarItem(record, `${subjectLabel(record.subject)} · ${record.grade}`, favorite)
    );
  }
}

function refreshFavoriteControls() {
  renderFavorites();
  renderHistory();
  for (const button of conversation.querySelectorAll('[data-favorite-id]')) {
    const item = JSON.parse(button.dataset.favoriteItem);
    button.textContent = isFavorite(item) ? '★ 已收藏' : '☆ 收藏';
    button.setAttribute('aria-pressed', String(isFavorite(item)));
  }
}

function toggleFavorite(item) {
  const id = favoriteId(item);
  const exists = favorites.some((favorite) => favoriteId(favorite) === id);
  const nextFavorites = exists
    ? favorites.filter((favorite) => favoriteId(favorite) !== id)
    : [{ ...item, createdAt: new Date().toISOString() }, ...favorites];

  const previousFavorites = favorites;
  favorites = nextFavorites;
  if (!saveFavorites()) {
    favorites = previousFavorites;
    return;
  }
  refreshFavoriteControls();
}

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || data.detail || `请求失败（${response.status}）`);
  }
  return data;
}

async function loadSubjects() {
  const data = await fetchJson('/api/subjects');
  const subjects = data.subjects || [];
  subjectSelect.replaceChildren();

  if (subjects.length === 0) {
    subjectSelect.add(new Option('暂无学科', ''));
    return;
  }

  for (const subject of subjects) {
    subjectSelect.add(new Option(subject.name, subject.code));
  }
}

async function loadHistory() {
  const data = await fetchJson('/api/history?limit=5');
  historyRecords = data.records || [];
  renderHistory();
}

function addUserMessage({ subject, grade, question }) {
  const article = document.createElement('article');
  article.className = 'message-row user-row';

  const meta = document.createElement('div');
  meta.className = 'message-meta';
  meta.textContent = `${subjectSelect.selectedOptions[0]?.textContent || subject} · ${grade}`;
  const bubble = document.createElement('div');
  bubble.className = 'user-bubble';
  bubble.textContent = question;
  article.append(meta, bubble);
  conversation.appendChild(article);
}

function addThinkingMessage() {
  const article = document.createElement('article');
  article.className = 'message-row assistant-row thinking-row';
  article.innerHTML = `
    <div class="message-avatar" aria-hidden="true">学</div>
    <div class="assistant-content">
      <strong class="assistant-name">学科助手</strong>
      <div class="thinking" aria-label="正在思考"><span></span><span></span><span></span></div>
    </div>
  `;
  conversation.appendChild(article);
  return article;
}

function appendList(container, items, ordered = false) {
  const list = document.createElement(ordered ? 'ol' : 'ul');
  for (const item of items || []) {
    const li = document.createElement('li');
    li.textContent = item;
    list.appendChild(li);
  }
  container.appendChild(list);
}

function appendAnswerSection(container, title, content) {
  const heading = document.createElement('h3');
  heading.textContent = title;
  const paragraph = document.createElement('p');
  paragraph.textContent = content || '';
  container.append(heading, paragraph);
}

function addAssistantMessage(payload, context, thinkingMessage) {
  const { id, source, answer } = payload;
  const favorite = {
    subject: context.subject,
    grade: context.grade,
    question: context.question,
    summary: answer.summary || '',
  };
  const article = document.createElement('article');
  article.className = 'message-row assistant-row';

  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.textContent = '学';
  avatar.setAttribute('aria-hidden', 'true');

  const content = document.createElement('div');
  content.className = 'assistant-content answer-content';
  const name = document.createElement('strong');
  name.className = 'assistant-name';
  name.textContent = '学科助手';
  const responseMeta = document.createElement('span');
  responseMeta.className = 'response-meta';
  responseMeta.textContent = `记录 #${id} · ${source}`;
  content.append(name, responseMeta);

  appendAnswerSection(content, '总结', answer.summary);
  const knowledgeHeading = document.createElement('h3');
  knowledgeHeading.textContent = '知识点';
  content.appendChild(knowledgeHeading);
  appendList(content, answer.knowledgePoints);
  const stepsHeading = document.createElement('h3');
  stepsHeading.textContent = '解题步骤';
  content.appendChild(stepsHeading);
  appendList(content, answer.steps, true);

  const example = document.createElement('div');
  example.className = 'example-card';
  appendAnswerSection(example, '例题', answer.example?.question);
  const exampleAnswer = document.createElement('p');
  const exampleLabel = document.createElement('strong');
  exampleLabel.textContent = '解答：';
  exampleAnswer.append(exampleLabel, document.createTextNode(answer.example?.answer || ''));
  example.appendChild(exampleAnswer);
  content.appendChild(example);
  appendAnswerSection(content, '学习提醒', answer.reminder);

  const favoriteButton = createFavoriteButton(favorite);
  favoriteButton.dataset.favoriteId = favoriteId(favorite);
  favoriteButton.dataset.favoriteItem = JSON.stringify(favorite);
  content.appendChild(favoriteButton);
  article.append(avatar, content);
  thinkingMessage.replaceWith(article);
}

function scrollToLatest() {
  requestAnimationFrame(() => {
    chatScroll.scrollTop = chatScroll.scrollHeight;
  });
}

function resizeComposer() {
  questionInput.style.height = 'auto';
  questionInput.style.height = `${Math.min(questionInput.scrollHeight, 180)}px`;
}

function closeSidebar() {
  sidebar.classList.remove('open');
  sidebarBackdrop.hidden = true;
  sidebarToggle.setAttribute('aria-expanded', 'false');
}

function useSavedQuestion(item) {
  questionInput.value = item.question;
  gradeSelect.value = item.grade;
  if ([...subjectSelect.options].some((option) => option.value === item.subject)) {
    subjectSelect.value = item.subject;
  }
  resizeComposer();
  questionInput.focus();
  closeSidebar();
}

function startNewChat() {
  if (pending) return;
  conversation.replaceChildren();
  welcome.hidden = false;
  questionInput.value = '';
  resizeComposer();
  showError('');
  showStatus('');
  questionInput.focus();
  closeSidebar();
}

chatForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (pending) return;
  showError('');
  showStatus('');

  const context = {
    subject: subjectSelect.value.trim(),
    grade: gradeSelect.value.trim(),
    question: questionInput.value.trim(),
  };
  if (!context.subject || !context.grade || !context.question) {
    showError('请选择学科、年级，并填写问题。');
    return;
  }

  pending = true;
  submitBtn.disabled = true;
  welcome.hidden = true;
  addUserMessage(context);
  const thinkingMessage = addThinkingMessage();
  questionInput.value = '';
  resizeComposer();
  showStatus('正在生成讲解…');
  scrollToLatest();

  try {
    const payload = await fetchJson('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(context),
    });
    addAssistantMessage(payload, context, thinkingMessage);
    await loadHistory();
    showStatus('讲解已生成，并写入历史记录。');
  } catch (error) {
    thinkingMessage.remove();
    showError(error.message || '生成失败，请稍后重试。');
    showStatus('');
  } finally {
    pending = false;
    submitBtn.disabled = false;
    questionInput.focus();
    scrollToLatest();
  }
});

questionInput.addEventListener('input', resizeComposer);
questionInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    chatForm.requestSubmit();
  }
});

document.querySelectorAll('.suggestion').forEach((button) => {
  button.addEventListener('click', () => {
    questionInput.value = button.dataset.question || '';
    resizeComposer();
    questionInput.focus();
  });
});

newChatBtn.addEventListener('click', startNewChat);
clearFavoritesBtn.addEventListener('click', () => {
  if (!window.confirm('确定清空全部收藏吗？')) return;
  const previousFavorites = favorites;
  favorites = [];
  if (!saveFavorites()) {
    favorites = previousFavorites;
    return;
  }
  refreshFavoriteControls();
});

refreshHistoryBtn.addEventListener('click', async () => {
  try {
    await loadHistory();
  } catch (error) {
    showError(error.message || '刷新历史失败');
  }
});

sidebarToggle.addEventListener('click', () => {
  const open = sidebar.classList.toggle('open');
  sidebarBackdrop.hidden = !open;
  sidebarToggle.setAttribute('aria-expanded', String(open));
});
sidebarBackdrop.addEventListener('click', closeSidebar);

async function init() {
  loadStoredFavorites();
  renderFavorites();
  resizeComposer();
  try {
    await Promise.all([loadSubjects(), loadHistory()]);
  } catch (error) {
    showError(error.message || '初始化失败，请确认后端与 MySQL 已启动');
  }
}

init();
