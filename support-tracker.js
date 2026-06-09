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
const supportTotal = document.getElementById("supportTotal");
const visitorCountElements = document.querySelectorAll("#visitorCount");
const visitorCount = visitorCountElements[0];
const visitorStorageKey = "fanframe_visited";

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

visitorCountElements.forEach((element, index) => {
  if (index > 0) {
    const duplicateSection = element.closest(".visitor-card");

    if (duplicateSection) {
      duplicateSection.remove();
    } else {
      element.remove();
    }

    console.warn("Removed duplicate visitor counter section.");
  }
});

database.ref(".info/connected").on("value", snapshot => {
  console.log("Firebase Realtime Database connected:", snapshot.val() === true);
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
  if (!supportStats) {
    console.warn("Team Supporters UI target was not found.");
    return;
  }

  database.ref("teamSupport").on("value", snapshot => {
    const data = snapshot.val() || {};
    const entries = Object.entries(data).sort((a, b) => Number(b[1] || 0) - Number(a[1] || 0));
    const total = entries.reduce((sum, [, count]) => sum + Number(count || 0), 0);

    console.log("Team support data received:", data);

    if (supportTotal) {
      supportTotal.textContent = `${total} total supporter${total !== 1 ? "s" : ""}`;
    }

    if (entries.length === 0) {
      supportStats.innerHTML = `<p class="support-empty">No supporters yet. Be the first!</p>`;
      return;
    }

    supportStats.innerHTML = entries.map(([team, count]) => {
      const numericCount = Number(count || 0);
      const percent = total > 0 ? Math.round((numericCount / total) * 100) : 0;

      return `
        <div class="support-item" title="${team}: ${numericCount} supporters">
          <div class="support-top">
            <span>${team}</span>
            <span class="support-count">${numericCount} - ${percent}%</span>
          </div>

          <div class="support-bar-bg">
            <div class="support-bar" style="width: ${percent}%"></div>
          </div>
        </div>
      `;
    }).join("");
  }, error => {
    console.error("Team support listener failed:", error);
    supportStats.innerHTML = `<p class="support-empty">Could not load supporters.</p>`;
  });
}

function incrementVisitorCount() {
  if (!visitorCount) {
    console.warn("Visitor counter UI target was not found.");
    return;
  }

  if (localStorage.getItem(visitorStorageKey)) {
    console.log("Visitor already counted on this browser.");
    return;
  }

  const visitorRef = database.ref("stats/totalVisitors");

  console.log("Incrementing total visitor count.");

  visitorRef.transaction(current => {
    return (current || 0) + 1;
  }).then(result => {
    if (result.committed) {
      localStorage.setItem(visitorStorageKey, "true");
      console.log("Visitor count updated:", result.snapshot.val());
    } else {
      console.warn("Visitor count transaction was not committed.");
    }
  }).catch(error => {
    console.error("Visitor count update failed:", error);
  });
}

function listenVisitorCount() {
  if (!visitorCount) {
    console.warn("Visitor counter UI target was not found.");
    return;
  }

  database.ref("stats/totalVisitors").on("value", snapshot => {
    const count = Number(snapshot.val() || 0);

    visitorCount.textContent = count.toLocaleString();
    console.log("Visitor count received:", count);
  }, error => {
    console.error("Visitor count listener failed:", error);
    visitorCount.textContent = "0";
  });
}

showTeamSupport();
incrementVisitorCount();
listenVisitorCount();
