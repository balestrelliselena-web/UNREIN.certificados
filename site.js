const screens = [...document.querySelectorAll(".screen")];
const intro = document.querySelector("#inicio");
const toggle = document.querySelector("#company-toggle");
const companies = document.querySelector("#company-list");
const arrow = document.querySelector(".intro-arrow");
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
let currentScreen;
let playedIntro = false;

function setCompanyList(open) {
  companies.hidden = !open;
  toggle.setAttribute("aria-expanded", String(open));
}

function fitScreen() {
  // Preserve the Figma frame geometry when the viewport is narrower than 390 px.
  const zoom = Math.min(1, document.documentElement.clientWidth / 390);
  for (const screen of screens) {
    screen.style.width = "390px";
    screen.style.zoom = zoom;
  }
}

function showRoute() {
  const hash = location.hash.slice(1);
  const next = screens.find(screen => screen.id === hash) || intro;
  if (currentScreen !== next) {
    for (const screen of screens) screen.hidden = screen !== next;
    setCompanyList(false);
    window.scrollTo(0, 0);
    currentScreen = next;
  }

  if (hash === "integrante-redpas") {
    document.getElementById(hash).scrollIntoView({
      behavior: motion.matches ? "instant" : "smooth",
      block: "start",
    });
  } else if (next === intro && !playedIntro) {
    playedIntro = true;
    animateIntro();
  }
}

function prepareTyping(line) {
  const text = line.textContent;
  const fragment = document.createDocumentFragment();
  const visible = document.createElement("span");
  visible.setAttribute("aria-hidden", "true");
  for (const [index, word] of text.split(" ").entries()) {
    if (index) visible.append(" ");
    const chunk = document.createElement("span");
    chunk.className = "word";
    for (const letter of word) {
      const character = document.createElement("span");
      character.className = "pending";
      character.textContent = letter;
      chunk.append(character);
    }
    visible.append(chunk);
  }
  fragment.append(visible);
  line.setAttribute("aria-label", text);
  line.replaceChildren(fragment);
  return [...visible.querySelectorAll(".pending")];
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function typeLetters(letters, interval) {
  for (const letter of letters) {
    letter.classList.remove("pending");
    await delay(interval);
  }
}

async function animateIntro() {
  if (motion.matches) return;
  const [hello, message] = [...intro.querySelectorAll(".typewriter")].map(prepareTyping);
  arrow.classList.add("waiting");
  await delay(180);
  await typeLetters(hello, 95);
  await delay(220);
  await typeLetters(message, 35);
  await delay(110);
  arrow.classList.remove("waiting");
  arrow.classList.add("pop");
}

toggle.addEventListener("click", () => setCompanyList(companies.hidden));
arrow.addEventListener("click", event => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  // Update the fragment without triggering the browser's instant anchor jump.
  event.preventDefault();
  if (location.hash !== arrow.hash) history.pushState(null, "", arrow.hash);
  showRoute();
});
window.addEventListener("hashchange", showRoute);
window.addEventListener("resize", fitScreen);
fitScreen();
showRoute();
