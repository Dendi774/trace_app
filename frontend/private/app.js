


// dashboard view functionalities
// Fixed color palette
const SUBJECT_COLORS = [
  '#8a4f34', // brown
  '#6a22b0', // purple
  '#1f4fa8', // blue
  '#0f766e', // teal
  '#b4233c', // crimson
  '#b45309', // amber
  '#2f7d32', // green
  '#be185d', // magenta
];

// same subject_id same color
const subjectColor = (subjectId) => SUBJECT_COLORS[subjectId % SUBJECT_COLORS.length];

const STATUS_LABELS = {
  'Pending': 'Pending',
  'Due Soon': 'Due Soon',
  'Overdue': 'Overdue',
  'Completed': 'Completed',
};

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

// Fetch wrapper: sends the user to login if the session is gone
async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (res.status === 401) {
    window.location.replace('/login.html');
    return null;
  }
  return res.json();
}

// dashboard

async function loadDashboard() {
  const [me, activities] = await Promise.all([
    api('/api/auth/me'),
    api('/api/activities'),
  ]);
  if (!me || !activities) return;

  document.getElementById('welcomeName').textContent = me.username;

  const count = (status) => activities.filter((a) => a.status === status).length;

  // updates the count of each after fetching from database
  document.getElementById('statPending').textContent = count('Pending') + count('Due Soon');
  document.getElementById('statOverdue').textContent = count('Overdue');
  document.getElementById('statCompleted').textContent = count('Completed');
  document.getElementById('statTotal').textContent = activities.length;

  // Upcoming deadlines: not completed, soonest first (server already sorts by deadline)
  const upcoming = activities.filter((a) => a.status !== 'Completed').slice(0, 5);
  const list = document.getElementById('deadlineList');
  list.replaceChildren();

  if (upcoming.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty-state';
    li.textContent = 'No upcoming deadlines...';
    list.append(li);
    return;
  }

  for (const a of upcoming) {
    const li = document.createElement('li');
    li.className = 'deadline-item';
    li.style.background = subjectColor(a.subject_id);

    const name = document.createElement('span');
    name.className = 'deadline-name';
    name.textContent = `${a.subject_name} ${a.task_name}`;

    const date = document.createElement('span');
    date.className = 'deadline-date';
    date.textContent = formatDate(a.deadline);

    const status = document.createElement('span');
    status.className = 'deadline-status';
    status.textContent = STATUS_LABELS[a.status];

    li.append(name, date, status);
    list.append(li);
  }
}


// subjects view functionalities
const subjectList = document.getElementById('subjectList');
const deleteModeBtn = document.getElementById('deleteModeBtn');
const deleteHint = document.getElementById('deleteHint');

const addDialog = document.getElementById('addSubjectDialog');
const addForm = document.getElementById('addSubjectForm');
const addError = document.getElementById('addSubjectError');
const addSubmit = document.getElementById('addSubjectSubmit');

const deleteDialog = document.getElementById('deleteSubjectDialog');
const deleteMessage = document.getElementById('deleteMessage');

let subjectsData = [];
let deleteMode = false;
let subjectToDelete = null;

async function loadSubjects() {
  const [subjects, activities] = await Promise.all([
    api('/api/subjects'),
    api('/api/activities'),
  ]);
  if (!subjects || !activities) return;

  subjectsData = subjects.map((s) => {
    const mine = activities.filter((a) => a.subject_id === s.subject_id);
    const countOf = (...statuses) => mine.filter((a) => statuses.includes(a.status)).length;
    return {
      ...s,
      pending: countOf('Pending', 'Due Soon'),
      completed: countOf('Completed'),
      overdue: countOf('Overdue'),
      total: mine.length,
    };
  });

  setDeleteMode(false);
}

function setDeleteMode(on) {
  deleteMode = on;
  deleteModeBtn.setAttribute('aria-pressed', String(on));
  deleteHint.hidden = !on;
  renderSubjects();
}

function renderSubjects() {
  subjectList.replaceChildren();

  if (subjectsData.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty-state';
    li.textContent = 'No subjects yet. Click + to add one.';
    subjectList.append(li);
    return;
  }

  for (const s of subjectsData) {
    const li = document.createElement('li');
    li.className = 'subject-row';

    const nameCell = document.createElement('div');
    nameCell.className = 'name-cell';
    const pill = document.createElement('span');
    pill.className = 'subject-pill';
    pill.style.background = subjectColor(s.subject_id);
    pill.textContent = s.subject_name;
    nameCell.append(pill);

    li.append(nameCell);
    for (const n of [s.pending, s.completed, s.overdue]) {
      const cell = document.createElement('div');
      cell.className = 'count';
      cell.textContent = n;
      li.append(cell);
    }

    if (deleteMode) {
      li.classList.add('deletable');
      li.tabIndex = 0;
      li.setAttribute('role', 'button');
      li.setAttribute('aria-label', `Delete ${s.subject_name}`);
      li.addEventListener('click', () => askDelete(s));
      li.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          askDelete(s);
        }
      });
    }

    subjectList.append(li);
  }
}

// adding a subject

function showAddError(msg) {
  addError.textContent = msg;
  addError.hidden = false;
}

document.getElementById('addSubjectBtn').addEventListener('click', () => {
  addForm.reset();
  addError.hidden = true;
  addDialog.showModal();
  addForm.elements.subject_name.focus();
});

document.getElementById('closeAddSubject').addEventListener('click', () => addDialog.close());

// click on the dimmed backdrop closes the dialog
addDialog.addEventListener('click', (e) => { if (e.target === addDialog) addDialog.close(); });

addForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  addError.hidden = true;

  const subject_name = addForm.elements.subject_name.value.trim();
  if (!subject_name) return showAddError('Please enter a subject name.');

  addSubmit.disabled = true;
  try {
    const res = await fetch('/api/subjects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject_name }),
    });
    if (res.status === 401) return window.location.replace('/login.html');

    const data = await res.json();
    if (res.ok) {
      addDialog.close();
      await loadSubjects();
    } else {
      showAddError(data.error || 'Could not add subject.');
    }
  } catch {
    showAddError('Could not reach the server. Try again.');
  } finally {
    addSubmit.disabled = false;
  }
});

// delete subject
deleteModeBtn.addEventListener('click', () => setDeleteMode(!deleteMode));

function askDelete(subject) {
  subjectToDelete = subject;
  const extra = subject.total > 0
    ? ` This will also delete its ${subject.total} ${subject.total === 1 ? 'activity' : 'activities'}.`
    : '';
  deleteMessage.textContent = `Are you sure you want to delete "${subject.subject_name}"?${extra}`;
  deleteDialog.showModal();
}

document.getElementById('cancelDelete').addEventListener('click', () => deleteDialog.close());
deleteDialog.addEventListener('click', (e) => { if (e.target === deleteDialog) deleteDialog.close(); });

document.getElementById('confirmDelete').addEventListener('click', async () => {
  if (!subjectToDelete) return;

  try {
    const res = await fetch(`/api/subjects/${subjectToDelete.subject_id}`, { method: 'DELETE' });
    if (res.status === 401) return window.location.replace('/login.html');
    if (!res.ok) {
      const data = await res.json();
      alert(data.error || 'Could not delete subject.');
    }
  } catch {
    alert('Could not reach the server. Try again.');
  }

  deleteDialog.close();
  subjectToDelete = null;
  await loadSubjects();
});

// activities view functionalities
const taskList = document.getElementById('taskList');
const deleteTaskModeBtn = document.getElementById('deleteTaskModeBtn');
const deleteTaskHint = document.getElementById('deleteTaskHint');

const addTaskDialog = document.getElementById('addTaskDialog');
const addTaskForm = document.getElementById('addTaskForm');
const addTaskError = document.getElementById('addTaskError');
const addTaskSubmit = document.getElementById('addTaskSubmit');
const taskSubjectSelect = document.getElementById('taskSubjectSelect');

const deleteTaskDialog = document.getElementById('deleteTaskDialog');
const deleteTaskMessage = document.getElementById('deleteTaskMessage');

const STATUS_CLASSES = {
  'Pending': 'status-pending',
  'Due Soon': 'status-duesoon',
  'Overdue': 'status-overdue',
  'Completed': 'status-completed',
};

let tasksData = [];
let tasksSubjects = [];
let taskDeleteMode = false;
let taskToDelete = null;

async function loadTasks() {
  const [activities, subjects] = await Promise.all([
    api('/api/activities'),
    api('/api/subjects'),
  ]);
  if (!activities || !subjects) return;

  // unfinished first, completed last (sort is stable, so deadline order is kept)
  tasksData = [...activities].sort(
    (a, b) => (a.status === 'Completed') - (b.status === 'Completed')
  );
  tasksSubjects = subjects;

  setTaskDeleteMode(false);
}

function setTaskDeleteMode(on) {
  taskDeleteMode = on;
  deleteTaskModeBtn.setAttribute('aria-pressed', String(on));
  deleteTaskHint.hidden = !on;
  renderTasks();
}

function renderTasks() {
  taskList.replaceChildren();

  if (tasksData.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty-state';
    li.textContent = 'No tasks yet. Click + to add one.';
    taskList.append(li);
    return;
  }

  for (const a of tasksData) {
    const isDone = a.status === 'Completed';

    const li = document.createElement('li');
    li.className = 'task-row';
    if (isDone) li.classList.add('done');

    // checkbox
    const checkCell = document.createElement('div');
    checkCell.className = 't-check';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = isDone;
    checkbox.disabled = taskDeleteMode;
    checkbox.setAttribute('aria-label', `Mark "${a.task_name}" as completed`);
    checkbox.addEventListener('change', () => toggleTask(a, checkbox));
    checkCell.append(checkbox);

    // name
    const name = document.createElement('div');
    name.className = 't-name';
    name.textContent = a.task_name;

    // subject pill
    const subjectCell = document.createElement('div');
    subjectCell.className = 't-subject';
    const pill = document.createElement('span');
    pill.className = 'task-pill';
    pill.style.background = subjectColor(a.subject_id);
    pill.textContent = a.subject_name;
    subjectCell.append(pill);

    // deadline
    const date = document.createElement('div');
    date.className = 't-date';
    date.textContent = formatDate(a.deadline);

    // status
    const status = document.createElement('div');
    status.className = `t-status ${STATUS_CLASSES[a.status]}`;
    status.textContent = STATUS_LABELS[a.status];

    li.append(checkCell, name, subjectCell, date, status);

    if (taskDeleteMode) {
      li.classList.add('deletable');
      li.tabIndex = 0;
      li.setAttribute('role', 'button');
      li.setAttribute('aria-label', `Delete ${a.task_name}`);
      li.addEventListener('click', () => askDeleteTask(a));
      li.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          askDeleteTask(a);
        }
      });
    }

    taskList.append(li);
  }
}

// toggle complete status of activity

async function toggleTask(activity, checkbox) {
  checkbox.disabled = true;

  try {
    const res = await fetch(`/api/activities/${activity.activity_id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: checkbox.checked }),
    });
    if (res.status === 401) return window.location.replace('/login.html');
  } catch (error) {
    console.error(error);
  }

  // reload either way: shows the real status, and undoes the tick if it failed
  await loadTasks();
}

// add activity

function showAddTaskError(msg) {
  addTaskError.textContent = msg;
  addTaskError.hidden = false;
}

function fillSubjectSelect() {
  taskSubjectSelect.replaceChildren();

  if (tasksSubjects.length === 0) {
    const opt = new Option('No subjects yet', '');
    taskSubjectSelect.append(opt);
    taskSubjectSelect.disabled = true;
    addTaskSubmit.disabled = true;
    showAddTaskError('Add a subject first (Subjects page), then come back.');
    return;
  }

  taskSubjectSelect.disabled = false;
  addTaskSubmit.disabled = false;

  const placeholder = new Option('Select a subject', '', true, true);
  placeholder.disabled = true;
  taskSubjectSelect.append(placeholder);

  for (const s of tasksSubjects) {
    taskSubjectSelect.append(new Option(s.subject_name, s.subject_id));
  }
}

document.getElementById('addTaskBtn').addEventListener('click', () => {
  addTaskForm.reset();
  addTaskError.hidden = true;
  fillSubjectSelect();
  addTaskDialog.showModal();
  addTaskForm.elements.task_name.focus();
});

document.getElementById('closeAddTask').addEventListener('click', () => addTaskDialog.close());
addTaskDialog.addEventListener('click', (e) => { if (e.target === addTaskDialog) addTaskDialog.close(); });

addTaskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  addTaskError.hidden = true;

  const task_name = addTaskForm.elements.task_name.value.trim();
  const subject_id = addTaskForm.elements.subject_id.value;
  const deadline = addTaskForm.elements.deadline.value;   // e.g. "2026-12-20T14:30"

  if (!task_name) return showAddTaskError('Please enter an activity name.');
  if (!subject_id) return showAddTaskError('Please choose a subject.');
  if (!deadline) return showAddTaskError('Please choose a deadline.');

  addTaskSubmit.disabled = true;
  try {
    const res = await fetch('/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task_name, subject_id: Number(subject_id), deadline }),
    });
    if (res.status === 401) return window.location.replace('/login.html');

    const data = await res.json();
    if (res.ok) {
      addTaskDialog.close();
      await loadTasks();
    } else {
      showAddTaskError(data.error || 'Could not add task.');
    }
  } catch {
    showAddTaskError('Could not reach the server. Try again.');
  } finally {
    addTaskSubmit.disabled = false;
  }
});

// delete activity
deleteTaskModeBtn.addEventListener('click', () => setTaskDeleteMode(!taskDeleteMode));

function askDeleteTask(activity) {
  taskToDelete = activity;
  deleteTaskMessage.textContent = `Are you sure you want to delete "${activity.task_name}"?`;
  deleteTaskDialog.showModal();
}

document.getElementById('cancelDeleteTask').addEventListener('click', () => deleteTaskDialog.close());
deleteTaskDialog.addEventListener('click', (e) => { if (e.target === deleteTaskDialog) deleteTaskDialog.close(); });

document.getElementById('confirmDeleteTask').addEventListener('click', async () => {
  if (!taskToDelete) return;

  try {
    const res = await fetch(`/api/activities/${taskToDelete.activity_id}`, { method: 'DELETE' });
    if (res.status === 401) return window.location.replace('/login.html');
    if (!res.ok) {
      const data = await res.json();
      alert(data.error || 'Could not delete task.');
    }
  } catch {
    alert('Could not reach the server. Try again.');
  }

  deleteTaskDialog.close();
  taskToDelete = null;
  await loadTasks();
});

// router

const views = {
  dashboard: loadDashboard,
  tasks: loadTasks,
  subjects: loadSubjects,
};

function router() {
  const name = location.hash.replace('#/', '');
  const page = views[name] ? name : 'dashboard';

  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  document.getElementById(`view-${page}`).classList.add('active');

  document.querySelectorAll('[data-link]').forEach((a) =>
    a.classList.toggle('active', a.getAttribute('href') === `#/${page}`)
  );

  views[page]();
}

window.addEventListener('hashchange', router);
router();

// logout

document.getElementById('logout-btn').addEventListener('click', async () => {
  try {
    await fetch('/api/auth/logout', { method: 'POST' });
  } catch (error) {
    console.error(error);
  }
  window.location.replace('/login.html');
});