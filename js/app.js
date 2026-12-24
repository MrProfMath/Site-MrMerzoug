const $ = (selector) => document.querySelector(selector);

let allLessons = [];

function escapeHTML(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeURL(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (/^(https?:\/\/|mailto:)/i.test(trimmed)) {
    return trimmed;
  }
  if (/^(\.\/|\/|documents\/|data\/|css\/|js\/)/i.test(trimmed)) {
    return encodeURI(trimmed);
  }
  return "";
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("fr-CA", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function normalizePdfs(lesson) {
  if (Array.isArray(lesson.pdfs) && lesson.pdfs.length > 0) {
    return lesson.pdfs;
  }
  if (lesson.pdf) {
    return [{ titre: "Ouvrir le document", fichier: lesson.pdf }];
  }
  return [];
}

function populateChapterFilter(lessons) {
  const select = $("#chapter-filter");
  if (!select) return;

  const chapters = new Map();
  lessons.forEach((lesson) => {
    if (lesson.chapterId && !chapters.has(lesson.chapterId)) {
      chapters.set(lesson.chapterId, lesson.chapterName || lesson.chapterId);
    }
  });

  const currentValue = select.value || "all";
  select.innerHTML = `<option value="all">Tous les chapitres</option>`;
  chapters.forEach((name, id) => {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = name;
    select.appendChild(option);
  });
  select.value = chapters.has(currentValue) ? currentValue : "all";
}

function updateCourseResults() {
  const query = ($("#course-search")?.value || "").trim().toLocaleLowerCase("fr");
  const chapter = $("#chapter-filter")?.value || "all";

  const matching = allLessons.filter((lesson) => {
    const haystack = [
      lesson.title,
      lesson.summary,
      lesson.chapterName,
      ...(lesson.keywords || [])
    ]
      .join(" ")
      .toLocaleLowerCase("fr");

    return haystack.includes(query) && (chapter === "all" || lesson.chapterId === chapter);
  });

  const grouped = new Map();
  matching.forEach((lesson) => {
    const chapterId = lesson.chapterId || "autre";
    const chapterName = lesson.chapterName || "Autres ressources";
    if (!grouped.has(chapterId)) {
      grouped.set(chapterId, { name: chapterName, lessons: [] });
    }
    grouped.get(chapterId).lessons.push(lesson);
  });

  const listEl = $("#courses-list");
  if (!listEl) return;

  listEl.innerHTML = [...grouped.values()]
    .map((group, index) => `
      <section class="chapter-block">
        <h3 class="chapter-heading"><span class="chapter-number">${index + 1}</span>${escapeHTML(group.name)}</h3>
        <div class="course-grid">${group.lessons
          .map((lesson) => {
            const resources = [];

            normalizePdfs(lesson).forEach((pdf) => {
              const rawPath = typeof pdf === "string" ? pdf : (pdf.fichier || pdf.file || pdf.url || "");
              const label = typeof pdf === "string" ? "Ouvrir le document" : (pdf.titre || pdf.title || "Ouvrir le document");
              const url = safeURL(rawPath);
              if (url) {
                resources.push(
                  `<a class="resource-link" href="${escapeHTML(url)}" target="_blank" rel="noopener">▤ ${escapeHTML(label)}</a>`
                );
              }
            });

            (lesson.videos || []).forEach((video) => {
              const rawUrl = typeof video === "string" ? video : (video.url || "");
              const label = typeof video === "string" ? "Voir la vidéo" : (video.title || video.titre || "Voir la vidéo");
              const url = safeURL(rawUrl);
              if (url) {
                resources.push(
                  `<a class="resource-link" href="${escapeHTML(url)}" target="_blank" rel="noopener">▶ ${escapeHTML(label)}</a>`
                );
              }
            });

            return `<article class="course-card">
              <div class="meta">${escapeHTML(formatDate(lesson.date))}</div>
              <h4>${escapeHTML(lesson.title || "")}</h4>
              <p>${escapeHTML(lesson.summary || "")}</p>
              <div class="resource-links">${
                resources.length
                  ? resources.join("")
                  : `<span class="meta">Aucune ressource ajoutée pour le moment.</span>`
              }</div>
            </article>`;
          })
          .join("")}</div>
      </section>`)
    .join("");

  const emptyEl = $("#courses-empty");
  if (emptyEl) emptyEl.hidden = matching.length !== 0;
}

async function initCourses() {
  try {
    const response = await fetch("./data/data.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    allLessons = Array.isArray(data) ? data : (data.lessons || []);
    populateChapterFilter(allLessons);
    updateCourseResults();
  } catch (err) {
    console.error("Erreur de chargement de data/data.json :", err);
    const emptyEl = $("#courses-empty");
    if (emptyEl) emptyEl.hidden = false;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initCourses();
  $("#course-search")?.addEventListener("input", updateCourseResults);
  $("#chapter-filter")?.addEventListener("change", updateCourseResults);
});
