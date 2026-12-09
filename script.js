const LANGUAGES = [
    "en",
    "fr",
    "es",
    "de",
    "th",
    "ms",
    "ar",
    "he",
    "cs",
    "hr",
    "bn",
    "bg",
    "my",
    "ca",
    "zh-CN",
    "zh-TW",
    "da",
    "nl",
    "et",
    "fil",
    "fi",
    "el",
    "gu",
    "hi",
    "hu",
    "id",
    "it",
    "ja",
    "kn",
    "ko",
    "lv",
    "ml",
    "mr",
    "no",
    "fa",
    "pl",
    "pt-BR",
    "pt-PT",
    "ro",
    "ru",
    "sr",
    "sk",
    "sl",
    "sw",
    "sv",
    "ta",
    "te",
    "tr",
    "uk",
    "vi"
];

const DEFAULT_LANGUAGE = "en";

const LANGUAGE_NAMES = {
    en: "English",
    fr: "Français",
    es: "Español",
    de: "Deutsch",
    th: "ไทย",
    ms: "Bahasa Melayu",
    ar: "العربية",
    he: "עברית",
    cs: "Čeština",
    hr: "Hrvatski",
    bn: "বাংলা",
    bg: "Български",
    my: "မြန်မာ",
    ca: "Català",
    "zh-CN": "简体中文",
    "zh-TW": "繁體中文",
    da: "Dansk",
    nl: "Nederlands",
    et: "Eesti",
    fil: "Filipino",
    fi: "Suomi",
    el: "Ελληνικά",
    gu: "ગુજરાતી",
    hi: "हिन्दी",
    hu: "Magyar",
    id: "Bahasa Indonesia",
    it: "Italiano",
    ja: "日本語",
    kn: "ಕನ್ನಡ",
    ko: "한국어",
    lv: "Latviešu",
    ml: "മലയാളം",
    mr: "मराठी",
    no: "Norsk",
    fa: "فارسی",
    pl: "Polski",
    "pt-BR": "Português (Brasil)",
    "pt-PT": "Português (Portugal)",
    ro: "Română",
    ru: "Русский",
    sr: "Српски",
    sk: "Slovenčina",
    sl: "Slovenščina",
    sw: "Kiswahili",
    sv: "Svenska",
    ta: "தமிழ்",
    te: "తెలుగు",
    tr: "Türkçe",
    uk: "Українська",
    vi: "Tiếng Việt"
};

function getCurrentLanguage() {
    const path = window.location.pathname;


    for (const lang of LANGUAGES) {
        if (lang === DEFAULT_LANGUAGE) continue;

        const pattern = new RegExp(
            `/ ${lang.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} (?: /|/index\\.html)?$`,
            "i"
        );

        if (pattern.test(path)) {
            return lang;
        }
    }

    return DEFAULT_LANGUAGE;


}

// IMPORTANT:
// This is based on the page we're CURRENTLY on,
// not the language we're loading.
function getSiteRootPrefix() {
    return getCurrentLanguage() === DEFAULT_LANGUAGE ? "./" : "../";
}

function resolveAssetPath(path) {
    if (!path) return "";


    // Already absolute
    if (
        path.startsWith("http://") ||
        path.startsWith("https://") ||
        path.startsWith("/")
    ) {
        return path;
    }

    return `${getSiteRootPrefix()}${path} `;


}

function getLanguageUrl(lang) {
    if (lang === DEFAULT_LANGUAGE) {
        return getSiteRootPrefix();
    }


    return `${getSiteRootPrefix()}${lang}/`;


}

function buildLanguageSelector(currentLanguage) {
    const selector = document.getElementById("language-select");


    if (!selector) return;

    selector.innerHTML = LANGUAGES.map((lang) => {
        const selected = lang === currentLanguage ? " selected" : "";

        return `<option value="${lang}"${selected}>${LANGUAGE_NAMES[lang] || lang}</option>`;
    }).join("");

    selector.addEventListener("change", (event) => {
        const lang = event.target.value;

        if (!LANGUAGES.includes(lang)) return;

        window.location.href = getLanguageUrl(lang);
    });


}

async function fetchJson(url) {
    const response = await fetch(url);


    if (!response.ok) {
        throw new Error(`Failed to load ${url}: ${response.status}`);
    }

    return response.json();


}

async function loadLanguageTranslation(lang) {
    const prefix = getSiteRootPrefix();


    // Try split JSON first
    try {
        return await fetchJson(`${prefix}translations/${lang}.json`);
    } catch (error) {
        console.warn(`Could not load translations/${lang}.json`, error);
    }

    // Fall back to old translations.json
    try {
        const legacy = await fetchJson(`${prefix}translations.json`);

        return legacy[lang] || legacy.en;
    } catch (error) {
        console.error("Could not load translations:", error);
        return {};
    }


}

async function loadEnglishTranslation() {
    const prefix = getSiteRootPrefix();


    // Try split English JSON
    try {
        return await fetchJson(`${prefix}translations/en.json`);
    } catch (error) {
        console.warn("Could not load translations/en.json");
    }

    // Fall back to old translations.json
    try {
        const legacy = await fetchJson(`${prefix}translations.json`);
        return legacy.en || {};
    } catch (error) {
        console.error("Could not load English translations:", error);
        return {};
    }


}

function mergeTranslations(base, localized) {
    return {
        ...base,
        ...localized,


        // Keep English steps as the source for images.
        // Other languages can contain only [title, description].
        steps:
            localized.steps && localized.steps.length
                ? localized.steps
                : base.steps,

        features:
            localized.features && localized.features.length
                ? localized.features
                : base.features,
    };


}

function buildSteps(t, english) {
    const base = english.steps || [];
    const localized = t.steps || [];


    return base.map((step, i) => {
        const localizedStep = localized[i];

        return {
            title: localizedStep?.[0] || step[0],
            description: localizedStep?.[1] || step[1],

            // ALWAYS use the English/base image path
            image: step[2],

            alt: localizedStep?.[3] || step[3] || step[0],
        };
    });


}

function updateSeo(t) {
    const title =
        t.title ||
        "Ultimate Telegram Media Downloader - How to Use";


    const description =
        t.meta ||
        "Learn how to use Ultimate Telegram Media Downloader to download photos, videos, files and more from Telegram Web.";

    document.title = title;

    const metaDescription = document.getElementById("meta-description");

    if (metaDescription) {
        metaDescription.setAttribute("content", description);
    }

    const ogTitle = document.getElementById("og-title");

    if (ogTitle) {
        ogTitle.setAttribute("content", title);
    }

    const ogDescription = document.getElementById("og-description");

    if (ogDescription) {
        ogDescription.setAttribute("content", description);
    }

    const twitterTitle = document.getElementById("twitter-title");

    if (twitterTitle) {
        twitterTitle.setAttribute("content", title);
    }

    const twitterDescription = document.getElementById("twitter-description");

    if (twitterDescription) {
        twitterDescription.setAttribute("content", description);
    }


}

function applyTextTranslations(t, lang) {
    document.documentElement.lang = lang;


    document.documentElement.dir =
        lang === "ar" ||
            lang === "he" ||
            lang === "fa"
            ? "rtl"
            : "ltr";

    document.querySelectorAll("[data-i18n]").forEach((element) => {
        const key = element.dataset.i18n;

        if (t[key] !== undefined) {
            element.textContent = t[key];
        }
    });


}

function renderSteps(t, english) {
    const container = document.getElementById("steps-container");


    if (!container) return;

    const lang = getCurrentLanguage();
    const steps = buildSteps(t, english);

    container.innerHTML = steps
        .map(
            (step, i) => `
    <article class="step">
      <div class="step-number">${String(i + 1).padStart(2, "0")}</div>

      <div class="step-content">
        <div class="step-copy">
          <span class="step-label">
            ${lang === "fr" ? "Étape" : "Step"} ${i + 1}
          </span>

          <h3>${step.title}</h3>
          <p>${step.description}</p>
        </div>

        <figure class="step-media">
          <img
            class="step-image"
            src="${resolveAssetPath(step.image)}"
            alt="${step.alt}"
            loading="lazy"
          >
        </figure>
      </div>
    </article>
  `
        )
        .join("");


}

function renderFeatures(t, english) {
    const container = document.getElementById("features-container");


    if (!container) return;

    const features = t.features || english.features || [];

    container.innerHTML = features
        .map(
            (feature) => `
    <div class="feature-card">
      <div class="feature-icon">${feature[0]}</div>
      <h3>${feature[1]}</h3>
      <p>${feature[2]}</p>
    </div>
  `
        )
        .join("");


}

function updateLanguageSelector(lang) {
    const selector = document.getElementById("language-select");


    if (selector) {
        selector.value = lang;
    }


}

async function applyLanguage(lang) {
    try {
        const english = await loadEnglishTranslation();


        const localized =
            lang === DEFAULT_LANGUAGE
                ? english
                : await loadLanguageTranslation(lang);

        const translations = mergeTranslations(english, localized);

        applyTextTranslations(translations, lang);
        updateSeo(translations);
        renderSteps(translations, english);
        renderFeatures(translations, english);
        updateLanguageSelector(lang);

    } catch (error) {
        console.error("Language initialization failed:", error);
    }


}

function init() {
    const currentLanguage = getCurrentLanguage();


    buildLanguageSelector(currentLanguage);

    applyLanguage(currentLanguage);


}

document.addEventListener("DOMContentLoaded", init);
