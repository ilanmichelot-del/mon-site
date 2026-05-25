// ==========================================
// SÉLECTEURS GLOBAUX
// ==========================================
const body = document.body;
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-links a");
const internalLinks = document.querySelectorAll('a[href^="#"]');
const elementsAReveler = document.querySelectorAll(".reveal");
const themeSelect = document.querySelector("#theme-select");
const animationToggle = document.querySelector("#animation-toggle");
const sizeSelect = document.querySelector("#size-select");
const cardStyleSelect = document.querySelector("#card-style-select");
const progressToggle = document.querySelector("#progress-toggle");
const contrastToggle = document.querySelector("#contrast-toggle");
const resetSettings = document.querySelector("#reset-settings");
const copyButtons = document.querySelectorAll("[data-copy]");
const interactiveCards = document.querySelectorAll(".page-card, .schedule-card, .news-card, .hero-panel");
const toast = document.querySelector("#toast");
const nextLiveDay = document.querySelector("#next-live-day");
const nextLiveCountdown = document.querySelector("#next-live-countdown");
const scrollProgress = document.querySelector(".scroll-progress");

// ==========================================
// MOT DE PASSE ADMIN (change-le ici)
// ==========================================
const ADMIN_PASSWORD = "ilan2025";

// ==========================================
// ACTUALITÉS PAR DÉFAUT
// ==========================================
const defaultNews = [
    {
        id: "default1",
        tag: "Mon jeu Roblox",
        title: "Steal a abus",
        text1: "Ce jeu c'est moi qui l'ai cree. Si tu veux jouer, clique ici.",
        text2: "Comme je suis admin, je fais des admin abus tous les jours a 22h.",
        link: "https://www.roblox.com/games/98416215018482/Steal-a-abus",
        btnText: "Jouer au jeu",
        image: "noFilter.png"
    }
];

// ==========================================
// GESTION DES ACTUALITÉS (localStorage)
// ==========================================
function getNews() {
    try {
        const saved = localStorage.getItem("news");
        return saved ? JSON.parse(saved) : defaultNews;
    } catch(e) {
        return defaultNews;
    }
}

function saveNews(newsArray) {
    localStorage.setItem("news", JSON.stringify(newsArray));
}

function renderNews() {
    const container = document.querySelector("#news-container");
    if (!container) return;
    const news = getNews();
    container.innerHTML = "";
    news.forEach(item => {
        const article = document.createElement("article");
        article.className = "news-card";
        article.innerHTML = `
            ${item.image ? `<img src="${item.image}" alt="${item.title}">` : ""}
            <div class="news-content">
                <span class="news-tag">${item.tag}</span>
                <h3>${item.title}</h3>
                ${item.text1 ? `<p>${item.text1}</p>` : ""}
                ${item.text2 ? `<p>${item.text2}</p>` : ""}
                ${item.link ? `<a class="primary-btn" href="${item.link}" target="_blank" rel="noopener">${item.btnText || "Voir"}</a>` : ""}
            </div>
        `;
        container.appendChild(article);
    });
}

function renderAdminNewsList() {
    const list = document.querySelector("#admin-news-list");
    if (!list) return;
    const news = getNews();
    if (news.length === 0) {
        list.innerHTML = '<p style="color:var(--muted);font-size:13px;">Aucune actualite publiee.</p>';
        return;
    }
    list.innerHTML = "";
    news.forEach(item => {
        const div = document.createElement("div");
        div.className = "admin-news-item";
        div.innerHTML = `
            <div class="admin-news-info">
                <strong>${item.title}</strong>
                <small>${item.tag}</small>
            </div>
            <button class="danger-btn toggle-btn" data-delete-id="${item.id}" type="button">Supprimer</button>
        `;
        list.appendChild(div);
        div.querySelector("[data-delete-id]").addEventListener("click", () => {
            const current = getNews().filter(n => n.id !== item.id);
            saveNews(current);
            renderNews();
            renderAdminNewsList();
            afficherToast("Actualite supprimee !");
        });
    });
}

// ==========================================
// UTILITAIRES MODALES (système unifié)
// ==========================================
function ouvrirModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add("modal-visible");
    document.body.style.overflow = "hidden";
}

function fermerModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove("modal-visible");
    document.body.style.overflow = "";
}

function fermerTousLesModals() {
    ["auth-modal", "admin-login-modal", "admin-panel-modal"].forEach(id => fermerModal(id));
}

// Clic sur le fond pour fermer
["auth-modal", "admin-login-modal", "admin-panel-modal"].forEach(id => {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.addEventListener("click", (e) => {
        if (e.target === modal) fermerModal(id);
    });
});

// Boutons croix universels
document.querySelectorAll(".modal-close-any").forEach(btn => {
    btn.addEventListener("click", () => fermerModal(btn.dataset.target));
});

// Croix modale auth
const modalCloseBtn = document.querySelector("#modal-close-btn");
if (modalCloseBtn) modalCloseBtn.addEventListener("click", () => fermerModal("auth-modal"));

// Echap ferme tout
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") fermerTousLesModals();
});

// ==========================================
// AUTH MODAL
// ==========================================
const loginTrigger = document.querySelector("#login-trigger-btn");
const registerTrigger = document.querySelector("#register-trigger-btn");
const tabLogin = document.querySelector("#tab-login");
const tabRegister = document.querySelector("#tab-register");
const loginForm = document.querySelector("#login-form");
const registerForm = document.querySelector("#register-form");
const googleAuthBtn = document.querySelector("#google-auth-btn");

function ouvrirAuth(onglet) {
    ouvrirModal("auth-modal");
    if (onglet === "register") {
        tabRegister.classList.add("active");
        tabLogin.classList.remove("active");
        registerForm.classList.add("form-visible");
        loginForm.classList.remove("form-visible");
    } else {
        tabLogin.classList.add("active");
        tabRegister.classList.remove("active");
        loginForm.classList.add("form-visible");
        registerForm.classList.remove("form-visible");
    }
}

if (loginTrigger) loginTrigger.addEventListener("click", () => ouvrirAuth("login"));
if (registerTrigger) registerTrigger.addEventListener("click", () => ouvrirAuth("register"));
if (tabLogin) tabLogin.addEventListener("click", () => ouvrirAuth("login"));
if (tabRegister) tabRegister.addEventListener("click", () => ouvrirAuth("register"));

if (loginForm) loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.querySelector("#login-email").value.trim();
    const nom = email.split("@")[0];
    connecterUtilisateur(nom);
    fermerModal("auth-modal");
});
if (registerForm) registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const nom = document.querySelector("#reg-username").value.trim() || "Joueur";
    connecterUtilisateur(nom);
    fermerModal("auth-modal");
});

// ==========================================
// SYSTÈME UTILISATEUR CONNECTÉ
// ==========================================
const topBanner = document.querySelector("#top-banner");
const topBannerText = document.querySelector("#top-banner-text");
const zoneNonConnecte = document.querySelector("#zone-non-connecte");
const zoneConnecte = document.querySelector("#zone-connecte");
const welcomeGreeting = document.querySelector("#welcome-greeting");
const welcomeName = document.querySelector("#welcome-name");
const logoutBtn = document.querySelector("#logout-btn");
const adminTriggerBtn2 = document.querySelector("#admin-trigger-btn-2");

function getGreeting() {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return "Bonjour";
    if (h >= 12 && h < 18) return "Bon après-midi";
    if (h >= 18 && h < 22) return "Bonsoir";
    return "Bonne nuit";
}

function connecterUtilisateur(nom) {
    localStorage.setItem("user_nom", nom);
    afficherUtilisateur(nom);
}

function afficherUtilisateur(nom) {
    if (!zoneConnecte || !zoneNonConnecte) return;
    zoneNonConnecte.classList.add("hidden");
    zoneConnecte.classList.remove("hidden");

    // Reset animation
    zoneConnecte.classList.remove("welcome-anim");
    void zoneConnecte.offsetWidth; // force reflow
    zoneConnecte.classList.add("welcome-anim");

    const nomCapitalized = nom.charAt(0).toUpperCase() + nom.slice(1);
    const salut = getGreeting();

    if (welcomeGreeting) welcomeGreeting.textContent = salut + ",";
    if (welcomeName) {
        welcomeName.textContent = "";
        // Animation lettre par lettre sidebar
        let i = 0;
        const interval = setInterval(() => {
            welcomeName.textContent += nomCapitalized[i];
            i++;
            if (i >= nomCapitalized.length) clearInterval(interval);
        }, 60);
    }

    // Bannière haut de page
    if (topBanner && topBannerText) {
        topBanner.classList.remove("hidden", "banner-anim");
        topBannerText.textContent = "";
        void topBanner.offsetWidth;
        topBanner.classList.add("banner-anim");
        const fullText = salut + ", " + nomCapitalized + ".";
        let j = 0;
        const bannerInterval = setInterval(() => {
            topBannerText.textContent += fullText[j];
            j++;
            if (j >= fullText.length) clearInterval(bannerInterval);
        }, 55);
    }
}

function deconnecterUtilisateur() {
    localStorage.removeItem("user_nom");
    if (!zoneConnecte || !zoneNonConnecte) return;
    zoneConnecte.classList.add("hidden");
    zoneNonConnecte.classList.remove("hidden");
    if (topBanner) topBanner.classList.add("hidden");
    afficherToast("Déconnecté !");
}

if (logoutBtn) logoutBtn.addEventListener("click", deconnecterUtilisateur);
if (adminTriggerBtn2) adminTriggerBtn2.addEventListener("click", () => {
    if (adminPasswordInput) adminPasswordInput.value = "";
    if (adminError) adminError.style.display = "none";
    ouvrirModal("admin-login-modal");
});

// Restaurer la session au chargement
const nomSauvegarde = localStorage.getItem("user_nom");
if (nomSauvegarde) afficherUtilisateur(nomSauvegarde);
if (googleAuthBtn) googleAuthBtn.addEventListener("click", () => {
    window.open("https://accounts.google.com/signin", "_blank");
});

// ==========================================
// ADMIN MODAL
// ==========================================
const adminTrigger = document.querySelector("#admin-trigger-btn");
const adminPasswordInput = document.querySelector("#admin-password-input");
const adminLoginSubmit = document.querySelector("#admin-login-submit");
const adminError = document.querySelector("#admin-error");
const adminAddNews = document.querySelector("#admin-add-news");

if (adminTrigger) adminTrigger.addEventListener("click", () => {
    if (adminPasswordInput) adminPasswordInput.value = "";
    if (adminError) adminError.style.display = "none";
    ouvrirModal("admin-login-modal");
});

if (adminLoginSubmit) adminLoginSubmit.addEventListener("click", () => {
    const val = adminPasswordInput ? adminPasswordInput.value : "";
    if (val === ADMIN_PASSWORD) {
        fermerModal("admin-login-modal");
        renderAdminNewsList();
        ouvrirModal("admin-panel-modal");
    } else {
        if (adminError) adminError.style.display = "block";
    }
});

if (adminPasswordInput) adminPasswordInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") adminLoginSubmit.click();
});

if (adminAddNews) adminAddNews.addEventListener("click", () => {
    const tag = document.querySelector("#admin-news-tag").value.trim();
    const title = document.querySelector("#admin-news-title").value.trim();
    const text1 = document.querySelector("#admin-news-text1").value.trim();
    const text2 = document.querySelector("#admin-news-text2").value.trim();
    const link = document.querySelector("#admin-news-link").value.trim();
    const btnText = document.querySelector("#admin-news-btn-text").value.trim();

    if (!tag || !title) {
        afficherToast("Tag et Titre obligatoires !");
        return;
    }

    const item = {
        id: "news_" + Date.now(),
        tag, title, text1, text2, link,
        btnText: btnText || "Voir",
        image: ""
    };

    const current = getNews();
    current.unshift(item);
    saveNews(current);
    renderNews();

    // Reset les champs
    ["admin-news-tag","admin-news-title","admin-news-text1","admin-news-text2","admin-news-link","admin-news-btn-text"].forEach(id => {
        const el = document.querySelector("#" + id);
        if (el) el.value = "";
    });

    afficherToast("Actualite publiee !");
});

// ==========================================
// TOAST
// ==========================================
function afficherToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(afficherToast._timer);
    afficherToast._timer = setTimeout(() => toast.classList.remove("visible"), 2500);
}

// ==========================================
// COPIE PRESSE-PAPIER
// ==========================================
async function copierTexte(texte) {
    try {
        await navigator.clipboard.writeText(texte);
    } catch {
        const el = document.createElement("textarea");
        el.value = texte;
        el.style.cssText = "position:fixed;opacity:0;";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        el.remove();
    }
    afficherToast(`${texte} copie !`);
}

copyButtons.forEach(btn => btn.addEventListener("click", () => copierTexte(btn.dataset.copy)));

// ==========================================
// PARAMÈTRES
// ==========================================
const themeSauvegarde = localStorage.getItem("theme") || "blue";
const animationsSauvegardees = localStorage.getItem("animations") !== "off";
const tailleSauvegardee = localStorage.getItem("size") || "normal";
const styleCartesSauvegarde = localStorage.getItem("cardStyle") || "glass";
const progressionSauvegardee = localStorage.getItem("progress") !== "off";
const contrasteSauvegarde = localStorage.getItem("contrast") === "high";

function appliquerTheme(theme) {
    body.classList.remove("theme-mint", "theme-night");
    if (theme === "mint") body.classList.add("theme-mint");
    if (theme === "night") body.classList.add("theme-night");
    localStorage.setItem("theme", theme);
}

function reglerAnimations(on) {
    body.classList.toggle("no-animations", !on);
    if (animationToggle) { animationToggle.textContent = on ? "Activees" : "Desactivees"; animationToggle.setAttribute("aria-pressed", String(on)); }
    localStorage.setItem("animations", on ? "on" : "off");
}

function reglerTaille(t) {
    body.classList.remove("size-compact", "size-large");
    if (t === "compact") body.classList.add("size-compact");
    if (t === "large") body.classList.add("size-large");
    localStorage.setItem("size", t);
}

function reglerStyleCartes(s) {
    body.classList.remove("cards-solid", "cards-minimal");
    if (s === "solid") body.classList.add("cards-solid");
    if (s === "minimal") body.classList.add("cards-minimal");
    localStorage.setItem("cardStyle", s);
}

function reglerProgression(on) {
    body.classList.toggle("hide-progress", !on);
    if (progressToggle) { progressToggle.textContent = on ? "Visible" : "Cachee"; progressToggle.setAttribute("aria-pressed", String(on)); }
    localStorage.setItem("progress", on ? "on" : "off");
}

function reglerContraste(on) {
    body.classList.toggle("high-contrast", on);
    if (contrastToggle) { contrastToggle.textContent = on ? "Eleve" : "Normal"; contrastToggle.setAttribute("aria-pressed", String(on)); }
    localStorage.setItem("contrast", on ? "high" : "normal");
}

function reinitialiserParametres() {
    ["theme","animations","size","cardStyle","progress","contrast"].forEach(k => localStorage.removeItem(k));
    if (themeSelect) themeSelect.value = "blue";
    if (sizeSelect) sizeSelect.value = "normal";
    if (cardStyleSelect) cardStyleSelect.value = "glass";
    appliquerTheme("blue"); reglerAnimations(true); reglerTaille("normal");
    reglerStyleCartes("glass"); reglerProgression(true); reglerContraste(false);
    afficherToast("Parametres remis a zero");
}

if (themeSelect) { themeSelect.value = themeSauvegarde; themeSelect.addEventListener("change", () => appliquerTheme(themeSelect.value)); }
if (sizeSelect) { sizeSelect.value = tailleSauvegardee; sizeSelect.addEventListener("change", () => reglerTaille(sizeSelect.value)); }
if (cardStyleSelect) { cardStyleSelect.value = styleCartesSauvegarde; cardStyleSelect.addEventListener("change", () => reglerStyleCartes(cardStyleSelect.value)); }
if (animationToggle) animationToggle.addEventListener("click", () => reglerAnimations(body.classList.contains("no-animations")));
if (progressToggle) progressToggle.addEventListener("click", () => reglerProgression(body.classList.contains("hide-progress")));
if (contrastToggle) contrastToggle.addEventListener("click", () => reglerContraste(!body.classList.contains("high-contrast")));
if (resetSettings) resetSettings.addEventListener("click", reinitialiserParametres);

appliquerTheme(themeSauvegarde);
reglerAnimations(animationsSauvegardees);
reglerTaille(tailleSauvegardee);
reglerStyleCartes(styleCartesSauvegarde);
reglerProgression(progressionSauvegardee);
reglerContraste(contrasteSauvegarde);

// ==========================================
// PROCHAIN LIVE
// ==========================================
function prochainLive() {
    const maintenant = new Date();
    const joursLive = [
        { jour: 2, nom: "Mardi 00h00 - Admin abus", heure: 0, minute: 0 },
        { jour: 2, nom: "Mardi 22h30 - Trade SAB", heure: 22, minute: 30 },
        { jour: 3, nom: "Mercredi 14h00 - Trade SAB", heure: 14, minute: 0 },
        { jour: 4, nom: "Jeudi 18h00 - Trade SAB", heure: 18, minute: 0 },
        { jour: 6, nom: "Samedi 20h00 - Trade SAB", heure: 20, minute: 0 },
        { jour: 6, nom: "Samedi 21h00 - Admin abus", heure: 21, minute: 0 }
    ];
    const prochains = joursLive.map(live => {
        const date = new Date(maintenant);
        const joursAvant = (live.jour - maintenant.getDay() + 7) % 7;
        date.setDate(maintenant.getDate() + joursAvant);
        date.setHours(live.heure, live.minute, 0, 0);
        if (date <= maintenant) date.setDate(date.getDate() + 7);
        return { ...live, date };
    });
    return prochains.sort((a, b) => a.date - b.date)[0];
}

function mettreAJourLive() {
    const live = prochainLive();
    const restant = live.date - new Date();
    const j = Math.floor(restant / 86400000);
    const h = Math.floor((restant % 86400000) / 3600000);
    const m = Math.floor((restant % 3600000) / 60000);
    if (nextLiveDay) nextLiveDay.textContent = live.nom;
    if (nextLiveCountdown) nextLiveCountdown.textContent = j > 0 ? `Dans ${j}j ${h}h ${m}min.` : `Dans ${h}h ${m}min.`;
}

// ==========================================
// SCROLL & REVEAL
// ==========================================
function mettreAJourProgression() {
    if (!scrollProgress) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress.style.width = h > 0 ? `${Math.min((window.scrollY / h) * 100, 100)}%` : "0%";
}

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => e.isIntersecting ? e.target.classList.add("visible") : e.target.classList.remove("visible"));
}, { threshold: 0.15 });

const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            navLinks.forEach(l => l.classList.toggle("active", l.getAttribute("href") === `#${e.target.id}`));
        }
    });
}, { rootMargin: "-45% 0px -45% 0px" });

elementsAReveler.forEach(el => revealObserver.observe(el));
sections.forEach(s => sectionObserver.observe(s));

// Parallaxe cartes
document.querySelectorAll(".page-card, .schedule-card, .news-card, .hero-panel").forEach(card => {
    card.addEventListener("mousemove", (e) => {
        if (body.classList.contains("no-animations")) return;
        const r = card.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -4;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 4;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => card.style.transform = "");
});

// Liens internes smooth
internalLinks.forEach(link => link.addEventListener("click", (e) => {
    e.preventDefault();
    const target = document.querySelector(link.getAttribute("href"));
    if (target) target.scrollIntoView({ behavior: body.classList.contains("no-animations") ? "auto" : "smooth" });
    history.replaceState(null, "", window.location.pathname);
}));

window.addEventListener("scroll", mettreAJourProgression, { passive: true });

// ==========================================
// INIT
// ==========================================
mettreAJourLive();
mettreAJourProgression();
renderNews();
window.setInterval(mettreAJourLive, 60000);

if (window.location.hash) {
    setTimeout(() => {
        const t = document.querySelector(window.location.hash);
        if (t) t.scrollIntoView({ behavior: "smooth" });
    }, 100);
}
