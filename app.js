let posts = JSON.parse(localStorage.getItem("posts")) || [];
let currentUser = JSON.parse(localStorage.getItem("sessionUser")) || null;

/* SHOW/HIDE SYSTEM */
function hideAll() {
    document.getElementById("landing-page").classList.add("hidden");
    document.getElementById("login-section").classList.add("hidden");
    document.getElementById("signup-section").classList.add("hidden");
    document.getElementById("dashboard").classList.add("hidden");
}

function showLanding() {
    hideAll();
    document.getElementById("landing-page").classList.remove("hidden");
}

function showLogin() {
    hideAll();
    document.getElementById("login-section").classList.remove("hidden");
}

function showSignup() {
    hideAll();
    document.getElementById("signup-section").classList.remove("hidden");
}

function showDashboard() {
    hideAll();
    document.getElementById("dashboard").classList.remove("hidden");
    document.getElementById("navbar").classList.remove("hidden");
    document.getElementById("post-btn").classList.remove("hidden");
    displayPosts();
}

/* SIGNUP */
document.getElementById("signup-form").addEventListener("submit", (e) => {
    e.preventDefault();

    const user = {
        name: document.getElementById("signup-name").value,
        email: document.getElementById("signup-email").value,
        password: document.getElementById("signup-password").value,
    };

    localStorage.setItem(user.email, JSON.stringify(user));
    alert("Account Created!");
    showLogin();
});

/* LOGIN */
document.getElementById("login-form").addEventListener("submit", (e) => {
    e.preventDefault();

    const email = document.getElementById("login-email").value;
    const pass = document.getElementById("login-password").value;

    const user = JSON.parse(localStorage.getItem(email));

    if (!user || user.password !== pass) {
        alert("Incorrect Email or Password!");
        return;
    }

    currentUser = user;
    localStorage.setItem("sessionUser", JSON.stringify(user));

    document.getElementById("welcome-text").innerText = "Welcome " + user.name;
    showDashboard();
});

/* LOGOUT */
function logout() {
    localStorage.removeItem("sessionUser");
    currentUser = null;
    document.getElementById("navbar").classList.add("hidden");
    document.getElementById("post-btn").classList.add("hidden");
    showLanding();
}

/* MODAL */
function openCreateModal() {
    document.getElementById("create-modal").classList.remove("hidden");
}

function closeCreateModal() {
    document.getElementById("create-modal").classList.add("hidden");
}

/* CREATE POST */
function createPost() {
    const text = document.getElementById("post-text").value;
    const img = document.getElementById("post-image-url").value;

    if (!text && !img) return alert("Write something!");

    posts.unshift({
        id: Date.now(),
        postedBy: currentUser.email,
        postedByName: currentUser.name,
        text,
        imgUrl: img,
        likes: [],
        time: new Date().toLocaleString(),
    });

    localStorage.setItem("posts", JSON.stringify(posts));

    document.getElementById("post-text").value = "";
    document.getElementById("post-image-url").value = "";

    closeCreateModal();
    displayPosts();
}

/* DISPLAY FEED */
function displayPosts(list = posts) {
    document.getElementById("feed").innerHTML = "";

    list.forEach((p) => {
        const isOwner = p.postedBy === currentUser.email;

        const card = document.createElement("div");
        card.className = "post";

        card.innerHTML = `
    <strong>👤 ${p.postedByName}</strong>
    <p>${p.text}</p>
    ${p.imgUrl ? `<img src="${p.imgUrl}">` : ""}
    <small>${p.time}</small>

    <div class="actions">
        <span class="like-btn" onclick="toggleLike(${p.id})">
        ${p.likes.includes(currentUser.email) ? "❤️" : "🤍"}  ${p.likes.length}
        </span>

        ${isOwner
                ? `
        <button onclick="editPost(${p.id})">Edit</button>
        <button onclick="deletePost(${p.id})">Delete</button>`
                : ""
            }
    </div>
    `;

        document.getElementById("feed").appendChild(card);
    });
}

/* LIKE SYSTEM */
function toggleLike(id) {
    const p = posts.find((x) => x.id === id);

    if (p.likes.includes(currentUser.email)) {
        p.likes = p.likes.filter((x) => x !== currentUser.email);
    } else {
        p.likes.push(currentUser.email);
    }

    localStorage.setItem("posts", JSON.stringify(posts));
    displayPosts();
}

/* DELETE POST */
function deletePost(id) {
    const p = posts.find((x) => x.id === id);
    if (p.postedBy !== currentUser.email) return;

    if (!confirm("Delete this post?")) return;

    posts = posts.filter((x) => x.id !== id);
    localStorage.setItem("posts", JSON.stringify(posts));
    displayPosts();
}

/* EDIT POST */
function editPost(id) {
    const p = posts.find((x) => x.id === id);
    if (p.postedBy !== currentUser.email) return;

    let newText = prompt("Edit your post:", p.text);
    if (!newText) return;

    p.text = newText;
    localStorage.setItem("posts", JSON.stringify(posts));
    displayPosts();
}

/* SEARCH */
function searchPosts() {
    const v = document.getElementById("search-bar").value.toLowerCase();
    const filtered = posts.filter(
        (p) =>
            p.text.toLowerCase().includes(v) ||
            p.postedByName.toLowerCase().includes(v)
    );
    displayPosts(filtered);
}

/* SORT */
function sortPosts() {
    const v = document.getElementById("sort-select").value;

    if (v === "latest") posts.sort((a, b) => b.id - a.id);
    else if (v === "oldest") posts.sort((a, b) => a.id - b.id);
    else posts.sort((a, b) => b.likes.length - a.likes.length);

    localStorage.setItem("posts", JSON.stringify(posts));
    displayPosts();
}

/* DARK MODE */
function toggleTheme() {
    document.body.classList.toggle("light-mode");
}