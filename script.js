document.addEventListener('DOMContentLoaded', () => {
    // --- 상태 관리 ---
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentView = 'list'; // 'list' or 'calendar'
    let currentDate = new Date();
    let editId = null;

    // --- DOM 요소 ---
    const todoInput = document.getElementById('todo-input');
    const todoDateInput = document.getElementById('todo-date');
    const addBtn = document.getElementById('add-btn');
    const todoList = document.getElementById('todo-list');
    const emptyMessage = document.getElementById('empty-message');

    // 뷰 토글
    const listViewBtn = document.getElementById('list-view-btn');
    const calendarViewBtn = document.getElementById('calendar-view-btn');
    const listViewSection = document.getElementById('list-view');
    const calendarViewSection = document.getElementById('calendar-view');

    // 달력 요소
    const currentMonthYear = document.getElementById('current-month-year');
    const calendarGrid = document.getElementById('calendar-grid');
    const prevMonthBtn = document.getElementById('prev-month');
    const nextMonthBtn = document.getElementById('next-month');

    // 모달 요소
    const modal = document.getElementById('edit-modal');
    const editInput = document.getElementById('edit-input');
    const editDateInput = document.getElementById('edit-date');
    const saveEditBtn = document.getElementById('save-edit-btn');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');

    // --- 초기화 ---
    // 오늘 날짜로 기본 세팅
    todoDateInput.valueAsDate = new Date();

    renderTodos();
    renderCalendar();

    // --- 이벤트 리스너 ---
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    listViewBtn.addEventListener('click', () => switchView('list'));
    calendarViewBtn.addEventListener('click', () => switchView('calendar'));

    prevMonthBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    nextMonthBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    saveEditBtn.addEventListener('click', saveEdit);
    cancelEditBtn.addEventListener('click', closeEditModal);

    // --- 주요 기능 구현 ---

    function switchView(view) {
        currentView = view;
        // Tailwind/Custom CSS 클래스들
        const activeClass = 'active-view-btn';

        if (view === 'list') {
            listViewBtn.classList.add(activeClass, 'active');
            calendarViewBtn.classList.remove(activeClass, 'active');

            listViewSection.classList.remove('hidden');
            listViewSection.classList.add('active');

            calendarViewSection.classList.add('hidden');
            calendarViewSection.classList.remove('active');

            renderTodos(); // 리스트 갱신
        } else {
            listViewBtn.classList.remove(activeClass, 'active');
            calendarViewBtn.classList.add(activeClass, 'active');

            listViewSection.classList.add('hidden');
            listViewSection.classList.remove('active');

            calendarViewSection.classList.remove('hidden');
            calendarViewSection.classList.add('active');

            renderCalendar(); // 달력 갱신
        }
    }

    function addTodo() {
        const text = todoInput.value.trim();
        const date = todoDateInput.value; // YYYY-MM-DD string

        if (!text) {
            alert('할 일을 입력해주세요!');
            return;
        }
        if (!date) {
            alert('날짜를 선택해주세요!');
            return;
        }

        const newTodo = {
            id: Date.now(),
            text: text,
            date: date,
            completed: false
        };

        todos.push(newTodo);
        saveToLocalStorage();
        renderTodos();
        renderCalendar();

        todoInput.value = '';
    }

    function deleteTodo(id) {
        if (confirm('정말 삭제하시겠습니까?')) {
            todos = todos.filter(t => t.id !== id);
            saveToLocalStorage();
            renderTodos();
            renderCalendar();
        }
    }

    function toggleComplete(id) {
        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            saveToLocalStorage();
            renderTodos();
            renderCalendar();
        }
    }

    function openEditModal(id) {
        const todo = todos.find(t => t.id === id);
        if (todo) {
            editId = id;
            editInput.value = todo.text;
            editDateInput.value = todo.date;
            modal.classList.remove('hidden');
        }
    }

    function closeEditModal() {
        modal.classList.add('hidden');
        editId = null;
    }

    function saveEdit() {
        if (!editId) return;

        const text = editInput.value.trim();
        const date = editDateInput.value;

        if (!text || !date) {
            alert('내용과 날짜를 모두 입력해주세요.');
            return;
        }

        const todo = todos.find(t => t.id === editId);
        if (todo) {
            todo.text = text;
            todo.date = date;
            saveToLocalStorage();
            renderTodos();
            renderCalendar();
            closeEditModal();
        }
    }

    function saveToLocalStorage() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    // --- 렌더링 함수 ---

    function renderTodos() {
        todoList.innerHTML = '';

        // 날짜순 정렬
        const sortedTodos = [...todos].sort((a, b) => new Date(a.date) - new Date(b.date));

        if (sortedTodos.length === 0) {
            emptyMessage.classList.remove('hidden');
        } else {
            emptyMessage.classList.add('hidden');
            sortedTodos.forEach(todo => {
                const li = document.createElement('li');
                li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
                li.innerHTML = `
                    <div class="todo-content">
                        <button class="btn-check" onclick="window.triggerCheck(${todo.id})">
                            ${todo.completed ? '✔' : ''}
                        </button>
                        <div>
                            <span class="todo-date">${todo.date}</span>
                            <span class="todo-text">${todo.text}</span>
                        </div>
                    </div>
                    <div class="todo-actions">
                        <button class="btn-edit" onclick="window.triggerEdit(${todo.id})">✎</button>
                        <button class="btn-delete" onclick="window.triggerDelete(${todo.id})">🗑</button>
                    </div>
                `;
                todoList.appendChild(li);
            });
        }
    }

    function renderCalendar() {
        calendarGrid.innerHTML = '';
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        // 2025-2026 공휴일 데이터 (양력, 대체공휴일 포함)
        const holidays = {
            '2025-01-01': '신정', '2025-01-28': '설날', '2025-01-29': '설날', '2025-01-30': '설날',
            '2025-03-01': '삼일절', '2025-03-03': '대체공휴일',
            '2025-05-05': '어린이날', '2025-05-06': '대체공휴일',
            '2025-06-06': '현충일', '2025-08-15': '광복절',
            '2025-10-03': '개천절', '2025-10-05': '추석', '2025-10-06': '추석', '2025-10-07': '추석', '2025-10-08': '대체공휴일', '2025-10-09': '한글날',
            '2025-12-25': '성탄절',
            '2026-01-01': '신정', '2026-02-16': '설날', '2026-02-17': '설날', '2026-02-18': '설날',
            '2026-03-01': '삼일절', '2026-03-02': '대체공휴일',
            '2026-05-05': '어린이날', '2026-05-24': '부처님오신날', '2026-05-25': '대체공휴일',
            '2026-06-06': '현충일', '2026-08-15': '광복절', '2026-08-17': '대체공휴일',
            '2026-09-24': '추석', '2026-09-25': '추석', '2026-09-26': '추석',
            '2026-10-03': '개천절', '2026-10-05': '대체공휴일', '2026-10-09': '한글날',
            '2026-12-25': '성탄절'
        };

        // 헤더 업데이트
        currentMonthYear.textContent = `${year}년 ${month + 1}월`;

        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);

        const startDayOfWeek = firstDay.getDay(); // 0(일) ~ 6(토)
        const totalDays = lastDay.getDate();

        // 지난달 빈 칸 채우기
        for (let i = 0; i < startDayOfWeek; i++) {
            const emptyCell = document.createElement('div');
            emptyCell.classList.add('calendar-day', 'empty');
            calendarGrid.appendChild(emptyCell);
        }

        // 날짜 채우기
        for (let day = 1; day <= totalDays; day++) {
            const cell = document.createElement('div');
            cell.classList.add('calendar-day');

            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const currentDayDate = new Date(year, month, day);
            const dayOfWeek = currentDayDate.getDay();
            const holidayName = holidays[dateStr];

            // 요일 및 공휴일 클래스 처리
            if (dayOfWeek === 0) cell.classList.add('sunday');
            if (dayOfWeek === 6) cell.classList.add('saturday');
            if (holidayName) cell.classList.add('holiday');

            // 오늘 날짜 표시
            const today = new Date();
            if (year === today.getFullYear() && month === today.getMonth() && day === today.getDate()) {
                cell.classList.add('today');
            }

            // 날짜 숫자 및 공휴일 이름 HTML 구성
            let htmlContent = `<div class="day-number">${day}</div>`;
            if (holidayName) {
                htmlContent += `<div class="holiday-name">${holidayName}</div>`;
            }
            cell.innerHTML = htmlContent;

            // 해당 날짜의 투두 아이템 필터링
            const dayTodos = todos.filter(t => t.date === dateStr);
            dayTodos.forEach(todo => {
                const taskDiv = document.createElement('div');
                taskDiv.className = `day-task ${todo.completed ? 'completed' : ''}`;
                taskDiv.textContent = todo.text;
                taskDiv.title = todo.text; // 마우스 호버 시 전체 텍스트
                taskDiv.onclick = (e) => {
                    e.stopPropagation(); // 버블링 방지
                    openEditModal(todo.id);
                };
                cell.appendChild(taskDiv);
            });

            calendarGrid.appendChild(cell);
        }
    }

    // 전역 함수로 노출 (HTML onclick 속성에서 접근하기 위함)
    window.triggerCheck = toggleComplete;
    window.triggerDelete = deleteTodo;
    window.triggerEdit = openEditModal;
});
