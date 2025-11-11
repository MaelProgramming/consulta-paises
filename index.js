const API_BASE = "https://restcountries.com/v3.1";
const PER_PAGE = 10;
let countriesData = [];
let currentPage = 1;

/** Utilidades para el estado de la UI **/
function showLoader(show) {
    $("#loader").toggle(show);
}
function showError(message) {
    if (message) {
        $("#error").text(message).show();
    } else {
        $("#error").hide().text("");
    }
}

/**
 * Obtiene datos de países desde la REST Countries API.
 * Prioriza la búsqueda por name, luego region, luego currency, o trae todos.
 * @returns {Promise<Array>} Lista de países.
 */
async function fetchCountries({ name, region, currency }) {
    let url = "";

    // Prioridad de búsqueda: la API solo permite una búsqueda principal por request
    if (name) {
        url = `${API_BASE}/name/${encodeURIComponent(name)}`;
    } else if (region) {
        url = `${API_BASE}/region/${encodeURIComponent(region)}`;
    } else if (currency) {
        url = `${API_BASE}/currency/${encodeURIComponent(currency)}`;
    } else {
        // Ningún campo de búsqueda tiene valor, llamar a /all
        // Campos seleccionados para optimizar la carga
        const fields = 'name,flags,capital,region,population,currencies,languages,area,cca2,cca3,maps,subregion,borders';
        url = `${API_BASE}/all?fields=${fields}`;
    }

    const response = await fetch(url);

    // Si no encuentra resultados (ej. /name/xyz), la API devuelve 404
    if (response.status === 404) return [];

    // Si la respuesta no es 200 (y no fue 404), lanzar un error (ej. 400 Bad Request)
    if (!response.ok) {
        throw new Error(`Error ${response.status}: Al obtener países`);
    }

    return response.json();
}

/**
 * Renderiza la lista de países en tarjetas y la paginación.
 * @param {number} page - La página actual a renderizar.
 */
function renderCountriesPage(page = 1) {
    $("#results").empty();
    $("#pagination").empty();

    const total = countriesData.length;
    if (total === 0) {
        showError("No se encontraron resultados para la búsqueda.");
        return;
    }

    showError(null);
    currentPage = page;
    const start = (page - 1) * PER_PAGE;
    const end = start + PER_PAGE;
    const slice = countriesData.slice(start, end);

    // Renderizado de tarjetas
    slice.forEach(country => {
        const name = country.name.common;
        // La bandera (imagen) y el nombre (texto descriptivo principal)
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

        // Evento para abrir el modal
        $col.find(".card").on("click", function () {
            openCountryModal(name);
        });

        $("#results").append($col);
    });

    // Renderizado de la paginación
    const totalPages = Math.ceil(total / PER_PAGE);
    if (totalPages > 1) {
        const $pagination = $("#pagination");

        // Botón Anterior
        const prevDisabled = currentPage === 1 ? "disabled" : "";
        $pagination.append(`<li class="page-item ${prevDisabled}"><a class="page-link" href="#" data-page="${currentPage - 1}">Anterior</a></li>`);

        // Números de página
        for (let i = 1; i <= totalPages; i++) {
            const active = i === currentPage ? "active" : "";
            $pagination.append(`<li class="page-item ${active}"><a class="page-link" href="#" data-page="${i}">${i}</a></li>`);
        }

        // Botón Siguiente
        const nextDisabled = currentPage === totalPages ? "disabled" : "";
        $pagination.append(`<li class="page-item ${nextDisabled}"><a class="page-link" href="#" data-page="${currentPage + 1}">Siguiente</a></li>`);
    }
}

/**
 * Abre el modal con información detallada del país seleccionado.
 * @param {string} name - Nombre común del país.
 */
function openCountryModal(name) {
    // Buscar el objeto país en los datos cargados
    const country = countriesData.find(c => c.name.common === name);
    if (!country) return;

    // Formateo de datos adicionales
    const currencies = country.currencies
        ? Object.values(country.currencies).map(c => `**${c.name}** (${c.symbol || '-'})`).join(", ")
        : "N/A";

    const languages = country.languages
        ? Object.values(country.languages).join(", ")
        : "N/A";

    const borders = country.borders?.length
        ? country.borders.join(", ")
        : "No tiene fronteras terrestres.";

    const area = country.area
        ? `${country.area.toLocaleString('es-ES')} km²`
        : 'N/A';

    // Contenido del modal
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
            <li class="list-group-item"><strong>Fronteras (Códigos CCA3):</strong> ${borders}</li>
            <li class="list-group-item"><strong>Códigos país:</strong> ${country.cca2 || 'N/A'} / ${country.cca3 || 'N/A'}</li>
            <li class="list-group-item"><strong>Mapa:</strong> <a href="${country.maps?.googleMaps}" target="_blank" class="text-decoration-underline">Ver en Google Maps</a></li>
        </ul>
    `;

    $("#modal-title").text(`Detalle de ${name}`);
    $("#modal-body").html(modalHTML);
    // Mostrar el modal
    const modal = new bootstrap.Modal(document.getElementById("detailModal"));
    modal.show();
}

/**
 * Ejecuta la búsqueda de países según los inputs y gestiona el flujo de datos.
 */
async function searchCountries() {
    showError(null);
    showLoader(true);
    $("#results").empty();
    $("#pagination").empty();

    // Obtener y limpiar los valores de los inputs
    const name = $("#search-text").val().trim();
    const region = $("#region-text").val().trim();
    const currency = $("#currency-text").val().trim();

    try {
        countriesData = await fetchCountries({ name, region, currency });
        currentPage = 1;
        renderCountriesPage(currentPage);
    } catch (err) {
        // Manejo de errores de red o del servidor (ej. Error 500 o 400)
        showError("Hubo un error al obtener los datos. Intenta con una búsqueda diferente o verifica tu conexión.");
        console.error("Error en la búsqueda:", err);
    } finally {
        showLoader(false);
    }
}

// --- Event Listeners ---

// Búsqueda al hacer click en el botón
$("#search").on("click", searchCountries);

// Limpiar inputs y recargar todos los países
$("#clear").on("click", () => {
    $("#search-text, #region-text, #currency-text").val("");
    searchCountries();
});

// Manejo de clicks en la paginación (delelegado a 'ul#pagination')
$("#pagination").on("click", "a.page-link", function (e) {
    e.preventDefault();
    const page = parseInt($(this).data("page"));
    const $li = $(this).parent();

    // Evitar acción si el botón está deshabilitado
    if ($li.hasClass("disabled")) return;

    if (!isNaN(page) && page >= 1) {
        renderCountriesPage(page);
    }
});

// Búsqueda al presionar Enter en cualquier campo de filtro
$("#search-text, #region-text, #currency-text").on("keypress", e => {
    if (e.key === "Enter") searchCountries();
});

// Carga inicial de todos los países al cargar la página
$(document).ready(() => { searchCountries(); });