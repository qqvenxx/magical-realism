const locations = [
  {
    id: "mackandal",
    title: "Butterfly – Mackandal",
    world: "THE KINGDOM OF THIS WORLD",
    text: "The butterfly symbolizing Mackandal’s transformations shows that he wasn’t just escaping slavery or violence—he had the freedom to choose where he is, who he obeys, and what he believes in, always choosing to be with his people. Slaveholders could control people’s bodies, but nobody is able to control their true faith or turn death into defeat.",
    photos: ["mackandal.jpg"]
  },
  {
    id: "pale-man",
    title: "Pale Man’s Banquet",
    world: "PAN’S LABYRINTH",
    text: "The Pale Man’s banquet parallels Vidal’s festive dinner, comparing Vidal to a monster that devours the weaker. Through this literal metaphor, the magical doesn’t consist of horrors—it exposes the violence that the civil world tries to conceal.",
    photos: [
      "https://trailer.kinopolis.de/assets/szenenbilder/xlarge/295874_15.jpg",
      "https://trailer.kinopolis.de/assets/szenenbilder/xlarge/295874_21.jpg",
      "https://questionandohistorias.files.wordpress.com/2014/06/laberinto-del-fauno.jpg"
    ]
  },
  {
    id: "vidals-mill",
    title: "Vidal’s Mill",
    world: "PAN’S LABYRINTH",
    text: "Vidal’s Mill becomes a center of not only military affairs, but also Ofelia’s freedom of choice: she chooses to treat and see violence under a different, magical angle.",
    photos: ["images (1).jpg", "images.jpg"]
  },
  {
    id: "citadelle",
    title: "Citadelle",
    world: "THE KINGDOM OF THIS WORLD",
    text: "Built for military safety, the Citadelle becomes a place where brutal labor is forced upon people. Driven by paranoia and his desire to be like European rulers, King Henri builds the fortress using bulls’ blood—once again choosing the magical, and choosing violence.",
    tourUrl: "https://haitiwonderland.com/virtual-tour/citadelle-la-ferriere/",
    photos: []
  },
  {
    id: "sans-souci",
    title: "Sans-Souci",
    world: "THE KINGDOM OF THIS WORLD",
    text: "Sans-Souci Palace symbolizes political independence combined with hierarchy and new imperial regimes. It represents how the land will not accept an unjust ruler: haunted by the ghost of Archbishop Corneille Breille for doing the same thing as the regime he overthrew, King Henri is paralyzed, exposing the instability beneath his royal authority.",
    tourUrl: "https://www.360cities.net/image/sans-souci-palace",
    photos: []
  },
  {
    id: "labyrinth",
    title: "Labyrinth",
    world: "PAN’S LABYRINTH",
    text: "In the Labyrinth, Ofelia refuses to spill her brother’s blood, showing how the magical reveals the freedom of moral choice: she resists any power that goes against her morals, demands obedience, or justifies violence by a “higher purpose.”",
    photos: ["images (2).jpg", "images (3).jpg"]
  }
];

const $ = id => document.getElementById(id);
const mapScreen = $('mapScreen');
const detailScreen = $('detailScreen');
const frame = $('immersiveFrame');
const mainPhoto = $('mainPhoto');

let locIndex = 0;
let photoIndex = 0;
let zoom = 1;
let panX = 0;
let panY = 0;
let drag = null;
let isAnimating = false;

function playButterflyDissolve(tileButton, onComplete) {
  if (isAnimating) return;
  isAnimating = true;

  const rect = tileButton.getBoundingClientRect();
  const butterfly = document.createElement('div');
  butterfly.className = 'butterfly-ghost';
  butterfly.style.left = `${rect.left + rect.width / 2}px`;
  butterfly.style.top = `${rect.top + rect.height / 2}px`;
  butterfly.innerHTML = `
    <svg viewBox="0 0 100 80" fill="currentColor">
      <path d="M48 40 C30 10, 5 18, 12 42 C16 55, 34 62, 48 46 Z"/>
      <path d="M52 40 C70 10, 95 18, 88 42 C84 55, 66 62, 52 46 Z"/>
    </svg>
  `;
  document.body.appendChild(butterfly);

  setTimeout(() => {
    butterfly.remove();
    isAnimating = false;
    onComplete();
  }, 950);
}

function showMap() {
  detailScreen.classList.add('is-hidden');
  mapScreen.classList.remove('is-hidden');
  window.scrollTo(0, 0);
}

function openLocation(id) {
  const idx = locations.findIndex(item => item.id === id);
  if (idx < 0) return;
  locIndex = idx;
  photoIndex = 0;
  renderLocation();
  mapScreen.classList.add('is-hidden');
  detailScreen.classList.remove('is-hidden');
  window.scrollTo(0, 0);
}

function resetView() {
  zoom = 1;
  panX = 0;
  panY = 0;
  mainPhoto.style.transform = 'translate(0px, 0px) scale(1)';
}

function setZoom(delta) {
  zoom = Math.max(1, Math.min(3, zoom + delta));
  if (zoom === 1) {
    panX = 0;
    panY = 0;
  }
  mainPhoto.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
}

function setPhoto(idx) {
  const loc = locations[locIndex];
  const loading = $('imageLoading');
  resetView();
  if (!loc.photos.length) return;

  photoIndex = (idx + loc.photos.length) % loc.photos.length;
  loading.textContent = 'Loading photo…';
  loading.classList.remove('is-hidden');
  mainPhoto.style.opacity = '0';
  mainPhoto.src = loc.photos[photoIndex];

  mainPhoto.onload = () => {
    loading.classList.add('is-hidden');
    mainPhoto.style.opacity = '1';
  };
  mainPhoto.onerror = () => {
    loading.textContent = 'Image could not load.';
  };

  $('photoCounter').textContent = `${String(photoIndex + 1).padStart(2, '0')} / ${String(loc.photos.length).padStart(2, '0')}`;
  [...$('thumbnailStrip').children].forEach((btn, i) => btn.classList.toggle('active', i === photoIndex));
}

function renderLocation() {
  const loc = locations[locIndex];
  $('detailTitle').textContent = loc.title;
  $('detailWorld').textContent = loc.world;
  $('detailCount').textContent = `${String(locIndex + 1).padStart(2, '0')} / ${String(locations.length).padStart(2, '0')}`;
  $('placeholderText').textContent = loc.text;

  const tourLaunch = $('tourLaunch');
  const toolbar = $('viewerToolbar');
  const strip = $('thumbnailStrip');
  strip.innerHTML = '';

  $('previousLocation').disabled = locIndex === 0;
  $('nextLocation').textContent = locIndex === locations.length - 1 ? 'Back to map →' : 'Next location →';

  if (loc.tourUrl) {
    $('tourLaunchBtn').href = loc.tourUrl;
    tourLaunch.classList.remove('is-hidden');
    $('imageLoading').classList.add('is-hidden');
    $('photoCounter').textContent = '';
    mainPhoto.style.opacity = '0';
    toolbar.classList.add('is-hidden');
    strip.classList.add('is-hidden');
    return;
  }

  tourLaunch.classList.add('is-hidden');
  toolbar.classList.remove('is-hidden');
  strip.classList.remove('is-hidden');

  loc.photos.forEach((src, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `thumb${i === 0 ? ' active' : ''}`;
    btn.innerHTML = `<img src="${src}" alt="" loading="lazy">`;
    btn.addEventListener('click', () => setPhoto(i));
    strip.appendChild(btn);
  });

  setPhoto(0);
}

frame.addEventListener('pointerdown', e => {
  if (locations[locIndex].tourUrl) return;
  drag = { x: e.clientX, y: e.clientY, panX, panY };
  frame.classList.add('dragging');
  frame.setPointerCapture(e.pointerId);
});

frame.addEventListener('pointermove', e => {
  if (!drag) return;
  panX = drag.panX + e.clientX - drag.x;
  panY = drag.panY + e.clientY - drag.y;
  mainPhoto.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
});

const stopDrag = () => {
  drag = null;
  frame.classList.remove('dragging');
};

frame.addEventListener('pointerup', stopDrag);
frame.addEventListener('pointercancel', stopDrag);
frame.addEventListener('wheel', e => {
  if (locations[locIndex].tourUrl) return;
  e.preventDefault();
  setZoom(e.deltaY < 0 ? 0.15 : -0.15);
}, { passive: false });

document.querySelectorAll('.tile').forEach(btn => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.location;
    if (id === 'mackandal') {
      playButterflyDissolve(btn, () => openLocation(id));
    } else {
      openLocation(id);
    }
  });
});

$('backToMap').addEventListener('click', showMap);
$('brandHome').addEventListener('click', e => {
  e.preventDefault();
  showMap();
});
$('previousPhoto').addEventListener('click', () => setPhoto(photoIndex - 1));
$('nextPhoto').addEventListener('click', () => setPhoto(photoIndex + 1));
$('zoomIn').addEventListener('click', () => setZoom(0.25));
$('zoomOut').addEventListener('click', () => setZoom(-0.25));
$('resetView').addEventListener('click', resetView);
$('previousLocation').addEventListener('click', () => {
  if (locIndex > 0) openLocation(locations[locIndex - 1].id);
});
$('nextLocation').addEventListener('click', () => {
  if (locIndex < locations.length - 1) openLocation(locations[locIndex + 1].id);
  else showMap();
});

$('fullscreenButton').addEventListener('click', async () => {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
    else await document.exitFullscreen();
  } catch {
    const toast = $('toast');
    toast.textContent = 'Press F11 to enter full-screen mode.';
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
  }
});

document.addEventListener('keydown', e => {
  if (detailScreen.classList.contains('is-hidden')) return;
  if (e.key === 'Escape') showMap();
  if (locations[locIndex].tourUrl) return;
  if (e.key === 'ArrowRight') setPhoto(photoIndex + 1);
  if (e.key === 'ArrowLeft') setPhoto(photoIndex - 1);
});

showMap();