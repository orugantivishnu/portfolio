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
    title: "Recipe page (planned)",
    description: "A simple page with ingredients and cooking steps.",
    tags: ["HTML/CSS"],
    link: "#",
    linkText: "Coming soon"
  },
  {
    title: "Landing page (planned)",
    description: "A one-page introduction to a product.",
    tags: ["HTML/CSS"],
    link: "#",
    linkText: "Coming soon"
  },
  {
    title: "To-do list app (planned)",
    description: "A small app to add and remove tasks with JavaScript.",
    tags: ["JavaScript"],
    link: "#",
    linkText: "Coming soon"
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
