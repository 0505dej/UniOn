const outline = document.querySelector('.case-outline');
const links = [...outline.querySelectorAll('a')];
const sections = links.map(link => document.getElementById(link.hash.slice(1)));
const solution = sections.at(-1);
const stage = solution.querySelector('.solution-stage');
const panels = stage ? [...stage.children] : [];
const desktopStory = matchMedia('(min-width: 48.01rem) and (min-height: 38rem) and (prefers-reduced-motion: no-preference)');
let scheduled = false;

function update() {
  scheduled = false;
  const horizontalOutline = getComputedStyle(outline).display === 'flex';
  const marker = horizontalOutline ? Math.max(105, outline.getBoundingClientRect().bottom + 20) : innerHeight * .3;
  let current = sections.findLastIndex(section => section.getBoundingClientRect().top <= marker);
  if (current >= 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
    current = sections.length - 1;
  }
  links.forEach((link, index) => {
    if (index === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });

  if (!stage) return;
  if (!desktopStory.matches) {
    solution.classList.remove('is-scroll-story');
    return;
  }
  solution.classList.add('is-scroll-story');
  const sectionBounds = solution.getBoundingClientRect();
  const stickyTop = parseFloat(getComputedStyle(stage).top);
  const heading = solution.querySelector('h2');
  const stageStart = heading.getBoundingClientRect().bottom
    + parseFloat(getComputedStyle(heading).marginBottom);
  const travel = Math.max(1, sectionBounds.bottom - stageStart - stage.offsetHeight);
  const progress = (stickyTop - stageStart) / travel;
  const step = Math.max(0, Math.min(panels.length - 1, Math.floor(progress * panels.length)));
  panels.forEach((panel, index) => panel.classList.toggle('is-current', step === index));
}

function scheduleUpdate() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(update);
}

addEventListener('scroll', scheduleUpdate, { passive: true });
addEventListener('resize', scheduleUpdate);
addEventListener('hashchange', scheduleUpdate);
addEventListener('load', scheduleUpdate);
desktopStory.addEventListener('change', scheduleUpdate);
update();

for (const panel of panels) {
  const figure = panel.querySelector('figure');
  const caption = figure.querySelector('figcaption');
  const images = [...figure.querySelectorAll('img')];
  if (images.length === 0) continue;
  const pagination = document.createElement('div');
  pagination.className = 'screen-pagination';
  pagination.setAttribute('role', 'group');
  pagination.setAttribute('aria-label', panel.querySelector('h3').textContent + ' screens');

  const controls = images.map((image, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `Screen ${index + 1} of ${images.length}: ${image.alt}`);
    button.addEventListener('click', () => showScreen(index));
    return button;
  });
  function showScreen(selected) {
    images.forEach((image, index) => {
      image.hidden = index !== selected;
      controls[index].setAttribute('aria-pressed', String(index === selected));
    });
  }
  pagination.append(...controls);
  figure.insertBefore(pagination, caption);
  figure.classList.add('is-paged');
  showScreen(0);
}
