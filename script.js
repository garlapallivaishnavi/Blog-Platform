const STORAGE_KEY = "blogspace_posts";
const USER_KEY = "blogspace_user";
const THEME_KEY = "blogspace_theme";

let posts = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let currentUser = localStorage.getItem(USER_KEY) || "Guest";
let editingPostId = null;
let authMode = "login";

const postForm = document.getElementById("postForm");
const postTitle = document.getElementById("postTitle");
const postAuthor = document.getElementById("postAuthor");
const postCategory = document.getElementById("postCategory");
const postContent = document.getElementById("postContent");
const savePostButton = document.getElementById("savePostButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const editorTitle = document.getElementById("editorTitle");
const blogList = document.getElementById("blogList");
const featuredPosts = document.getElementById("featuredPosts");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const authorFilter = document.getElementById("authorFilter");
const authForm = document.getElementById("authForm");
const usernameInput = document.getElementById("usernameInput");
const passwordInput = document.getElementById("passwordInput");
const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");
const authButton = document.getElementById("authButton");
const currentUserText = document.getElementById("currentUser");
const themeToggle = document.getElementById("themeToggle");

function savePosts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

function createId() {
  return Date.now().toString();
}

function formatDate(dateText) {
  return new Date(dateText).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function updateCurrentUser() {
  currentUserText.textContent = `Posting as ${currentUser}`;
  postAuthor.value = currentUser === "Guest" ? "" : currentUser;
}

function setAuthMode(mode) {
  authMode = mode;
  loginTab.classList.toggle("active", mode === "login");
  registerTab.classList.toggle("active", mode === "register");
  authButton.textContent = mode === "login" ? "Login" : "Create Account";
}

function handleAuth(event) {
  event.preventDefault();

  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();

  if (username.length < 3 || password.length < 4) {
    alert("Please enter a username with 3+ characters and a password with 4+ characters.");
    return;
  }

  currentUser = username;
  localStorage.setItem(USER_KEY, currentUser);
  authForm.reset();
  updateCurrentUser();
  alert(authMode === "login" ? "Logged in successfully!" : "Account created successfully!");
}

function addOrUpdatePost(event) {
  event.preventDefault();

  const title = postTitle.value.trim();
  const author = postAuthor.value.trim();
  const category = postCategory.value;
  const content = postContent.value.trim();

  if (!title || !author || !category || !content) {
    alert("Please fill in every post field.");
    return;
  }

  if (editingPostId) {
    posts = posts.map((post) => {
      if (post.id === editingPostId) {
        return {
          ...post,
          title,
          author,
          category,
          content,
          updatedAt: new Date().toISOString(),
        };
      }

      return post;
    });
  } else {
    posts.unshift({
      id: createId(),
      title,
      author,
      category,
      content,
      date: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      likes: 0,
      comments: [],
    });
  }

  savePosts();
  resetEditor();
  renderApp();
}

function resetEditor() {
  editingPostId = null;
  postForm.reset();
  updateCurrentUser();
  editorTitle.textContent = "Create a new post";
  savePostButton.textContent = "Publish Post";
}

function editPost(postId) {
  const post = posts.find((item) => item.id === postId);
  if (!post) return;

  editingPostId = post.id;
  postTitle.value = post.title;
  postAuthor.value = post.author;
  postCategory.value = post.category;
  postContent.value = post.content;
  editorTitle.textContent = "Edit post";
  savePostButton.textContent = "Save Changes";
  document.getElementById("editor").scrollIntoView({ behavior: "smooth" });
}

function deletePost(postId) {
  if (!confirm("Delete this post?")) return;

  posts = posts.filter((post) => post.id !== postId);
  savePosts();
  renderApp();
}

function likePost(postId) {
  posts = posts.map((post) => {
    if (post.id === postId) {
      return { ...post, likes: post.likes + 1 };
    }

    return post;
  });

  savePosts();
  renderApp();
}

function addComment(event, postId) {
  event.preventDefault();

  const input = event.target.querySelector("input");
  const text = input.value.trim();
  if (!text) return;

  posts = posts.map((post) => {
    if (post.id === postId) {
      const newComment = {
        id: createId(),
        author: currentUser,
        text,
        date: new Date().toISOString(),
      };

      return { ...post, comments: [...post.comments, newComment] };
    }

    return post;
  });

  savePosts();
  renderApp();
}

function deleteComment(postId, commentId) {
  posts = posts.map((post) => {
    if (post.id === postId) {
      return {
        ...post,
        comments: post.comments.filter((comment) => comment.id !== commentId),
      };
    }

    return post;
  });

  savePosts();
  renderApp();
}

function getFilteredPosts() {
  const searchTerm = searchInput.value.toLowerCase();
  const selectedCategory = categoryFilter.value;
  const selectedAuthor = authorFilter.value;

  return posts.filter((post) => {
    const matchesTitle = post.title.toLowerCase().includes(searchTerm);
    const matchesCategory = selectedCategory === "All" || post.category === selectedCategory;
    const matchesAuthor = selectedAuthor === "All" || post.author === selectedAuthor;
    return matchesTitle && matchesCategory && matchesAuthor;
  });
}

function renderFilters() {
  const categories = ["All", ...new Set(posts.map((post) => post.category))];
  const authors = ["All", ...new Set(posts.map((post) => post.author))];

  const selectedCategory = categoryFilter.value || "All";
  const selectedAuthor = authorFilter.value || "All";

  categoryFilter.innerHTML = categories
    .map((category) => `<option value="${category}">${category}</option>`)
    .join("");

  authorFilter.innerHTML = authors
    .map((author) => `<option value="${author}">${author}</option>`)
    .join("");

  categoryFilter.value = categories.includes(selectedCategory) ? selectedCategory : "All";
  authorFilter.value = authors.includes(selectedAuthor) ? selectedAuthor : "All";
}

function renderPostCard(post) {
  const template = document.getElementById("postTemplate");
  const card = template.content.cloneNode(true);

  card.querySelector(".category").textContent = post.category;
  card.querySelector(".like-btn").textContent = `Like (${post.likes})`;
  card.querySelector("h3").textContent = post.title;
  card.querySelector(".post-meta").textContent = `By ${post.author} - ${formatDate(post.date)}`;
  card.querySelector(".post-preview").textContent = post.content;

  card.querySelector(".like-btn").addEventListener("click", () => likePost(post.id));
  card.querySelector(".edit-btn").addEventListener("click", () => editPost(post.id));
  card.querySelector(".delete-btn").addEventListener("click", () => deletePost(post.id));
  card.querySelector(".comment-form").addEventListener("submit", (event) => {
    addComment(event, post.id);
  });

  const commentList = card.querySelector(".comment-list");
  if (post.comments.length === 0) {
    commentList.innerHTML = `<p class="empty-comment">No comments yet.</p>`;
  } else {
    post.comments.forEach((comment) => {
      const commentItem = document.createElement("div");
      commentItem.className = "comment";

      const commentText = document.createElement("div");
      const text = document.createElement("p");
      text.textContent = comment.text;

      const meta = document.createElement("small");
      meta.textContent = `${comment.author} - ${formatDate(comment.date)}`;

      commentText.appendChild(text);
      commentText.appendChild(meta);

      const deleteButton = document.createElement("button");
      deleteButton.className = "danger-btn small";
      deleteButton.textContent = "Delete";
      deleteButton.addEventListener("click", () => deleteComment(post.id, comment.id));

      commentItem.appendChild(commentText);
      commentItem.appendChild(deleteButton);
      commentList.appendChild(commentItem);
    });
  }

  return card;
}

function renderPosts() {
  const filteredPosts = getFilteredPosts();
  blogList.innerHTML = "";

  if (filteredPosts.length === 0) {
    blogList.innerHTML = `<p class="empty-state">No posts match your search or filters.</p>`;
    return;
  }

  filteredPosts.forEach((post) => {
    blogList.appendChild(renderPostCard(post));
  });
}

function renderFeaturedPosts() {
  const featured = [...posts].sort((first, second) => second.likes - first.likes).slice(0, 3);
  featuredPosts.innerHTML = "";

  if (featured.length === 0) {
    featuredPosts.innerHTML = `<p class="empty-state">Your most liked posts will appear here.</p>`;
    return;
  }

  featured.forEach((post) => {
    const article = document.createElement("article");
    article.className = "featured-card";
    const category = document.createElement("span");
    const title = document.createElement("h3");
    const meta = document.createElement("p");
    const preview = document.createElement("p");
    const button = document.createElement("button");

    category.className = "category";
    category.textContent = post.category;

    title.textContent = post.title;

    meta.className = "post-meta";
    meta.textContent = `By ${post.author} - ${formatDate(post.date)}`;

    preview.className = "post-preview";
    preview.textContent = `${post.content.slice(0, 130)}${post.content.length > 130 ? "..." : ""}`;

    button.className = "like-btn";
    button.type = "button";
    button.textContent = `Like (${post.likes})`;
    button.addEventListener("click", () => likePost(post.id));

    article.appendChild(category);
    article.appendChild(title);
    article.appendChild(meta);
    article.appendChild(preview);
    article.appendChild(button);
    featuredPosts.appendChild(article);
  });
}

function renderStats() {
  const totalComments = posts.reduce((total, post) => total + post.comments.length, 0);
  const totalLikes = posts.reduce((total, post) => total + post.likes, 0);

  document.getElementById("postCount").textContent = posts.length;
  document.getElementById("commentCount").textContent = totalComments;
  document.getElementById("likeCount").textContent = totalLikes;
}

function renderApp() {
  renderFilters();
  renderFeaturedPosts();
  renderPosts();
  renderStats();
}

function loadTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "Light Mode";
  }
}

function toggleTheme() {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  themeToggle.textContent = isDark ? "Light Mode" : "Dark Mode";
}

function addSamplePosts() {
  if (posts.length > 0) return;

  posts = [
    {
      id: createId() + "1",
      title: "Getting Started With Frontend Blogging",
      author: "Aarav",
      category: "Education",
      content:
        "This simple platform is a great way to practice DOM updates, forms, localStorage, and responsive design. Start by writing a post, then add comments and likes.",
      date: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      likes: 4,
      comments: [
        {
          id: createId() + "2",
          author: "Guest",
          text: "Very useful for beginners!",
          date: new Date().toISOString(),
        },
      ],
    },
    {
      id: createId() + "3",
      title: "Design Tips For Clean Blog Cards",
      author: "Mira",
      category: "Design",
      content:
        "Use readable spacing, clear headings, soft shadows, and consistent colors. A good blog card should make the title, author, date, and category easy to scan.",
      date: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      likes: 7,
      comments: [],
    },
  ];

  savePosts();
}

loginTab.addEventListener("click", () => setAuthMode("login"));
registerTab.addEventListener("click", () => setAuthMode("register"));
authForm.addEventListener("submit", handleAuth);
postForm.addEventListener("submit", addOrUpdatePost);
cancelEditButton.addEventListener("click", resetEditor);
searchInput.addEventListener("input", renderPosts);
categoryFilter.addEventListener("change", renderPosts);
authorFilter.addEventListener("change", renderPosts);
themeToggle.addEventListener("click", toggleTheme);

loadTheme();
addSamplePosts();
updateCurrentUser();
renderApp();
