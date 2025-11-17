const API_BASE = "https://restcountries.com/v3.1";
const PER_PAGE = 10;
let countriesData = [];
let currentPage = 1;

/** Utilidades de la UI **/
function showLoader(show) {
    $("#loader").toggle(show);
}
function showError(message) {
    if (message) $("#error").text(message).show();
    else $("#error").hide().text("");
}

/** Fetch de países para la lista **/
async function fetchCountries({ name, region, currency }) {
    let url = "";
    const fields = "name,flags,capital,region,population,cca2,cca3";

    if (name) url = `${API_BASE}/name/${encodeURIComponent(name)}?fields=${fields}`;
    else if (region) url = `${API_BASE}/region/${encodeURIComponent(region)}?fields=${fields}`;
    else if (currency) url = `${API_BASE}/currency/${encodeURIComponent(currency)}?fields=${fields}`;
    else url = `${API_BASE}/all?fields=${fields}`;

    const response = await fetch(url);
    if (response.status === 404) return [];
    if (!response.ok) throw new Error(`Error ${response.status}`);
    return response.json();
}

/** Fetch de un país individual para el modal **/
async function fetchCountryDetails(name) {
    const fields = "name,flags,capital,region,population,cca2,cca3,subregion,borders,currencies,languages,area,maps";
    const url = `${API_BASE}/name/${encodeURIComponent(name)}?fullText=true&fields=${fields}`;
    
    const response = await fetch(url);
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Error ${response.status}`);
    return (await response.json())[0];
}

/** Renderizar página de países **/
function renderCountriesPage(page = 1) {
    $("#results").empty();
    $("#pagination").empty();

    const total = countriesData.length;
    if (total === 0) {
        showError("No se encontraron resultados.");
        return;
    }
    showError(null);

    currentPage = page;
    const start = (page - 1) * PER_PAGE;
    const end = start + PER_PAGE;
    const slice = countriesData.slice(start, end);

    slice.forEach(country => {
        const name = country.name.common;
        const flag = country.flags?.svg || "";
        const capital = country.capital?.[0] || "N/A";
        const region = country.region || "N/A";
        const population = country.population?.toLocaleString('es-ES') || "N/A";

        const $col = $(`
            <div class="col-12 col-sm-6 col-md-4 col-lg-3">
                <div class="card text-center h-100 shadow-sm cursor-pointer" data-name="${name}">
                    <img src="${flag}" alt="Bandera de ${name}" class="country-flag mt-3 mx-auto" />
                    <div class="card-body">
                        <h5 class="card-title fw-bold">${name}</h5>
                        <p class="card-text small mb-1"><strong>Capital:</strong> ${capital}</p>
                        <p class="card-text small mb-1"><strong>Región:</strong> ${region}</p>
                        <p class="card-text small"><strong>Población:</strong> ${population}</p>
                    </div>
                </div>
            </div>
        `);

        $col.find(".card").on("click", async () => {
            showLoader(true);
            try {
                const details = await fetchCountryDetails(name);
                if (details) openCountryModal(details);
                else showError("No se encontraron detalles del país.");
            } catch (err) {
                console.error(err);
                showError("Error al obtener los detalles del país.");
            } finally {
                showLoader(false);
            }
        });

        $("#results").append($col);
    });

    renderPagination(total);
}

/** Paginación compacta con puntos "..." **/
function renderPagination(totalItems) {
    const totalPages = Math.ceil(totalItems / PER_PAGE);
    if (totalPages <= 1) return;

    const $pagination = $("#pagination");
    const delta = 2; // número de páginas antes/después de la página actual
    const range = [];
    const rangeWithDots = [];
    let l;

    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
            range.push(i);
        }
    }

    for (let i of range) {
        if (l) {
            if (i - l === 2) rangeWithDots.push(l + 1);
            else if (i - l > 2) rangeWithDots.push('...');
        }
        rangeWithDots.push(i);
        l = i;
    }

    // Botón Anterior
    const prevDisabled = currentPage === 1 ? "disabled" : "";
    $pagination.append(`<li class="page-item ${prevDisabled}"><a class="page-link" href="#" data-page="${currentPage - 1}">Anterior</a></li>`);

    // Páginas
    rangeWithDots.forEach(p => {
        if (p === '...') $pagination.append(`<li class="page-item disabled"><span class="page-link">…</span></li>`);
        else {
            const active = p === currentPage ? "active" : "";
            $pagination.append(`<li class="page-item ${active}"><a class="page-link" href="#" data-page="${p}">${p}</a></li>`);
        }
    });

    // Botón Siguiente
    const nextDisabled = currentPage === totalPages ? "disabled" : "";
    $pagination.append(`<li class="page-item ${nextDisabled}"><a class="page-link" href="#" data-page="${currentPage + 1}">Siguiente</a></li>`);
}

/** Modal con detalles del país **/
function openCountryModal(country) {
    const currencies = country.currencies
        ? Object.values(country.currencies).map(c => `${c.name} (${c.symbol || '-'})`).join(", ")
        : "N/A";
    const languages = country.languages
        ? Object.values(country.languages).join(", ")
        : "N/A";
    const borders = country.borders?.length ? country.borders.join(", ") : "Sin fronteras.";
    const area = country.area ? `${country.area.toLocaleString('es-ES')} km²` : "N/A";

    const modalHTML = `
        <div class="text-center mb-4">
            <img src="${country.flags?.svg}" alt="Bandera" class="country-flag mb-3 shadow-sm">
            <h4 class="fw-bold">${country.name.common}</h4>
            <p class="text-muted mb-0">${country.name.official}</p>
        </div>
        <ul class="list-group list-group-flush small">
            <li class="list-group-item"><strong>Capital:</strong> ${country.capital?.[0] || 'N/A'}</li>
            <li class="list-group-item"><strong>Región/Subregión:</strong> ${country.region || 'N/A'} / ${country.subregion || 'N/A'}</li>
            <li class="list-group-item"><strong>Población:</strong> ${country.population?.toLocaleString('es-ES') || 'N/A'}</li>
            <li class="list-group-item"><strong>Área:</strong> ${area}</li>
            <li class="list-group-item"><strong>Idiomas:</strong> ${languages}</li>
            <li class="list-group-item"><strong>Monedas:</strong> ${currencies}</li>
            <li class="list-group-item"><strong>Fronteras (CCA3):</strong> ${borders}</li>
            <li class="list-group-item"><strong>Códigos país:</strong> ${country.cca2 || 'N/A'} / ${country.cca3 || 'N/A'}</li>
            <li class="list-group-item"><strong>Mapa:</strong> <a href="${country.maps?.googleMaps}" target="_blank">Ver en Google Maps</a></li>
        </ul>
    `;

    $("#modal-title").text(`Detalles de ${country.name.common}`);
    $("#modal-body").html(modalHTML);
    const modal = new bootstrap.Modal(document.getElementById("detailModal"));
    modal.show();
}

/** Buscar países **/
async function searchCountries() {
    showError(null);
    showLoader(true);
    $("#results").empty();
    $("#pagination").empty();

    const name = $("#search-text").val().trim();
    const region = $("#region-text").val().trim();
    const currency = $("#currency-text").val().trim();

    try {
        countriesData = await fetchCountries({ name, region, currency });
        currentPage = 1;
        renderCountriesPage(currentPage);
    } catch (err) {
        showError("Error al obtener los datos.");
        console.error(err);
    } finally {
        showLoader(false);
    }
}

/** Event listeners **/
$("#search").on("click", searchCountries);
$("#clear").on("click", () => {
    $("#search-text, #region-text, #currency-text").val("");
    searchCountries();
});
$("#pagination").on("click", "a.page-link", function(e) {
    e.preventDefault();
    const page = parseInt($(this).data("page"));
    if (!isNaN(page) && page >= 1) renderCountriesPage(page);
});
$("#search-text, #region-text, #currency-text").on("keypress", e => {
    if (e.key === "Enter") searchCountries();
});

/** Carga inicial **/
$(document).ready(() => searchCountries());
