let keyName = "liftTrackerLogs";
let a = localStorage.getItem(keyName);
let logs = []
if (!(a === null)) {
    logs = JSON.parse(a);
} else {
    logs = []
}
let liftForm = document.getElementById("lift-form");
let logBody = document.getElementById("log-body");
let dailyBody = document.getElementById("daily-body");
// functions
function convertArrayToString() {
    let b = JSON.stringify(logs);
    localStorage.setItem(keyName, b);
}
function renderLogs() {
    logBody.innerHTML = "";
    for (let i = 0; i < logs.length; i++) {
        let entry = logs[i];
        let row = document.createElement("tr");
        let dateCell = document.createElement("td");
        let exerciseCell = document.createElement("td");
        let weightCell = document.createElement("td");
        let repsCell = document.createElement("td");
        let deleteBtn = document.createElement("button");
        let deleteCell = document.createElement("td");
        deleteBtn.textContent = "✖";
        deleteBtn.classList.add("delete-btn");
        deleteBtn.addEventListener("click", function() {
        logs.splice(i, 1);
        convertArrayToString();
        renderLogs();
        renderDailySummary();
        });
        deleteCell.appendChild(deleteBtn);
        dateCell.textContent = entry.date;
        exerciseCell.textContent = entry.exercise;
        weightCell.textContent = entry.weight;
        repsCell.textContent = entry.reps;
        row.appendChild(dateCell);
        row.appendChild(exerciseCell);
        row.appendChild(weightCell);
        row.appendChild(repsCell);
        row.appendChild(deleteCell);
        logBody.appendChild(row);
    }
}
function buildDailySummary() {
    let dailyTotals = {};
    for (let i = 0; i < logs.length; i++) {
        let entryDate = logs[i].date;
        let entryWeight = logs[i].weight;
        let entryReps = logs[i].reps;
        let volumeForSet = entryWeight * entryReps;
        if (!dailyTotals[entryDate]) {
            dailyTotals[entryDate] = 0;
        }
        dailyTotals[entryDate] += volumeForSet;
    }
    let summary = [];
    for (let date in dailyTotals) {
        let final = {
        date: date,
        totalVolume: dailyTotals[date]
    };
    summary.push(final);
    }
    summary.sort(function(a, b) {
    return a.date.localeCompare(b.date);
    });
    return summary;
}
function renderDailySummary() {
    let x = buildDailySummary();
    dailyBody.innerHTML = "";
    for (let i = 0; i < x.length; i++) {
        let entry = x[i];
        let row = document.createElement("tr");
        let dateCell = document.createElement("td");
        let volumeCell = document.createElement("td");
        let rankCell = document.createElement("td");
        let changeCell = document.createElement("td");
        let rank = calculateRank(entry.totalVolume);
        rankCell.textContent = rank;
        dateCell.textContent = entry.date;
        volumeCell.textContent = entry.totalVolume;
        if (i === 0) {
        changeCell.textContent = "N/A";
        } else {
            let prevEntry = x[i - 1];
            let change = calculatePercentChange(prevEntry.totalVolume, entry.totalVolume);
            changeCell.textContent = change;
        }

        row.appendChild(dateCell);
        row.appendChild(volumeCell);
        row.appendChild(rankCell);
        row.appendChild(changeCell);
        dailyBody.appendChild(row);
    }
}
function calculateRank(totalVolume) {
    let rank = ""
    if (totalVolume < 2000) {
        rank = "Common";
    } else if (totalVolume < 5000) {
        rank = "Uncommon";
    } else if (totalVolume < 10000) {
        rank = "Rare";
    } else if (totalVolume < 15000) {
        rank = "Epic"
    } else if (totalVolume < 20000) {
        rank = "Legendary"
    } else {
        rank = "Mythic"
    }
    return rank;
}
function calculatePercentChange(previous, current) {
    if (previous <= 0) {
        return "N/A";
    }
    let diff = current - previous;
    let divide = diff / previous;
    let multi = Math.round(divide * 100);
    return multi + "%";
}
// action listeners
liftForm.addEventListener("submit", function(event) {
    event.preventDefault();
    let exercise = document.getElementById("exercise").value;
    let weight = document.getElementById("weight").value;
    let reps = document.getElementById("reps").value;
    let date = document.getElementById("date").value;
    if (date === "") {
        let today = new Date();
        let dateString = today.toISOString().slice(0, 10);
        date = dateString;
    }
    let newEntry = {
        exercise: exercise,
        weight: weight,
        reps: reps,
        date: date
    };
    logs.push(newEntry);
    convertArrayToString();
    renderLogs();
    renderDailySummary();
    liftForm.reset();
})
renderLogs();
renderDailySummary();
