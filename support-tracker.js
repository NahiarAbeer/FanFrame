// support-tracker.js

const firebaseConfig = {
  apiKey: "AIzaSyAW6tmS2bdpf2f6B1PyGneNhY9th2g8Rz0",
  authDomain: "fanframe-5f932.firebaseapp.com",
  databaseURL: "https://fanframe-5f932-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "fanframe-5f932",
  storageBucket: "fanframe-5f932.firebasestorage.app",
  messagingSenderId: "787472433965",
  appId: "1:787472433965:web:3bf91d9590f43c8c8749a4",
  measurementId: "G-BN48M7B0C4"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
  console.log("Firebase initialized with Realtime Database URL:", firebaseConfig.databaseURL);
} else {
  console.log("Firebase already initialized.");
}

const database = firebase.database();
const supportStatsElements = document.querySelectorAll("#supportStats");
const supportStats = supportStatsElements[0];
const totalSupporters = document.getElementById("totalSupporters");

supportStatsElements.forEach((element, index) => {
  if (index > 0) {
    const duplicateSection = element.closest(".support-card, .support-box");
    if (duplicateSection) {
      duplicateSection.remove();
    } else {
      element.remove();
    }
    console.warn("Removed duplicate Team Supporters section.");
  }
});

function getSelectedTeamName() {
  const frameSelect = document.getElementById("frameSelect");
  return frameSelect.options[frameSelect.selectedIndex].text;
}

function addTeamSupport() {
  const team = getSelectedTeamName();
  const teamRef = database.ref("teamSupport/" + team);

  console.log("Incrementing supporter count for:", team);

  return teamRef.transaction(currentCount => {
    return (currentCount || 0) + 1;
  }).then(result => {
    console.log("Supporter count updated:", {
      team,
      committed: result.committed,
      count: result.snapshot.val()
    });
  }).catch(error => {
    console.error("Supporter count update failed:", error);
  });
}

function showTeamSupport() {
  database.ref("teamSupport").on("value", snapshot => {
    const data = snapshot.val() || {};

    const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
    const total = entries.reduce((sum, [, count]) => sum + count, 0);

    document.getElementById("supportTotal").textContent =
      `${total} total supporter${total !== 1 ? "s" : ""}`;

    supportStats.innerHTML = "";

    if (entries.length === 0) {
      supportStats.innerHTML = `<p class="support-empty">No supporters yet. Be the first!</p>`;
      return;
    }

    entries.forEach(([team, count]) => {
      const percent = total > 0 ? Math.round((count / total) * 100) : 0;

      supportStats.innerHTML += `
        <div class="support-item" title="${team}: ${count} supporters">
          <div class="support-top">
            <span>${team}</span>
            <span class="support-count">${count} · ${percent}%</span>
          </div>

          <div class="support-bar-bg">
            <div class="support-bar" style="width: ${percent}%"></div>
          </div>
        </div>
      `;
    });
  });
}
showTeamSupport();
function incrementVisitorCount() {
  const alreadyCounted = localStorage.getItem("fanframe_visited");

  if (alreadyCounted) return;

  const visitorRef = database.ref("stats/totalVisitors");

  visitorRef.transaction(current => {
    return (current || 0) + 1;
  });

  localStorage.setItem("fanframe_visited", "true");
}
incrementVisitorCount();
function listenVisitorCount() {
  database.ref("stats/totalVisitors").on("value", snapshot => {
    const count = snapshot.val() || 0;

    document.getElementById("visitorCount").textContent =
      count.toLocaleString();
  });
}

listenVisitorCount();