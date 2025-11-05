import { getCountryByName, getCountriesByCurrency, getCountriesByRegion } from './countriesAPI.js';

const searchText = document.getElementById("search-text");
const currencyText = document.getElementById("currency-text");
const regionText = document.getElementById("region-text");
const searchBtn = document.getElementById("search");
const resultsContainer = document.getElementById("results");
const errorEl = document.getElementById("error");

async function search() {
    errorEl.innerText = "";
    resultsContainer.innerHTML = "";

    const name = searchText.value.trim();
    const currency = currencyText.value.trim();
    const region = regionText.value.trim();

    try {
        let countries = [];

        if (name) {
            countries = await getCountryByName(name);
        } else if (currency) {
            countries = await getCountriesByCurrency(currency);
        } else if (region) {
            countries = await getCountriesByRegion(region);
        } else {
            errorEl.innerText = "Por favor, ingresa al menos un criterio de búsqueda.";
            return;
        }

        if (!countries || countries.length === 0) {
            errorEl.innerText = "No se encontraron países con esos criterios.";
            return;
        }

        countries.forEach(country => {
            // Monedas
            const currencies = Object.values(country.currencies)
                .map(c => `${c.name} (${c.symbol || '-'})`)
                .join(", ") || "N/A";

            // Crear tarjeta centrada
            const card = document.createElement("div");
            card.className = "bg-gray-50 p-6 rounded-lg shadow-md text-center max-w-sm w-full";

            card.innerHTML = `
                <img src="${country.flag}" alt="Bandera de ${country.name}" class="w-32 mx-auto rounded-md mb-2 shadow-sm">
                <h2 class="text-lg font-semibold mb-2 text-gray-800">${country.name}</h2>
                <p class="text-gray-700 mb-1"><strong>Capital:</strong> ${country.capital}</p>
                <p class="text-gray-700 mb-1"><strong>Región:</strong> ${country.region || 'N/A'}</p>
                <p class="text-gray-700 mb-1"><strong>Moneda(s):</strong> ${currencies}</p>
                <p class="text-gray-700 mb-1"><strong>Subregión:</strong> ${country.subregion || 'N/A'}</p>
                <p class="text-gray-700 mb-1"><strong>Población:</strong> ${country.population?.toLocaleString() || 'N/A'}</p>
                <p class="text-gray-700 mb-1"><strong>Área:</strong> ${country.area?.toLocaleString() || 'N/A'} km²</p>
                <p class="text-gray-700 mb-1"><strong>Código telefónico:</strong> ${country.callingCodes || 'N/A'}</p>
                <p class="text-gray-700 mb-1"><strong>Códigos país:</strong> ${country.cca2 || ''} / ${country.cca3 || ''}</p>
                <p class="text-gray-700 mb-1"><strong>Mapa:</strong> <a href="${country.maps?.googleMaps || '#'}" target="_blank" class="text-blue-600 underline">Ver</a></p>
            `;

            // Alineamos la tarjeta en el centro del contenedor
            const wrapper = document.createElement("div");
            wrapper.className = "flex justify-center w-full";
            wrapper.appendChild(card);

            resultsContainer.appendChild(wrapper);
        });

    } catch (error) {
        console.error(error);
        errorEl.innerText = "Ocurrió un error al buscar los países.";
    }
}

// Eventos
searchBtn.addEventListener("click", search);
[searchText, currencyText, regionText].forEach(input => {
    input.addEventListener("keypress", (e) => { if (e.key === "Enter") search(); });
});
