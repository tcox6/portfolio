function generateAwardsDOM(awards, targetDiv) {
    let awardTypes = Object.keys(awards);
    for (let i = 0; i < awardTypes.length; i++) {
        // Container for current section
        const sectionContainer = document.createElement("div");

        // Add section for current awards
        const sectionHeadingDiv = document.createElement("div");
        sectionHeadingDiv.classList.add("semesterMarker");
        const sectionHeading = document.createElement("h2");
        sectionHeading.innerHTML = awardTypes[i];
        sectionHeadingDiv.appendChild(sectionHeading);
        sectionContainer.appendChild(sectionHeadingDiv);

        for (let j = 0; j < awards[awardTypes[i]].length; j++) {
            let currentAward = awards[awardTypes[i]][j];
            // Create container for item
            const awardContainer = document.createElement("div");
            awardContainer.classList.add("awardContainer");

            // Organisation image
            const imageContainer = document.createElement("div");
            imageContainer.classList.add("awardContainerInstitutionLogo");
            const image = document.createElement("img");
            image.src = currentAward["OrganisationLogo"];

            imageContainer.appendChild(image);
            awardContainer.appendChild(imageContainer);

            // Create container for other info
            const infoContainer = document.createElement("div");
            infoContainer.classList.add("awardInfo");
            
            // Award title
            const awardTitle = document.createElement("h3");
            awardTitle.innerHTML = currentAward["Title"];
            awardTitle.classList.add("awardTitle");
            infoContainer.appendChild(awardTitle);

            // Organisation and year
            const awardDetails = document.createElement("p");
            let detailsString = currentAward["Organisation"] + " • " + currentAward["Year"];
            awardDetails.innerHTML = detailsString;
            awardDetails.classList.add("awardDetails");
            infoContainer.appendChild(awardDetails);

            // Award description
            const awardDescription = document.createElement("p");
            awardDescription.innerHTML = currentAward["Description"];
            awardDescription.classList.add("awardDescription");
            infoContainer.appendChild(awardDescription);

            // Images
            const attachmentsContainer = document.createElement("div");
            attachmentsContainer.classList.add("awardsAttachmentsContainer");
            for (let k = 0; k < currentAward.Media.length; k++) {
                const container = document.createElement("div");
                container.classList.add("imageIconContainer");

                // Image
                const image = document.createElement("img");
                image.src = currentAward.Media[k].Icon;
                image.addEventListener("click", (e) => {
                    fullsizeImage(currentAward.Media[k].FullSize)
                });
                container.appendChild(image);

                // Background (displayed on hover)
                const background = document.createElement("i");
                background.classList.add("imageIconHoverBackground");
                background.classList.add("fa-solid");  // Requires Font Awesome
                background.classList.add("fa-circle-plus");  // Requires Font Awesome
                background.addEventListener("click", (e) => {
                    fullsizeImage(currentAward.Media[k].FullSize)
                });
                container.appendChild(background);

                attachmentsContainer.appendChild(container);
            }
            infoContainer.appendChild(attachmentsContainer);

            awardContainer.appendChild(infoContainer);
            sectionContainer.appendChild(awardContainer);
        }

        targetDiv.appendChild(sectionContainer);
    }
}

// TODO: Consider refactoring this into its own file to be used elsewhere
function fullsizeImage(src) {
    const container = document.createElement("div");
    container.classList.add("fullsizeImageContainer");

    const img = document.createElement("img");
    img.classList.add("fullsizeImage");
    img.src = src;
    container.appendChild(img);

    const exitButton = document.createElement("i");
    exitButton.className = "fa-solid fa-xmark fullsizeImageExit";  // Requires awesomefonts
    container.appendChild(exitButton);

    document.body.appendChild(container);

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            document.body.removeChild(container);
        }
    });

    exitButton.addEventListener("click", (e) => {
        document.body.removeChild(container);
    });
}

function initAwards() {
    fetch('/data/awards.json')
        .then(response => {
            return response.json();
        })
        .then(data => {
            // Separate containers for mobile and desktop layout
            const container = document.getElementById("academicPerformanceAwardsContainer");
            const containerMobile = document.getElementById("academicPerformanceAwardsContainerMobile");
            generateAwardsDOM(data, container);
            generateAwardsDOM(data, containerMobile);
        })
}

window.addEventListener("load", (e) => {
    initAwards(); 
});