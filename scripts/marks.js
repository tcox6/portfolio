/**
 * Script to generate the unit results scrollview on homepage.
 */

const rootDiv = document.getElementById("academicPerformanceSummary");

function generateDOM(data) {
    // Iterate over semesters
    let textMeltObjects = [];
    let totalClasses = 0;

    // Iterate over all semesters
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

        // Iterate over all classes for current semester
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
            textMeltContainer.classList.add("tooltip");
            textMeltObjects.push(new TextMeltNumber(num=data[i]["Classes"][j]["Mark"], parent_div=textMeltContainer));
            // Tooltip text
            const textMeltContainerTooltiptext = document.createElement("span");
            textMeltContainerTooltiptext.classList.add("tooltiptext");
            textMeltContainerTooltiptext.innerHTML = data[i]["Classes"][j]["Mark"];
            textMeltContainer.classList.add("tooltip");
            textMeltContainer.appendChild(textMeltContainerTooltiptext);
            academicPerformanceItem.appendChild(textMeltContainer);

            // Add `academicPerformanceItem` to `rootDiv`
            semesterContainer.appendChild(academicPerformanceItem);
            rootDiv.appendChild(semesterContainer);

            totalClasses += 1;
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