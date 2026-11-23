/* LOCATION — Recherche intelligente (Version robuste) */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Récupération des éléments
  const searchForm = document.getElementById('search-form');
  const searchInput = document.getElementById('search-input');
  const resultsContainer = document.getElementById('search-results-container');
  const searchPage = document.getElementById('search-page');
  const aiSummaryText = document.getElementById('ai-summary-text');
  const propertiesGrid = document.getElementById('properties-grid');
  const searchRefine = document.getElementById('search-refine');
  const searchRefineText = document.getElementById('search-refine-text');
  const searchEmpty = document.getElementById('search-empty');
  const allCards = Array.from(document.querySelectorAll('.card-vertical'));

  if (!searchForm) return;

  // 2. Interception de la recherche
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault(); // Empêche le rechargement de la page
    const query = searchInput.value.trim().toLowerCase();

    // Si vide, on ne fait rien (ou on remet l'état initial)
    if (query.length === 0) {
      resultsContainer.hidden = true;
      searchPage.classList.remove('is-searching');
      return;
    }

    // 3. Analyse des critères
    const types = ['chambre', 'studio', 'appartement', 'maison', 'villa'];
    const cities = ['calavi', 'cotonou', 'akpakpa', 'fidjrosse', 'porto', 'parakou', 'abomey'];
    
    let detectedType = null;
    let detectedCity = null;
    let detectedPrice = null;

    // Détection du type
    types.forEach(t => { if (query.includes(t)) detectedType = t; });
    
    // Détection de la ville
    cities.forEach(c => { if (query.includes(c)) detectedCity = c; });

    // Détection du prix (ex: "30000")
    const priceMatch = query.match(/\d{4,6}/);
    if (priceMatch) detectedPrice = parseInt(priceMatch[0], 10);

    // 4. Comptage des critères
    let criteriaCount = 0;
    if (detectedType) criteriaCount++;
    if (detectedCity) criteriaCount++;
    if (detectedPrice) criteriaCount++;

    // 5. Affichage des résultats
    searchPage.classList.add('is-searching');
    resultsContainer.hidden = false;

    if (criteriaCount < 2) {
      // Pas assez de critères
      searchRefine.hidden = false;
      propertiesGrid.style.display = 'none';
      searchEmpty.hidden = true;
      searchRefineText.textContent = "Ajoutez une ville ou un prix maximum pour affiner votre recherche.";
      aiSummaryText.textContent = "";
      return;
    }

    // Assez de critères : on filtre
    searchRefine.hidden = true;
    propertiesGrid.style.display = 'flex'; // ou 'grid'
    
    let visibleCount = 0;
    
    allCards.forEach(card => {
      const cardType = card.dataset.type;
      const cardCity = card.dataset.city;
      const cardPrice = parseInt(card.dataset.price, 10);

      let match = true;
      if (detectedType && cardType !== detectedType) match = false;
      if (detectedCity && cardCity !== detectedCity) match = false;
      if (detectedPrice && cardPrice > detectedPrice) match = false;

      if (match) {
        card.style.display = '';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    // Mise à jour du résumé IA
    if (visibleCount === 0) {
      searchEmpty.hidden = false;
      propertiesGrid.style.display = 'none';
      aiSummaryText.innerHTML = `J'ai trouvé 0 logement pour votre recherche.`;
    } else {
      searchEmpty.hidden = true;
      propertiesGrid.style.display = 'grid';
      aiSummaryText.innerHTML = `J'ai trouvé <strong>${visibleCount} logement(s)</strong> pour votre recherche.`;
    }
  });

  // (Optionnel) Gérer le clic sur les suggestions pour remplir l'input
  document.querySelectorAll('.search-suggestion').forEach(btn => {
    btn.addEventListener('click', () => {
      searchInput.value = btn.textContent;
      // Déclencher la recherche manuellement
      searchForm.dispatchEvent(new Event('submit'));
    });
  });
});
