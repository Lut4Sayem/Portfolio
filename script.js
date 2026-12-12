// Sidebar contacts toggle (mobile)
const sidebarBtn = document.querySelector("[data-sidebar-btn]");
sidebarBtn.addEventListener("click", () => {
  const open = document.querySelector("[data-sidebar]").classList.toggle("active");
  sidebarBtn.setAttribute("aria-expanded", open);
  sidebarBtn.querySelector("span").textContent = open ? "Hide Contacts" : "Show Contacts";
});

// Page tabs, kept in the URL hash so links like index.html#portfolio work
const links = document.querySelectorAll("[data-nav-link]");
const pages = document.querySelectorAll("[data-page]");
function showPage(name, scroll) {
  if (![...pages].some((p) => p.dataset.page === name)) name = "about";
  pages.forEach((p) => p.classList.toggle("active", p.dataset.page === name));
  links.forEach((l) => l.classList.toggle("active", l.dataset.navLink === name));
  if (scroll) window.scrollTo(0, 0);
}
links.forEach((l) =>
  l.addEventListener("click", () => {
    showPage(l.dataset.navLink, true);
    try { history.replaceState(null, "", "#" + l.dataset.navLink); } catch {} // fails only inside preview proxies
  })
);
window.addEventListener("hashchange", () => showPage(location.hash.slice(1), true));
showPage(location.hash.slice(1), false);

// Project cards: hover opens details on mouse devices (CSS); this button opens them on touch and keyboard
document.querySelectorAll(".details-toggle").forEach((btn) => {
  btn.addEventListener("click", () => {
    const open = btn.closest(".project-card").classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
    btn.textContent = open ? "Hide details" : "Details";
  });
});

// Contact form via EmailJS
const form = document.getElementById("contact-form");
const status = document.getElementById("form-status");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!window.emailjs) {
    status.textContent = "The form could not load. Please email lutfursayem09@gmail.com instead.";
    return;
  }
  emailjs.init("DFsAqwB8-vUhWuV8i");
  status.textContent = "Sending...";
  emailjs
    .sendForm("service_ap38crx", "template_7v5b98f", form)
    .then(() => {
      status.textContent = "Thanks! Your message was sent.";
      form.reset();
    })
    .catch((error) => {
      status.textContent = "Sorry, the message failed to send. Please try again or email me directly.";
      console.error("EmailJS Error:", error);
    });
});

// Now tab: latest public repositories from the GitHub API (unauthenticated, 60 requests/hour per visitor)
const repoList = document.querySelector("[data-repo-list]");
if (repoList) {
  fetch("https://api.github.com/users/Lut4Sayem/repos?sort=pushed&per_page=20")
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((repos) => {
      const items = repos.filter((r) => !r.fork && !r.archived && !["Lut4Sayem", "Portfolio"].includes(r.name)).slice(0, 2);
      if (!items.length) return;
      repoList.replaceChildren(
        ...items.map((r) => {
          const li = document.createElement("li");
          const a = document.createElement("a");
          a.className = "content-card repo-card";
          a.href = r.html_url;
          a.target = "_blank";
          a.rel = "noopener";
          const name = document.createElement("span");
          name.className = "repo-name";
          name.textContent = r.name;
          const desc = document.createElement("p");
          desc.textContent = r.description || "No description yet.";
          const meta = document.createElement("span");
          meta.className = "repo-meta";
          const when = new Date(r.pushed_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
          meta.textContent = [r.language, "Updated " + when].filter(Boolean).join(" \u00b7 ");
          a.append(name, desc, meta);
          li.append(a);
          return li;
        })
      );
    })
    .catch(() => {}); // keep the "See my repositories" link
}

// Now listening: one YouTube mix per time of day (Dhaka hours, [from, to) ); only the current one is shown
const MIXES = [
  [0, 5, "1hYlF-t1rx8", "Another Long Night: jazz noir", "What can I get you?"],
  [5, 6, "_2klTeBHE_c", "Built in Silence: late night jazz noir", "What can I get you?"],
  [6, 8, "8HPGVCeURlY", "A playlist for a quiet morning", "Ophelia Wilde"],
  [8, 12, "YboMMWb9DdY", "80s love songs, soft rock ballads", "popsie"],
  [12, 14, "sgtLyjvKjeo", "Relax: slow rock ballads", "Melancholic Slow Rock AI"],
  [14, 16, "td6iCrK4MHc", "Peaceful chill acoustic playlist", "Morning Serenity"],
  [16, 18, "BP6hd5AQFi0", "Songs that make me miss the old days", "Fresh Blossom"],
  [18, 20, "1v9L9Lxovhc", "The Long Way Home: dark jazz noir", "You Look Tired, Sir"],
  [20, 23, "CztoJXXoW4U", "1940s, a quiet night above the little town", "Yonder Oldies"],
  [23, 24, "R5SbuBowtGI", "Old radio, a 1940s rainy night", "Lantern Lane Oldies"]
];
const player = document.querySelector("[data-player]");
const nowPlaying = document.querySelector("[data-now-playing]");
if (player) {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Dhaka" }).format(new Date()));
  const mix = MIXES.find(([from, to]) => hour >= from && hour < to);
  if (mix) {
    const [, , id, title, channel] = mix;
    nowPlaying.textContent = "Probably in my headphones right now: " + title + " \u00b7 " + channel;
    const frame = document.createElement("iframe");
    frame.src = "https://www.youtube-nocookie.com/embed/" + id;
    frame.title = title;
    frame.allow = "autoplay; encrypted-media; picture-in-picture";
    frame.allowFullscreen = true;
    frame.loading = "lazy";
    player.replaceChildren(frame);
    player.hidden = false;
  }
}
