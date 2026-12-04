/* Associate one locally hosted figure with each published DOI. */
const publicationFigures = {
  "10.1002/adma.72939": {
    file: "adma-e72939.png",
    source: "Fig. 5",
    alt: "Density functional theory results for oxygen reduction, including free energies, orbital densities, and charge and spin distributions at Fe-cluster interfaces.",
    credit: "© 2026 Wiley-VCH GmbH"
  },
  "10.1002/anie.202523272": {
    file: "anie-e23272.png",
    source: "Fig. 5",
    alt: "Computed interfacial water configurations, hydroxyl hydrogenation dynamics, and proton transfer at two Pd-based interfaces.",
    credit: "© 2026 Wiley-VCH GmbH"
  },
  "10.1021/acs.chemmater.5c02049": {
    file: "cm-5c02049.png",
    source: "Fig. 5",
    alt: "Humid-oxygen characterizations, calculated charge-density differences for oxygen adsorption, and the proposed LiOH reaction mechanism.",
    credit: "© 2025 American Chemical Society"
  },
  "10.1021/acsenergylett.5c01768": {
    file: "ael-5c01768.png",
    source: "Fig. 4",
    alt: "Calculated free-energy profiles and corresponding pathways for CO₂ reduction in DMSO and DME electrolytes.",
    credit: "© 2025 American Chemical Society"
  },
  "10.1021/acs.nanolett.5c02744": {
    file: "nl-5c02744.png",
    source: "Fig. 4",
    alt: "In situ spectra and theoretical analysis of oxygen reduction on Sn–Co diatomic and single-atom sites.",
    credit: "© 2025 American Chemical Society"
  },
  "10.1002/anie.202422920": {
    file: "anie-e202422920.png",
    source: "Fig. 4",
    alt: "In situ characterization, charge-density and electronic-structure calculations, and oxygen reduction pathways for planar and curved Fe–N–C.",
    credit: "© 2025 Wiley-VCH GmbH"
  },
  "10.1021/jacs.3c13111": {
    file: "jacs-3c13111.png",
    source: "Fig. 2",
    alt: "Oxygen reduction activity, in situ Raman spectra, and first-principles calculations of Fe–N–C with and without pyridinic nitrogen vacancies.",
    credit: "© 2024 American Chemical Society"
  },
  "10.1021/jacs.3c02288": {
    file: "jacs-3c02288.png",
    source: "Fig. 4",
    alt: "In situ spectroscopy and calculated oxygen evolution free-energy profiles for Fe–V oxyhydroxide and reference catalysts.",
    credit: "© 2023 American Chemical Society"
  },
  "10.1039/d1ta07791k": {
    file: "jmca-d1ta07791k.png",
    source: "Fig. 9",
    alt: "Ab initio molecular dynamics snapshots of the Volmer and Heyrovsky steps on axial-oxygen-coordinated NiN₄.",
    credit: "© 2021 The Royal Society of Chemistry"
  },
  "10.1016/j.coelec.2026.101848": {
    file: "coelec-101848.png",
    source: "Graphical abstract",
    alt: "Overview of multiscale modeling, generative catalyst design, and AI-enabled experiments in electrocatalysis.",
    circular: true
  },
  "10.1021/jacsau.5c01198": {
    file: "jacsau-5c01198.png",
    source: "Fig. 1",
    alt: "Workflow linking active learning, a variable-charge neural network potential, and constant-potential molecular dynamics.",
    credit: "© 2025 The Authors"
  },
  "10.1093/nsr/nwaf372": {
    file: "nsr-nwaf372.png",
    source: "Framework overview",
    alt: "eNRRCrew architecture for literature extraction, knowledge-graph retrieval, and multi-agent catalyst analysis.",
    credit: "Icons: Flaticon"
  },
  "10.1021/jacs.2c08743": {
    file: "jacs-2c08743.png",
    source: "Fig. 3",
    alt: "Potential- and pH-dependent adsorption energies and oxygen reduction free-energy profiles for pyridinic Fe–N–C.",
    credit: "© 2022 American Chemical Society"
  }
};

const projectFigures = {
  enrrcrew: {
    ...publicationFigures["10.1093/nsr/nwaf372"],
    doi: "10.1093/nsr/nwaf372"
  },
  "nitrate-screening": {
    path: "figures/projects/llm-bo-toc.png",
    source: "Graphical abstract",
    alt: "Graphical abstract comparing text embeddings and structured chemical similarity for LLM-guided Bayesian optimization of nitrate electroreduction."
  },
  "fe-n-c": {
    ...publicationFigures["10.1021/jacs.2c08743"],
    doi: "10.1021/jacs.2c08743"
  }
};

document.addEventListener("DOMContentLoaded", () => {
  const doiPrefix = "https://doi.org/";
  const paperEntries = document.querySelectorAll("#publications-list > .publication, #selected-papers-list > .publication");
  const projectEntries = document.querySelectorAll("#projects-list > .project-item");
  if (!paperEntries.length && !projectEntries.length) return;

  const lightbox = node("dialog", "publication-lightbox");
  lightbox.setAttribute("aria-label", "Enlarged research figure");
  const largeImage = node("img", "publication-lightbox-image");
  const closeImage = node("button", "publication-lightbox-image-button");
  closeImage.type = "button";
  closeImage.autofocus = true;
  closeImage.setAttribute("aria-label", "Close enlarged figure");
  closeImage.append(largeImage);
  const lightboxHint = node("p", "publication-lightbox-hint", "Click image again to close");
  lightbox.append(closeImage, lightboxHint);
  document.body.append(lightbox);

  let opener;
  closeImage.addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener("close", () => {
    document.body.classList.remove("publication-figure-open");
    if (opener) opener.focus({ preventScroll: true });
  });

  function makePreview(preview, sourceHref) {
    const figure = node("figure", "publication-preview");
    const image = node("img", "publication-preview-image");
    image.src = preview.path || "figures/publications/" + preview.file;
    image.alt = preview.alt;
    image.loading = "lazy";
    image.decoding = "async";
    image.classList.toggle("publication-figure-circle", Boolean(preview.circular));
    const enlarge = node("a", "publication-preview-link");
    enlarge.href = image.src;
    enlarge.setAttribute("aria-label", "Enlarge figure: " + preview.alt);
    enlarge.setAttribute("aria-haspopup", "dialog");
    enlarge.append(image);
    enlarge.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || typeof lightbox.showModal !== "function") return;
      event.preventDefault();
      opener = enlarge;
      largeImage.src = image.src;
      largeImage.alt = image.alt;
      largeImage.classList.toggle("publication-figure-circle", Boolean(preview.circular));
      lightbox.showModal();
      document.body.classList.add("publication-figure-open");
    });

    const caption = node("figcaption", "publication-preview-caption");
    caption.append(sourceHref ? link(preview.source, sourceHref) : preview.source);
    if (preview.credit) caption.append(node("span", "publication-preview-credit", preview.credit));
    figure.append(enlarge, caption);
    return figure;
  }

  for (const entry of paperEntries) {
    const paperLink = entry.querySelector('a[href^="https://doi.org/"]');
    if (!paperLink) continue;
    const preview = publicationFigures[paperLink.href.slice(doiPrefix.length).toLowerCase()];
    if (!preview) continue;

    const details = node("div", "publication-details");
    details.append(...entry.childNodes);
    entry.classList.add("publication-with-figure");
    entry.append(makePreview(preview, paperLink.href), details);
  }

  for (const entry of projectEntries) {
    const preview = projectFigures[entry.dataset.projectId];
    const overview = entry.querySelector(".project-overview");
    if (!preview || !overview) continue;

    const details = node("div", "project-figure-details");
    details.append(...overview.childNodes);
    overview.classList.add("project-with-figure");
    overview.append(makePreview(preview, preview.doi ? doiPrefix + preview.doi : ""), details);
  }
});
