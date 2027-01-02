const experienceContainer = document.getElementById("experienceContainer");

function generateExperienceDOM(experienceData) {
    // Iterate over all experience items
    for (let i = 0; i < experienceData.length; i++) {
        // Create a container for the item
        const container = document.createElement("div");
        container.className = "experienceItem";

        // Logo
        const logoContainer = document.createElement("div");
        logoContainer.classList.add("experienceLogoContainer");
        const logo = document.createElement("img");
        logo.src = experienceData[i].Logo;
        logoContainer.appendChild(logo);
        container.appendChild(logoContainer);

        // Main contents go into a separate div to facilitate flex styling
        const detailsContainer = document.createElement("div");
        detailsContainer.classList.add("experienceDetailsContainer");

        // Create a title for the item and append to the item container
        const title = document.createElement("h3");
        title.innerHTML = experienceData[i].Title;
        detailsContainer.appendChild(title);

        // Add organisation
        const organisation = document.createElement("p");
        organisation.innerHTML = experienceData[i].Organisation;
        organisation.classList.add("experienceOrganisation");
        detailsContainer.appendChild(organisation);

        // Add the period of employment
        const period = document.createElement("p");
        period.innerHTML = experienceData[i].TimePeriod[0] + " - " + experienceData[i].TimePeriod[1];
        period.className = "itemPeriod";
        detailsContainer.appendChild(period);

        // Create the list for the description dot-points
        const activitiesList = document.createElement("ul"); // Unordered list element
        for (let j = 0; j < experienceData[i].Description.length; j++) {
            // Create list item element and add text to the list item
            const item = document.createElement("li");
            item.innerHTML = experienceData[i].Description[j];
            activitiesList.appendChild(item);
        }
        detailsContainer.appendChild(activitiesList);
        container.appendChild(detailsContainer);
        experienceContainer.appendChild(container);
    }
}

function initExperience() {
    fetch('/data/experience.json')
        .then(response => {
            return response.json();
        })
        .then(data => {
            generateExperienceDOM(data);
        })
}

window.addEventListener("load", (e) => {
    initExperience(); 
});