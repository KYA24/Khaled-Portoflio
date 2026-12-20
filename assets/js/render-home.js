async function renderHome() {
  renderShell("home");
  try {
    const data = await loadPortfolioData();
    const { profile, projects, skills, careerPaths, certificates, achievements, leadership } = data;
    const achievementImage = (item) => {
      const linkedProject = projects.find((project) => (item.relatedProjects || []).includes(project.id) && project.image);
      return {
        src: linkedProject?.image || item.image,
        alt: linkedProject?.imageAlt || item.imageAlt || item.title
      };
    };
    const nameParts = escapeHTML(t(profile.name)).split(" ");
    document.querySelector("[data-home-name]").innerHTML = `${nameParts[0] || ""} <em>${nameParts.slice(1).join(" ")}</em>`;
    document.querySelector("[data-home-role]").textContent = t(profile.role);
    document.querySelector("[data-home-bio]").textContent = t(profile.bio);

    document.querySelector("[data-home-experience]").innerHTML = (profile.experience || []).map((entry) => `
      <article class="achievement-card">
        <h3 class="pt">${escapeHTML(t(entry.title))}</h3>
        <div class="ps">${escapeHTML(t(entry.organization))} · ${escapeHTML(t(entry.period))}</div>
        <p class="pd">${escapeHTML(t(entry.description))}</p>
      </article>`).join("");
    document.querySelector("[data-home-stats]").innerHTML = (profile.stats || []).map((stat) => `
      <div class="st"><span class="stn">${escapeHTML(stat.value)}</span><div class="stl">${escapeHTML(t(stat.label))}</div></div>`).join("");

    document.querySelector("[data-home-career-paths]").innerHTML = (careerPaths || []).map((path) => {
      const pathSkills = resolveSkills(path.skills, skills).slice(0, 3);
      const pathCertificates = (path.certificates || [])
        .map((certId) => findById(certificates, certId))
        .filter((certificate) => certificate && certificate.image)
        .slice(0, 2);
      const visualItems = [
        ...(path.directWorks || []).filter((work) => work.image).slice(0, 2).map((work) => ({
          image: work.image,
          title: work.title,
          label: pageTitle("عمل", "Work")
        })),
        ...pathCertificates.map((certificate) => ({
          image: certificate.image,
          title: certificate.name,
          label: pageTitle("شهادة", "Cert")
        }))
      ].slice(0, 4);
      return `
        <a class="career-card career-card-link" href="career-path.html?id=${encodeURIComponent(path.id)}">
          <div class="career-visual-map">
            ${visualItems.map((item, index) => `
              <div class="career-visual-item ${index === 0 ? "primary" : ""}">
                <img src="${escapeHTML(item.image)}" alt="${escapeHTML(t(item.title))}" loading="lazy" onerror="this.closest('.career-visual-item').remove()">
                <span>${escapeHTML(item.label)}</span>
              </div>`).join("")}
          </div>
          <div class="career-head">
            <div class="career-icon">${escapeHTML(path.icon)}</div>
            <div>
              <h3 class="career-title">${escapeHTML(t(path.title))}</h3>
              <p class="career-desc">${escapeHTML(t(path.summary) || t(path.description))}</p>
            </div>
          </div>
          <div class="career-mini-skills">
            ${pathSkills.map((skill) => `<span>${escapeHTML(t(skill.name))}</span>`).join("")}
          </div>
          <div class="career-open">${pageTitle("فتح المسار", "Open path")} <span>→</span></div>
        </a>`;
    }).join("");

    const latestUpdates = achievements
      .filter((item) => item.updatedAt)
      .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
      .slice(0, 3);
    document.querySelector("[data-home-updates]").innerHTML = latestUpdates.length
      ? latestUpdates.map((item) => `
        <div class="achievement-card update-card">
          ${achievementImage(item).src ? `<div class="achievement-media"><img class="achievement-img" src="${escapeHTML(achievementImage(item).src)}" alt="${escapeHTML(t(achievementImage(item).alt))}" loading="lazy" data-full-image onerror="this.closest('.achievement-media').remove()"></div>` : ""}
          <div class="pcard-top">
            <div><div class="pt">${escapeHTML(t(item.title))}</div><div class="ps">${escapeHTML(item.updatedAt || item.year || "")}</div></div>
            <span class="badge badge-featured">${pageTitle("جديد", "New")}</span>
          </div>
          <div class="pd">${escapeHTML(t(item.description))}</div>
          <div class="tags">
            ${item.url ? `<a class="lnk" href="${escapeHTML(item.url)}" target="_blank" rel="noreferrer">${pageTitle("فتح الرابط", "Open link")}</a>` : ""}
            <a class="lnk" href="achievements.html">${pageTitle("كل الإنجازات", "All achievements")}</a>
          </div>
        </div>`).join("")
      : `<div class="empty">${pageTitle("لا توجد تحديثات حديثة بعد.", "No recent updates yet.")}</div>`;

    document.querySelector("[data-featured-projects]").innerHTML = sortProjectsForDisplay(projects.filter((project) => project.featured)).slice(0, 3).map((project) => projectCard(project, skills)).join("");

    const homeSkills = (profile.highlights || skills.flatMap((skill) => skill.items || [])).slice(0, 18);
    document.querySelector("[data-home-skills]").innerHTML = homeSkills.map((item) => `<span class="hsc"><span class="hsc-dot"></span>${escapeHTML(item)}</span>`).join("");

    document.querySelector("[data-home-certificates]").innerHTML = certificates.slice(0, 5).map((certificate) => `
      <div class="cc-row"><div><div class="cc-name">${escapeHTML(t(certificate.name))}</div><div class="cc-org">${escapeHTML(t(certificate.issuer))}</div></div><div class="cc-yr">${escapeHTML(certificate.year)}</div></div>`).join("");

    document.querySelector("[data-home-achievements]").innerHTML = achievements.filter((item) => item.featured).slice(0, 3).map((item) => `
      <div class="achievement-card">${achievementImage(item).src ? `<div class="achievement-media"><img class="achievement-img" src="${escapeHTML(achievementImage(item).src)}" alt="${escapeHTML(t(achievementImage(item).alt))}" loading="lazy" data-full-image onerror="this.closest('.achievement-media').remove()"></div>` : ""}<div class="pt">${escapeHTML(t(item.title))}</div><div class="pd">${escapeHTML(t(item.description))}</div><div class="tags"><span class="badge badge-featured">${escapeHTML(item.year)}</span></div></div>`).join("");

    document.querySelector("[data-home-leadership]").innerHTML = leadership.slice(0, 4).map((item) => `
      <div class="tlc"><div class="tlc-ico">${item.icon || "•"}</div><div><div class="tlc-t">${escapeHTML(t(item.title))}</div><div class="tlc-o">${escapeHTML(t(item.organization))}</div></div></div>`).join("");
  } catch (error) {
    showError("[data-home-root]", pageTitle("تعذر تحميل بيانات الموقع.", "Could not load site data."));
    console.error(error);
  }
}

document.addEventListener("DOMContentLoaded", renderHome);
window.addEventListener("portfolio:prefs", renderHome);
