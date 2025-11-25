// ELEMENTI
let Language = document.getElementById("Language");
let Country = document.getElementById("Country");
let Capital = document.getElementById("Capital");
let Population = document.getElementById("Population");
let Flag = document.getElementById("flag");
let Area = document.getElementById("Area");
let GoogleMap = document.getElementById("google_map");
let Continent = document.getElementById("Continent");
let Coat = document.getElementById("coat");
let d_container = document.getElementById("d_container");
let closeBtn = document.getElementById("close");

let searchInput = document.getElementById("search_input");
let searchResults = document.getElementById("search_results");

let selectedCountries = [];
let selectedPopulations = {};
let selectedList = document.getElementById("selected_list");
let totalPopulation = document.getElementById("total_population");

let countryList = [];

// UČITAVANJE SVIH DRŽAVA
fetch("https://restcountries.com/v3.1/all?fields=name,languages,capital,population,area,flags,continents,maps,coatOfArms")
    .then(res => res.json())
    .then(data => {
        if (!Array.isArray(data)) return console.error("REST API invalid data", data);
        countryList = data.map(c => c.name.common).sort();
    })
    .catch(err => console.log(err));

let all_country = document.querySelectorAll(".container svg path");

// HIGHLIGHT
function updateHighlight(filtered) {
    all_country.forEach(path => {
        let title = path.getAttribute("title");
        if (filtered.includes(title)) path.classList.add("highlight");
        else path.classList.remove("highlight");
    });
}

// UPDATE SELECTED PANEL
function updateSelectedPanel() {
    selectedList.innerHTML = "";
    let total = 0;

    selectedCountries.forEach((cName, idx) => {
        let li = document.createElement("li");
        li.textContent = `${cName} (${selectedPopulations[cName].toLocaleString()})`;

        let removeBtn = document.createElement("span");
        removeBtn.textContent = "×";
        removeBtn.classList.add("remove-btn");
        removeBtn.addEventListener("click", () => {
            selectedCountries.splice(idx, 1);
            delete selectedPopulations[cName];
            updateSelectedPanel();
        });

        li.appendChild(removeBtn);
        selectedList.appendChild(li);

        total += selectedPopulations[cName];
    });

    totalPopulation.textContent = `Total Population: ${total.toLocaleString()}`;
}

// MULTI-SELECT
function toggleCountrySelection(name, population) {
    if (selectedCountries.includes(name)) {
        selectedCountries = selectedCountries.filter(c => c !== name);
        delete selectedPopulations[name];
    } else {
        selectedCountries.push(name);
        selectedPopulations[name] = population;
    }
    updateSelectedPanel();
}

// SELECT COUNTRY
function selectCountry(name) {
    fetch(`https://restcountries.com/v3.1/name/${name}`)
        .then(res => res.json())
        .then(data => {
            let c = data[0];
            Country.innerHTML = c.name.common;
            Language.innerHTML = Object.values(c.languages || {})[0] || "-";
            Capital.innerHTML = c.capital ? c.capital[0] : "-";
            Population.innerHTML = c.population.toLocaleString();
            Area.innerHTML = c.area + " km²";
            Flag.src = c.flags.svg;
            GoogleMap.href = c.maps.googleMaps;
            Continent.innerHTML = c.continents[0];
            Coat.src = c.coatOfArms && c.coatOfArms.svg ? c.coatOfArms.svg : "";
            d_container.style.display = "flex";

            toggleCountrySelection(c.name.common, c.population);
        })
        .catch(err => console.log(err));
}

// CLICK NA MAPU
all_country.forEach(path => {
    path.addEventListener("click", () => {
        let name = path.getAttribute("title");
        selectCountry(name);
        updateHighlight([name]);
    });
});

// CLOSE
closeBtn.addEventListener("click", () => d_container.style.display = "none");

// SEARCH
searchInput.addEventListener("input", () => {
    let value = searchInput.value.toLowerCase();
    searchResults.innerHTML = "";

    if (!value) {
        updateHighlight([]);
        searchResults.style.display = "none";
        return;
    }

    let filtered = countryList.filter(c => c.toLowerCase().includes(value));
    filtered.forEach(name => {
        let div = document.createElement("div");
        div.classList.add("search_item");
        div.textContent = name;
        div.addEventListener("click", () => {
            searchInput.value = name;
            searchResults.style.display = "none";
            selectCountry(name);
            updateHighlight([name]);
        });
        searchResults.appendChild(div);
    });

    searchResults.style.display = filtered.length ? "block" : "none";
    updateHighlight(filtered);
});

searchInput.addEventListener("keydown", e => {
    if (e.key === "Enter") {
        e.preventDefault();
        let value = searchInput.value.toLowerCase();
        let filtered = countryList.filter(c => c.toLowerCase().includes(value));
        if (filtered.length > 0) {
            selectCountry(filtered[0]);
            searchResults.style.display = "none";
            updateHighlight([filtered[0]]);
        }
    }
});
