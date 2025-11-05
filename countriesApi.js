// Fonction générique pour fetch et parser JSON
async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Erreur HTTP: ${res.status}`);
  return res.json();
}

// Transforme les données pour inclure tous les champs importants
function formatCountry(c) {
  return {
    name: c.name.common,
    capital: c.capital ? c.capital[0] : 'N/A',
    flag: c.flags.png,
    currencies: c.currencies || {},
    region: c.region || 'N/A',
    subregion: c.subregion || 'N/A',
    population: c.population || 'N/A',
    area: c.area || 'N/A',
    callingCodes: c.idd?.root && c.idd?.suffixes ? c.idd.suffixes.map(s => `${c.idd.root}${s}`).join(', ') : 'N/A',
    cca2: c.cca2 || 'N/A',
    cca3: c.cca3 || 'N/A',
    maps: c.maps || {}
  };
}

// Récupérer tous les pays
export async function getAllCountries() {
  const data = await fetchJson('https://restcountries.com/v3.1/all?fields=name,capital,flags,currencies,region,subregion,population,area,idd,cca2,cca3,maps');
  return data.map(formatCountry);
}

// Récupérer un pays par nom
export async function getCountryByName(name) {
  const data = await fetchJson(`https://restcountries.com/v3.1/name/${name}?fields=name,capital,flags,currencies,region,subregion,population,area,idd,cca2,cca3,maps`);
  return data.map(formatCountry);
}

// Récupérer un pays par code alpha
export async function getCountryByCode(code) {
  const data = await fetchJson(`https://restcountries.com/v3.1/alpha/${code}?fields=name,capital,flags,currencies,region,subregion,population,area,idd,cca2,cca3,maps`);
  return data.map(formatCountry);
}

// Récupérer des pays par devise
export async function getCountriesByCurrency(currency) {
  const data = await fetchJson(`https://restcountries.com/v3.1/currency/${currency}?fields=name,capital,flags,currencies,region,subregion,population,area,idd,cca2,cca3,maps`);
  return data.map(formatCountry);
}

// Récupérer des pays par région
export async function getCountriesByRegion(region) {
  const data = await fetchJson(`https://restcountries.com/v3.1/region/${region}?fields=name,capital,flags,currencies,region,subregion,population,area,idd,cca2,cca3,maps`);
  return data.map(formatCountry);
}
