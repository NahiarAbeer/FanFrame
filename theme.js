const themeFrameSelect = document.getElementById("frameSelect");

let colorData = {};

fetch("color_combinations.json")
    .then(response => {
        if (!response.ok) {
            throw new Error("Could not load color_combinations.json");
        }

        return response.json();
    })
    .then(data => {
        colorData = data;
        console.log("Color data loaded:", colorData);
        applySelectedFrameTheme();
    })
    .catch(error => {
        console.error("JSON loading error:", error);
    });


themeFrameSelect.addEventListener("change", applySelectedFrameTheme);

function applySelectedFrameTheme() {
    const selectedFrame = themeFrameSelect.value;

    if (!selectedFrame) {
        resetTheme();
        return;
    }

    applyFrameTheme(getFrameKey(selectedFrame));
}

function getFrameKey(framePath) {
    return framePath
        .split("/")
        .pop()
        .replace(/\.[^.]+$/, "");
}


function applyFrameTheme(frameName) {
    const frameColors = colorData[frameName];

    if (!frameColors) {
        console.warn(`No color data found for: ${frameName}`);
        resetTheme();
        return;
    }

    const colors = frameColors.color_combination;

    const primary = colors[0]?.hex || "#111111";
    const secondary = colors[1]?.hex || "#333333";
    const accent = colors[2]?.hex || "#ffffff";

    document.documentElement.style.setProperty("--primary", primary);
    document.documentElement.style.setProperty("--secondary", secondary);
    document.documentElement.style.setProperty("--accent", accent);

    setTextColor(primary);
}


function setTextColor(hexColor) {
    const rgb = hexToRgb(hexColor);

    if (!rgb) return;

    const brightness =
        (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;

    const textColor = brightness > 140 ? "#111111" : "#ffffff";

    document.documentElement.style.setProperty("--text", textColor);
}


function hexToRgb(hex) {
    hex = hex.replace("#", "");

    if (hex.length !== 6) return null;

    return {
        r: parseInt(hex.substring(0, 2), 16),
        g: parseInt(hex.substring(2, 4), 16),
        b: parseInt(hex.substring(4, 6), 16)
    };
}


function resetTheme() {
    document.documentElement.style.setProperty("--primary", "#111111");
    document.documentElement.style.setProperty("--secondary", "#333333");
    document.documentElement.style.setProperty("--accent", "#ffffff");
    document.documentElement.style.setProperty("--text", "#ffffff");
}
