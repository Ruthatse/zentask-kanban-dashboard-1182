const SUPABASE_URL = "https://gglltmvtzrmonfwsgsgb.supabase.co/rest/v1/";
const SUPABASE_KEY = "sb_publishable_ikEDWbUZQ1iI2cD6ux1fgQ_z85UYaLo";
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let tasks = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    fetchTasks();
    
    document.getElementById('task-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = document.getElementById('task-title').value;
        const description = document.getElementById('task-desc').value;
        const priority = document.getElementById('task-priority').value;
        
        await addTask({ title, description, priority, status: 'todo' });
        closeModal();
        e.target.reset();
    });
});

async function fetchTasks() {
    try {
        const { data, error } = await supabase
            .from('zentasks')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        tasks = data || [];
        renderTasks();
    } catch (err) {
        console.error('Error fetching tasks:', err);
        // Fallback to local storage if table doesn't exist
        const local = localStorage.getItem('zentasks');
        if (local) tasks = JSON.parse(local);
        renderTasks();
    }
}

async function addTask(task) {
    try {
        const { data, error } = await supabase
            .from('zentasks')
            .insert([task])
            .select();
        
        if (error) throw error;
        tasks = [data[0], ...tasks];
    } catch (err) {
        console.error('Supabase error, saving locally:', err);
        const newTask = { ...task, id: Date.now(), created_at: new Date() };
        tasks = [newTask, ...tasks];
        localStorage.setItem('zentasks', JSON.stringify(tasks));
    }
    renderTasks();
}

async function updateTaskStatus(id, newStatus) {
    try {
        const { error } = await supabase
            .from('zentasks')
            .update({ status: newStatus })
            .eq('id', id);
        
        if (error) throw error;
        tasks = tasks.map(t => t.id === id ? { ...t, status: newStatus } : t);
    } catch (err) {
        tasks = tasks.map(t => t.id === id ? { ...t, status: newStatus } : t);
        localStorage.setItem('zentasks', JSON.stringify(tasks));
    }
    renderTasks();
}

async function deleteTask(id) {
    if (!confirm('Delete this task?')) return;
    try {
        const { error } = await supabase
            .from('zentasks')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        tasks = tasks.filter(t => t.id !== id);
    } catch (err) {
        tasks = tasks.filter(t => t.id !== id);
        localStorage.setItem('zentasks', JSON.stringify(tasks));
    }
    renderTasks();
}

function renderTasks() {
    const columns = ['todo', 'doing', 'done'];
    columns.forEach(col => {
        const container = document.getElementById(`${col}-list`);
        const countEl = document.getElementById(`${col}-count`);
        const filtered = tasks.filter(t => t.status === col);
        
        countEl.innerText = filtered.length;
        container.innerHTML = filtered.map(task => `
            <div draggable="true" ondragstart="drag(event, '${task.id}')" class="task-card bg-white p-4 rounded-xl shadow-sm border border-slate-200 cursor-grab active:cursor-grabbing group">
                <div class="flex justify-between items-start mb-2">
                    <span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded ${getPriorityClass(task.priority)}">
                        ${task.priority}
                    </span>
                    <button onclick="deleteTask('${task.id}')" class="delete-btn opacity-0 text-slate-400 hover:text-red-500 transition-opacity">
                        <i class="fas fa-trash-can text-sm"></i>
                    </button>
                </div>
                <h4 class="font-bold text-slate-800 mb-1">${task.title}</h4>
                <p class="text-sm text-slate-500 line-clamp-2">${task.description || 'No description'}</p>
                <div class="mt-3 pt-3 border-t border-slate-50 flex items-center text-[10px] text-slate-400">
                    <i class="far fa-clock mr-1"></i> ${new Date(task.created_at).toLocaleDateString()}
                </div>
            </div>
        `).join('');
    });
}

function getPriorityClass(p) {
    switch(p) {
        case 'high': return 'bg-red-100 text-red-600';
        case 'medium': return 'bg-amber-100 text-amber-600';
        default: return 'bg-slate-100 text-slate-600';
    }
}

// Drag and Drop Logic
function allowDrop(ev) {
    ev.preventDefault();
    ev.currentTarget.classList.add('drag-over');
}

function dragLeave(ev) {
    ev.currentTarget.classList.remove('drag-over');
}

function drag(ev, id) {
    ev.dataTransfer.setData("taskId", id);
}

async function drop(ev, status) {
    ev.preventDefault();
    ev.currentTarget.classList.remove('drag-over');
    const id = ev.dataTransfer.getData("taskId");
    // Handle both UUID (Supabase) and numeric (Local) IDs
    const taskId = isNaN(id) ? id : parseInt(id);
    await updateTaskStatus(taskId, status);
}

// UI Helpers
function openModal() {
    document.getElementById('modal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('modal').classList.add('hidden');
}