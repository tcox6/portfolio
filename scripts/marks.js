/**
 * Script to generate the unit results scrollview on homepage.
 */

const rootDiv = document.getElementById("academicPerformanceSummary");

let globalTimeout = setTimeout(()=>{}, 1);
let ignoreScroll = false;

function generateDOM(data) {
    // Iterate over semesters
    for (let i = 0; i < data.length; i++) {
        // Read semester details and append to HTML
        const semesterMarker = document.createElement("div");
        semesterMarker.classList.add("semesterMarker");
        const semesterMarkerHeading = document.createElement("h2");
        semesterMarkerHeading.innerHTML =  data[i]["Semester"];
        semesterMarker.appendChild(semesterMarkerHeading);
        rootDiv.appendChild(semesterMarker);

        // Read and append classes
        for (let j = 0; j < data[i]["Classes"].length; j++) {
            // Create academicPerformanceItem div
            const academicPerformanceItem = document.createElement("div");
            academicPerformanceItem.classList.add("academicPerformanceItem");

            // Create various DOM children and populate with data
            const academicPerformanceItemInfo = document.createElement("div");
            academicPerformanceItemInfo.classList.add("academicPerformanceItemInfo");
            // Unit title
            const academicPerformanceItemInfoUnitTitle = document.createElement("h3");
            academicPerformanceItemInfoUnitTitle.innerHTML = data[i]["Classes"][j]["Title"];
            academicPerformanceItemInfoUnitTitle.classList.add("academicPerformanceItemInfoUnitTitle");
            academicPerformanceItemInfo.appendChild(academicPerformanceItemInfoUnitTitle);
            // Unit code
            const academicPerformanceItemInfoUnitCode = document.createElement("h4");
            academicPerformanceItemInfoUnitCode.innerHTML = data[i]["Classes"][j]["Code"];
            academicPerformanceItemInfoUnitCode.classList.add("academicPerformanceItemInfoUnitCode");
            academicPerformanceItemInfo.appendChild(academicPerformanceItemInfoUnitCode);
            // Unit credit points
            const academicPerformanceItemInfoCreditPoints = document.createElement("p");
            academicPerformanceItemInfoCreditPoints.innerHTML = data[i]["Classes"][j]["CreditPoints"];
            academicPerformanceItemInfoCreditPoints.classList.add("academicPerformanceItemInfoCreditPoints");
            academicPerformanceItemInfo.appendChild(academicPerformanceItemInfoCreditPoints);

            // Add `academicPerformanceItemInfo` to `academicPerformanceItem`
            academicPerformanceItem.appendChild(academicPerformanceItemInfo);

            // Add mark styled using textMelt
            const textMeltContainer = document.createElement("div");
            for (let k = 0; k < 3; k++) {
                //TODO: svgs
                // TODO: can I achieve an effect where the semester marks appear to be sticky?
                // also, force scroll exactly one academicPerformanceItem
            }

            // Add `academicPerformanceItem` to `rootDiv`
            rootDiv.appendChild(academicPerformanceItem);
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

/**
 * We want to scroll to the next academicPerformanceItem div.
 */
rootDiv.addEventListener("scroll", blockScroll);
rootDiv.addEventListener("scrollend", () => {
    ignoreScroll = false;
});


function blockScroll(event) {
    if (ignoreScroll) return;

    clearTimeout(globalTimeout);

    globalTimeout = setTimeout(() => {
        let perfItems = document.getElementsByClassName("academicPerformanceItem");
        perfItems = [].slice.call(perfItems);
        perfItems = perfItems.filter((e) => {return e.tagName == "DIV"});
        const rootDivRect = rootDiv.getBoundingClientRect();

        let minDistance = Infinity;
        for (let i = 0; i < perfItems.length; i++) {
            const d = Math.abs(perfItems[i].getBoundingClientRect().top - rootDivRect.top);
            minDistance = Math.min(d, minDistance);
        }

        if (minDistance === Infinity) return;

        ignoreScroll = true;
        rootDiv.scroll({
            left:0, 
            top:rootDiv.scrollTop + minDistance, 
            behavior: "smooth"
        });

        // requestAnimationFrame(() => {
        //     ignoreScroll = false;
        // });

    }, 10);
}