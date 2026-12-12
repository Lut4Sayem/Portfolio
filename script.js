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
      const items = repos.filter((r) => !r.fork && !r.archived && !["Lut4Sayem", "Portfolio"].includes(r.name)).slice(0, 4);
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

// Now listening: one YouTube mix per time slot (Dhaka time); only the current slot is shown, the schedule stays hidden.
const player = document.querySelector("[data-player]");
const nowPlaying = document.querySelector("[data-now-playing]");
const slots = [...document.querySelectorAll("[data-playlist] .track")];
function loadSlot(t, autoplay) {
  slots.forEach((x) => x.classList.toggle("active", x === t));
  const frame = document.createElement("iframe");
  frame.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(t.dataset.yt) + (autoplay ? "?autoplay=1" : "");
  frame.title = t.querySelector(".track-title").textContent;
  frame.allow = "autoplay; encrypted-media; picture-in-picture";
  frame.allowFullscreen = true;
  frame.loading = "lazy";
  player.replaceChildren(frame);
  player.hidden = false;
}
if (slots.length) {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Dhaka" }).format(new Date()));
  const current = slots.find((t) => hour >= +t.dataset.from && hour < +t.dataset.to);
  if (current) {
    current.classList.add("current");
    nowPlaying.textContent = "Probably in my headphones right now: " + current.querySelector(".track-title").textContent + " \u00b7 " + current.querySelector(".track-artist").textContent;
    loadSlot(current, false);
  }
}
