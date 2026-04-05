const form = document.getElementById("questionnaire");
const summary = document.getElementById("summary");
const results = document.getElementById("results");
const template = document.getElementById("result-template");
const warningBox = document.getElementById("warningBox");

let programmes = [];

function includesOrAny(list, value) {
  return Array.isArray(list) && list.includes(value);
}

function matchesProgramme(programme, reponses) {
  if (programme.residentQuebec && reponses.residentQuebec !== "oui") return null;
  if (!includesOrAny(programme.nbEnfants, reponses.nbEnfants)) return null;
  if (!includesOrAny(programme.ageJeuneEnfant, reponses.ageJeuneEnfant)) return null;
  if (!includesOrAny(programme.parentalite, reponses.parentalite)) return null;
  if (!includesOrAny(programme.revenu, reponses.revenu)) return null;
  if (!includesOrAny(programme.besoinsParticuliers, reponses.besoinsParticuliers)) return null;

  let score = 0;

  if (programme.besoins.includes(reponses.besoin)) score += 4;
  if (reponses.urgenceMaintenant && programme.urgence) score += 6;
  if (reponses.parentalite === "oui" && programme.besoins.includes("parental")) score += 2;
  if (reponses.besoinsParticuliers === "oui" && programme.besoins.includes("handicap")) score += 3;
  if (reponses.revenu === "faible" && programme.besoins.includes("budget")) score += 1.5;
  if (reponses.ageJeuneEnfant === "grossesse" && programme.ageJeuneEnfant.includes("grossesse")) score += 2;
  if (reponses.ageJeuneEnfant === "0-4" && programme.ageJeuneEnfant.includes("0-4")) score += 1.5;

  return score;
}

function buildSummary(reponses, count) {
  if (reponses.residentQuebec !== "oui") {
    return "Cet outil vise surtout les familles qui habitent au Québec. Les résultats peuvent être incomplets si ce n'est pas votre cas.";
  }

  if (count === 0) {
    return "Aucune ressource n'a été repérée avec ces réponses. Essayez une autre catégorie d'aide ou vérifiez les ressources officielles.";
  }

  if (reponses.urgenceMaintenant) {
    return `${count} ressource${count > 1 ? "s" : ""} utile${count > 1 ? "s" : ""} a été priorisée${count > 1 ? "es" : "e"} pour une aide plus rapide. Commencez par les premières fiches.`;
  }

  return `${count} ressource${count > 1 ? "s" : ""} ${count > 1 ? "pourraient être utiles" : "pourrait être utile"} à votre famille. Vérifiez toujours les conditions officielles avant de faire une demande.`;
}

function renderEmptyState(message = "Aucun résultat pour le moment.") {
  results.innerHTML = `<div class="empty-state">${message}</div>`;
}

function renderResults(programmesCorrespondants) {
  results.innerHTML = "";

  if (programmesCorrespondants.length === 0) {
    renderEmptyState();
    return;
  }

  for (const programme of programmesCorrespondants) {
    const clone = template.content.cloneNode(true);
    clone.querySelector(".result-category").textContent = `${programme.categorie} · ${programme.niveau}`;
    clone.querySelector(".result-title").textContent = programme.nom;

    const typeBadge = document.createElement("span");
    typeBadge.className = "result-type";
    typeBadge.textContent = programme.typeRessource ?? "Ressource";
    clone.querySelector(".result-top > div").appendChild(typeBadge);

    clone.querySelector(".result-status").textContent = programme.statut;
    clone.querySelector(".result-why").textContent = programme.resume;
    clone.querySelector(".result-apply").textContent = programme.demande;
    clone.querySelector(".result-verified").textContent = `Dernière vérification : ${programme.verification}`;
    clone.querySelector(".result-notes").textContent = programme.notes;

    const link = clone.querySelector(".result-link");
    link.href = programme.url;

    const documents = clone.querySelector(".result-documents");
    for (const item of programme.documents) {
      const li = document.createElement("li");
      li.textContent = item;
      documents.appendChild(li);
    }

    const conditions = clone.querySelector(".result-conditions");
    for (const item of programme.conditions) {
      const li = document.createElement("li");
      li.textContent = item;
      conditions.appendChild(li);
    }

    results.appendChild(clone);
  }
}

function updateWarningBox(reponses) {
  const messages = [];

  if (reponses.urgenceMaintenant || reponses.besoin === "urgence") {
    messages.push(`
      <strong>Besoin d'aide maintenant</strong>
      Commencez par les premières fiches. Si la situation est urgente pour le logement, la nourriture, la sécurité ou les finances immédiates, utilisez les ressources de référence rapide comme le 211 et les services gouvernementaux de première ligne.
    `);
  }

  if (reponses.besoin === "budget") {
    messages.push(`
      <strong>Attention aux faux services de règlement de dettes</strong>
      Méfiez-vous des promesses de réduction rapide de dettes, des frais d'avance et des offres qui mettent de la pression pour signer.
    `);
  }

  if (messages.length === 0) {
    warningBox.classList.add("hidden");
    warningBox.innerHTML = "";
    return;
  }

  warningBox.classList.remove("hidden");
  warningBox.innerHTML = messages.join("");
}

async function loadProgrammes() {
  try {
    const response = await fetch("./programmes.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    programmes = await response.json();
    renderEmptyState("Remplissez le questionnaire pour voir les résultats.");
  } catch (error) {
    summary.textContent = "Impossible de charger les ressources.";
    renderEmptyState("Le fichier de données n'a pas pu être chargé. Ouvrez l'application avec un petit serveur local pour permettre la lecture de programmes.json.");
    console.error(error);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const reponses = {
    residentQuebec: String(formData.get("residentQuebec")),
    nbEnfants: String(formData.get("nbEnfants")),
    ageJeuneEnfant: String(formData.get("ageJeuneEnfant")),
    parentalite: String(formData.get("parentalite")),
    besoin: String(formData.get("besoin")),
    revenu: String(formData.get("revenu")),
    besoinsParticuliers: String(formData.get("besoinsParticuliers")),
    urgenceMaintenant: formData.get("urgenceMaintenant") === "on"
  };

  const programmesCorrespondants = programmes
    .map((programme) => {
      const score = matchesProgramme(programme, reponses);
      return score === null ? null : { ...programme, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);

  summary.textContent = buildSummary(reponses, programmesCorrespondants.length);
  updateWarningBox(reponses);
  renderResults(programmesCorrespondants);
});

renderEmptyState("Chargement des ressources...");
loadProgrammes();
