const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());

const PORT = 5000;

let trees = [];

function generateTrees() {
    trees = [];
    for (let i = 0; i < 800; i++) {
        const moisture = Math.random() * 100;
        const temperature = 18 + Math.random() * 15;
        const aqi = 20 + Math.random() * 250;

        const score = calculateScore(moisture, temperature, aqi);
        const risk = classifyRisk(score);

        trees.push({
            id: "T" + (i + 1),
            lat: 22.40 + Math.random() * 0.40,
            lng: 88.20 + Math.random() * 0.40,
            moisture: moisture.toFixed(1),
            temperature: temperature.toFixed(1),
            aqi: Math.round(aqi),
            healthScore: score,
            riskLevel: risk
        });
    }
}

function calculateScore(m, t, a) {
    let score = 100;
    score -= Math.abs(60 - m) * 0.6;
    score -= a * 0.15;
    score -= Math.abs(28 - t) * 0.5;
    return Math.max(0, Math.round(score));
}

function classifyRisk(score) {
    if (score > 75) return "Low";
    if (score > 45) return "Medium";
    return "High";
}

generateTrees();
setInterval(generateTrees, 15000);

app.get("/", (req, res) => {
    res.send("🌳 AI Tree Monitoring Backend Running");
});

app.get("/api/trees", (req, res) => {
    res.json(trees);
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
