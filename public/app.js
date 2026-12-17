const authForm = document.querySelector("#auth-form");
const authPanel = document.querySelector("#auth-panel");
const workspace = document.querySelector("#workspace");
const notice = document.querySelector("#notice");
const toggleMode = document.querySelector("#toggle-mode");
const usernameField = document.querySelector("#username-field");
const formTitle = document.querySelector("#form-title");
const formSubtitle = document.querySelector("#form-subtitle");
const submitLabel = document.querySelector("#submit-label");
const formModeLabel = document.querySelector("#form-mode-label");
const userList = document.querySelector("#user-list");
const userCount = document.querySelector("#user-count");
const workspaceTitle = document.querySelector("#workspace-title");
let registerMode = false;

function setNotice(message = "", type = "") {
  notice.textContent = message;
  notice.className = `notice ${type}`;
}

function setMode(nextRegisterMode) {
  registerMode = nextRegisterMode;
  usernameField.hidden = !registerMode;
  usernameField.querySelector("input").required = registerMode;
  formTitle.textContent = registerMode ? "Create your account." : "Sign in to continue.";
  formSubtitle.textContent = registerMode ? "A few details, then your workspace is ready." : "Use your email and password to open the workspace.";
  submitLabel.textContent = registerMode ? "Create account" : "Open workspace";
  formModeLabel.textContent = registerMode ? "NEW ACCOUNT" : "ACCOUNT ACCESS";
  toggleMode.innerHTML = registerMode ? "Already have an account? <strong>Sign in</strong>" : "Need an account? <strong>Create one</strong>";
  setNotice();
}

toggleMode.addEventListener("click", () => setMode(!registerMode));

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setNotice("Working…");
  const body = Object.fromEntries(new FormData(authForm));
  const endpoint = registerMode ? "/api/register" : "/api/login";
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "Something went wrong.");
    if (registerMode) {
      setMode(false);
      document.querySelector("#email").value = body.email;
      setNotice("Account created. Sign in to open your workspace.", "success");
      return;
    }
    showWorkspace(data.user);
  } catch (error) {
    setNotice(error.message, "error");
  }
});

async function showWorkspace(user) {
  authPanel.hidden = true;
  workspace.hidden = false;
  workspaceTitle.textContent = `${user.username}, your session is active.`;
  await loadUsers();
}

async function loadUsers() {
  try {
    const response = await fetch("/api/users", { credentials: "include" });
    if (!response.ok) throw new Error("Your session has expired.");
    const users = await response.json();
    userCount.textContent = `${users.length} USER${users.length === 1 ? "" : "S"}`;
    userList.innerHTML = users.map((user) => `
      <article class="user-row">
        <div class="avatar">${escapeHtml(user.username.slice(0, 1).toUpperCase())}</div>
        <div class="user-details"><strong>${escapeHtml(user.username)}</strong><span>${escapeHtml(user.email)}</span></div>
        <span class="mono user-id">ID ${user.id}</span>
        <button class="delete-button" data-id="${user.id}" type="button" aria-label="Delete ${escapeHtml(user.username)}">Delete</button>
      </article>
    `).join("") || '<div class="empty-state">No users yet. Create another account to see it here.</div>';
  } catch (error) {
    workspaceTitle.textContent = error.message;
    await logout();
  }
}

userList.addEventListener("click", async (event) => {
  const button = event.target.closest(".delete-button");
  if (!button) return;
  if (!window.confirm("Delete this user? This cannot be undone.")) return;
  button.disabled = true;
  const response = await fetch(`/api/delete/${button.dataset.id}`, { method: "DELETE", credentials: "include" });
  if (response.ok) await loadUsers();
  else button.disabled = false;
});

document.querySelector("#logout").addEventListener("click", logout);

async function logout() {
  await fetch("/api/logout", { method: "POST", credentials: "include" });
  workspace.hidden = true;
  authPanel.hidden = false;
  authForm.reset();
  setMode(false);
  setNotice("Signed out safely.", "success");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char]);
}

fetch("/api/me", { credentials: "include" }).then(async (response) => {
  if (response.ok) showWorkspace(await response.json());
});
