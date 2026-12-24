const menu = document.querySelector('.menu-toggle');
const drawer = document.querySelector('#mobile-menu');
const mobileLayout = matchMedia('(max-width: 640px)');

menu.addEventListener('click', () => {
  drawer.showModal();
  menu.setAttribute('aria-expanded', 'true');
});

drawer.addEventListener('close', () => menu.setAttribute('aria-expanded', 'false'));

drawer.addEventListener('click', event => {
  if (event.target === drawer && event.clientX < drawer.getBoundingClientRect().left) drawer.close();
});

drawer.querySelectorAll('.drawer-links a').forEach(link => {
  link.addEventListener('click', () => drawer.close());
});

mobileLayout.addEventListener('change', event => {
  if (!event.matches && drawer.open) drawer.close();
});

document.querySelectorAll('.hero-bottom a').forEach(link => {
  link.addEventListener('click', () => {
    const service = document.getElementById(link.hash.slice(1));
    if (service) service.open = true;
  });
});

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('reveal-in');
      reveal.unobserve(entry.target);
    }
  }, { threshold: 0.05 });

  document.querySelectorAll('[data-reveal]').forEach(section => {
    if (section.getBoundingClientRect().top < window.innerHeight) return;
    reveal.observe(section);
  });
}

const checklist = document.querySelector('.prep-checklist');
const checkboxes = [...checklist.querySelectorAll('input[type="checkbox"]')];
const progress = document.querySelector('#prep-status');

function updateChecklist() {
  const checked = checkboxes.filter(item => item.checked).length;
  progress.textContent = `${checked} of ${checkboxes.length} ready`;
}

checklist.addEventListener('change', updateChecklist);
window.addEventListener('pageshow', updateChecklist);
updateChecklist();
progress.hidden = false;

const goalChoices = document.querySelector('.guide-goals');
const guideTitle = document.querySelector('#guide-topic');
const guidePrompts = document.querySelector('#guide-prompts');
const guidePrint = document.querySelector('#guide-print');
const guideNotes = document.querySelector('#guide-notes');
let selectedGoal;

function updateGuide() {
  selectedGoal = goalChoices.querySelector('input:checked').value;
  const guide = consultationGuides.get(selectedGoal);
  guideTitle.textContent = guide.title;
  const prompts = guide.prompts.map(prompt => {
    const item = document.createElement('li');
    item.textContent = prompt;
    return item;
  });
  guidePrompts.replaceChildren(...prompts);
  guidePrint.href = 'consultation-worksheet.html?goal=' + encodeURIComponent(selectedGoal);
}

function animateGuide() {
  updateGuide();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelector('.sheet-content').animate(
      [{ opacity: 0.6, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }],
      { duration: 240, easing: 'ease-out' }
    );
  }
}

goalChoices.addEventListener('change', animateGuide);
window.addEventListener('pageshow', updateGuide);
updateGuide();

document.querySelectorAll('.service[id]').forEach(service => {
  const link = document.createElement('a');
  link.className = 'inline-link service-guide-link';
  link.href = '#guide';
  link.textContent = 'Prepare for this consultation';
  link.addEventListener('click', () => {
    goalChoices.querySelector('input[value="' + service.id + '"]').checked = true;
    animateGuide();
  });
  service.querySelector('.service-body').append(link);
});

guideNotes.addEventListener('click', () => {
  const guide = consultationGuides.get(selectedGoal);
  const content = [
    'Brampton Immigration Consultancy',
    guide.title + ' · Consultation notes',
    ...guide.prompts.map((prompt, index) => (index + 1) + '. ' + prompt + '\nNotes:\n'),
    'Next steps:\n',
    'Questions to follow up on:\n',
  ].join('\n\n');
  const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
  const download = document.createElement('a');
  download.href = url;
  download.download = 'brampton-' + selectedGoal + '-notes.txt';
  document.body.append(download);
  download.click();
  download.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

const photos = [...document.querySelectorAll('.hero-photos img')];
const photoCaption = document.querySelector('#hero-caption');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let activePhoto = 0;
let autoplay = !reducedMotion.matches;
let photoTimer;

function showPhoto(index) {
  activePhoto = index;
  photos.forEach((photo, position) => photo.classList.toggle('is-current', position === index));
  updatePhotoCaption();
}

function schedulePhoto() {
  clearTimeout(photoTimer);
  if (!autoplay || document.hidden) return;

  photoTimer = setTimeout(() => {
    for (let offset = 1; offset < photos.length; offset++) {
      const next = (activePhoto + offset) % photos.length;
      if (photos[next].complete && photos[next].naturalWidth > 0) {
        showPhoto(next);
        break;
      }
    }
    schedulePhoto();
  }, 6500);
}

function setAutoplay(playing) {
  autoplay = playing;
  updatePhotoCaption();
  schedulePhoto();
}

function updatePhotoCaption() {
  const caption = photos[activePhoto].dataset.caption;
  const action = autoplay ? 'Pause photo rotation' : 'Resume photo rotation';
  photoCaption.textContent = caption;
  photoCaption.setAttribute('aria-label', photoCaption.disabled ? caption : caption + ' · ' + action);
  photoCaption.title = photoCaption.disabled ? '' : action;
}

photos.forEach(photo => {
  function checkAvailability() {
    const ready = photos.filter(image => image.complete && image.naturalWidth > 0);
    photoCaption.disabled = ready.length < 2;
    if (photos[activePhoto].complete && !photos[activePhoto].naturalWidth && ready.length) {
      showPhoto(photos.indexOf(ready[0]));
    }
    updatePhotoCaption();
  }

  photo.addEventListener('load', checkAvailability);
  photo.addEventListener('error', checkAvailability);
  if (photo.complete) checkAvailability();
});

photoCaption.addEventListener('click', () => setAutoplay(!autoplay));
reducedMotion.addEventListener('change', event => {
  if (event.matches) setAutoplay(false);
});
document.addEventListener('visibilitychange', schedulePhoto);
setAutoplay(autoplay);

const bookingForm = document.querySelector('#booking-form');
const bookingFields = document.querySelector('#booking-fields');
const bookingReview = document.querySelector('#booking-review');
const bookingName = bookingForm.elements.clientName;
const bookingDate = bookingForm.elements.date;
const torontoDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Toronto',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function updateMinimumDate() {
  const parts = torontoDate.formatToParts(new Date());
  const getPart = type => parts.find(part => part.type === type).value;
  bookingDate.min = [getPart('year'), getPart('month'), getPart('day')].join('-');
}

updateMinimumDate();
bookingFields.disabled = false;
window.addEventListener('pageshow', updateMinimumDate);
bookingDate.addEventListener('focus', updateMinimumDate);
bookingName.addEventListener('input', () => bookingName.setCustomValidity(''));

document.querySelector('#guide-book').addEventListener('click', () => {
  if (!bookingForm.elements.service.value) bookingForm.elements.service.value = selectedGoal;
  if (!bookingReview.hidden) document.querySelector('#booking-edit').click();
});

bookingForm.addEventListener('submit', event => {
  event.preventDefault();
  updateMinimumDate();
  const name = bookingName.value.trim();
  bookingName.setCustomValidity(name ? '' : 'Please enter your name.');
  if (!bookingForm.reportValidity()) return;

  const service = bookingForm.elements.service.selectedOptions[0].textContent.trim();
  const time = bookingForm.elements.time.value;
  const notes = bookingForm.elements.notes.value.trim();
  const message = [
    'Hello Brampton Immigration, I’d like to request a consultation.',
    'Name: ' + name,
    'Service: ' + service,
    bookingDate.value && 'Preferred date: ' + bookingDate.value,
    time && 'Preferred time: ' + time + ' (Toronto time)',
    notes && 'What I’d like to discuss: ' + notes,
    'Could you confirm availability and any consultation fees?',
  ].filter(Boolean).join('\n');

  document.querySelector('#booking-message').textContent = message;
  document.querySelector('#booking-send').href = 'https://wa.me/16477165124?text=' + encodeURIComponent(message);
  bookingForm.hidden = true;
  bookingReview.hidden = false;
  document.querySelector('#booking-review-title').focus();
});

document.querySelector('#booking-edit').addEventListener('click', () => {
  bookingReview.hidden = true;
  bookingForm.hidden = false;
  bookingName.focus();
});
