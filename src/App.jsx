import { useState, useEffect } from "react";

const STOPS = [
  { day: 1, label: "Lundi", place: null },
  { day: 2, label: "Mardi", place: null },
  { day: 3, label: "Mercredi", place: "Bar de l'Europe, Rue Malon, Caen" },
  { day: 4, label: "Jeudi", place: "Super U Colombelles" },
  { day: 5, label: "Vendredi", place: "20 bis Rue Pasteur, Mondeville" },
  { day: 6, label: "Samedi", place: "12 Bd des Violettes, Ifs" },
  { day: 0, label: "Dimanche", place: "Super U Colombelles" },
];

function mapsUrl(place) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
}

const PHONE_DISPLAY = "06 70 79 78 56";
const PHONE_TEL = "+33670797856";
const EMAIL_PRO = "chezadil.streetfood@gmail.com";

// ---- Exception ponctuelle d'emplacement ----
// Pour désactiver le popup à la main avant la date de fin, passe "active" à false.
const EXCEPTION = {
  active: true,
  date: "2026-09-05", // format AAAA-MM-JJ, jour concerné par l'exception
  place: "Église Saint-Nicolas, Caen",
  event: "Festival des Cultures Alternatives",
  detail: "Présent toute la journée — pas de service à Ifs ce jour-là.",
};

// ---- Annonce "pas de service ce soir" ----
// À activer la veille d'un gros événement (préparation) ou toute autre soirée sans service.
// Passe "active" à false pour la désactiver, ou change "date" pour la prochaine fois.
const CLOSURE_NOTICE = {
  active: true,
  date: "2026-10-21", // format AAAA-MM-JJ, le soir concerné
  message:
    "Exceptionnellement, pas de service ce mercredi soir au Bar de l'Europe, rue Malon. On se retrouve demain, jeudi, au Super U de Colombelles dès 19h !",
};

// ---- Pause longue durée (fermeture jusqu'à nouvel ordre) ----
// Tant que "active" est à true : popup à chaque visite + bandeau en haut à la place de "Aujourd'hui".
// Passe "active" à false le jour de la reprise.
const PAUSE = {
  active: true,
  title: "Petite pause forcée",
  message:
    "Petite pause forcée pour moi 🙏 Le camion est à l'arrêt le temps que je me remette sur pied. Merci d'être toujours là, j'ai hâte de vous retrouver autour d'un bon burger !",
};

// ---- Teaser "nouveaux burgers" ----
// Affiché une fois par jour et par visiteur, après le popup de fermeture s'il y en a un.
// Passe "active" à false le jour où les nouveaux burgers sont annoncés.
const TEASER = {
  active: false,
  hints: ["#Scamorza", "#Stracciatella", "#Pancetta", "#Raclette"],
};

function isTeaserDue() {
  if (!TEASER.active) return false;
  try {
    return localStorage.getItem("ca-teaser-seen") !== todayLocalStr();
  } catch (e) {
    return true;
  }
}

function todayLocalStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function isClosureNoticeActive() {
  return CLOSURE_NOTICE.active && CLOSURE_NOTICE.date === todayLocalStr();
}

// Le popup reste actif (à chaque visite) jusqu'au samedi soir de la date indiquée.
function isExceptionWindowOpen() {
  if (!EXCEPTION.active) return false;
  const end = new Date(`${EXCEPTION.date}T23:59:59`);
  return new Date() <= end;
}

// Vrai uniquement le jour J de l'exception (pour l'onglet Emplacements).
function isExceptionToday() {
  return EXCEPTION.active && todayLocalStr() === EXCEPTION.date;
}

const BURGERS = [
  {
    name: "Le Classique",
    price: "10 €",
    note: "+1,50 € bacon",
    desc: "Steak, cheddar, oignons, salade, tomate, cornichons, sauce burger.",
  },
  {
    name: "Le Bacon Burger",
    price: "12,50 €",
    isNew: true,
    desc: "Steak, bacon, œuf, cheddar, oignons, salade, tomate, sauce burger.",
  },
  {
    name: "Le Bacon Fusion",
    price: "13 €",
    desc: "Steak, cheddar, provolone, double bacon de bœuf et de dinde, oignons, salade, tomate, sauce douce oignons.",
  },
  {
    name: "Le BG d'Ambert",
    price: "12,90 €",
    desc: "Steak, bacon, fourme d'Ambert, champignons, oignons, salade, tomate, sauce burger.",
  },
  {
    name: "L'Italiano di Brooklyn",
    price: "13 €",
    desc: "Steak, cheddar, provolone, pepperoni, oignons, salade, tomate, sauce toscane.",
  },
  {
    name: "Le Refuge",
    price: "13,50 €",
    isNew: true,
    desc: "Steak, raclette aux herbes poivrées, pancetta de bœuf, salade, oignons, tomate, sauce baconnaise.",
  },
  {
    name: "Le Samaritain",
    price: "12,90 €",
    isNew: true,
    desc: "Steak, bacon, saint-nectaire, champignons, oignons, salade, tomate, sauce tartare.",
  },
  {
    name: "Le Reblochon",
    price: "13 €",
    isNew: true,
    desc: "Steak, reblochon, œuf, lardons, oignons, salade, sauce BBQ.",
  },
];

const DESSERTS = [
  { name: "Tiramisu", price: "4 €" },
  { name: "Mousse au chocolat", price: "3,50 €" },
  { name: "Cheesecake", price: "4,90 €" },
];

const DRINKS = [
  { name: "Bouteille d'eau", price: "1 €" },
  { name: "Boisson 33cl", price: "1,90 €" },
];

const TABS = [
  { id: "planning", label: "Emplacements" },
  { id: "menu", label: "Carte" },
  { id: "prestations", label: "Privatisations" },
  { id: "videos", label: "Galerie" },
  { id: "bio", label: "Bio" },
];

const INSTAGRAM_URL = "https://www.instagram.com/chezadilstreetfood/";
const YOUTUBE_URL = "https://www.youtube.com/@ChezAdil-streetfood";
const FACEBOOK_URL = "https://www.facebook.com/ChezAdilStreetFood/";

const PHOTOS = [
  { src: "/images/gallery/photo1.jpg", alt: "Burger au pepperoni grillé" },
  { src: "/images/gallery/photo2.jpg", alt: "Burger bacon et fromage" },
  { src: "/images/gallery/photo3.jpg", alt: "Burger au bleu d'Ambert" },
  { src: "/images/gallery/photo4.jpg", alt: "Burger guacamole" },
  { src: "/images/gallery/photo5.jpg", alt: "Burger et frites maison" },
  { src: "/images/gallery/photo6.jpg", alt: "Burger jambon et frites" },
  { src: "/images/gallery/photo7.jpg", alt: "Burger bacon fromage vue rapprochée" },
  { src: "/images/gallery/photo8.jpg", alt: "Burger avec crudités" },
];

const VIDEOS = [
  { title: "Short #1", url: "https://www.youtube.com/shorts/vzR4jGJwVRI", id: "vzR4jGJwVRI" },
  { title: "Short #2", url: "https://www.youtube.com/shorts/rEnj5TB_dIo", id: "rEnj5TB_dIo" },
  { title: "Short #3", url: "https://www.youtube.com/shorts/w17B8XLRtJg", id: "w17B8XLRtJg" },
];

const BIO_PARAGRAPHS = [
  "Été 2016, j'ouvre mon petit restaurant Burger Avenue à la Demi-Lune, sans aucune expérience dans le burger ni dans la restauration. J'avais juste une idée fixe : utiliser du frais, du halal, faire de bons burgers et créer un lieu convivial. Au tout début, pour me faire connaître, je devais moi-même sortir dans la rue distribuer mes burgers. C'est là que j'ai tout appris, sur le tas.",
  "Après une pause forcée de quelques années, l'envie de reprendre était trop forte, mais avec un besoin de bouger, de respirer et de sortir d'entre quatre murs. Le food truck s'est imposé comme une évidence.",
  "Aujourd'hui, l'aventure prend un nouveau virage avec de nouveaux emplacements et des privatisations. Le décor change et les défis aussi, mais l'essentiel ne bouge pas : proposer aux anciens la même qualité et le même goût qu'au premier jour, et faire découvrir l'esprit Chez Adil aux nouveaux. Merci d'être là !",
];

const GOOGLE_MAPS_URL = "https://maps.app.goo.gl/fnm2r5Mq3Ly66z7i7";

const REVIEWS = [
  {
    author: "Morgane S.",
    rating: 5,
    text: "Très bon rapport qualité/prix ! Un burger avec un vrai pain, de vraies frites maison et surtout des ingrédients locaux. Merci à Adil pour son accueil et sa sympathie !",
  },
  {
    author: "Nathan B.",
    rating: 5,
    text: "Sans aucune hésitation, les meilleurs burgers de Caen ! Prix très abordable, produits de qualité et personnel très agréable.",
  },
  {
    author: "Jeremi M.",
    rating: 5,
    text: "Sans aucun doute le meilleur spot de burger dans l'agglomération caennaise. Pas assez connu à mon goût, foncez-y.",
  },
  {
    author: "Chanra.O",
    rating: 5,
    text: "1ère commande et ce ne sera pas la dernière. Le burger classique une tuerie avec vrai steak maison, ne parlons pas des frites maison qui font toute la différence. On s'est juste régalé avec ma fille. Merci pour cette découverte. Allez-y les yeux fermés !",
  },
];

function PhoneIcon({ size = 14 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ verticalAlign: "-2px", marginLeft: "6px" }}
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function BurgerIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1 10 C1 4.2 6 1.2 12 1.2 C18 1.2 23 4.2 23 10" />
      <path d="M1 10 L23 10" />
      <circle cx="6.2" cy="4.7" r="0.75" fill="currentColor" stroke="none" />
      <circle cx="9.4" cy="4.3" r="0.75" fill="currentColor" stroke="none" />
      <circle cx="13.4" cy="4.3" r="0.75" fill="currentColor" stroke="none" />
      <circle cx="16.6" cy="5.9" r="0.75" fill="currentColor" stroke="none" />
      <circle cx="12.2" cy="7.3" r="0.75" fill="currentColor" stroke="none" />
      <path d="M1.5 13.5 C2.5 12 3.5 15.5 5.5 13.7 C7.2 12 8.5 15.5 10.3 13.7 C12 12 13.3 15.5 15.1 13.7 C16.8 12 18.1 15.5 19.9 13.7 C21 12.5 21.8 13 22.5 13.5" />
      <path d="M1 16 L23 16" />
      <path d="M1 16 C1 21.8 6 22.8 12 22.8 C18 22.8 23 21.8 23 16" />
    </svg>
  );
}

function InstagramIcon({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="ca-ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FEE411" />
          <stop offset="18%" stopColor="#FD5949" />
          <stop offset="43%" stopColor="#D6249F" />
          <stop offset="70%" stopColor="#A729C4" />
          <stop offset="100%" stopColor="#285AEB" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="20" height="20" rx="6.5" fill="url(#ca-ig-grad)" />
      <rect x="6.5" y="6.5" width="11" height="11" rx="3.2" fill="none" stroke="#fff" strokeWidth="1.4" />
      <circle cx="12" cy="12" r="3.1" fill="none" stroke="#fff" strokeWidth="1.4" />
      <circle cx="16" cy="8" r="1" fill="#fff" />
    </svg>
  );
}

function YoutubeIcon({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="5" fill="#FF0000" />
      <path d="M10 8.5 L16 12 L10 15.5 Z" fill="#fff" />
    </svg>
  );
}

function FacebookIcon({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="6" fill="#1877F2" />
      <path d="M14.5 8.5h1.8V6h-1.8c-1.9 0-3.2 1.3-3.2 3.2V11H9.5v2.3h1.8V19h2.6v-5.7h1.8l.3-2.3h-2.1V9.2c0-.5.3-.7.6-.7z" fill="#fff" />
    </svg>
  );
}

function NavigationIcon({ size = 13 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      style={{ verticalAlign: "-2px", marginRight: "4px" }}
    >
      <path d="M12 2 L5 20.5 L12 16.8 Z" fill="currentColor" />
      <path d="M12 2 L19 20.5 L12 16.8 Z" fill="currentColor" opacity="0.55" />
    </svg>
  );
}

function ShareIcon({ size = 15 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ verticalAlign: "-3px", margin: "0 2px" }}
    >
      <path d="M12 2v13" />
      <path d="M8 6l4-4 4 4" />
      <rect x="4" y="10" width="16" height="11" rx="2" />
    </svg>
  );
}

export default function ChezAdilApp() {
  const [tab, setTab] = useState("planning");

  const currentDayNum = new Date().getDay();
  const exceptionToday = isExceptionToday();
  const todayStopBase = STOPS.find((s) => s.day === currentDayNum) || STOPS[0];
  const todayStop = exceptionToday
    ? { ...todayStopBase, place: `${EXCEPTION.place} (${EXCEPTION.event})` }
    : todayStopBase;

  const [showPausePopup, setShowPausePopup] = useState(PAUSE.active);
  const [showPopup, setShowPopup] = useState(isExceptionWindowOpen());
  const [showClosurePopup, setShowClosurePopup] = useState(isClosureNoticeActive());
  const [showTeaser, setShowTeaser] = useState(isTeaserDue());

  function dismissTeaser() {
    setShowTeaser(false);
    try {
      localStorage.setItem("ca-teaser-seen", todayLocalStr());
    } catch (e) {
      // stockage indisponible : le teaser réapparaîtra simplement à la prochaine visite
    }
  }

  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    entreprise: "",
    date: "",
    personnes: "",
    evenement: "",
  });
  const [sent, setSent] = useState(false);

  const [reviewIdx, setReviewIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => {
      setReviewIdx((i) => (i + 1) % REVIEWS.length);
    }, 6000);
    return () => clearInterval(t);
  }, []);

  // --- Bannière "installer l'application" (Android + iOS) ---
  const [installBanner, setInstallBanner] = useState(null); // "android" | "ios" | null
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    const alreadyInstalled =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
    const dismissed = localStorage.getItem("ca-install-dismissed");
    if (alreadyInstalled || dismissed) return;

    const ua = window.navigator.userAgent || "";
    const isIOS = /iphone|ipad|ipod/i.test(ua) && !window.MSStream;

    let timer;
    if (isIOS) {
      timer = setTimeout(() => setInstallBanner("ios"), 3000);
    } else {
      const onBeforeInstall = (e) => {
        e.preventDefault();
        setDeferredPrompt(e);
        timer = setTimeout(() => setInstallBanner("android"), 3000);
      };
      window.addEventListener("beforeinstallprompt", onBeforeInstall);
      return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    }
    return () => clearTimeout(timer);
  }, []);

  function dismissInstallBanner() {
    setInstallBanner(null);
    localStorage.setItem("ca-install-dismissed", "1");
  }

  async function handleInstallClick() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
    }
    setInstallBanner(null);
    localStorage.setItem("ca-install-dismissed", "1");
  }

  function updateField(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function submitRequest(e) {
    e.preventDefault();
    const subject = `Demande de privatisation – ${form.prenom} ${form.nom}`.trim();
    const lines = [
      `Nom : ${form.nom}`,
      `Prénom : ${form.prenom}`,
      form.entreprise ? `Entreprise : ${form.entreprise}` : null,
      `Date souhaitée : ${form.date}`,
      `Nombre de personnes : ${form.personnes}`,
      form.evenement ? `Détails de l'événement : ${form.evenement}` : null,
    ].filter(Boolean);
    const body = lines.join("\n");
    const mailto = `mailto:${EMAIL_PRO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
    setSent(true);
  }

  const formValid = form.nom && form.prenom && form.date && form.personnes;

  return (
    <div className="ca-app">
      <style>{`

        .ca-app {
          --ca-navy: #16303F;
          --ca-navy-2: #1F425A;
          --ca-brass: #C9A24B;
          --ca-brass-light: #E4C878;
          --ca-brass-dark: #8A6B2E;
          --ca-cream: #F3EFE6;
          --ca-ink: #1A1A1A;
          --ca-steel: #4E606E;
          font-family: 'Work Sans', sans-serif;
          background: var(--ca-cream);
          color: var(--ca-ink);
          min-height: 100vh;
          border-radius: 12px;
          overflow: hidden;
          max-width: 480px;
          margin: 0 auto;
          box-shadow: 0 1px 3px rgba(0,0,0,0.08);
          position: relative;
        }
        .ca-app * { box-sizing: border-box; }
        .ca-app button:focus-visible, .ca-app [role="tab"]:focus-visible {
          outline: 2px solid var(--ca-brass);
          outline-offset: 2px;
        }
        @media (prefers-reduced-motion: reduce) {
          .ca-app * { transition: none !important; animation: none !important; }
        }

        @keyframes ca-fade-in-up {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes ca-fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes ca-pop-in {
          from { opacity: 0; transform: scale(0.94) translateY(8px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .ca-fade-in-section {
          animation: ca-fade-in-up 0.38s ease both;
        }
        .ca-fade-in-section > * {
          animation: ca-fade-in-up 0.4s ease both;
        }
        .ca-fade-in-section > *:nth-child(1) { animation-delay: 0.02s; }
        .ca-fade-in-section > *:nth-child(2) { animation-delay: 0.06s; }
        .ca-fade-in-section > *:nth-child(3) { animation-delay: 0.1s; }
        .ca-fade-in-section > *:nth-child(4) { animation-delay: 0.14s; }
        .ca-fade-in-section > *:nth-child(5) { animation-delay: 0.18s; }
        .ca-fade-in-section > *:nth-child(6) { animation-delay: 0.22s; }
        .ca-fade-in-section > *:nth-child(n+7) { animation-delay: 0.26s; }

        .ca-header {
          background: var(--ca-navy);
          color: var(--ca-cream);
          padding: 28px 20px 20px;
          position: relative;
        }
        .ca-phone-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-top: 8px;
        }
        .ca-social-row {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .ca-social-btn {
          width: 36px;
          height: 36px;
          border-radius: 9px;
          overflow: hidden;
          display: flex;
          flex-shrink: 0;
          transition: transform 0.2s ease;
        }
        .ca-social-btn:hover, .ca-social-btn:active {
          transform: scale(1.1);
        }
        .ca-logo-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .ca-logo {
          font-family: 'Oswald', sans-serif;
          font-weight: 700;
          letter-spacing: 0.06em;
          font-size: 28px;
          text-transform: uppercase;
          margin: 0;
        }
        .ca-logo span { color: var(--ca-brass-light); }
        .ca-logo-line {
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, var(--ca-brass), transparent);
          min-width: 24px;
        }
        .ca-logo-badge {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 1.5px solid var(--ca-brass);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: var(--ca-brass-light);
        }

        .ca-reviews {
          background: var(--ca-navy);
          color: var(--ca-cream);
          border-radius: 10px;
          padding: 16px 18px;
          margin-bottom: 18px;
          text-align: center;
          position: relative;
        }
        .ca-reviews-fade { animation: ca-fade-in 0.4s ease both; }
        .ca-reviews-stars {
          color: var(--ca-brass-light);
          font-size: 15px;
          letter-spacing: 2px;
          margin-bottom: 8px;
        }
        .ca-reviews-text {
          font-size: 13px;
          line-height: 1.5;
          margin: 0 0 8px;
          font-style: italic;
          min-height: 54px;
        }
        .ca-reviews-author {
          font-family: 'Oswald', sans-serif;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: var(--ca-brass-light);
          margin-bottom: 10px;
        }
        .ca-reviews-dots {
          display: flex;
          justify-content: center;
          gap: 6px;
          margin-bottom: 10px;
        }
        .ca-reviews-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: rgba(243,239,230,0.3);
        }
        .ca-reviews-dot.active { background: var(--ca-brass-light); }
        .ca-reviews-link {
          display: inline-block;
          font-size: 11px;
          color: var(--ca-cream);
          text-decoration: none;
          border-bottom: 1px solid var(--ca-brass);
          padding-bottom: 1px;
        }
        .ca-menu-halo {
          position: relative;
          width: 100%;
          height: 0;
        }
        .ca-menu-halo::before {
          content: "";
          position: absolute;
          top: -30px; left: 50%;
          transform: translateX(-50%);
          width: 220px; height: 120px;
          background: radial-gradient(ellipse, rgba(201,162,75,0.22) 0%, rgba(201,162,75,0) 70%);
          pointer-events: none;
        }
        .ca-phone {
          display: inline-flex;
          align-items: center;
          font-size: 18px;
          font-weight: 700;
          color: var(--ca-cream);
          text-decoration: none;
          border-bottom: 1.5px solid var(--ca-brass);
          padding-bottom: 2px;
        }
        .ca-tagline {
          font-size: 13px;
          color: var(--ca-brass-light);
          margin-top: 8px;
          letter-spacing: 0.03em;
        }
        .ca-today-strip {
          margin-top: 16px;
          background: var(--ca-navy-2);
          border-left: 3px solid var(--ca-brass);
          padding: 10px 12px;
          border-radius: 4px;
          font-size: 13px;
        }
        .ca-today-strip b { color: var(--ca-brass-light); }

        /* ---- Onglets façon languettes de classeur ---- */
        .ca-tabs {
          display: flex;
          background: var(--ca-navy);
          gap: 3px;
          padding: 8px 6px 0;
        }
        .ca-tab {
          flex: 1;
          padding: 10px 3px 9px;
          text-align: center;
          background: var(--ca-navy-2);
          border: none;
          color: rgba(243,239,230,0.72);
          font-family: 'Oswald', sans-serif;
          font-size: 11px;
          letter-spacing: 0.03em;
          text-transform: uppercase;
          cursor: pointer;
          border-radius: 9px 9px 0 0;
          position: relative;
          top: 5px;
          transition: top 0.15s ease, background 0.15s ease, color 0.15s ease;
        }
        .ca-tab:hover:not(.active) { color: rgba(243,239,230,0.85); }
        .ca-tab.active {
          background: var(--ca-cream);
          color: var(--ca-navy);
          font-weight: 600;
          top: 0;
          box-shadow: 0 -3px 6px rgba(0,0,0,0.15);
          z-index: 2;
        }

        .ca-body { padding: 18px 16px 28px; }

        .ca-eyebrow {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--ca-steel);
          margin-bottom: 4px;
        }
        .ca-h3 {
          font-family: 'Oswald', sans-serif;
          font-size: 18px;
          margin: 0 0 12px;
          color: var(--ca-navy);
        }

        .ca-stop {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 14px;
          border-radius: 8px;
          margin-bottom: 8px;
          background: white;
          border: 1px solid #E4DFD1;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .ca-stop:hover, .ca-stop:active {
          transform: translateY(-1px);
          box-shadow: 0 6px 14px rgba(22,48,63,0.08);
        }
        .ca-stop.today {
          background: var(--ca-navy);
          border-color: var(--ca-navy);
          color: var(--ca-cream);
        }
        .ca-stop.today .ca-stop-place { color: var(--ca-brass-light); }
        .ca-stop.off { opacity: 0.45; }
        .ca-stop-day { font-family: 'Oswald', sans-serif; font-size: 13px; letter-spacing: 0.03em; display: flex; align-items: center; flex-wrap: wrap; gap: 4px; }
        .ca-stop-place-link {
          display: flex;
          align-items: baseline;
          gap: 8px;
          text-decoration: none;
        }
        .ca-stop-place { font-size: 13px; font-weight: 600; color: inherit; }
        .ca-stop-gps { font-size: 12px; color: var(--ca-brass-dark); display: inline-flex; align-items: center; }
        .ca-stop.today .ca-stop-gps { color: var(--ca-brass-light); }
        .ca-stop-time { font-size: 12px; color: var(--ca-steel); white-space: nowrap; margin-left: 8px; }
        .ca-stop.today .ca-stop-time { color: rgba(243,239,230,0.7); }
        .ca-badge-today {
          font-size: 10px;
          background: var(--ca-brass);
          color: var(--ca-navy);
          padding: 2px 6px;
          border-radius: 4px;
          font-weight: 700;
          text-transform: uppercase;
        }
        .ca-badge-new {
          font-size: 10px;
          background: #B5482F;
          color: var(--ca-cream);
          padding: 2px 6px;
          border-radius: 4px;
          font-weight: 700;
          text-transform: uppercase;
          margin-left: 8px;
          vertical-align: 2px;
          letter-spacing: 0.04em;
        }
        .ca-badge-exception {
          font-size: 10px;
          background: #B5482F;
          color: var(--ca-cream);
          padding: 2px 6px;
          border-radius: 4px;
          font-weight: 700;
          text-transform: uppercase;
        }
        .ca-stop-exception-note {
          font-size: 11.5px;
          margin-top: 4px;
          color: var(--ca-brass-light);
        }

        .ca-item {
          background: white;
          border: 1px solid #E4DFD1;
          border-radius: 8px;
          padding: 12px 14px;
          margin-bottom: 8px;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .ca-item:hover, .ca-item:active {
          transform: translateY(-1px);
          box-shadow: 0 6px 14px rgba(22,48,63,0.08);
        }
        .ca-item:last-child { border-bottom: none; }
        .ca-item-top {
          display: flex;
          justify-content: space-between;
          font-family: 'Oswald', sans-serif;
          font-size: 15px;
          color: var(--ca-brass-dark);
        }
        .ca-item-price { color: var(--ca-brass-dark); font-weight: 700; white-space: nowrap; margin-left: 8px; }
        .ca-item-note { font-size: 12px; color: var(--ca-steel); margin-top: 2px; }
        .ca-item-desc { font-size: 15px; font-weight: 500; color: var(--ca-navy-2); margin-top: 4px; line-height: 1.55; }

        .ca-frites-box {
          margin-top: 14px;
          background: white;
          border: 1.5px solid var(--ca-navy-2);
          border-radius: 10px;
          padding: 12px 14px;
        }
        .ca-frites-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-family: 'Oswald', sans-serif;
          font-size: 14px;
          color: var(--ca-navy);
        }
        .ca-frites-desc { font-size: 13px; font-weight: 500; color: var(--ca-steel); margin-top: 4px; line-height: 1.5; }

        .ca-section-title {
          font-family: 'Oswald', sans-serif;
          font-size: 13px;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--ca-steel);
          margin: 20px 0 8px;
        }

        .ca-card-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }
        .ca-mini-card {
          background: white;
          border: 1px solid #E4DFD1;
          border-top: 3px solid var(--ca-navy-2);
          border-radius: 10px;
          padding: 12px 10px;
          text-align: center;
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .ca-mini-card:hover, .ca-mini-card:active {
          transform: translateY(-2px);
          box-shadow: 0 6px 14px rgba(22,48,63,0.1);
          border-color: var(--ca-brass);
        }
        .ca-mini-card-name {
          font-family: 'Oswald', sans-serif;
          font-size: 13px;
          color: var(--ca-navy);
          margin-bottom: 4px;
        }
        .ca-mini-card-price { color: var(--ca-brass-dark); font-weight: 700; font-size: 13px; }

        .ca-card {
          background: white;
          border: 1px solid #E4DFD1;
          border-radius: 10px;
          padding: 16px;
          position: relative;
        }
        .ca-btn {
          width: 100%;
          background: var(--ca-navy);
          color: var(--ca-cream);
          border: none;
          padding: 12px;
          border-radius: 8px;
          font-family: 'Oswald', sans-serif;
          letter-spacing: 0.03em;
          font-size: 13px;
          text-transform: uppercase;
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
        }
        .ca-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 14px rgba(22,48,63,0.18); }
        .ca-btn:active:not(:disabled) { transform: translateY(0) scale(0.98); }
        .ca-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .ca-btn-brass { background: var(--ca-brass); color: var(--ca-navy); }
        .ca-fineprint { font-size: 12px; color: var(--ca-steel); margin-top: 10px; text-align: center; }

        .ca-form { margin-bottom: 20px; }
        .ca-field { margin-bottom: 12px; }
        .ca-label {
          display: block;
          font-size: 12px;
          color: var(--ca-steel);
          margin-bottom: 4px;
        }
        .ca-input {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #D8CBA8;
          border-radius: 8px;
          background: white;
          color: var(--ca-ink);
          font-family: 'Work Sans', sans-serif;
          font-size: 14px;
        }
        .ca-input:focus {
          outline: 2px solid var(--ca-brass);
          outline-offset: 1px;
        }

        .ca-video {
          display: flex;
          gap: 10px;
          align-items: center;
          padding: 10px;
          border: 1px solid #E4DFD1;
          border-radius: 8px;
          margin-bottom: 8px;
          background: white;
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .ca-video-link:hover .ca-video, .ca-video-link:active .ca-video {
          transform: translateY(-2px);
          box-shadow: 0 6px 14px rgba(22,48,63,0.1);
          border-color: var(--ca-brass);
        }
        .ca-video-thumb-img { transition: transform 0.3s ease; }
        .ca-video-link:hover .ca-video-thumb-img { transform: scale(1.04); }
        .ca-video-title { font-size: 13px; font-weight: 600; color: var(--ca-navy); }
        .ca-video-sub { font-size: 12px; color: var(--ca-steel); }
        .ca-cta-yt, .ca-cta-insta {
          display: block;
          text-align: center;
          margin-top: 14px;
          background: var(--ca-brass);
          color: var(--ca-navy);
          padding: 10px;
          border-radius: 8px;
          text-decoration: none;
          font-family: 'Oswald', sans-serif;
          font-size: 13px;
          text-transform: uppercase;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .ca-cta-yt:hover, .ca-cta-insta:hover, .ca-cta-yt:active, .ca-cta-insta:active {
          transform: translateY(-1px);
          box-shadow: 0 6px 14px rgba(22,48,63,0.16);
        }
        .ca-cta-insta { background: var(--ca-navy); color: var(--ca-cream); }
        .ca-video-thumb-img {
          width: 56px; height: 56px;
          border-radius: 6px;
          flex-shrink: 0;
          object-fit: cover;
          background: var(--ca-navy);
        }
        .ca-video-link { text-decoration: none; }
        .ca-photo-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px;
          margin-bottom: 8px;
        }
        .ca-photo-grid-img {
          width: 100%;
          aspect-ratio: 1 / 1;
          object-fit: cover;
          border-radius: 10px;
          display: block;
          transition: transform 0.2s ease;
        }
        .ca-photo-grid-img:hover, .ca-photo-grid-img:active {
          transform: scale(1.03);
        }

        .ca-presta-desc { font-size: 15px; font-weight: 500; color: var(--ca-ink); line-height: 1.55; }
        .ca-cta-contact {
          display: block;
          text-align: center;
          margin-top: 16px;
          background: var(--ca-navy);
          color: var(--ca-cream);
          padding: 12px;
          border-radius: 8px;
          text-decoration: none;
          font-family: 'Oswald', sans-serif;
          font-size: 13px;
          letter-spacing: 0.03em;
          text-transform: uppercase;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .ca-cta-contact:hover, .ca-cta-contact:active {
          transform: translateY(-1px);
          box-shadow: 0 6px 14px rgba(22,48,63,0.18);
        }

        /* ---- Popup exception ---- */
        .ca-popup-overlay {
          position: absolute;
          inset: 0;
          background: rgba(10, 20, 26, 0.72);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          z-index: 50;
          animation: ca-fade-in 0.25s ease both;
        }
        .ca-popup-card {
          background: var(--ca-cream);
          border-radius: 14px;
          padding: 22px 20px;
          max-width: 340px;
          width: 100%;
          border-top: 4px solid var(--ca-brass);
          box-shadow: 0 10px 30px rgba(0,0,0,0.35);
          animation: ca-pop-in 0.32s cubic-bezier(0.2, 0.8, 0.2, 1) both;
        }
        .ca-popup-eyebrow {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #B5482F;
          font-weight: 700;
          margin-bottom: 6px;
        }
        .ca-popup-title {
          font-family: 'Oswald', sans-serif;
          font-size: 18px;
          color: var(--ca-navy);
          margin: 0 0 10px;
        }
        .ca-popup-text {
          font-size: 14px;
          line-height: 1.5;
          color: var(--ca-ink);
          margin: 0 0 16px;
        }

        .ca-popup-hints {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin: 0 0 16px;
        }
        .ca-popup-hint {
          background: var(--ca-navy);
          color: var(--ca-brass-light);
          font-size: 12px;
          font-weight: 700;
          padding: 5px 10px;
          border-radius: 6px;
        }

        .ca-bio-duo {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin: 14px 0;
        }
        .ca-bio-duo-item {
          position: relative;
          border-radius: 10px;
          overflow: hidden;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .ca-bio-duo-item:hover, .ca-bio-duo-item:active {
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba(22,48,63,0.18);
        }
        .ca-bio-duo-item img {
          width: 100%;
          aspect-ratio: 3 / 4;
          object-fit: cover;
          display: block;
        }
        .ca-bio-duo-label {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(to top, rgba(22,48,63,0.9), rgba(22,48,63,0));
          color: var(--ca-cream);
          font-family: 'Oswald', sans-serif;
          font-size: 11px;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          text-align: center;
          padding: 22px 4px 8px;
        }
        .ca-bio-text {
          font-size: 13.5px;
          font-style: italic;
          color: var(--ca-ink);
          margin-top: 10px;
          line-height: 1.55;
        }
        .ca-bio-signature {
          font-family: 'Oswald', sans-serif;
          font-style: italic;
          font-size: 15px;
          letter-spacing: 0.03em;
          color: var(--ca-brass);
          text-align: right;
          margin-top: 16px;
        }

        .ca-install-banner {
          position: fixed;
          left: 12px;
          right: 12px;
          bottom: 12px;
          z-index: 60;
          background: var(--ca-navy);
          color: var(--ca-cream);
          border-radius: 14px;
          border: 1px solid rgba(197,155,89,0.4);
          box-shadow: 0 10px 26px rgba(0,0,0,0.35);
          padding: 12px 40px 12px 14px;
          display: flex;
          align-items: center;
          gap: 10px;
          animation: ca-install-slide-up 0.35s cubic-bezier(0.2, 0.8, 0.2, 1) both;
        }
        @keyframes ca-install-slide-up {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .ca-install-icon { font-size: 24px; line-height: 1; flex-shrink: 0; }
        .ca-install-text {
          display: flex;
          flex-direction: column;
          gap: 2px;
          flex: 1;
          min-width: 0;
        }
        .ca-install-text strong {
          font-family: 'Oswald', sans-serif;
          font-size: 13.5px;
          letter-spacing: 0.02em;
          text-transform: uppercase;
        }
        .ca-install-text span {
          font-size: 12px;
          color: rgba(243,239,230,0.8);
          line-height: 1.3;
        }
        .ca-install-btn {
          flex-shrink: 0;
          padding: 8px 14px;
          font-size: 12px;
        }
        .ca-install-btn-ghost {
          flex-shrink: 0;
          background: transparent;
          border: 1px solid rgba(243,239,230,0.4);
          color: var(--ca-cream);
          border-radius: 999px;
          padding: 7px 13px;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          cursor: pointer;
        }
        .ca-install-close {
          position: absolute;
          top: 8px;
          right: 10px;
          background: none;
          border: none;
          color: rgba(243,239,230,0.6);
          font-size: 14px;
          cursor: pointer;
          padding: 4px;
        }

        /* ---- Thème "carte" : bleu nuit, doré lumineux, orange ---- */
        html, body { background: #0B111C; margin: 0; }
        .ca-app { background: #121A2A; color: #EDEFF3; box-shadow: 0 0 0 2px #22304A; }
        .ca-app button:focus-visible, .ca-app [role="tab"]:focus-visible { outline-color: #E8C14A; }
        .ca-header { background: #0E1522; color: #EDEFF3; border-bottom: 2px solid #E8783A; }
        .ca-logo, .ca-logo span { color: #E8C14A; text-shadow: 0 0 14px rgba(232,193,74,0.7), 0 0 32px rgba(232,193,74,0.35); }
        .ca-logo-line { background: linear-gradient(90deg, #E8783A, transparent); box-shadow: 0 0 8px rgba(232,120,58,0.6); }
        .ca-logo-badge { border-color: #E8C14A; color: #E8C14A; box-shadow: 0 0 12px rgba(232,193,74,0.45); }
        .ca-phone { color: #FFFFFF; border-bottom-color: #E8783A; }
        .ca-tagline { color: #E8C14A; }
        .ca-today-strip { background: #1C2840; border-left-color: #E8783A; color: #EDEFF3; }
        .ca-today-strip b { color: #E8C14A; }
        .ca-tabs { background: #0E1522; border-bottom: 2px solid #E8C14A; }
        .ca-tab { background: #1C2840; color: #A9B3C4; }
        .ca-tab:hover:not(.active) { color: #EDEFF3; }
        .ca-tab.active { background: #E8C14A; color: #121A2A; font-weight: 700; box-shadow: 0 0 14px rgba(232,193,74,0.45); }
        .ca-eyebrow, .ca-section-title { color: #E8783A; }
        .ca-h3 { color: #E8C14A; text-shadow: 0 0 12px rgba(232,193,74,0.45); }
        .ca-menu-halo::before { background: radial-gradient(ellipse, rgba(232,193,74,0.28) 0%, rgba(232,193,74,0) 70%); }
        .ca-reviews { background: #1C2840; color: #EDEFF3; border: 1px solid #2E3E5C; }
        .ca-reviews-stars, .ca-reviews-author { color: #E8C14A; }
        .ca-reviews-dot { background: rgba(237,239,243,0.3); }
        .ca-reviews-dot.active { background: #E8C14A; }
        .ca-reviews-link { color: #EDEFF3; border-bottom-color: #E8783A; }
        .ca-stop { background: #1C2840; border-color: #2E3E5C; color: #EDEFF3; }
        .ca-stop:hover, .ca-stop:active { box-shadow: 0 6px 14px rgba(0,0,0,0.35); }
        .ca-stop.today { background: #24324F; border-color: #E8C14A; color: #EDEFF3; box-shadow: 0 0 16px rgba(232,193,74,0.25); }
        .ca-stop.today .ca-stop-place, .ca-stop.today .ca-stop-gps { color: #E8C14A; }
        .ca-stop-place-link, .ca-stop-place { color: #EDEFF3; }
        .ca-stop-gps { color: #F2A65A; }
        .ca-stop-time { color: #A9B3C4; }
        .ca-stop.today .ca-stop-time { color: #DCE1EA; }
        .ca-badge-today { background: #E8C14A; color: #121A2A; }
        .ca-badge-new, .ca-badge-exception { background: #E8783A; color: #121A2A; }
        .ca-stop-exception-note { color: #E8C14A; }
        .ca-item, .ca-card, .ca-video, .ca-mini-card { background: #1C2840; border-color: #2E3E5C; }
        .ca-item:hover, .ca-item:active { box-shadow: 0 6px 14px rgba(0,0,0,0.35); }
        .ca-item-top { color: #E8C14A; text-shadow: 0 0 10px rgba(232,193,74,0.35); }
        .ca-item-price { color: #F2A65A; text-shadow: 0 0 10px rgba(242,166,90,0.35); }
        .ca-item-note { color: #A9B3C4; }
        .ca-item-desc { color: #DCE1EA; }
        .ca-frites-box { background: #1C2840; border-color: #E8783A; }
        .ca-frites-top { color: #E8C14A; }
        .ca-frites-desc { color: #A9B3C4; }
        .ca-mini-card { border-top-color: #E8783A; }
        .ca-mini-card:hover, .ca-mini-card:active { border-color: #E8C14A; box-shadow: 0 6px 14px rgba(0,0,0,0.35); }
        .ca-mini-card-name { color: #EDEFF3; }
        .ca-mini-card-price { color: #F2A65A; }
        .ca-btn { background: #E8783A; color: #121A2A; font-weight: 700; }
        .ca-btn:hover:not(:disabled) { box-shadow: 0 0 16px rgba(232,120,58,0.45); }
        .ca-btn-brass { background: #E8C14A; color: #121A2A; }
        .ca-btn-brass:hover:not(:disabled) { box-shadow: 0 0 16px rgba(232,193,74,0.45); }
        .ca-fineprint, .ca-label, .ca-video-sub { color: #A9B3C4; }
        .ca-input { background: #121A2A; border-color: #2E3E5C; color: #EDEFF3; color-scheme: dark; }
        .ca-input::placeholder { color: #8D97AB; }
        .ca-input:focus { outline-color: #E8C14A; }
        .ca-video-link:hover .ca-video, .ca-video-link:active .ca-video { border-color: #E8C14A; box-shadow: 0 6px 14px rgba(0,0,0,0.35); }
        .ca-video-title { color: #EDEFF3; }
        .ca-video-thumb-img { background: #0E1522; }
        .ca-cta-yt { background: #E8C14A; color: #121A2A; font-weight: 700; }
        .ca-cta-insta { background: #1C2840; color: #E8C14A; border: 1.5px solid #E8C14A; }
        .ca-presta-desc { color: #DCE1EA; }
        .ca-cta-contact { background: #E8783A; color: #121A2A; font-weight: 700; }
        .ca-popup-overlay { background: rgba(5, 9, 16, 0.8); }
        .ca-popup-card { background: #1C2840; border-top-color: #E8C14A; box-shadow: 0 0 0 1px #2E3E5C, 0 10px 30px rgba(0,0,0,0.5); }
        .ca-popup-eyebrow { color: #E8783A; }
        .ca-popup-title { color: #E8C14A; }
        .ca-popup-text { color: #DCE1EA; }
        .ca-popup-hint { background: #121A2A; color: #E8C14A; border: 1px solid #2E3E5C; }
        .ca-bio-duo-label { background: linear-gradient(to top, rgba(14,21,34,0.92), rgba(14,21,34,0)); color: #EDEFF3; }
        .ca-bio-text { color: #DCE1EA; }
        .ca-bio-signature { color: #E8C14A; text-shadow: 0 0 10px rgba(232,193,74,0.4); }
        .ca-install-banner { background: #1C2840; color: #EDEFF3; border-color: rgba(232,193,74,0.45); }
      `}</style>

      {installBanner && (
        <div className="ca-install-banner" role="dialog" aria-label="Installer l'application">
          <button
            className="ca-install-close"
            onClick={dismissInstallBanner}
            aria-label="Fermer"
          >
            ✕
          </button>
          {installBanner === "android" ? (
            <>
              <div className="ca-install-icon">🍔</div>
              <div className="ca-install-text">
                <strong>Installe Chez Adil</strong>
                <span>Accès rapide depuis ton écran d'accueil</span>
              </div>
              <button className="ca-btn ca-btn-brass ca-install-btn" onClick={handleInstallClick}>
                Installer
              </button>
            </>
          ) : (
            <>
              <div className="ca-install-icon">🍔</div>
              <div className="ca-install-text">
                <strong>Installe Chez Adil</strong>
                <span>
                  Appuie sur <ShareIcon /> puis « Sur l'écran d'accueil »
                </span>
              </div>
              <button className="ca-install-btn-ghost" onClick={dismissInstallBanner}>
                Compris
              </button>
            </>
          )}
        </div>
      )}

      {showPausePopup ? (
        <div className="ca-popup-overlay" role="dialog" aria-modal="true" aria-label="Fermeture temporaire">
          <div className="ca-popup-card">
            <div className="ca-popup-eyebrow">Fermeture temporaire</div>
            <h3 className="ca-popup-title">{PAUSE.title}</h3>
            <p className="ca-popup-text">{PAUSE.message}</p>
            <button className="ca-btn ca-btn-brass" onClick={() => setShowPausePopup(false)}>
              J'ai compris
            </button>
          </div>
        </div>
      ) : showClosurePopup ? (
        <div className="ca-popup-overlay" role="dialog" aria-modal="true" aria-label="Pas de service ce soir">
          <div className="ca-popup-card">
            <div className="ca-popup-eyebrow">Ce soir</div>
            <h3 className="ca-popup-title">Pas de service ce soir</h3>
            <p className="ca-popup-text">{CLOSURE_NOTICE.message}</p>
            <button className="ca-btn ca-btn-brass" onClick={() => setShowClosurePopup(false)}>
              J'ai compris
            </button>
          </div>
        </div>
      ) : (
        showPopup ? (
          <div className="ca-popup-overlay" role="dialog" aria-modal="true" aria-label="Info emplacement exceptionnel">
            <div className="ca-popup-card">
              <div className="ca-popup-eyebrow">Changement exceptionnel</div>
              <h3 className="ca-popup-title">On bouge samedi 5 septembre !</h3>
              <p className="ca-popup-text">
                Ce jour-là, pas de camion à Ifs : on sera au <strong>{EXCEPTION.event}</strong>,{" "}
                <strong>{EXCEPTION.place}</strong>, <strong>toute la journée</strong>.
              </p>
              <button className="ca-btn ca-btn-brass" onClick={() => setShowPopup(false)}>
                J'ai compris
              </button>
            </div>
          </div>
        ) : (
          showTeaser && (
            <div className="ca-popup-overlay" role="dialog" aria-modal="true" aria-label="Nouveaux burgers bientôt">
              <div className="ca-popup-card">
                <div className="ca-popup-eyebrow">Bientôt</div>
                <h3 className="ca-popup-title">Du nouveau arrive à la carte…</h3>
                <p className="ca-popup-text">De nouvelles recettes se préparent en cuisine. Petits indices :</p>
                <div className="ca-popup-hints">
                  {TEASER.hints.map((h) => (
                    <span key={h} className="ca-popup-hint">{h}</span>
                  ))}
                </div>
                <button className="ca-btn ca-btn-brass" onClick={dismissTeaser}>
                  J'ai hâte
                </button>
              </div>
            </div>
          )
        )
      )}

      <div className="ca-header">
        <div className="ca-logo-row">
          <h1 className="ca-logo">
            Chez <span>Adil</span>
          </h1>
          <div className="ca-logo-line" aria-hidden="true" />
          <div className="ca-logo-badge" aria-hidden="true">
            <BurgerIcon />
          </div>
        </div>
        <div className="ca-phone-row">
          <a className="ca-phone" href={`tel:${PHONE_TEL}`}>
            {PHONE_DISPLAY}
            <PhoneIcon />
          </a>
          <div className="ca-social-row">
            <a
              className="ca-social-btn"
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Suivre Chez Adil sur Instagram"
            >
              <InstagramIcon />
            </a>
            <a
              className="ca-social-btn"
              href={YOUTUBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Suivre Chez Adil sur YouTube"
            >
              <YoutubeIcon />
            </a>
            <a
              className="ca-social-btn"
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Suivre Chez Adil sur Facebook"
            >
              <FacebookIcon />
            </a>
          </div>
        </div>
        <p className="ca-tagline">
          Burger artisanal · depuis 2016
          <br />
          Caen &amp; alentours
        </p>
        <div className="ca-today-strip">
          {PAUSE.active ? (
            <>Fermeture temporaire — le camion est à l'arrêt jusqu'à nouvel ordre</>
          ) : todayStop.place ? (
            <>
              Aujourd'hui : <b>{todayStop.place}</b> — {exceptionToday ? "toute la journée" : "à partir de 19h"}
            </>
          ) : (
            <>Pas de service aujourd'hui — prochaine étape dans l'onglet Emplacements</>
          )}
        </div>
      </div>

      <main>
      <div className="ca-tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={`ca-tab ${tab === t.id ? "active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="ca-body">
        {tab === "planning" && (
          <div className="ca-fade-in-section" key="planning">
            <div className="ca-reviews" aria-label="Avis clients">
              <div className="ca-reviews-fade" key={reviewIdx}>
                <div className="ca-reviews-stars">
                  {"★".repeat(REVIEWS[reviewIdx].rating)}
                </div>
                <p className="ca-reviews-text">« {REVIEWS[reviewIdx].text} »</p>
                <div className="ca-reviews-author">— {REVIEWS[reviewIdx].author}</div>
              </div>
              <div className="ca-reviews-dots">
                {REVIEWS.map((_, i) => (
                  <span
                    key={i}
                    className={`ca-reviews-dot ${i === reviewIdx ? "active" : ""}`}
                  />
                ))}
              </div>
              <a
                className="ca-reviews-link"
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Voir tous les avis sur Google
              </a>
            </div>

            <div className="ca-eyebrow">Semaine type</div>
            <h2 className="ca-h3">Nos emplacements</h2>
            {STOPS.map((s) => {
              const isTodayRow = s.day === currentDayNum;
              const showException = isTodayRow && exceptionToday && s.day === 6;
              const place = showException ? EXCEPTION.place : s.place;
              return (
                <div
                  key={s.day}
                  className={`ca-stop ${isTodayRow ? "today" : ""} ${!place ? "off" : ""}`}
                >
                  <div>
                    <div className="ca-stop-day">
                      {s.label}
                      {isTodayRow && <span className="ca-badge-today">Aujourd'hui</span>}
                      {showException && <span className="ca-badge-exception">Exceptionnel</span>}
                    </div>
                    {place && (
                      <a
                        className="ca-stop-place-link"
                        href={mapsUrl(place)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span className="ca-stop-place">{place}</span>
                        <span className="ca-stop-gps">
                          <NavigationIcon />
                          Itinéraire
                        </span>
                      </a>
                    )}
                    {showException && (
                      <div className="ca-stop-exception-note">{EXCEPTION.event} — {EXCEPTION.detail}</div>
                    )}
                  </div>
                  {place && (
                    <div className="ca-stop-time">
                      {showException ? "Toute la journée" : "dès 19h"}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {tab === "menu" && (
          <div className="ca-fade-in-section" key="menu">
            <div className="ca-menu-halo" aria-hidden="true" />
            <div className="ca-eyebrow">La carte</div>
            <h2 className="ca-h3">Nos burgers</h2>
            {BURGERS.map((b) => (
              <div className="ca-item" key={b.name}>
                <div className="ca-item-top">
                  <span>
                    {b.name}
                    {b.isNew && <span className="ca-badge-new">Nouveau</span>}
                  </span>
                  <span className="ca-item-price">{b.price}</span>
                </div>
                {b.note && <div className="ca-item-note">{b.note}</div>}
                <div className="ca-item-desc">{b.desc}</div>
              </div>
            ))}

            <div className="ca-frites-box">
              <div className="ca-frites-top">
                <span>Frites maison</span>
                <span className="ca-item-price">+ 3,50 €</span>
              </div>
              <div className="ca-frites-desc">En supplément, avec n'importe quel burger.</div>
            </div>

            <div className="ca-section-title">Desserts</div>
            <div className="ca-card-grid">
              {DESSERTS.map((d) => (
                <div className="ca-mini-card" key={d.name}>
                  <div className="ca-mini-card-name">{d.name}</div>
                  <div className="ca-mini-card-price">{d.price}</div>
                </div>
              ))}
            </div>

            <div className="ca-section-title">Boissons</div>
            <div className="ca-card-grid">
              {DRINKS.map((d) => (
                <div className="ca-mini-card" key={d.name}>
                  <div className="ca-mini-card-name">{d.name}</div>
                  <div className="ca-mini-card-price">{d.price}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "prestations" && (
          <div className="ca-fade-in-section" key="prestations">
            <div className="ca-eyebrow">Événements privés</div>
            <h2 className="ca-h3">Demande de privatisation</h2>
            <p className="ca-item-desc" style={{ marginBottom: 14 }}>
              Entreprise, anniversaire, mariage : remplis le formulaire, ta demande part
              directement par mail au camion.
            </p>

            {sent ? (
              <div className="ca-card">
                <p className="ca-presta-desc">
                  Ta demande est prête à être envoyée par mail. Si ton application mail ne s'est pas
                  ouverte, tu peux nous écrire directement à{" "}
                  <a href={`mailto:${EMAIL_PRO}`}>{EMAIL_PRO}</a> ou appeler.
                </p>
                <a className="ca-cta-contact" href={`tel:${PHONE_TEL}`}>
                  Appeler · {PHONE_DISPLAY}
                </a>
              </div>
            ) : (
              <form className="ca-form" onSubmit={submitRequest}>
                <div className="ca-field">
                  <label className="ca-label" htmlFor="ca-nom">Nom</label>
                  <input
                    id="ca-nom"
                    className="ca-input"
                    value={form.nom}
                    onChange={(e) => updateField("nom", e.target.value)}
                    required
                  />
                </div>
                <div className="ca-field">
                  <label className="ca-label" htmlFor="ca-prenom">Prénom</label>
                  <input
                    id="ca-prenom"
                    className="ca-input"
                    value={form.prenom}
                    onChange={(e) => updateField("prenom", e.target.value)}
                    required
                  />
                </div>
                <div className="ca-field">
                  <label className="ca-label" htmlFor="ca-entreprise">Entreprise (facultatif)</label>
                  <input
                    id="ca-entreprise"
                    className="ca-input"
                    value={form.entreprise}
                    onChange={(e) => updateField("entreprise", e.target.value)}
                  />
                </div>
                <div className="ca-field">
                  <label className="ca-label" htmlFor="ca-date">Date souhaitée</label>
                  <input
                    id="ca-date"
                    type="date"
                    className="ca-input"
                    value={form.date}
                    onChange={(e) => updateField("date", e.target.value)}
                    required
                  />
                </div>
                <div className="ca-field">
                  <label className="ca-label" htmlFor="ca-personnes">Nombre de personnes</label>
                  <input
                    id="ca-personnes"
                    type="number"
                    min="1"
                    className="ca-input"
                    value={form.personnes}
                    onChange={(e) => updateField("personnes", e.target.value)}
                    required
                  />
                </div>
                <div className="ca-field">
                  <label className="ca-label" htmlFor="ca-evenement">Parle-nous de ton événement (facultatif)</label>
                  <textarea
                    id="ca-evenement"
                    className="ca-input"
                    rows={3}
                    value={form.evenement}
                    onChange={(e) => updateField("evenement", e.target.value)}
                  />
                </div>
                <button className="ca-btn ca-btn-brass" type="submit" disabled={!formValid}>
                  Envoyer la demande
                </button>
              </form>
            )}

            <div className="ca-section-title">Sur devis</div>
            <div className="ca-presta-desc">
              Chaque privatisation est chiffrée selon le nombre de couverts, le lieu et les options
              choisies (classique, bacon, végé, dessert…).
            </div>
            <a className="ca-cta-contact" href={`tel:${PHONE_TEL}`}>
              Ou appeler directement · {PHONE_DISPLAY}
            </a>
          </div>
        )}

        {tab === "videos" && (
          <div className="ca-fade-in-section" key="videos">
            <div className="ca-eyebrow">En cuisine</div>
            <h2 className="ca-h3">Nos photos</h2>
            <div className="ca-photo-grid">
              {PHOTOS.map((p, i) => (
                <img
                  key={i}
                  className="ca-photo-grid-img"
                  src={p.src}
                  alt={p.alt}
                  loading="lazy"
                />
              ))}
            </div>

            <div className="ca-eyebrow" style={{ marginTop: 24 }}>Dans les coulisses</div>
            <h2 className="ca-h3">Dernières vidéos</h2>
            {VIDEOS.map((v) => (
              <a
                className="ca-video-link"
                href={v.url}
                target="_blank"
                rel="noopener noreferrer"
                key={v.id}
              >
                <div className="ca-video">
                  <img
                    className="ca-video-thumb-img"
                    src={`https://img.youtube.com/vi/${v.id}/hqdefault.jpg`}
                    alt=""
                  />
                  <div>
                    <div className="ca-video-title">{v.title}</div>
                    <div className="ca-video-sub">Voir sur YouTube</div>
                  </div>
                </div>
              </a>
            ))}
            <a
              className="ca-cta-insta"
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              @chezadilstreetfood sur Instagram
            </a>
            <a
              className="ca-cta-insta"
              href={YOUTUBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ marginTop: 8 }}
            >
              Chez Adil sur YouTube
            </a>
          </div>
        )}

        {tab === "bio" && (
          <div className="ca-fade-in-section" key="bio">
            <div className="ca-eyebrow">Notre histoire</div>
            <h2 className="ca-h3">De Burger Avenue à Chez Adil</h2>

            <p className="ca-bio-text">{BIO_PARAGRAPHS[0]}</p>

            <div className="ca-bio-duo">
              <div className="ca-bio-duo-item">
                <img src="/images/bio/burger-avenue-cuisine-menu.jpg" alt="Adil en cuisine à Burger Avenue, la Demi-Lune" />
                <span className="ca-bio-duo-label">Burger Avenue 2016</span>
              </div>
              <div className="ca-bio-duo-item">
                <img src="/images/bio/adil-food-truck.jpg" alt="Adil dans le food truck Chez Adil" />
                <span className="ca-bio-duo-label">Chez Adil 2026</span>
              </div>
            </div>

            <p className="ca-bio-text">{BIO_PARAGRAPHS[1]}</p>
            <p className="ca-bio-text">{BIO_PARAGRAPHS[2]}</p>
            <p className="ca-bio-signature">— Adil</p>
          </div>
        )}
      </div>
      </main>
    </div>
  );
}
