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
    history.replaceState(null, "", "#" + l.dataset.navLink);
    showPage(l.dataset.navLink, true);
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
