


// LOGIN
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const loginBtn = loginForm.querySelector('button[type="submit"]');

const API_URL = "/api";

function showError(msg) {   
  loginError.textContent = msg;
  loginError.hidden = false;
}

function clearError() {
  loginError.textContent = '';
  loginError.hidden = true;
}

loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError();

    const username = loginForm.elements.username.value.trim();
    const password = loginForm.elements.password.value;

    if (!username || !password) {
        return showError('Please fill in all Fields.');
    }

    loginBtn.disabled = true;
    loginBtn.textContent = 'LOGGING IN...';

    try{
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({username, password})
        });

        const data = await response.json();

        if (response.ok) {
            window.location.href = '/app';
        } else{
            showError(data.error || 'Login failed.');
        }
    } catch (error){
        showError('Could not reach the server. Try again.');
    } finally {
        loginBtn.disabled = false;
        loginBtn.textContent = 'LOGIN'
    }
})

// ---------- Register ----------
const registerForm = document.getElementById('registerForm');
const registerError = document.getElementById('registerError');
const registerBtn = registerForm.querySelector('button[type="submit"]');
const authTitle = document.getElementById('authTitle');

function showRegisterError(msg) {
  registerError.textContent = msg;
  registerError.hidden = false;
}

function clearRegisterError() {
  registerError.textContent = '';
  registerError.hidden = true;
}

// Toggle between the two forms
function showForm(which) {
  const isRegister = which === 'register';
  loginForm.hidden = isRegister;
  registerForm.hidden = !isRegister;
  authTitle.textContent = isRegister ? 'Create an account' : 'Welcome to Trace!';
  clearError();
  clearRegisterError();
}

document.getElementById('showRegister').addEventListener('click', (e) => {
  e.preventDefault();
  showForm('register');
});

document.getElementById('showLogin').addEventListener('click', (e) => {
  e.preventDefault();
  showForm('login');
});

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearRegisterError();

  const username = registerForm.elements.username.value.trim();
  const password = registerForm.elements.password.value;
  const confirm = registerForm.elements.confirm.value;

  if (!username || !password || !confirm) {
    return showRegisterError('Please fill in all fields.');
  }
  if (password.length < 6) {
    return showRegisterError('Password must be at least 8 characters.');
  }
  if (password !== confirm) {
    return showRegisterError('Passwords do not match.');
  }

  registerBtn.disabled = true;
  registerBtn.textContent = 'CREATING...';

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();

    if (response.ok) {
      // the server already set the login cookie, so go straight to the app
      window.location.href = '/app';
    } else {
      showRegisterError(data.error || 'Registration failed.');
    }
  } catch (error) {
    showRegisterError('Could not reach the server. Try again.');
  } finally {
    registerBtn.disabled = false;
    registerBtn.textContent = 'REGISTER';
  }
});

// Back button can restore this page from cache without hitting the server
window.addEventListener('pageshow', async (e) => {
  if (!e.persisted) return;
  try {
    const res = await fetch('/api/auth/me');
    if (res.ok) window.location.replace('/app');
  } catch {}
});