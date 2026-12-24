const $ = (selector) => document.querySelector(selector);

let siteData = {
  announcements: [],
  lessons: [],
  evaluations: [],
  practicalInfo: []
};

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
  if (/^(https?:\/\/|mailto:)/i.test(trimmed)) return trimmed;
  if (/^(\.\/|\/|documents\/|data\/|css\/|js\/)/i.test(trimmed)) {
    return encodeURI(trimmed);
  }
  return "";
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const parsed = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("fr-CA", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function normalizePdfs(lesson) {
  if (Array.isArray(lesson.pdfs) && lesson.pdfs.length > 0) return lesson.pdfs;
  if (lesson.pdf) return [{ titre: "Ouvrir le document", fichier: lesson.pdf }];
  return [];
}

function renderAnnouncements(items = []) {
  const el = $("#announcements-list");
  if (!el) return;
  const sorted = [...items].sort((a, b) => (a.date || "").localeCompare(b.date || ""));
  el.innerHTML = sorted.map((a) => {
    const typeKey = (a.type || "Info")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    return `
      <article class="card">
        <span class="badge badge-${escapeHTML(typeKey)}">${escapeHTML(a.type || "Info")}</span>
        <div class="meta">${escapeHTML(formatDate(a.date))}</div>
        <h4>${escapeHTML(a.title || "")}</h4>
        <p>${escapeHTML(a.message || "")}</p>
      </article>
    `;
  }).join("");
}

function populateChapterFilter(lessons = []) {
  const select = $("#chapter-filter");
  if (!select) return;
  const chapters = new Map();
  lessons.forEach((l) => {
    if (l.chapterId && !chapters.has(l.chapterId)) {
      chapters.set(l.chapterId, l.chapterName || l.chapterId);
    }
  });
  const previous = select.value || "all";
  select.innerHTML = `<option value="all">Tous les chapitres</option>`;
  chapters.forEach((name, id) => {
    const opt = document.createElement("option");
    opt.value = id;
    opt.textContent = name;
    select.appendChild(opt);
  });
  select.value = chapters.has(previous) ? previous : "all";
}

function updateCourseResults() {
  const query = ($("#course-search")?.value || "").trim().toLocaleLowerCase("fr");
  const chapter = $("#chapter-filter")?.value || "all";

  const matching = (siteData.lessons || []).filter((lesson) => {
    const haystack = [
      lesson.title,
      lesson.summary,
      lesson.chapterName,
      ...(lesson.keywords || [])
    ].join(" ").toLocaleLowerCase("fr");
    return haystack.includes(query) && (chapter === "all" || lesson.chapterId === chapter);
  });

  const grouped = new Map();
  matching.forEach((lesson) => {
    const id = lesson.chapterId || "autre";
    if (!grouped.has(id)) {
      grouped.set(id, { name: lesson.chapterName || "Autres ressources", lessons: [] });
    }
    grouped.get(id).lessons.push(lesson);
  });

  const container = $("#courses-list");
  if (container) {
    container.innerHTML = [...grouped.values()].map((group, idx) => `
      <section class="chapter-block">
        <h3 class="chapter-heading"><span class="chapter-number">${idx + 1}</span>${escapeHTML(group.name)}</h3>
        <div class="course-grid">${group.lessons.map((lesson) => {
          const links = [];
          normalizePdfs(lesson).forEach((pdf) => {
            const raw = typeof pdf === "string" ? pdf : (pdf.fichier || pdf.file || pdf.url || "");
            const label = typeof pdf === "string" ? "Ouvrir le PDF" : (pdf.titre || pdf.title || "Ouvrir le PDF");
            const url = safeURL(raw);
            if (url) {
              links.push(
                `<a class="resource-link" href="${escapeHTML(url)}" target="_blank" rel="noopener">▤ ${escapeHTML(label)}</a>`
              );
            }
          });
          (lesson.videos || []).forEach((video) => {
            const raw = typeof video === "string" ? video : (video.url || "");
            const label = typeof video === "string" ? "Voir la vidéo" : (video.title || video.titre || "Voir la vidéo");
            const url = safeURL(raw);
            if (url) {
              links.push(
                `<a class="resource-link" href="${escapeHTML(url)}" target="_blank" rel="noopener">▶ ${escapeHTML(label)}</a>`
              );
            }
          });
          return `
            <article class="course-card">
              <div class="meta">${escapeHTML(formatDate(lesson.date))}</div>
              <h4>${escapeHTML(lesson.title || "")}</h4>
              <p>${escapeHTML(lesson.summary || "")}</p>
              <div class="resource-links">${
                links.length ? links.join("") : `<span class="meta">Aucune ressource ajoutée.</span>`
              }</div>
            </article>
          `;
        }).join("")}</div>
      </section>
    `).join("");
  }

  const emptyEl = $("#courses-empty");
  if (emptyEl) {
    emptyEl.hidden = matching.length !== 0;
    if (matching.length === 0) {
      emptyEl.textContent = "Aucune séance ne correspond à votre recherche.";
    }
  }
}

function renderAssessments(items = []) {
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = items
    .filter((e) => (e.date || "") >= today)
    .sort((a, b) => (a.date || "").localeCompare(b.date || ""));
  const past = items
    .filter((e) => (e.date || "") < today)
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  const renderCard = (e, isPast) => {
    const topics = Array.isArray(e.topics) ? e.topics.join(", ") : (e.topics || "");
    return `
      <article class="card ${isPast ? "past-card" : ""}">
        <div class="meta">${escapeHTML(formatDate(e.date))} · ${escapeHTML(e.type || "Évaluation")}</div>
        <h4>${escapeHTML(e.title || e.competency || "")}</h4>
        ${e.competency ? `<div class="meta">${escapeHTML(e.competency)}</div>` : ""}
        <p><strong>Notions :</strong> ${escapeHTML(topics)}</p>
        <p class="meta"><strong>Documents :</strong> ${escapeHTML(e.allowed || e.allowedMaterials || "À préciser")}</p>
      </article>
    `;
  };

  if ($("#assessments-upcoming")) {
    $("#assessments-upcoming").innerHTML = upcoming.length
      ? upcoming.map((e) => renderCard(e, false)).join("")
      : `<p class="muted">Aucune évaluation à venir pour le moment.</p>`;
  }
  if ($("#assessments-past")) {
    $("#assessments-past").innerHTML = past.length
      ? past.map((e) => renderCard(e, true)).join("")
      : `<p class="muted">Aucune évaluation passée enregistrée.</p>`;
  }
}

function renderInfoObject(info = {}) {
  const el = $("#info-content");
  if (!el) return;
  const rulesHtml = (info.rules || []).map((r) => `<li>${escapeHTML(r)}</li>`).join("");
  const linksHtml = (info.links || []).map((l) => {
    const url = safeURL(l.url);
    return url ? `<li><a href="${escapeHTML(url)}" target="_blank" rel="noopener">${escapeHTML(l.label || url)}</a></li>` : "";
  }).join("");

  el.innerHTML = `
    <article class="info-card">
      <h4>Règles de classe</h4>
      <ul>${rulesHtml}</ul>
    </article>
    <article class="info-card">
      <h4>Récupération</h4>
      <p>${escapeHTML(info.recovery || "À confirmer.")}</p>
    </article>
    <article class="info-card">
      <h4>Liens utiles</h4>
      <ul>${linksHtml}</ul>
    </article>
  `;
}

function renderInfo(infoData) {
  const el = $("#info-content");
  if (!el) return;

  if (Array.isArray(infoData)) {
    el.innerHTML = infoData.map((block) => {
      const linksHtml = Array.isArray(block.links)
        ? `<ul>${block.links.map((l) => {
            const url = safeURL(l.url);
            return url ? `<li><a href="${escapeHTML(url)}" target="_blank" rel="noopener">${escapeHTML(l.label || url)}</a></li>` : "";
          }).join("")}</ul>`
        : "";
      return `
        <article class="info-card">
          <h4>${escapeHTML(block.icon ? `${block.icon} ` : "")}${escapeHTML(block.title || "")}</h4>
          ${block.text ? `<p>${escapeHTML(block.text)}</p>` : ""}
          ${linksHtml}
        </article>
      `;
    }).join("");
    return;
  }

  renderInfoObject(infoData || {});
}

function initTheme() {
  const saved = localStorage.getItem("theme") || "light";
  document.documentElement.setAttribute("data-theme", saved);
  const btn = $("#theme-toggle");
  if (btn) {
    btn.setAttribute("aria-pressed", String(saved === "dark"));
    btn.textContent = saved === "dark" ? "Mode clair" : "Mode sombre";
    btn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
      btn.setAttribute("aria-pressed", String(next === "dark"));
      btn.textContent = next === "dark" ? "Mode clair" : "Mode sombre";
    });
  }
}

async function initSite() {
  initTheme();
  try {
    const res = await fetch("./data/data.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    siteData = await res.json();

    if (siteData.site?.title) {
      if ($("#site-title")) $("#site-title").textContent = siteData.site.title;
      document.title = siteData.site.title;
    }
    if (siteData.site?.subtitle && $("#site-subtitle")) {
      $("#site-subtitle").textContent = siteData.site.subtitle;
    }
    if (siteData.site?.schoolYear && $("#site-year")) {
      $("#site-year").textContent = `Année scolaire ${siteData.site.schoolYear}`;
    }

    renderAnnouncements(siteData.announcements || []);
    populateChapterFilter(siteData.lessons || []);
    updateCourseResults();
    renderAssessments(siteData.evaluations || siteData.assessments || []);
    renderInfo(siteData.practicalInfo || siteData.info || []);
  } catch (err) {
    console.error("Erreur chargement data/data.json :", err);
    const emptyEl = $("#courses-empty");
    if (emptyEl) {
      emptyEl.hidden = false;
      emptyEl.textContent = `Impossible de charger data/data.json (${err.message}). Vérifie la syntaxe JSON et le chemin.`;
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initSite();
  $("#course-search")?.addEventListener("input", updateCourseResults);
  $("#chapter-filter")?.addEventListener("change", updateCourseResults);
});
