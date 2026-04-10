let folderStack = [];
const API = "http://localhost:5000";

let token = localStorage.getItem("token");
let currentFolder = null;

/* INIT */
if (token) {
    showApp();
} else {
    showAuth();
}

/* UI SWITCH */
function showAuth() {
    document.getElementById("authSection").style.display = "block";
    document.getElementById("appSection").style.display = "none";
}

function showApp() {
    document.getElementById("authSection").style.display = "none";
    document.getElementById("appSection").style.display = "block";
    loadFiles();
}

/* SIGNUP */
async function signup() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    await fetch(API + "/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: "User",
            email,
            password
        })
    });

    alert("Signup success, now login");
}

/* LOGIN */
async function login() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const res = await fetch(API + "/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (data.token) {
        localStorage.setItem("token", data.token);
        token = data.token;
        showApp();
    } else {
        alert("Login failed");
    }
}

/* LOGOUT */
function logout() {
    localStorage.removeItem("token");
    token = null;
    showAuth();
}

/* LOAD FILES */
async function loadFiles() {
    const res = await fetch(`${API}/files?parentId=${currentFolder}`, {
        headers: { Authorization: token }
    });

    const data = await res.json();

    const container = document.getElementById("files");
    container.innerHTML = "";

    data.forEach(item => {
        const div = document.createElement("div");
        div.className = "file";
        div.innerText = item.name;

        if (item.type === "folder") {
            div.onclick = () => {
                folderStack.push(currentFolder); // save previous
                currentFolder = item._id;
                loadFiles();
            };
        } else {
            div.onclick = () => window.open(item.path);
        }

        container.appendChild(div);
    });
}

/* UPLOAD */
async function uploadFile() {
    const file = document.getElementById("fileInput").files[0];

    const formData = new FormData();
    formData.append("file", file);
    formData.append("parentId", currentFolder);

    await fetch(API + "/files/upload", {
        method: "POST",
        headers: { Authorization: token },
        body: formData
    });

    loadFiles();
}

/* CREATE FOLDER */
async function createFolder() {
    const name = prompt("Folder name");

    await fetch(API + "/files/folder", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: token
        },
        body: JSON.stringify({ name, parentId: currentFolder })
    });

    loadFiles();
}

function goBack() {
  if (folderStack.length > 0) {
    currentFolder = folderStack.pop();
    loadFiles();
  }
}
