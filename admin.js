const API_URL = 'http://localhost:5000/api';

// DOM Elements
const loginView = document.getElementById('login-view');
const dashboardView = document.getElementById('dashboard-view');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const logoutBtn = document.getElementById('logout-btn');

const statProjects = document.getElementById('stat-projects');
const statMessages = document.getElementById('stat-messages');
const tableBody = document.getElementById('projects-table-body');

const modal = document.getElementById('project-modal');
const openModalBtn = document.getElementById('open-modal-btn');
const closeModalBtn = document.getElementById('close-modal-btn');
const projectForm = document.getElementById('project-form');
const modalTitle = document.getElementById('modal-title');

// State
let currentEditId = null;

// ==========================================
// AUTHENTICATION LOGIC
// ==========================================

// Check auth on load
document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    showDashboard();
  } else {
    showLogin();
  }
});

// Login Form Submit
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (res.ok) {
      localStorage.setItem('adminToken', data.token);
      showDashboard();
    } else {
      loginError.style.display = 'block';
      loginError.innerText = data.message || 'Invalid credentials';
    }
  } catch (error) {
    loginError.style.display = 'block';
    loginError.innerText = 'Server error. Is the backend running?';
  }
});

// Logout
logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('adminToken');
  showLogin();
});

function showLogin() {
  loginView.style.display = 'flex';
  dashboardView.style.display = 'none';
  loginForm.reset();
  loginError.style.display = 'none';
}

function showDashboard() {
  loginView.style.display = 'none';
  dashboardView.style.display = 'block';
  fetchDashboardData();
}

// ==========================================
// DASHBOARD & PROJECTS LOGIC
// ==========================================

async function fetchDashboardData() {
  const token = localStorage.getItem('adminToken');
  if (!token) return;

  try {
    // 1. Fetch Stats
    const statsRes = await fetch(`${API_URL}/dashboard/stats`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (statsRes.ok) {
      const stats = await statsRes.json();
      statProjects.innerText = stats.totalProjects;
      statMessages.innerText = stats.totalMessages;
    }

    // 2. Fetch Projects
    const projRes = await fetch(`${API_URL}/projects`);
    if (projRes.ok) {
      const projects = await projRes.json();
      renderProjects(projects);
    }
  } catch (err) {
    console.error('Error fetching dashboard data:', err);
  }
}

function renderProjects(projects) {
  tableBody.innerHTML = '';
  
  if (projects.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding: 3rem; color: var(--muted);">No projects found. Add one above!</td></tr>`;
    return;
  }

  projects.forEach(p => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><img src="${p.thumbnailUrl}" class="proj-img-preview" alt="preview" /></td>
      <td>${p.videoUrl ? `<a href="${p.videoUrl}" target="_blank" style="color:var(--a1)">View Video</a>` : '-'}</td>
      <td style="color:var(--text); font-weight:500;">${p.title}</td>
      <td>${p.category}</td>
      <td>
        <button class="action-btn edit" onclick="editProject('${p._id}')">Edit</button>
        <button class="action-btn delete" onclick="deleteProject('${p._id}')">Delete</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

// ==========================================
// MODAL & CRUD LOGIC
// ==========================================

openModalBtn.addEventListener('click', () => {
  currentEditId = null;
  modalTitle.innerText = 'Add New Project';
  projectForm.reset();
  modal.classList.add('active');
});

closeModalBtn.addEventListener('click', () => {
  modal.classList.remove('active');
});

// Create or Update Project
projectForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const token = localStorage.getItem('adminToken');
  
  const title = document.getElementById('p-title').value;
  const desc = document.getElementById('p-desc').value;
  const category = document.getElementById('p-category').value;
  const tech = document.getElementById('p-tech').value;
  const thumbnailFile = document.getElementById('p-thumbnail').files[0];
  const videoFile = document.getElementById('p-video').files[0];

  // We MUST use FormData to send files to the backend
  const formData = new FormData();
  formData.append('title', title);
  formData.append('description', desc);
  formData.append('category', category);
  formData.append('techStack', tech);
  
  if (thumbnailFile) {
    formData.append('thumbnail', thumbnailFile);
  }
  if (videoFile) {
    formData.append('video', videoFile);
  }

  const saveBtn = document.getElementById('save-btn');
  const originalText = saveBtn.innerText;
  saveBtn.innerText = 'UPLOADING...';
  saveBtn.disabled = true;

  try {
    let url = `${API_URL}/projects`;
    let method = 'POST';

    if (currentEditId) {
      url = `${API_URL}/projects/${currentEditId}`;
      method = 'PUT';
    }

    const res = await fetch(url, {
      method,
      headers: { Authorization: `Bearer ${token}` },
      body: formData // No Content-Type header; fetch sets it automatically with boundary for FormData
    });

    if (res.ok) {
      modal.classList.remove('active');
      fetchDashboardData();
    } else {
      const data = await res.json();
      alert('Error saving project: ' + (data.message || JSON.stringify(data.errors)));
    }
  } catch (error) {
    console.error(error);
    alert('Network error. Make sure backend is running.');
  } finally {
    saveBtn.innerText = originalText;
    saveBtn.disabled = false;
  }
});

// Edit Project (triggered by inline button)
window.editProject = async (id) => {
  const token = localStorage.getItem('adminToken');
  try {
    // We could fetch the single project, but we already have the list.
    // Let's just fetch from the API to be safe and ensure fresh data
    const res = await fetch(`${API_URL}/projects`);
    const projects = await res.json();
    const proj = projects.find(p => p._id === id);

    if (proj) {
      currentEditId = id;
      modalTitle.innerText = 'Edit Project';
      
      document.getElementById('p-title').value = proj.title;
      document.getElementById('p-desc').value = proj.description;
      document.getElementById('p-category').value = proj.category;
      document.getElementById('p-tech').value = proj.techStack.join(', ');
      
      modal.classList.add('active');
    }
  } catch (err) {
    console.error(err);
  }
};

// Delete Project
window.deleteProject = async (id) => {
  if (!confirm('Are you sure you want to delete this project?')) return;
  
  const token = localStorage.getItem('adminToken');
  try {
    const res = await fetch(`${API_URL}/projects/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });

    if (res.ok) {
      fetchDashboardData();
    } else {
      alert('Failed to delete project.');
    }
  } catch (err) {
    console.error(err);
  }
};
