/* Le contenu est chargé depuis data/data.json.
   Pour mettre à jour le site, modifie ce fichier JSON, pas ce script. */
const DATA_URL = "data/data.json";

const $ = (selector) => document.querySelector(selector);

function formatDate(dateString, options = { day: "numeric", month: "long", year: "numeric" }) {
  const date = new Date(`${dateString}T12:00:00`);
  return Number.isNaN(date.getTime()) ? dateString : new Intl.DateTimeFormat("fr-CA", options).format(date);
}
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}
function typeLabel(type) {
  return ({ evaluation: "Évaluation", reminder: "Rappel", info: "Info" })[type] || "Info";
}
function safeURL(url) {
  try {
    const parsed = new URL(url, window.location.href);
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : "";
  } catch { return ""; }
}

function renderAnnouncements(items) {
  const container = $("#announcements-list");
  const sorted = [...(items || [])].sort((a, b) => b.date.localeCompare(a.date));
  $("#announcement-count").textContent = `${sorted.length} annonce${sorted.length > 1 ? "s" : ""}`;
  container.innerHTML = sorted.length ? sorted.map(item => `
    <article class="announcement-card priority-${escapeHTML(item.priority || "low")}">
      <div class="card-topline">
        <span class="badge ${escapeHTML(item.type)}">${typeLabel(item.type)}</span>
        <time class="announcement-date" datetime="${escapeHTML(item.date)}">${formatDate(item.date)}</time>
      </div>
      <h3>${escapeHTML(item.title)}</h3>
      <p>${escapeHTML(item.message)}</p>
    </article>`).join("") : `<p class="empty-state">Aucune annonce pour le moment.</p>`;
}

let allLessons = [];
function renderCourses(chapters) {
  allLessons = [];
  const filter = $("#chapter-filter");
  filter.innerHTML = `<option value="all">Tous les chapitres</option>` +
    chapters.map(ch => `<option value="${escapeHTML(ch.id)}">${escapeHTML(ch.name)}</option>`).join("");
  chapters.forEach(ch => (ch.lessons || []).forEach(lesson => allLessons.push({ ...lesson, chapterId: ch.id, chapterName: ch.name })));
  updateCourseResults();
}
function updateCourseResults() {
  const query = $("#course-search").value.trim().toLocaleLowerCase("fr");
  const chapter = $("#chapter-filter").value;
  const matching = allLessons.filter(lesson => {
    const haystack = [lesson.title, lesson.summary, lesson.chapterName, ...(lesson.keywords || [])].join(" ").toLocaleLowerCase("fr");
    return haystack.includes(query) && (chapter === "all" || lesson.chapterId === chapter);
  });
  const grouped = new Map();
  matching.forEach(lesson => {
    if (!grouped.has(lesson.chapterId)) grouped.set(lesson.chapterId, { name: lesson.chapterName, lessons: [] });
    grouped.get(lesson.chapterId).lessons.push(lesson);
  });
  $("#courses-list").innerHTML = [...grouped.values()].map((group, index) => `
    <section class="chapter-block">
      <h3 class="chapter-heading"><span class="chapter-number">${index + 1}</span>${escapeHTML(group.name)}</h3>
      <div class="course-grid">${group.lessons.map(lesson => {
        const resources = [];
const pdfItems = Array.isArray(lesson.pdfs)
  ? lesson.pdfs
  : lesson.pdf
    ? [{ title: "Ouvrir le document", file: lesson.pdf }]
    : [];
pdfItems.forEach(pdf => {
  const rawPath = typeof pdf === "string" ? pdf : (pdf.fichier || pdf.file || pdf.url || "");
  const label = typeof pdf === "string" ? "Ouvrir le document" : (pdf.titre || pdf.title || "Ouvrir le document");
  const url = safeURL(encodeURI(rawPath));
  if (url) resources.push(`<a class="resource-link" href="${escapeHTML(url)}" target="_blank" rel="noopener">▤ ${escapeHTML(label)}</a>`);
});

         (lesson.videos || []).forEach(video => {
          const url = safeURL(video.url);
          if (url) resources.push(`<a class="resource-link" href="${escapeHTML(url)}" target="_blank" rel="noopener">▶ ${escapeHTML(video.title || "Voir la vidéo")}</a>`);
        });
        return `<article class="course-card">
          <div class="meta">${formatDate(lesson.date)}</div>
          <h4>${escapeHTML(lesson.title)}</h4>
          <p>${escapeHTML(lesson.summary)}</p>
          <div class="resource-links">${resources.length ? resources.join("") : `<span class="meta">Aucune ressource ajoutée pour le moment.</span>`}</div>
        </article>`;
      }).join("")}</div>
    </section>`).join("");
  $("#courses-empty").hidden = matching.length !== 0;
}
function renderEvaluations(items) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const upcoming = [], past = [];
  (items || []).forEach(item => {
    const date = new Date(`${item.date}T00:00:00`);
    (date >= today ? upcoming : past).push(item);
  });
  upcoming.sort((a,b) => a.date.localeCompare(b.date));
  past.sort((a,b) => b.date.localeCompare(a.date));
  const render = item => {
    const date = new Date(`${item.date}T12:00:00`);
    const day = new Intl.DateTimeFormat("fr-CA", { day: "2-digit" }).format(date);
    const month = new Intl.DateTimeFormat("fr-CA", { month: "short" }).format(date).replace(".", "");
    return `<article class="evaluation-card">
      <div class="date-tile"><strong>${day}</strong><span>${month}</span></div>
      <div><span class="badge">${escapeHTML(item.type || "Évaluation")}</span>
        <h4>${escapeHTML(item.title)}</h4>
        <p><strong>${escapeHTML(item.subject || "Mathématiques")}</strong>${item.competency ? ` · ${escapeHTML(item.competency)}` : ""}</p>
        ${item.topics?.length ? `<p><strong>À réviser :</strong> ${item.topics.map(escapeHTML).join(" · ")}</p>` : ""}
        ${item.allowed ? `<p><strong>Documents permis :</strong> ${escapeHTML(item.allowed)}</p>` : ""}
      </div>
    </article>`;
  };
  $("#upcoming-evaluations").innerHTML = upcoming.length ? upcoming.map(render).join("") : `<p class="empty-state">Aucune évaluation à venir.</p>`;
  $("#past-evaluations").innerHTML = past.length ? past.map(render).join("") : `<p class="empty-state">Aucune évaluation passée.</p>`;
}
function renderInfo(items) {
  $("#practical-info").innerHTML = (items || []).map(item => `
    <article class="info-card">
      <div class="info-icon" aria-hidden="true">${escapeHTML(item.icon || "i")}</div>
      <h3>${escapeHTML(item.title)}</h3>
      ${item.text ? `<p>${escapeHTML(item.text)}</p>` : ""}
      ${item.links?.length ? `<ul>${item.links.map(link => {
        const url = safeURL(link.url);
        return url ? `<li><a href="${escapeHTML(url)}" target="_blank" rel="noopener">${escapeHTML(link.label)}</a></li>` : "";
      }).join("")}</ul>` : ""}
    </article>`).join("");
}

function setupNavigation() {
  const nav = $("#main-nav"), toggle = $("#menu-toggle");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false");
    nav.querySelectorAll("a").forEach(a => a.classList.remove("active"));
    link.classList.add("active");
  }));
}
function setupTheme() {
  const button = $("#theme-toggle");
  const saved = localStorage.getItem("math-theme");
  if (saved === "dark") document.documentElement.dataset.theme = "dark";
  button.addEventListener("click", () => {
    const dark = document.documentElement.dataset.theme !== "dark";
    if (dark) document.documentElement.dataset.theme = "dark";
    else delete document.documentElement.dataset.theme;
    localStorage.setItem("math-theme", dark ? "dark" : "light");
    button.setAttribute("aria-label", dark ? "Activer le mode clair" : "Activer le mode sombre");
  });
}

async function init() {
  setupNavigation();
  setupTheme();
  $("#course-search").addEventListener("input", updateCourseResults);
  $("#chapter-filter").addEventListener("change", updateCourseResults);
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);
    const data = await response.json();
    document.title = data.site?.title || "Espace de mathématiques";
    renderAnnouncements(data.announcements);
    renderCourses(data.chapters || []);
    renderEvaluations(data.evaluations);
    renderInfo(data.practicalInfo);
  } catch (error) {
    console.error("Impossible de charger data/data.json :", error);
    $("#announcements-list").innerHTML = `<p class="empty-state">Le contenu n'a pas pu être chargé. Vérifie que le site est ouvert depuis un serveur web et que data/data.json existe.</p>`;
  }
}
init();
