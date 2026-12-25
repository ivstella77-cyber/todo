// localStorage에 저장할 때 사용할 키 이름
const STORAGE_KEY = 'studentTodos';

// 할 일 목록을 관리하는 단 하나의 배열
let todos = loadTodos();
// 현재 선택된 필터 ('all' | 'active' | 'completed')
let currentFilter = 'all';

const todoForm = document.getElementById('todoForm');
const todoInput = document.getElementById('todoInput');
const todoList = document.getElementById('todoList');
const remainingCount = document.getElementById('remainingCount');
const emptyMessage = document.getElementById('emptyMessage');
const filterButtons = document.querySelectorAll('.filter-btn');
const progressText = document.getElementById('progressText');
const progressPercent = document.getElementById('progressPercent');
const progressTrack = document.getElementById('progressTrack');
const progressBar = document.getElementById('progressBar');
const inputError = document.getElementById('inputError');

// 입력 오류 안내 문구 표시 / 지우기
function showInputError(message) {
  inputError.textContent = message;
}

// 저장된 할 일 목록 불러오기 (손상된 데이터가 있으면 빈 배열 반환)
function loadTodos() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

// 현재 todos 배열을 localStorage에 저장
function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// 화면 전체를 todos 배열과 currentFilter 기준으로 다시 그리는 함수
function render() {
  // 필터 조건에 맞는 항목만 골라내기
  const filteredTodos = todos.filter((todo) => {
    if (currentFilter === 'active') return !todo.completed;
    if (currentFilter === 'completed') return todo.completed;
    return true;
  });

  //render() 함수 호출 확인
  console.log('render 호출됨', todos)

  // 기존 목록 비우고 다시 그리기
  todoList.innerHTML = '';

  filteredTodos.forEach((todo) => {
    const li = document.createElement('li');
    li.className = todo.completed ? 'todo-item completed' : 'todo-item';

    const label = document.createElement('label');
    label.className = 'todo-label';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.completed;
    checkbox.addEventListener('change', () => toggleTodo(todo.id));

    const span = document.createElement('span');
    span.className = 'todo-text';
    span.textContent = todo.text;

    label.appendChild(checkbox);
    label.appendChild(span);

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = '삭제';
    deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

    li.appendChild(label);
    li.appendChild(deleteBtn);
    todoList.appendChild(li);
  });

  // 필터 탭의 활성 상태 업데이트
  filterButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === currentFilter);
  });

  // 남은(미완료) 할 일 개수 표시
  const totalCount = todos.length;
  const completedCount = todos.filter((todo) => todo.completed).length;
  const activeCount = totalCount - completedCount;
  remainingCount.textContent = `남은 할 일 ${activeCount}개`;

  // 진행률 계산 및 막대 업데이트 (전체가 0이면 0%)
  const percent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  progressText.textContent = `오늘 완료 ${completedCount} / ${totalCount}`;
  progressPercent.textContent = `${percent}%`;
  progressBar.style.width = `${percent}%`;
  progressTrack.setAttribute('aria-valuenow', String(percent));

  // 표시할 항목이 없으면 안내 문구 보여주기
  emptyMessage.style.display = filteredTodos.length === 0 ? 'block' : 'none';
}

// 새 할 일 추가
function addTodo(text) {
  // 공백만 입력하거나 빈 문자열이면 추가되지 않도록 막기
  const trimmed = text.trim();
  if (!trimmed) {
    showInputError('');
    return false;
  }

  // 대소문자와 앞뒤 공백을 무시하고 중복 여부 확인
  const isDuplicate = todos.some(
    (todo) => todo.text.trim().toLowerCase() === trimmed.toLowerCase()
  );
  if (isDuplicate) {
    showInputError('이미 등록된 할 일입니다.');
    return false;
  }

  showInputError('');
  todos.push({
    id: Date.now() + Math.random(),
    text: trimmed,
    completed: false,
  });
  saveTodos();
  render();
  return true;
}

// 완료 여부 토글
function toggleTodo(id) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  );
  saveTodos();
  render();
}

// 할 일 삭제
function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  render();
}

// 폼 제출(Enter 키 또는 "추가" 버튼 클릭) 처리
todoForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const added = addTodo(todoInput.value);
  if (added) {
    todoInput.value = '';
  }
  todoInput.focus();
});

// 다시 입력하기 시작하면 오류 문구 지우기
todoInput.addEventListener('input', () => {
  if (inputError.textContent) {
    showInputError('');
  }
});

// 필터 탭 클릭 처리
filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    render();
  });
});

// 페이지 로드 시 첫 화면 그리기
render();
