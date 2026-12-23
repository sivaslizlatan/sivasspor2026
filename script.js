const months = [
  "Ocak", "Şubat", "Mart", "Nisan",
  "Mayıs", "Haziran", "Temmuz", "Ağustos",
  "Eylül", "Ekim", "Kasım", "Aralık"
];

const monthFilter = document.getElementById("monthFilter");
const competitionFilter = document.getElementById("competitionFilter");
const timeline = document.getElementById("timeline");

function getSivAndOppGoals(match) {
  const isSivHome = match.label.trim().startsWith("Sivasspor");
  return {
    sivGoals: isSivHome ? match.siv : match.opp,
    oppGoals: isSivHome ? match.opp : match.siv
  };
}

function getResult(match) {
  const { sivGoals, oppGoals } = getSivAndOppGoals(match);
  if (sivGoals > oppGoals) return "G";
  if (sivGoals === oppGoals) return "B";
  return "M";
}

function getMonth(match) {
  return months[new Date(match.date + "T12:00:00").getMonth()];
}

function formatDate(date) {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date(date + "T12:00:00"));
}

// İstatistikleri hesapla
function renderStats() {
  const wins = matches.filter(m => getResult(m) === "G").length;
  const draws = matches.filter(m => getResult(m) === "B").length;
  const losses = matches.filter(m => getResult(m) === "M").length;

  const goalsFor = matches.reduce((sum, m) => sum + getSivAndOppGoals(m).sivGoals, 0);
  const goalsAgainst = matches.reduce((sum, m) => sum + getSivAndOppGoals(m).oppGoals, 0);

  const goalDifference = goalsFor - goalsAgainst;

  const winningMatches = matches
    .filter(m => getResult(m) === "G")
    .sort((a, b) => {
      const diffA = getSivAndOppGoals(a).sivGoals - getSivAndOppGoals(a).oppGoals;
      const diffB = getSivAndOppGoals(b).sivGoals - getSivAndOppGoals(b).oppGoals;
      return diffB - diffA;
    });

  const losingMatches = matches
    .filter(m => getResult(m) === "M")
    .sort((a, b) => {
      const diffA = getSivAndOppGoals(a).oppGoals - getSivAndOppGoals(a).sivGoals;
      const diffB = getSivAndOppGoals(b).oppGoals - getSivAndOppGoals(b).sivGoals;
      return diffB - diffA;
    });

  const highestScoringMatches = [...matches].sort((a, b) => {
    const totalA = getSivAndOppGoals(a).sivGoals + getSivAndOppGoals(a).oppGoals;
    const totalB = getSivAndOppGoals(b).sivGoals + getSivAndOppGoals(b).oppGoals;
    return totalB - totalA;
  });

  document.getElementById("played").textContent = matches.length;
  document.getElementById("wins").textContent = wins;
  document.getElementById("draws").textContent = draws;
  document.getElementById("losses").textContent = losses;

  document.getElementById("goalsFor").textContent = goalsFor;
  document.getElementById("goalsAgainst").textContent = goalsAgainst;

  document.getElementById("goalDiff").textContent =
    goalDifference > 0 ? "+" + goalDifference : goalDifference;

  document.getElementById("goalAverage").textContent =
    matches.length
      ? (goalsFor / matches.length).toFixed(2)
      : "0";

  const bestWinGoals = winningMatches.length ? getSivAndOppGoals(winningMatches[0]) : null;
  const bestWinEl = document.getElementById("bestWin");
  if (bestWinEl) {
    bestWinEl.textContent = bestWinGoals
      ? `${bestWinGoals.sivGoals}-${bestWinGoals.oppGoals}`
      : "—";
  }

  const biggestLossGoals = losingMatches.length ? getSivAndOppGoals(losingMatches[0]) : null;
  const biggestLossEl = document.getElementById("biggestLoss");
  if (biggestLossEl) {
    biggestLossEl.textContent = biggestLossGoals
      ? `${biggestLossGoals.sivGoals}-${biggestLossGoals.oppGoals}`
      : "—";
  }

  const highestScoringGoals = highestScoringMatches.length ? getSivAndOppGoals(highestScoringMatches[0]) : null;
  const highestScoringEl = document.getElementById("highestScoring");
  if (highestScoringEl) {
    highestScoringEl.textContent = highestScoringGoals
      ? `${highestScoringGoals.sivGoals}-${highestScoringGoals.oppGoals}`
      : "—";
  }
}

// Ay seçeneklerini oluştur
function fillMonths() {
  const usedMonths = [...new Set(matches.map(getMonth))];

  usedMonths.forEach(month => {
    const option = document.createElement("option");
    option.value = month;
    option.textContent = month;
    monthFilter.appendChild(option);
  });
}

// Maçları ekrana yerleştir
function renderMatches() {
  const selectedMonth = monthFilter.value;
  const selectedCompetition = competitionFilter.value;

  const filtered = matches.filter(match => {
    const monthMatches =
      selectedMonth === "all" ||
      getMonth(match) === selectedMonth;

    const competitionMatches =
      selectedCompetition === "all" ||
      match.competition === selectedCompetition;

    return monthMatches && competitionMatches;
  });

  timeline.innerHTML = "";

  document.getElementById("resultCount").textContent =
    `${filtered.length} maç listeleniyor`;

  document.getElementById("emptyState").hidden =
    filtered.length !== 0;

  filtered.forEach((match, index) => {
    const result = getResult(match);

    const resultText = {
      G: "GALİBİYET",
      B: "BERABERLİK",
      M: "MAĞLUBİYET"
    };

    const card = document.createElement("article");
    card.className = "match-card";
    card.style.animationDelay = `${Math.min(index * 40, 400)}ms`;

    const photo = document.createElement("div");
    photo.className = "match-photo";

    if (match.image) {
      const img = document.createElement("img");
      img.src = match.image;
      img.alt = match.label;
      img.onerror = () => {
        photo.innerHTML = "SİVASSPOR";
      };
      photo.appendChild(img);
    } else {
      photo.textContent = "SİVASSPOR";
    }

    const info = document.createElement("div");
    info.className = "match-info";

    const meta = document.createElement("div");
    meta.className = "match-meta";

    const date = document.createElement("span");
    date.textContent = formatDate(match.date);

    const competition = document.createElement("span");
    competition.className = "competition";
    competition.textContent = match.competition;

    meta.append(date, competition);

    const title = document.createElement("h3");
    title.textContent = match.label;

    const scoreline = document.createElement("div");
    scoreline.className = "scoreline";

    const status = document.createElement("span");
    status.className = `status ${result}`;
    status.textContent = resultText[result];

    const score = document.createElement("div");
    score.className = "score-with-logos";

    if (match.homeLogo) {
      const homeImg = document.createElement("img");
      homeImg.src = match.homeLogo;
      homeImg.alt = "Ev Sahibi";
      homeImg.className = "team-logo";
      homeImg.onerror = () => {
        homeImg.style.display = "none";
      };
      score.append(homeImg);
    }

    const scoreText = document.createElement("strong");
    scoreText.className = "score";
    scoreText.textContent = `${match.siv} — ${match.opp}`;
    score.append(scoreText);

    if (match.awayLogo) {
      const awayImg = document.createElement("img");
      awayImg.src = match.awayLogo;
      awayImg.alt = "Deplasman";
      awayImg.className = "team-logo";
      awayImg.onerror = () => {
        awayImg.style.display = "none";
      };
      score.append(awayImg);
    }

    scoreline.append(status, score);
    info.append(meta, title, scoreline);

    if (match.description) {
  const description = document.createElement("p");
  description.className = "match-description";
  description.textContent = match.description;
  info.appendChild(description);
}

    if (match.videoUrl) {
      const videoBtn = document.createElement("a");
      videoBtn.href = match.videoUrl;
      videoBtn.target = "_blank";
      videoBtn.rel = "noopener noreferrer";
      videoBtn.className = "match-video-btn";
      videoBtn.textContent = "▶ MAÇ ÖZETİNİ İZLE";
      info.appendChild(videoBtn);
    }

    const box = document.createElement("div");
    box.className = "match-box";
    box.style.cursor = "pointer";
    box.append(photo, info);

    box.addEventListener("click", (e) => {
      if (e.target.closest(".match-video-btn")) return;
      openMatchModal(match);
    });

    card.appendChild(box);
    timeline.appendChild(card);
  });
}

// Filtreleri çalıştır
monthFilter.addEventListener("change", renderMatches);
competitionFilter.addEventListener("change", renderMatches);

// Maç raporu penceresi (goller ve kırmızı kartlar)
const matchModal = document.getElementById("matchModal");
const closeMatchModal = document.getElementById("closeMatchModal");
const modalHeader = document.getElementById("modalHeader");
const modalEvents = document.getElementById("modalEvents");

function openMatchModal(match) {
  if (!matchModal) return;

  modalHeader.innerHTML = `
    <span>${formatDate(match.date)} • ${match.competition}</span>
    <h3>${match.label}</h3>
  `;

  if (!match.events || match.events.length === 0) {
    modalEvents.innerHTML = `<p style="text-align:center; color:#aaa1a3; font-size:13px;">Bu maç için gol veya kırmızı kart kaydı girilmemiş.</p>`;
  } else {
    modalEvents.innerHTML = match.events.map(ev => {
      const icon = ev.type === "goal" ? "⚽" : `<span class="red-card-icon"></span>`;
      const scoreBadge = ev.score ? `<span class="event-score-badge">${ev.score}</span>` : "";

      const leftContent = ev.team === "opp" ? `${ev.player} ${icon}` : "";
      const rightContent = ev.team === "siv" ? `${icon} ${ev.player}` : "";

      return `
        <div class="event-row">
          <div class="event-left">${leftContent}</div>
          <div class="event-center">
            <span class="event-min">${ev.min}</span>
            ${scoreBadge}
          </div>
          <div class="event-right">${rightContent}</div>
        </div>
      `;
    }).join("");
  }

  matchModal.classList.add("open");
}

if (closeMatchModal) {
  closeMatchModal.addEventListener("click", () => {
    matchModal.classList.remove("open");
  });
}

if (matchModal) {
  matchModal.addEventListener("click", (e) => {
    if (e.target === matchModal) {
      matchModal.classList.remove("open");
    }
  });
}

// Oyuncu istatistikleri (sınırsız oyuncu ekleyebilirsin)
const playerStats = [
  { name: "REY MANAJ", appearances: 20, goals: 14, assists: 3, yellowCards: 6, redCards: 0 },
  { name: "VALON ETHEMI", appearances: 36, goals: 6, assists: 8, yellowCards: 6, redCards: 0 },
  { name: "CİHAT ÇELİK", appearances: 36, goals: 3, assists: 1, yellowCards: 3, redCards: 0 },
  { name: "FEYZİ YILDIRIM", appearances: 19, goals: 2, assists: 2, yellowCards: 2, redCards: 0 },
  { name: "JONATHAN OKORONKWO", appearances: 13, goals: 2, assists: 1, yellowCards: 0, redCards: 0 },
  { name: "AARON APPINDANGOYE", appearances: 28, goals: 2, assists: 1, yellowCards: 3, redCards: 0 },
  { name: "DANIEL AVRAMOVSKI", appearances: 13, goals: 2, assists: 0, yellowCards: 0, redCards: 0 },
  { name: "BEKİR TURAÇ BÖKE", appearances: 15, goals: 2, assists: 0, yellowCards: 2, redCards: 0 },
  { name: "BURAK KAPACAK", appearances: 18, goals: 1, assists: 3, yellowCards: 1, redCards: 0 },
  { name: "UĞUR ÇİFTÇİ", appearances: 27, goals: 1, assists: 2, yellowCards: 5, redCards: 0 },
  { name: "YILMAZ CİN", appearances: 13, goals: 1, assists: 0, yellowCards: 0, redCards: 0 },
  { name: "EMRE GÖKAY", appearances: 16, goals: 1, assists: 0, yellowCards: 0, redCards: 0 },
  { name: "ALIOU BADJI", appearances: 6, goals: 1, assists: 0, yellowCards: 0, redCards: 0 },
  { name: "SALİH KAVRAZLI", appearances: 17, goals: 1, assists: 0, yellowCards: 1, redCards: 0 },
  { name: "OKAN ERDOĞAN", appearances: 16, goals: 1, assists: 0, yellowCards: 3, redCards: 0 },
  { name: "KAMİL FİDAN", appearances: 29, goals: 1, assists: 0, yellowCards: 5, redCards: 1 },
  { name: "MURAT PALULİ", appearances: 29, goals: 0, assists: 2, yellowCards: 4, redCards: 1 },
  { name: "CHARIS CHARISIS", appearances: 29, goals: 0, assists: 2, yellowCards: 10, redCards: 1 },
  { name: "EBRIMA CEESAY", appearances: 13, goals: 0, assists: 2, yellowCards: 3, redCards: 0 },
  { name: "SİNAN KAYA", appearances: 2, goals: 0, assists: 1, yellowCards: 0, redCards: 0 },
  { name: "ALY MALLE", appearances: 16, goals: 0, assists: 1, yellowCards: 0, redCards: 0 },
  { name: "AMILTON SILVA", appearances: 10, goals: 0, assists: 1, yellowCards: 2, redCards: 0 },
  { name: "MERT ÇELİK", appearances: 35, goals: 0, assists: 1, yellowCards: 7, redCards: 0 },
  { name: "GÖKTUĞ BAKIRBAŞ", appearances: 23, goals: 0, assists: 0, yellowCards: 3, redCards: 0 },
  { name: "EMİRHAN BAŞYİĞİT", appearances: 13, goals: 0, assists: 0, yellowCards: 1, redCards: 0 },
  { name: "ARDA ERDURSUN", appearances: 10, goals: 0, assists: 0, yellowCards: 0, redCards: 0 },
  { name: "ALİ ŞAŞAL VURAL", appearances: 5, goals: 0, assists: 0, yellowCards: 0, redCards: 0 },
  { name: "GÖKHAN AKKAN", appearances: 3, goals: 0, assists: 0, yellowCards: 0, redCards: 0 },
  { name: "SAVAŞ ALA", appearances: 4, goals: 0, assists: 0, yellowCards: 1, redCards: 0 },
  { name: "MUSAH MOHAMMED", appearances: 12, goals: 0, assists: 0, yellowCards: 3, redCards: 0 },
  { name: "OĞUZHAN AKSOY", appearances: 14, goals: 0, assists: 0, yellowCards: 1, redCards: 0 },
  { name: "CLINTON DUODU", appearances: 10, goals: 0, assists: 0, yellowCards: 2, redCards: 1 },
  { name: "ÖZKAN YİĞİTER", appearances: 8, goals: 0, assists: 0, yellowCards: 0, redCards: 1 },
  { name: "KEREM ATAKAN KESGİN", appearances: 9, goals: 0, assists: 0, yellowCards: 2, redCards: 0 },
  { name: "YUSUF ÇAĞLAR KEFKİR", appearances: 7, goals: 0, assists: 0, yellowCards: 2, redCards: 0 },
  { name: "TURAN TUZLACIK", appearances: 6, goals: 0, assists: 0, yellowCards: 2, redCards: 0 },
  { name: "SÜLEYMAN ÖZDAMAR", appearances: 5, goals: 0, assists: 0, yellowCards: 2, redCards: 0 },
  { name: "MBUNGA KIMPIOKA", appearances: 3, goals: 0, assists: 0, yellowCards: 1, redCards: 0 },
  { name: "OSMAN BAŞKUYU", appearances: 2, goals: 0, assists: 0, yellowCards: 1, redCards: 0 },
  { name: "EFE ŞANLI", appearances: 2, goals: 0, assists: 0, yellowCards: 1, redCards: 0 },
  { name: "BEKİR CAN GÜNLE", appearances: 1, goals: 0, assists: 0, yellowCards: 0, redCards: 0 },
  { name: "MERT ÇELİKKAYA", appearances: 2, goals: 0, assists: 0, yellowCards: 1, redCards: 0 },
  { name: "MUHAMMED OK", appearances: 2, goals: 0, assists: 0, yellowCards: 0, redCards: 0 },
  { name: "KADİR HEPSAĞ", appearances: 2, goals: 0, assists: 0, yellowCards: 0, redCards: 0 },
  { name: "EYMEN YURDCU", appearances: 2, goals: 0, assists: 0, yellowCards: 0, redCards: 0 },
  { name: "MUSTAFA KATIK", appearances: 1, goals: 0, assists: 0, yellowCards: 0, redCards: 0 },
  { name: "BATUHAN KOÇ", appearances: 1, goals: 0, assists: 0, yellowCards: 0, redCards: 0 },
  { name: "ERDEM GÜLEÇ", appearances: 1, goals: 0, assists: 0, yellowCards: 0, redCards: 0 },
  { name: "AYBERK SELVİLİ", appearances: 1, goals: 0, assists: 0, yellowCards: 0, redCards: 0 },
  { name: "YUSUF ÇAĞLAR", appearances: 1, goals: 0, assists: 0, yellowCards: 0, redCards: 0 },
  { name: "MUAMMER EREN BALKIŞ", appearances: 1, goals: 0, assists: 0, yellowCards: 0, redCards: 0 },
  { name: "HÜSEYİN UYAR", appearances: 1, goals: 0, assists: 0, yellowCards: 0, redCards: 0 }
];

let currentPlayerSort = "goals";
let leaderCycleIndex = 0;
const PLAYER_PREVIEW_LIMIT = 5;
let showAllPlayers = false;

function getCleanPlayers() {
  if (!Array.isArray(playerStats)) return [];
  return playerStats.filter(p => p && typeof p === "object" && String(p.name || "").trim() !== "");
}

function getTopPlayers(list, valueGetter) {
  if (!list.length) return { players: [], value: 0 };

  let maxVal = -Infinity;
  list.forEach(p => {
    const val = valueGetter(p);
    if (val > maxVal) maxVal = val;
  });

  const players = list.filter(p => valueGetter(p) === maxVal);
  return { players, value: maxVal };
}

function formatPlayerSub(p, mode) {
  const app = Number(p.appearances) || 0;
  const goals = Number(p.goals) || 0;
  const assists = Number(p.assists) || 0;
  const yellow = Number(p.yellowCards) || 0;
  const red = Number(p.redCards) || 0;

  if (mode === "cards") {
    return `${yellow} sarı • ${red} kırmızı`;
  }
  if (mode === "assists") {
    return `${app} maç • ${goals} gol`;
  }
  if (mode === "appearances") {
    return `${goals} gol • ${assists} asist`;
  }
  return `${app} maç • ${assists} asist`;
}

function updateToggleButton(totalCount) {
  const btn = document.getElementById("togglePlayerTableBtn");
  const textEl = document.getElementById("togglePlayerTableText");
  const arrowEl = document.getElementById("togglePlayerTableArrow");
  if (!btn || !textEl || !arrowEl) return;

  if (totalCount <= PLAYER_PREVIEW_LIMIT) {
    btn.style.display = "none";
    return;
  }

  btn.style.display = "inline-flex";
  if (showAllPlayers) {
    textEl.textContent = "LİSTEYİ KISALT";
    arrowEl.textContent = "↑";
  } else {
    textEl.textContent = `TÜM KADROYU GÖSTER (${totalCount})`;
    arrowEl.textContent = "↓";
  }
}

function renderPlayerStats(animate = false) {
  const leadersGrid = document.getElementById("playerLeadersGrid");
  const tableBody = document.getElementById("playerStatsBody");
  if (!leadersGrid || !tableBody) return;

  const list = getCleanPlayers();

  if (!list.length) {
    leadersGrid.innerHTML = `<p class="muted">Henüz oyuncu istatistiği eklenmemiş.</p>`;
    tableBody.innerHTML = "";
    updateToggleButton(0);
    return;
  }

  const managerStats = [
  {
    name: "İSMET TAŞDEMİR",
    played: 26,
    wins: 9,
    draws: 9,
    losses: 8,
    goalsFor: 35,
    goalsAgainst: 37,
    yellowCards: 1,
    redCards: 0
  },
  {
    name: "ÇAĞDAŞ ÇAVUŞ",
    played: 4,
    wins: 0,
    draws: 0,
    losses: 4,
    goalsFor: 2,
    goalsAgainst: 11,
    yellowCards: 0,
    redCards: 0
  },
  {
    name: "ZİYA ERDAL",
    played: 3,
    wins: 0,
    draws: 0,
    losses: 3,
    goalsFor: 1,
    goalsAgainst: 5,
    yellowCards: 1,
    redCards: 1
  },
  {
    name: "MAHMUT HOŞGİZ",
    played: 2,
    wins: 1,
    draws: 0,
    losses: 1,
    goalsFor: 1,
    goalsAgainst: 3,
    yellowCards: 0,
    redCards: 0
  },
  {
    name: "EVREN OTYAKMAZ",
    played: 5,
    wins: 1,
    draws: 2,
    losses: 2,
    goalsFor: 3,
    goalsAgainst: 5,
    yellowCards: 0,
    redCards: 0
  },
  {
    name: "MEHMET ALTIPARMAK*",
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    yellowCards: 0,
    redCards: 0
  }
  
];

let currentManagerSort = "played";

function renderManagerStats() {
  const tbody = document.getElementById("managerStatsBody");
  if (!tbody || !Array.isArray(managerStats)) return;

  const sorted = [...managerStats].sort((a, b) => {
    const diff = (Number(b[currentManagerSort]) || 0) - (Number(a[currentManagerSort]) || 0);
    if (diff !== 0) return diff;
    return (Number(b.wins) || 0) - (Number(a.wins) || 0);
  });

  tbody.innerHTML = sorted.map((m, idx) => {
    const played = Number(m.played) || 0;
    const wins = Number(m.wins) || 0;
    const draws = Number(m.draws) || 0;
    const losses = Number(m.losses) || 0;
    const gf = Number(m.goalsFor) || 0;
    const ga = Number(m.goalsAgainst) || 0;
    const yellow = Number(m.yellowCards) || 0;
    const red = Number(m.redCards) || 0;

    return `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${m.name}</strong></td>
        <td>${played}</td>
        <td class="res-w">${wins}</td>
        <td class="res-d">${draws}</td>
        <td class="res-l">${losses}</td>
        <td>${gf}</td>
        <td>${ga}</td>
        <td><span class="card-badge yellow">${yellow}</span></td>
        <td><span class="card-badge red">${red}</span></td>
      </tr>
    `;
  }).join("");
}

document.querySelectorAll(".manager-sort-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".manager-sort-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentManagerSort = btn.dataset.sort;
    renderManagerStats();
  });
});

renderManagerStats();

  const topScorers = getTopPlayers(list, p => Number(p.goals) || 0);
  const topAssisters = getTopPlayers(list, p => Number(p.assists) || 0);
  const mostAppearances = getTopPlayers(list, p => Number(p.appearances) || 0);
  const mostCarded = getTopPlayers(list, p => (Number(p.yellowCards) || 0) + (Number(p.redCards) || 0));

  const cardDefs = [
    {
      label: "EN ÇOK GOL ATAN",
      group: topScorers,
      mode: "goals",
      highlight: true
    },
    {
      label: "EN ÇOK ASİST YAPAN",
      group: topAssisters,
      mode: "assists",
      highlight: false
    },
    {
      label: "EN ÇOK FORMA GİYEN",
      group: mostAppearances,
      mode: "appearances",
      highlight: false
    },
    {
      label: "EN ÇOK KART GÖREN",
      group: mostCarded,
      mode: "cards",
      highlight: false
    }
  ];

  leadersGrid.innerHTML = cardDefs.map(c => {
    const players = c.group.players;
    if (!players.length) {
      return `
        <div class="leader-card ${c.highlight ? "highlight" : ""}">
          <div class="leader-top-row">
            <span class="leader-label">${c.label}</span>
          </div>
          <div class="leader-main">
            <strong class="leader-name">—</strong>
            <span class="leader-value">0</span>
          </div>
          <small class="leader-sub"></small>
        </div>
      `;
    }

    const activePlayer = players[leaderCycleIndex % players.length];
    const hasTie = players.length > 1;
    const tieBadge = hasTie
      ? `<span class="leader-tie-badge">EŞİT (${(leaderCycleIndex % players.length) + 1}/${players.length})</span>`
      : "";

    return `
      <div class="leader-card ${c.highlight ? "highlight" : ""}">
        <div class="leader-top-row">
          <span class="leader-label">${c.label}</span>
          ${tieBadge}
        </div>
        <div class="leader-cycle-content ${animate ? "is-fading" : ""}">
          <div class="leader-main">
            <strong class="leader-name">${activePlayer.name}</strong>
            <span class="leader-value">${c.group.value}</span>
          </div>
          <small class="leader-sub">${formatPlayerSub(activePlayer, c.mode)}</small>
        </div>
      </div>
    `;
  }).join("");

  if (animate) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        leadersGrid.querySelectorAll(".leader-cycle-content").forEach(el => {
          el.classList.remove("is-fading");
        });
      });
    });
  }

  const sortedPlayers = [...list].sort((a, b) => {
    const diff = (Number(b[currentPlayerSort]) || 0) - (Number(a[currentPlayerSort]) || 0);
    if (diff !== 0) return diff;
    return (Number(b.goals) || 0) - (Number(a.goals) || 0);
  });

  const visiblePlayers = showAllPlayers
    ? sortedPlayers
    : sortedPlayers.slice(0, PLAYER_PREVIEW_LIMIT);

  tableBody.innerHTML = visiblePlayers.map((p, idx) => {
    const app = Number(p.appearances) || 0;
    const goals = Number(p.goals) || 0;
    const assists = Number(p.assists) || 0;
    const yellow = Number(p.yellowCards) || 0;
    const red = Number(p.redCards) || 0;
    const contribution = goals + assists;

    return `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${p.name}</strong></td>
        <td>${app}</td>
        <td>${goals}</td>
        <td>${assists}</td>
        <td>${contribution}</td>
        <td><span class="card-badge yellow">${yellow}</span></td>
        <td><span class="card-badge red">${red}</span></td>
      </tr>
    `;
  }).join("");

  updateToggleButton(sortedPlayers.length);
}

setInterval(() => {
  const list = getCleanPlayers();
  if (!list.length) return;

  const hasAnyTie = [
    getTopPlayers(list, p => Number(p.goals) || 0),
    getTopPlayers(list, p => Number(p.assists) || 0),
    getTopPlayers(list, p => Number(p.appearances) || 0),
    getTopPlayers(list, p => (Number(p.yellowCards) || 0) + (Number(p.redCards) || 0))
  ].some(g => g.players.length > 1);

  if (hasAnyTie) {
    leaderCycleIndex++;
    renderPlayerStats(true);
  }
}, 2800);

document.querySelectorAll(".sort-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".sort-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentPlayerSort = btn.dataset.sort;
    renderPlayerStats(false);
  });
});

const togglePlayerTableBtn = document.getElementById("togglePlayerTableBtn");
if (togglePlayerTableBtn) {
  togglePlayerTableBtn.addEventListener("click", () => {
    showAllPlayers = !showAllPlayers;
    renderPlayerStats(false);
  });
}

// Hero arka plan fotoğraf slaytı (görsel yollarını kendi dosyalarına göre düzenleyebilirsin)
const heroBgImages = [
  "images/svsheader.jpg",
  "images/svsheader2.webp",
  "images/svsheader3.jfif"
];

function initHeroSlideshow() {
  const container = document.getElementById("heroBgSlideshow");
  if (!container || !Array.isArray(heroBgImages) || heroBgImages.length === 0) return;

  container.innerHTML = "";

  const validSlides = [];
  heroBgImages.forEach((src, idx) => {
    const slide = document.createElement("div");
    slide.className = "hero-bg-slide";
    slide.style.backgroundImage = `url("${src}")`;

    const probe = new Image();
    probe.onload = () => {
      validSlides.push(slide);
      if (validSlides.length === 1) {
        slide.classList.add("active");
      }
    };
    probe.src = src;

    if (idx === 0) {
      slide.classList.add("active");
    }
    container.appendChild(slide);
  });

  let currentSlide = 0;
  setInterval(() => {
    const slides = [...container.querySelectorAll(".hero-bg-slide")];
    if (slides.length < 2) return;

    slides[currentSlide].classList.remove("active");
    currentSlide = (currentSlide + 1) % slides.length;
    slides[currentSlide].classList.add("active");
  }, 4500);
}

// Başlangıç
renderStats();
fillMonths();
renderMatches();
renderPlayerStats(false);
initHeroSlideshow();
