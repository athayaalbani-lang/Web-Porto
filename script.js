const projects = {
  "alethia-web": {
    title: "ALETHIA Web", category: "Web · Security awareness",
    description: "ALETHIA is a browser-based learning platform that helps people recognize phishing. Learners practice responding to interactive scenarios in Indonesian and English.",
    role: "I led Team PTIhhhh in building ALETHIA. Our team placed in the Top 30 at HackNusa 2026.",
    links: [["Open live demo", "https://alethia-cyber-learning.netlify.app/"], ["HackNusa post", "https://www.linkedin.com/feed/update/urn:li:activity:7534157987851059200/"]]
  },
  warva: {
    title: "WARVA", category: "Game · C++ and OpenGL",
    description: "WARVA is a single-player 3D management game about running a Javanese warung. Players stock ingredients, serve orders, hire staff, and manage parking. Weather and events change how each shift plays out.",
    role: "I implemented staff hiring, customer vehicles, parking revenue, and dynamic weather and day–night lighting.",
    links: [["View GitHub repository", "https://github.com/Khelvinad/warva"]]
  },
  "alethia-mobile": {
    title: "ALETHIA Mobile", category: "Android · Cybersecurity learning",
    description: "ALETHIA Mobile brings the cybersecurity learning project to Android. The native app uses Kotlin and Jetpack Compose, with a Next.js API and Supabase backend.",
    role: "I contributed to the development of the Android version as part of the ALETHIA team.",
    links: [["View GitHub repository", "https://github.com/OzoraRR/Alethia-Mobile"]]
  },
  sitandur: {
    title: "SiTandur", category: "Web · PHP and Supabase",
    description: "SiTandur connects farm managers with day laborers. Managers post jobs and review applicants. Workers can filter openings, claim an available slot, and contact the farm manager through WhatsApp.",
    role: "I built the PHP application with Supabase and PostgreSQL and configured its Docker-based deployment on Vercel.",
    links: [["Open live demo", "https://sitandur-abyurafif.vercel.app/"], ["View GitHub repository", "https://github.com/abyurafif/SiTandur"]]
  }
};

const filters = document.querySelector(".filters");
const cards = Array.from(document.querySelectorAll("[data-project]"));
filters.hidden = false;
filters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  const filter = button.dataset.filter;
  for (const control of filters.querySelectorAll("button")) {
    control.setAttribute("aria-pressed", String(control === button));
  }
  let shown = 0;
  for (const card of cards) {
    card.hidden = filter !== "all" && filter !== card.dataset.category;
    if (!card.hidden) shown++;
  }
  document.querySelector("#filter-result").textContent = `${shown} ${shown === 1 ? "project" : "projects"} shown`;
});

const dialog = document.querySelector(".project-dialog");
if (typeof dialog.showModal === "function") {
  let opener;
  const closeButton = dialog.querySelector(".dialog-close");
  for (const card of cards) {
    const button = card.querySelector(".project-open");
    button.hidden = false;
    button.addEventListener("click", () => {
      const project = projects[card.dataset.project];
      opener = button;
      document.querySelector("#detail-title").textContent = project.title;
      document.querySelector("#detail-category").textContent = project.category;
      document.querySelector("#detail-description").textContent = project.description;
      document.querySelector("#detail-role").textContent = project.role;
      const links = project.links.map(([label, url], index) => {
        const link = document.createElement("a");
        link.textContent = label;
        link.href = url;
        link.className = `button ${index === 0 ? "primary" : "outline"}`;
        return link;
      });
      document.querySelector("#detail-links").replaceChildren(...links);
      dialog.showModal();
      closeButton.focus();
    });
  }
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => opener?.focus());
}

const hero = document.querySelector(".hero");
if (matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) {
  hero.addEventListener("pointermove", (event) => {
    const bounds = hero.getBoundingClientRect();
    hero.style.setProperty("--drift-x", `${((event.clientX - bounds.left) / bounds.width - .5) * 20}px`);
    hero.style.setProperty("--drift-y", `${((event.clientY - bounds.top) / bounds.height - .5) * 16}px`);
  });
  hero.addEventListener("pointerleave", () => {
    hero.style.removeProperty("--drift-x");
    hero.style.removeProperty("--drift-y");
  });
}
