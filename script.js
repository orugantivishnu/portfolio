console.log("script.js loaded");

// Project data: add a new object here and a new card appears
const projects = [
  {
    title: "Personal portfolio",
    description: "My portfolio, now responsive with a mobile menu and JavaScript-built cards.",
    tags: ["HTML/CSS", "JavaScript"],
    link: "https://orugantivishnu.github.io/portfolio/",
    linkText: "View project"
  },
  {
    title: "Recipe page",
    description: "A cookbook-style page for Pesarattu, built with HTML and CSS.",
    tags: ["HTML/CSS"],
    link: "https://github.com/orugantivishnu/recipe-page",
    linkText: "View repo"
  },
  {
    title: "Landing page",
    description: "A bold one-page landing site for an imaginary study planner.",
    tags: ["HTML/CSS"],
    link: "https://github.com/orugantivishnu/landing-page",
    linkText: "View repo"
  },
  {
    title: "To-do app",
    description: "Add, complete and delete tasks. Saved in the browser with localStorage.",
    tags: ["JavaScript"],
    link: "https://github.com/orugantivishnu/todo-app",
    linkText: "View repo"
  },
  {
    title: "CSS practice",
    description: "Box model, flexbox, grid and transitions on one graph-paper page.",
    tags: ["HTML/CSS"],
    link: "https://github.com/orugantivishnu/css-practice",
    linkText: "View repo"
  }
];

const container = document.querySelector("#project-list");
const filterButtons = document.querySelectorAll(".filter");

function renderProjects(tag = "All") {
  const list = tag === "All" ? projects : projects.filter((p) => p.tags.includes(tag));
  container.innerHTML = list
    .map(
      (p) => `
    <article class="card">
      <h3>${p.title}</h3>
      <p>${p.description}</p>
      <a href="${p.link}">${p.linkText}</a>
    </article>`
    )
    .join("");
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-pressed", "false");
    });
    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");
    renderProjects(button.dataset.filter);
  });
});

// Mobile menu
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("#site-nav");

function setMenu(isOpen) {
  nav.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
}

menuToggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));

renderProjects();

// ---------- Dark mode (remembered with localStorage) ----------
const themeToggle = document.querySelector("#theme-toggle");

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  themeToggle.textContent = isDark ? "Light mode" : "Dark mode";
  themeToggle.setAttribute("aria-pressed", String(isDark));
}

function getSavedTheme() {
  try {
    return localStorage.getItem("theme") || "light";
  } catch (error) {
    return "light";
  }
}

themeToggle.addEventListener("click", () => {
  const next = document.body.classList.contains("dark") ? "light" : "dark";
  applyTheme(next);
  try {
    localStorage.setItem("theme", next);
  } catch (error) {
    console.warn("Could not save theme", error);
  }
});

applyTheme(getSavedTheme());

// ---------- Live GitHub repos ----------
const REPOS_URL = "https://api.github.com/users/orugantivishnu/repos?per_page=100";
const repoList = document.querySelector("#repo-list");
const repoStatus = document.querySelector("#repo-status");
const repoTools = document.querySelector("#repo-tools");
const languageFilter = document.querySelector("#language-filter");
let allRepos = [];

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function renderRepos(language = "All") {
  const list = language === "All" ? allRepos : allRepos.filter((r) => r.language === language);
  repoList.innerHTML = list
    .map(
      (r) => `
    <article class="card">
      <h3>${escapeHtml(r.name)}</h3>
      <p>${escapeHtml(r.description || "No description yet")}</p>
      <p class="repo-meta">${escapeHtml(r.language || "No language")} &middot; &#9733; ${r.stargazers_count}</p>
      <a href="${escapeHtml(r.html_url)}">View repo</a>
    </article>`
    )
    .join("");
}

function buildLanguageOptions() {
  const languages = [...new Set(allRepos.map((r) => r.language).filter(Boolean))].sort();
  languageFilter.innerHTML =
    '<option value="All">All languages</option>' +
    languages.map((l) => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`).join("");
}

async function loadRepos() {
  try {
    const response = await fetch(REPOS_URL);
    if (!response.ok) {
      throw new Error("GitHub responded with status " + response.status);
    }
    const data = await response.json();
    allRepos = data.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
    if (allRepos.length === 0) {
      repoStatus.textContent = "No public repositories yet.";
      return;
    }
    repoStatus.remove();
    buildLanguageOptions();
    repoTools.hidden = false;
    renderRepos();
  } catch (error) {
    console.warn("Could not load repos:", error);
    repoStatus.textContent = "Sorry, I couldn't load my repositories right now. Please try again later.";
  }
}

languageFilter.addEventListener("change", () => renderRepos(languageFilter.value));

loadRepos();

// ---------- Contact form validation ----------
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");

const validators = {
  name: (value) => (value.trim() ? "" : "Please enter your name."),
  email: (value) => {
    if (!value.trim()) return "Please enter your email address.";
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? "" : "Please enter a valid email, like name@example.com.";
  },
  message: (value) => {
    const length = value.trim().length;
    if (length === 0) return "Please write a message.";
    return length >= 20 ? "" : "Your message is too short. Please write at least 20 characters (now " + length + ").";
  }
};

function checkField(field) {
  const error = validators[field.name](field.value);
  document.querySelector("#" + field.id + "-error").textContent = error;
  field.setAttribute("aria-invalid", error ? "true" : "false");
  return error === "";
}

const fields = [...contactForm.querySelectorAll("input, textarea")];

// Re-check a field after the visitor leaves it, so errors appear early and clear when fixed
fields.forEach((field) => {
  field.addEventListener("blur", () => checkField(field));
  field.addEventListener("input", () => {
    if (field.getAttribute("aria-invalid") === "true") checkField(field);
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formStatus.textContent = "";
  formStatus.classList.remove("success");

  const results = fields.map((field) => ({ field, valid: checkField(field) }));
  const firstInvalid = results.find((r) => !r.valid);

  if (firstInvalid) {
    formStatus.textContent = "Please fix the errors above and try again.";
    firstInvalid.field.focus();
    return;
  }

  const name = contactForm.elements.name.value.trim();
  contactForm.reset();
  fields.forEach((field) => field.removeAttribute("aria-invalid"));
  formStatus.classList.add("success");
  formStatus.textContent =
    "Thanks, " + name + "! Your message looks good. This demo form does not send emails yet, so please write to orugantivishnu57@gmail.com.";
});
