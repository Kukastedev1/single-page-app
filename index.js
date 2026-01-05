// DOM Elements
const form = document.getElementById("searchForm");
const input = document.getElementById("searchInput");
const results = document.getElementById("results");
const errorDiv = document.getElementById("error");

const wordEl = document.getElementById("word");
const phoneticEl = document.getElementById("phonetic");
const audioEl = document.getElementById("audio");
const meaningsEl = document.getElementById("meanings");
const saveBtn = document.getElementById("saveBtn");

const favoritesList = document.getElementById("favoritesList");

let currentWord = null;

// Load favorites from localStorage
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
renderFavorites();

// Form submission
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const word = input.value.trim();
  if (!word) return;
  await fetchWord(word);
});

// Save favorite word
saveBtn.addEventListener("click", () => {
  if (currentWord && !favorites.includes(currentWord.word)) {
    favorites.push(currentWord.word);
    localStorage.setItem("favorites", JSON.stringify(favorites));
    renderFavorites();
  }
});

// Click favorite to search
favoritesList.addEventListener("click", (e) => {
  if (e.target.tagName === "LI") {
    input.value = e.target.textContent;
    form.dispatchEvent(new Event("submit"));
  }
});

// Fetch word from API
async function fetchWord(word) {
  clearUI();
  try {
    const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
    if (!response.ok) throw new Error("Word not found");

    const data = await response.json();
    if (!data || data.length === 0) throw new Error("No data found");

    currentWord = data[0];
    displayResults(currentWord);
  } catch (err) {
    showError(err.message);
  }
}

// Display results
function displayResults(data) {
  results.style.display = "block";
  results.classList.add("highlight");

  wordEl.textContent = data.word || "N/A";

  // Pronunciation: try text first, then audio
  let phoneticText = "No pronunciation";
  let audioSrc = "";
  if (Array.isArray(data.phonetics)) {
    const phonetic = data.phonetics.find(p => p.text || p.audio);
    if (phonetic) {
      phoneticText = phonetic.text || phoneticText;
      audioSrc = phonetic.audio || "";
    }
  }
  phoneticEl.textContent = phoneticText;

  if (audioSrc) {
    audioEl.src = audioSrc;
    audioEl.style.display = "block";
  } else {
    audioEl.style.display = "none";
  }

  // Meanings
  meaningsEl.innerHTML = "";
  if (Array.isArray(data.meanings) && data.meanings.length > 0) {
    data.meanings.forEach(meaning => {
      const part = document.createElement("div");
      part.className = "part-of-speech";
      part.textContent = meaning.partOfSpeech || "N/A";
      meaningsEl.appendChild(part);

      if (Array.isArray(meaning.definitions)) {
        meaning.definitions.forEach(def => {
          const defEl = document.createElement("div");
          defEl.className = "definition";
          defEl.textContent = def.definition || "N/A";
          meaningsEl.appendChild(defEl);

          if (def.example) {
            const exEl = document.createElement("div");
            exEl.className = "example";
            exEl.textContent = `"${def.example}"`;
            meaningsEl.appendChild(exEl);
          }

          if (Array.isArray(def.synonyms) && def.synonyms.length > 0) {
            const synEl = document.createElement("div");
            synEl.className = "synonyms";
            synEl.textContent = "Synonyms: " + def.synonyms.join(", ");
            meaningsEl.appendChild(synEl);
          }
        });
      }
    });
  } else {
    const noDef = document.createElement("div");
    noDef.textContent = "No definitions found.";
    meaningsEl.appendChild(noDef);
  }
}

// Show error
function showError(message) {
  errorDiv.textContent = message;
  errorDiv.style.display = "block";
}

// Clear previous results
function clearUI() {
  errorDiv.style.display = "none";
  results.style.display = "none";
  results.classList.remove("highlight");
  meaningsEl.innerHTML = "";
  audioEl.src = "";
}

// Render favorite words
function renderFavorites() {
  favoritesList.innerHTML = "";
  favorites.forEach(word => {
    const li = document.createElement("li");
    li.textContent = word;
    favoritesList.appendChild(li);
  });
}
