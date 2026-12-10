/* Render the paper, project, and funding lists in the template's layout. */
function node(name, className, text) {
  const el = document.createElement(name);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function link(text, href) {
  const el = node("a", "", text);
  el.href = href;
  if (href.startsWith("https://")) {
    el.target = "_blank";
    el.rel = "noopener";
  }
  return el;
}

function appendLinks(parent, links) {
  parent.append("[ ");
  links.forEach((item, index) => {
    if (index > 0) parent.append(" | ");
    parent.append(item);
  });
  parent.append(" ]");
  return parent;
}

function renderProfileLinks() {
  const target = document.getElementById("profile-links");
  if (!target) return;
  const isCv = document.body.dataset.page === "cv";
  const items = [
    [isCv ? siteProfile.email : "Email", "mailto:" + siteProfile.email],
    ["GitHub", siteProfile.github],
    ["Google Scholar", siteProfile.scholar]
  ];
  if (!isCv) items.splice(2, 0, ["CV", "cv.html"]);
  items.forEach(([text, href], index) => {
    if (index && isCv) target.append(node("span", "sep", "/"), node("wbr"));
    else if (index) target.append(" / ");
    target.append(link(text, href));
  });
}

function renderPaper(paper, index, showNote) {
  const item = node("li", "publication");
  const title = node("div", "papertitle", paper.title);
  const rest = node("div", "paper_rest");
  paper.authors.forEach((author, i) => {
    if (i) rest.append(", ");
    rest.append(author === siteProfile.name ? node("strong", "", author) : author);
  });
  rest.append(node("br"));
  const citation = paper.journal + " " + paper.year + ", " + paper.volume + ", " + paper.locator + ".";
  const venue = node("span", "paper-venue");
  venue.append(node("i", "", citation));
  rest.append(venue, " · " + paper.credit + " ");

  const links = [link("Paper", "https://doi.org/" + paper.doi)];
  if (paper.code) links.push(link("Code", paper.code));

  const detail = node("div", "abstract-container detail-container");
  if (showNote && paper.summary) {
    const button = node("button", "abstract-toggle detail-toggle", "Research note");
    const content = node("div", "abstract-content detail-content");
    content.id = "research-note-" + index;
    content.hidden = true;
    content.append(node("p", "", paper.summary));
    button.type = "button";
    button.setAttribute("aria-controls", content.id);
    button.setAttribute("aria-expanded", "false");
    button.addEventListener("click", () => {
      content.hidden = !content.hidden;
      button.setAttribute("aria-expanded", String(!content.hidden));
      button.textContent = content.hidden ? "Research note" : "Hide research note";
    });
    detail.append(content);
    links.push(button);
  }

  rest.append(appendLinks(node("span", "paper-links"), links));
  item.append(title, rest);
  if (detail.childElementCount) item.append(detail);
  item.append(node("div", "paper_bottom_space"));
  return item;
}

function renderPublications() {
  const selected = document.getElementById("selected-papers-list");
  if (selected) {
    getSelectedPublications().forEach((paper, index) => selected.append(renderPaper(paper, index, false)));
  }
  const full = document.getElementById("publications-list");
  if (full) {
    const showNotes = document.body.dataset.page === "publications";
    getPublications().forEach((paper, index) => full.append(renderPaper(paper, index, showNotes)));
  }
}

function renderProjects() {
  const list = document.getElementById("projects-list");
  if (!list) return;
  const full = document.body.dataset.page === "projects";
  (full ? projects : getSelectedProjects()).forEach(project => {
    const item = node("li", "project-item");
    item.dataset.projectId = project.id;
    const overview = node("div", "project-overview");
    const resources = appendLinks(node("span", "paper-links"),
      project.links.map(resource => link(resource.text, resource.url)));
    if (full) {
      item.id = project.id;
      const content = node("div", "project-content");
      const metadata = node("div", "paper_rest");
      metadata.append(project.area + " · ", node("span", "", project.status));
      overview.append(
        node("div", "project-title", project.title),
        metadata,
        node("p", "project-description", project.summary)
      );
      content.append(
        overview,
        ...project.description.split("\n\n").map(paragraph => node("p", "project-description", paragraph)),
        node("div", "paper_rest", "Methods: " + project.tags.join(", ")),
        resources
      );
      item.append(content);
    } else {
      const title = node("strong");
      title.append(link(project.title, "projects.html#" + project.id));
      overview.append(title, node("br"), project.summary + " ", resources);
      item.append(overview);
    }
    list.append(item);
  });
}

function renderFunding() {
  const list = document.getElementById("funded-research");
  if (!list) return;
  const role = list.dataset.projectRole;
  const item = node("li");
  item.append(
    node("strong", "", fundedResearch.title),
    node("br"),
    fundedResearch.funding,
    node("br"),
    role ? role + " · " + fundedResearch.period : fundedResearch.period
  );
  list.append(item);
}

document.addEventListener("DOMContentLoaded", () => {
  renderProfileLinks();
  renderPublications();
  renderProjects();
  renderFunding();
  initializeDarkMode();
  initializeBackToTop();
});
