// ------------------ LocalStorage Utilities ------------------
function getUsers() {
  return JSON.parse(localStorage.getItem("rewireUsers")) || [];
}
function saveUsers(users) {
  localStorage.setItem("rewireUsers", JSON.stringify(users));
}
function getLoggedUser() {
  return JSON.parse(localStorage.getItem("loggedInUser")) || null;
}
function setLoggedUser(obj) {
  localStorage.setItem("loggedInUser", JSON.stringify(obj));
}

// ------------------ UI Elements ------------------
const modal = document.getElementById("addiction-modal");
const addictionSelect = document.getElementById("addiction-select");
const customInput = document.getElementById("custom-addiction");
const saveBtn = document.getElementById("save-addiction");
const headerTitle = document.getElementById("headerTitle");

const challengeCard = document.querySelector(".card.challenge");
const challengeBtn = document.getElementById("challenge-btn");
const journalCard = document.querySelector(".card.journal");
const journalBtn = document.getElementById("journal-btn");
const journalText = document.getElementById("journalText");
const streakProgress = document.getElementById("streakProgress");

// ------------------ Logged User ------------------
let logged = getLoggedUser();
let users = getUsers();
let currentUserIndex = -1;

// ------------------ Date Utilities ------------------
function getToday() {
  return new Date().toISOString().split("T")[0];
}
function isNextDay(prevDate) {
  const today = new Date(getToday());
  const prev = new Date(prevDate);
  const diff = Math.floor((today - prev) / (1000 * 60 * 60 * 24));
  return diff === 1;
}

// ------------------ User Setup ------------------
if (logged) {
  currentUserIndex = users.findIndex(u => u.email === logged.email);
  if (currentUserIndex === -1) {
    users.push(logged);
    saveUsers(users);
    currentUserIndex = users.length - 1;
  }
} else if (users.length > 0) {
  logged = users[0];
  setLoggedUser(logged);
  currentUserIndex = 0;
}

// ------------------ Tasks & Quotes ------------------
const addictionTasks = {
  "Alcohol": ["Drink 8 glasses of water 🍶","Call a supportive friend ☎️","Go for a 20 min walk 🚶‍♂️","Write 5 reasons to stay sober ✍️"],
  "Porn": ["Stay away from device at night 📵","Read 10 pages of a book 📚","Practice mindfulness for 10 mins 🧘‍♂️","List your goals for the week 🎯"],
  "Smoking": ["Chew gum instead of smoking 🍬","Exercise for 15 mins 🏋️‍♂️","Meditate for 5 mins 🧘","Do breathing exercises 🌬️"],
  "Gaming": ["Play outdoor game 20 mins ⚽","Read 10 pages of a book 📚","Meditate 5 mins 🧘‍♂️","Plan tomorrow schedule 📝"],
  "default": ["No phone after 10PM 📵","Meditate for 10 minutes 🧘‍♂️","Write 3 things you're grateful for 🙏","Exercise 15 minutes 🏃‍♂️","Avoid junk food today 🍎"]
};

const addictionQuotes = {
  "Alcohol": ["One day at a time, one step at a time.","Sobriety is a superpower.","You are stronger than the bottle."],
  "Porn": ["Control your mind, don’t let it control you.","Your energy belongs to your dreams, not urges.","Discipline brings freedom."],
  "Smoking": ["Every cigarette avoided adds minutes to your life.","You deserve clean lungs and a fresh life.","Break free, breathe free."],
  "Gaming": ["Your time is your asset. Use it wisely.","Play smart, live smart.","Discipline is fun."],
  "default": ["Discipline is choosing between what you want now and what you want most.","Your limitation—it’s only your imagination.","Push yourself, because no one else is going to do it for you.","Great things never come from comfort zones.","Dream it. Wish it. Do it.","Success doesn’t just find you. You have to go out and get it."]
};

// ------------------ UI Updates ------------------
function updateUI() {
  if (!logged) return;
  headerTitle.textContent = `Welcome back, ${logged.name || "User"} 👋`;
}
updateUI();

// ------------------ Addiction Modal ------------------
function showAddictionModal() {
  modal.classList.remove("hidden");
}
function hideAddictionModal() {
  modal.classList.add("hidden");
}

addictionSelect.addEventListener("change", () => {
  if (addictionSelect.value === "Other") customInput.style.display = "block";
  else { customInput.style.display = "none"; customInput.value = ""; }
});

saveBtn.addEventListener("click", () => {
  let addictionValue = addictionSelect.value === "Other" ? customInput.value.trim() : addictionSelect.value;
  if (!addictionValue) return;

  // Reset streak/challenges if addiction changed
  if (logged.addiction !== addictionValue) {
    logged.completedChallenges = [];
    logged.journals = [];
    logged.streak = 0;
    logged.longestStreak = logged.longestStreak || 0;
  }

  logged.addiction = addictionValue;
  users[currentUserIndex] = logged;
  saveUsers(users);
  setLoggedUser(logged);
  hideAddictionModal();
  addEditButton(addictionValue);
  updateChallengeCard();
  updateMotivationQuote();
  renderProgressOverview();
});

function addEditButton(value) {
  let addictionInfo = document.getElementById("addiction-info");
  if (!addictionInfo) {
    addictionInfo = document.createElement("div");
    addictionInfo.id = "addiction-info";
    document.querySelector("header").appendChild(addictionInfo);
  }
  addictionInfo.innerHTML = `<p>Current addiction: <strong>${value}</strong></p><button id="edit-addiction-btn">Edit Addiction</button>`;
  document.getElementById("edit-addiction-btn").addEventListener("click", showAddictionModal);
}

// ------------------ Challenge Card ------------------
function updateChallengeCard() {
  if (!logged) return;
  if (!logged.completedChallenges) logged.completedChallenges = [];
  const addiction = logged.addiction || "default";
  const tasks = addictionTasks[addiction] || addictionTasks["default"];
  const todayIndex = new Date().getDate() % tasks.length;
  const todayTask = tasks[todayIndex];
  challengeCard.querySelector("p").textContent = todayTask;
  const completed = logged.completedChallenges.includes(todayTask);
  challengeBtn.textContent = completed ? "Challenge Completed ✅" : "Complete Challenge";
  challengeBtn.disabled = completed;
}

challengeBtn.addEventListener("click", () => {
  const addiction = logged.addiction || "default";
  const tasks = addictionTasks[addiction] || addictionTasks["default"];
  const todayTask = tasks[new Date().getDate() % tasks.length];
  if (!logged.completedChallenges.includes(todayTask)) {
    logged.completedChallenges.push(todayTask);
    users[currentUserIndex] = logged;
    saveUsers(users);
    updateChallengeCard();
    renderProgressOverview();
  }
});

// ------------------ Journal Card ------------------
if (!logged.journals) logged.journals = [];

journalBtn.addEventListener("click", () => {
  // Open journal.html
  window.location.href = "journal.html";
});

function updateJournalCard() {
  journalText.textContent = logged.journals.length === 0 ? "No journal entries yet." : `"${logged.journals[logged.journals.length -1].text}"`;
}

// ------------------ Streak Logic ------------------
function updateStreak() {
  const today = getToday();
  if (!logged.lastLogin) {
    logged.streak = 1;
    logged.lastLogin = today;
  } else {
    if (logged.lastLogin === today) return; // Already logged today
    if (isNextDay(logged.lastLogin)) logged.streak = (logged.streak || 0) + 1;
    else logged.streak = 0; // Missed day
    logged.lastLogin = today;
  }
  if (!logged.longestStreak) logged.longestStreak = 0;
  if (logged.streak > logged.longestStreak) logged.longestStreak = logged.streak;
  users[currentUserIndex] = logged;
  saveUsers(users);
}

function renderProgressOverview() {
  const streak = logged.streak || 0;
  const longest = logged.longestStreak || 0;
  const completedChallenges = logged.completedChallenges.length || 0;
  const journalCount = logged.journals.length || 0;

  let color = streak > 100 ? "green" : streak >= 30 ? "teal" : streak > 7 ? "orange" : "red";

  const overview = document.getElementById("progress-overview");
  overview.innerHTML = `
    <h2>📊 Progress Overview</h2>
    <div style="display:flex;justify-content:center;align-items:center;margin:20px 0;">
      <div style="
        width:120px;height:120px;border-radius:50%;
        border:8px solid ${color};
        display:flex;align-items:center;justify-content:center;
        font-size:20px;font-weight:bold;
      ">
        ${streak}d
      </div>
    </div>
    <p>Longest Streak: <strong>${longest} Days</strong></p>
    <p>Challenges Completed: <strong>${completedChallenges}</strong></p>
    <p>Journal Entries: <strong>${journalCount}</strong></p>
  `;
}

// ------------------ Motivation Quote ------------------
function updateMotivationQuote() {
  const footer = document.getElementById("dailyQuote");
  const addiction = logged.addiction || "default";
  const quotes = addictionQuotes[addiction] || addictionQuotes["default"];
  footer.textContent = `"${quotes[new Date().getDate() % quotes.length]}"`;
}

// ------------------ Emergency Modal ------------------
const emergencyModal = document.getElementById("emergency-modal");
const emergencyBtn = document.getElementById("emergency-btn");
const closeEmergencyBtn = document.getElementById("close-emergency-btn");

emergencyBtn.addEventListener("click", () => emergencyModal.classList.remove("hidden"));
closeEmergencyBtn.addEventListener("click", () => emergencyModal.classList.add("hidden"));
emergencyModal.addEventListener("click", e => { if(e.target === emergencyModal) emergencyModal.classList.add("hidden"); });

// Emergency Actions
document.getElementById("call-friend-btn").addEventListener("click", () => window.location.href="call.html");
document.getElementById("open-motivation-btn").addEventListener("click", () => window.location.href="motivation.html");
document.getElementById("start-meditation-btn").addEventListener("click", () => window.location.href="meditation.html");
document.getElementById("lock-distraction-btn").addEventListener("click", () => alert("Coming Soon"));

// ------------------ Page Load ------------------
window.addEventListener("DOMContentLoaded", () => {
  if (!logged.addiction) showAddictionModal();
  else addEditButton(logged.addiction);

  updateStreak();
  updateChallengeCard();
  updateJournalCard();
  renderProgressOverview();
  updateMotivationQuote();
});
