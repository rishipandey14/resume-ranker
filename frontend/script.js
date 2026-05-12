const API = "http://localhost:5000";

// 🔥 Global error catcher (VERY IMPORTANT)
window.onerror = function (msg, url, line, col, error) {
  console.error("GLOBAL ERROR:", msg, "at", line + ":" + col);
};

// ---------------- UPLOAD ----------------
async function upload() {
  const fileInput = document.getElementById("file");
  const file = fileInput.files[0];

  if (!file) {
    alert("Please select a file ❌");
    return;
  }

  const formData = new FormData();
  formData.append("resume", file);

  try {
    const res = await fetch(`${API}/upload`, {
      method: "POST",
      body: formData
    });

    const data = await res.json();
    console.log("Upload response:", data);

    alert("Uploaded successfully ✅");
  } catch (err) {
    console.error("UPLOAD ERROR:", err);
    alert("Upload failed ❌");
  }
}

// ---------------- RANK ----------------
async function rank(event) {
  // 🔥 prevent any accidental reload
  if (event) event.preventDefault();

  console.log("Rank button clicked");

  const job = {
    required_skills: ["python", "django"],
    preferred_skills: ["react"],
    min_experience: 2,
    min_cgpa: 7
  };

  try {
    const res = await fetch(`${API}/rank`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(job)
    });

    const text = await res.text(); // 👈 safer debug
    console.log("RAW RESPONSE:", text);

    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.error("JSON PARSE ERROR:", e);
      document.getElementById("output").innerHTML =
        "<p>Invalid JSON from backend ❌</p>";
      return;
    }

    console.log("Parsed Data:", data);

    renderCandidates(data);

  } catch (err) {
    console.error("RANK ERROR:", err);
    alert("Ranking failed ❌");
  }
}

// ---------------- RENDER ----------------
function renderCandidates(candidates) {
  const container = document.getElementById("output");

  if (!Array.isArray(candidates) || candidates.length === 0) {
    container.innerHTML = "<p>No candidates found ❌</p>";
    return;
  }

  let html = `
    <table>
      <tr>
        <th>Rank</th>
        <th>Name</th>
        <th>Score</th>
        <th>Skills</th>
        <th>Experience</th>
      </tr>
  `;

  candidates.forEach((c, index) => {
    const highlight = index === 0 ? 'style="background:#d4edda;"' : "";

    html += `
      <tr ${highlight}>
        <td>${c?.rank ?? "-"}</td>
        <td>${c?.name ?? "N/A"}</td>
        <td>${c?.score ?? 0}</td>
        <td>${Array.isArray(c?.skills) ? c.skills.join(", ") : ""}</td>
        <td>${c?.experience_years ?? 0}</td>
      </tr>
    `;
  });

  html += "</table>";

  container.innerHTML = html;
}