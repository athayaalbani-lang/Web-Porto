const filters = document.querySelector(".filters");
const projects = Array.from(document.querySelectorAll("[data-project]"));
const preview = document.querySelector(".project-preview");
const previewImage = preview.querySelector(".preview-image");
const previewContent = preview.querySelector(".preview-content");
const previewTitle = preview.querySelector(".preview-title");
const previewLabel = preview.querySelector(".preview-label");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let previewAnimations = [];

function showPreview(project) {
  if (!project || preview.dataset.active === project.dataset.project) return;
  preview.dataset.active = project.dataset.project;
  previewImage.src = project.querySelector(".project-thumb").src;
  previewTitle.textContent = project.querySelector(".project-name").textContent;
  previewLabel.textContent = project.dataset.preview;
  previewAnimations.forEach((animation) => animation.cancel());

  if (!reducedMotion.matches) {
    const timing = { duration: 340, easing: "cubic-bezier(.2,.75,.26,1)" };
    previewAnimations = [
      previewImage.animate([{ opacity: .35, scale: 1.045 }, { opacity: 1, scale: 1 }], timing),
      previewContent.animate([{ opacity: 0, translate: "0 10px" }, { opacity: 1, translate: "0 0" }], timing),
    ];
  }
}

filters.hidden = false;
filters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;

  for (const control of filters.querySelectorAll("button")) {
    control.setAttribute("aria-pressed", String(control === button));
  }

  const filter = button.dataset.filter;
  const visible = projects.filter((project) => {
    project.hidden = filter !== "all" && project.dataset.category !== filter;
    if (project.hidden) project.open = false;
    return !project.hidden;
  });

  const selection = visible.find((project) => project.dataset.project === preview.dataset.active);
  showPreview(selection ?? visible[0]);
  document.querySelector("#filter-result").textContent =
    `${visible.length} ${visible.length === 1 ? "project" : "projects"} shown`;
});

for (const project of projects) {
  const summary = project.querySelector("summary");
  summary.addEventListener("pointerenter", () => showPreview(project));
  summary.addEventListener("focus", () => showPreview(project));
  project.addEventListener("toggle", () => {
    if (project.open) showPreview(project);
  });
}

const storySelectors = new Map();
for (const group of document.querySelectorAll("[data-stories]")) {
  const controls = group.querySelector("[data-story-tabs]");
  const tabs = Array.from(controls.querySelectorAll("button[aria-controls]"));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
  const vertical = controls.dataset.orientation === "vertical";
  let current = -1;
  let transitions = [];

  function selectStory(index, { focus = false, animate = true } = {}) {
    if (focus) tabs[index].focus();
    if (current === index) return;
    current = index;
    transitions.forEach((transition) => transition.cancel());
    transitions = [];

    for (const [position, tab] of tabs.entries()) {
      const selected = position === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[position].hidden = !selected;
    }

    if (!animate || reducedMotion.matches) return;
    const panel = panels[index];
    const easing = "cubic-bezier(.2,.75,.26,1)";
    transitions.push(panel.animate(
      [{ opacity: .25, translate: "0 10px" }, { opacity: 1, translate: "0 0" }],
      { duration: 380, easing }
    ));
    const photo = panel.querySelector(".about-image img");
    if (photo) {
      transitions.push(photo.animate([{ scale: 1.06 }, { scale: 1 }], { duration: 570, easing }));
    }
  }

  controls.setAttribute("role", "tablist");
  if (vertical) controls.setAttribute("aria-orientation", "vertical");
  for (const [index, tab] of tabs.entries()) {
    const panel = panels[index];
    tab.setAttribute("role", "tab");
    panel.setAttribute("role", "tabpanel");
    panel.tabIndex = 0;
    storySelectors.set(panel.id, () => selectStory(index));
    tab.addEventListener("click", () => selectStory(index));
  }

  controls.addEventListener("keydown", (event) => {
    if (!tabs.includes(event.target)) return;
    const previous = vertical ? "ArrowUp" : "ArrowLeft";
    const next = vertical ? "ArrowDown" : "ArrowRight";
    const move = { [previous]: (current + tabs.length - 1) % tabs.length, [next]: (current + 1) % tabs.length, Home: 0, End: tabs.length - 1 };
    if (!Object.hasOwn(move, event.key)) return;
    event.preventDefault();
    selectStory(move[event.key], { focus: true });
  });

  selectStory(0, { animate: false });
  controls.hidden = false;
}

for (const link of document.querySelectorAll("[data-open-story]")) {
  link.addEventListener("click", () => storySelectors.get(link.dataset.openStory)?.());
}

const navigation = Array.from(document.querySelectorAll(".nav nav a, .nav-contact"), (link) => ({
  link,
  section: document.querySelector(link.hash),
}));
const progress = document.querySelector(".scroll-progress");
let framePending = false;

function updateScroll() {
  framePending = false;
  const range = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${range > 0 ? Math.min(1, Math.max(0, scrollY / range)) : 0})`;

  const headerBottom = document.querySelector(".header").getBoundingClientRect().bottom + 32;
  const active = range > 0 && scrollY >= range - 12
    ? navigation.at(-1)
    : navigation.findLast(({ section }) => section.getBoundingClientRect().top <= headerBottom);
  for (const item of navigation) {
    if (item === active) item.link.setAttribute("aria-current", "location");
    else item.link.removeAttribute("aria-current");
  }
}

function queueScrollUpdate() {
  if (framePending) return;
  framePending = true;
  requestAnimationFrame(updateScroll);
}

addEventListener("scroll", queueScrollUpdate, { passive: true });
addEventListener("resize", queueScrollUpdate);
addEventListener("load", queueScrollUpdate, { once: true });
queueScrollUpdate();

const homeLink = document.querySelector(".brand");
for (const link of document.querySelectorAll('a[href="#top"]')) {
  link.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== "#top") history.pushState(null, "", "#top");
    homeLink.focus({ preventScroll: true });
    scrollTo({ top: 0, behavior: reducedMotion.matches ? "instant" : "smooth" });
  });
}

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.add("is-visible");
      observer.unobserve(target);
    }
  }, { threshold: .08 });
  for (const element of document.querySelectorAll("[data-reveal]")) observer.observe(element);
  document.documentElement.classList.add("motion-reveal");
}

const portrait = document.querySelector(".hero-portrait");
const canTilt = matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
portrait.addEventListener("pointermove", (event) => {
  if (!canTilt.matches || event.pointerType === "touch") return;
  const bounds = portrait.getBoundingClientRect();
  portrait.classList.add("is-lit");
  portrait.style.setProperty("--light-x", `${event.clientX - bounds.left}px`);
  portrait.style.setProperty("--light-y", `${event.clientY - bounds.top}px`);
  portrait.style.setProperty("--portrait-x", `${((event.clientX - bounds.left) / bounds.width - .5) * -16}px`);
  portrait.style.setProperty("--portrait-y", `${((event.clientY - bounds.top) / bounds.height - .5) * -16}px`);
});
portrait.addEventListener("pointerleave", () => {
  portrait.classList.remove("is-lit");
  portrait.style.removeProperty("--portrait-x");
  portrait.style.removeProperty("--portrait-y");
});
