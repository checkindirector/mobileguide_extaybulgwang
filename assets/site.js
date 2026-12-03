// Add actual property photo paths after the shoot, relative to index.html.
const propertyPhotos = {
  property: null,
  story: null,
  room: null,
  common: null,
  bathroom: null,
  entrance: null,
};

for (const frame of document.querySelectorAll("[data-photo]")) {
  const source = propertyPhotos[frame.dataset.photo];
  if (!source) continue;
  const photo = new Image();
  photo.alt = frame.dataset.alt;
  photo.decoding = "async";
  if (frame.dataset.photo !== "property") photo.loading = "lazy";
  photo.addEventListener("load", () => frame.classList.add("has-photo"), { once: true });
  frame.prepend(photo);
  photo.src = source;
}

const screens = document.querySelectorAll("[data-screen]");
const menu = document.getElementById("menu");
const navigation = document.querySelectorAll(".bottom a, .menu nav a");
let previousHash;

function screenTarget(hash) {
  const target = document.getElementById(hash.slice(1));
  const screen = target?.closest("[data-screen]");
  return screen ? { target, screen } : null;
}

function showScreen(hash, focusHeading) {
  const { target, screen } = screenTarget(hash) ?? screenTarget("#home");
  for (const page of screens) page.hidden = page !== screen;

  for (const link of navigation) {
    const active = link.hash === "#" + screen.id;
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }

  const heading = screen.querySelector("h1");
  if (focusHeading) (target === screen ? heading : target).focus({ preventScroll: true });
  if (target === screen) window.scrollTo(0, 0);
  else target.scrollIntoView({ block: "start" });
  previousHash = location.hash;
}

document.getElementById("menu-open").addEventListener("click", () => menu.showModal());
menu.addEventListener("click", (event) => {
  if (event.target !== menu) return;
  const bounds = menu.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right) menu.close();
});

document.addEventListener("click", (event) => {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href^="#"]');
  if (!link || !screenTarget(link.hash)) return;
  event.preventDefault();
  if (menu.open) menu.close();
  if (location.hash !== link.hash) history.pushState(null, "", link.hash);
  showScreen(link.hash, true);
});

function recoverScreen() {
  if (location.hash !== previousHash && location.hash !== "#main") showScreen(location.hash, true);
}

history.scrollRestoration = "manual";
window.addEventListener("popstate", recoverScreen);
window.addEventListener("hashchange", recoverScreen);
showScreen(location.hash, false);
