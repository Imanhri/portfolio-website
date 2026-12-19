const menuSwitch = document.querySelector(".menu-switch");
const nav = document.querySelector("#navigation");

function setMenu(open) {
  menuSwitch.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("is-open", open);
  if (open) nav.querySelector("a").focus();
}

menuSwitch.addEventListener("click", () => {
  setMenu(!nav.classList.contains("is-open"));
});
document.addEventListener("click", (event) => {
  if (!menuSwitch.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("is-open")) {
    setMenu(false);
    menuSwitch.focus();
  }
});
document.addEventListener("focusin", (event) => {
  if (!nav.contains(event.target) && !menuSwitch.contains(event.target)) setMenu(false);
});

const gallery = document.querySelector(".project-gallery");
const viewButtons = document.querySelectorAll("[data-view]");
for (const button of viewButtons) {
  button.addEventListener("click", () => {
    gallery.dataset.layout = button.dataset.view;
    for (const option of viewButtons) {
      option.setAttribute("aria-pressed", String(option === button));
    }
  });
}

const detail = document.querySelector(".detail");
const projects = [...gallery.querySelectorAll(".project")];
document.querySelector("#projects-title sup").textContent = `(${String(projects.length).padStart(2, "0")})`;
let currentProject;

function showProject(index) {
  currentProject = index;
  const project = projects[index];
  const image = project.querySelector("img").cloneNode();
  image.loading = "eager";
  const media = detail.querySelector(".detail-image");
  media.replaceChildren(image);
  detail.querySelector(".category").textContent = project.querySelector(".caption p").textContent;
  detail.querySelector("h2").textContent = project.querySelector("h3").textContent;
  detail.querySelector(".description").textContent = project.querySelector(".description").textContent;
  detail.querySelector(".pill").href = project.href;
  const demo = detail.querySelector(".demo");
  demo.hidden = !project.dataset.demo;
  if (project.dataset.demo) demo.href = project.dataset.demo;
  else demo.removeAttribute("href");
  if (!detail.open) detail.showModal();
  detail.scrollTop = 0;
}

projects.forEach((project, index) => {
  project.setAttribute("aria-haspopup", "dialog");
  project.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showProject(index);
  });
});
detail.querySelector(".next").addEventListener("click", () => {
  showProject((currentProject + 1) % projects.length);
});
detail.querySelector(".close").addEventListener("click", () => detail.close());
detail.addEventListener("click", (event) => {
  if (event.target === detail) detail.close();
});

const copyButton = document.querySelector(".copy");
const copyStatus = document.querySelector(".email-row [role=status]");
let statusTimer;
copyButton.addEventListener("click", async () => {
  const email = document.querySelector(".email-row a").textContent.trim();
  try {
    await navigator.clipboard.writeText(email);
    copyStatus.textContent = "Copied!";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector(".email-row a"));
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    copyStatus.textContent = "Email selected";
  }
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { copyStatus.textContent = ""; }, 2200);
});
