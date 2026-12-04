/**
 * Script to generate the unit results scrollview on homepage.
 */

const TOTAL_DIGIT_HEIGHT = 100;

const rootDiv = document.getElementById("academicPerformanceSummary");

const SVG_NS = "http://www.w3.org/2000/svg";

let globalTimeout = setTimeout(()=>{}, 1);
let ignoreScroll = false;

function generateDOM(data) {
    // Iterate over semesters
    for (let i = 0; i < data.length; i++) {
        // Create a container for the current semester
        const semesterContainer = document.createElement("div");

        // Read semester details and append to HTML
        const semesterMarker = document.createElement("div");
        semesterMarker.classList.add("semesterMarker");
        const semesterMarkerHeading = document.createElement("h2");
        semesterMarkerHeading.innerHTML =  data[i]["Semester"];
        semesterMarker.appendChild(semesterMarkerHeading);
        semesterContainer.appendChild(semesterMarker);

        // Read and append classes
        for (let j = 0; j < data[i]["Classes"].length; j++) {
            // Create academicPerformanceItem div
            const academicPerformanceItem = document.createElement("div");
            academicPerformanceItem.classList.add("academicPerformanceItem");

            // Create UTAS logo
            const utasLogoContainer = document.createElement("div");
            utasLogoContainer.classList.add("utasLogoContainer");
            const utasLogo = document.createElement("img");
            utasLogo.src = "/assets/utasLogo.svg";
            utasLogo.classList.add("utasLogo");
            utasLogoContainer.appendChild(utasLogo);
            academicPerformanceItem.appendChild(utasLogoContainer);

            // Create various DOM children and populate with data
            const academicPerformanceItemInfo = document.createElement("div");
            academicPerformanceItemInfo.classList.add("academicPerformanceItemInfo");

            // Unit title
            const academicPerformanceItemInfoUnitTitle = document.createElement("h3");
            let unitTitle = data[i]["Classes"][j]["Code"] + ": " + data[i]["Classes"][j]["Title"]
            academicPerformanceItemInfoUnitTitle.innerHTML = unitTitle;
            academicPerformanceItemInfoUnitTitle.classList.add("academicPerformanceItemInfoUnitTitle");
            academicPerformanceItemInfo.appendChild(academicPerformanceItemInfoUnitTitle);

            // Unit code
            // const academicPerformanceItemInfoUnitCode = document.createElement("h4");
            // academicPerformanceItemInfoUnitCode.innerHTML = data[i]["Classes"][j]["Code"];
            // academicPerformanceItemInfoUnitCode.classList.add("academicPerformanceItemInfoUnitCode");
            // academicPerformanceItemInfo.appendChild(academicPerformanceItemInfoUnitCode);
            
            // Unit credit points
            const academicPerformanceItemInfoCreditPoints = document.createElement("p");
            let creditPointsStr = "Credit Points: " + data[i]["Classes"][j]["CreditPoints"];
            academicPerformanceItemInfoCreditPoints.innerHTML = creditPointsStr;
            academicPerformanceItemInfoCreditPoints.classList.add("academicPerformanceItemInfoCreditPoints");
            academicPerformanceItemInfo.appendChild(academicPerformanceItemInfoCreditPoints);

            // TODO: skills (maybe don't bother as no space)

            // Add `academicPerformanceItemInfo` to `academicPerformanceItem`
            academicPerformanceItem.appendChild(academicPerformanceItemInfo);

            // Add mark styled using textMelt
            const textMeltContainer = document.createElement("div");
            textMeltContainer.classList.add("textMeltContainer");
            for (let k = 0; k < 3; k++) {
                const svg = document.createElementNS(SVG_NS, "svg");
                svg.id = data[i]["Classes"][j]["Code"] + "svg" + k.toString();                

                const backgroundPoly = document.createElementNS(SVG_NS, "polygon");
                backgroundPoly.id = data[i]["Classes"][j]["Code"] + "digit" + k.toString() + "Background";
                backgroundPoly.classList.add("backgroundPoly");

                const foregroundPoly = document.createElementNS(SVG_NS, "polygon");
                foregroundPoly.id = data[i]["Classes"][j]["Code"] + "digit" + k.toString() + "Foreground";
                foregroundPoly.classList.add("foregroundPoly");

                svg.appendChild(backgroundPoly);
                svg.appendChild(foregroundPoly);
                textMeltContainer.appendChild(svg);
            }
            academicPerformanceItem.appendChild(textMeltContainer);

            // Add `academicPerformanceItem` to `rootDiv`
            semesterContainer.appendChild(academicPerformanceItem);
            rootDiv.appendChild(semesterContainer);
            initTextMelt(data[i]["Classes"][j]["Code"], TOTAL_DIGIT_HEIGHT, data[i]["Classes"][j]["Mark"]);
        }
    }
}

function initMarks() {
    fetch('/data/marks.json')
        .then(response => {
            return response.json();
        })
        .then(data => {
            generateDOM(data);
        })
}

window.addEventListener("load", (e) => {
    initMarks(); 
});