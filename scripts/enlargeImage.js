/**Function to add enlargement capabilities to any given image. */
function enlargeImage(imgDOM) {
    // Create icon DOM
    const iconContainer = document.createElement("div");
    iconContainer.classList.add("enlargeImageIconContainer");

    // -> Image icon
    const imageIcon = document.createElement("img");
    imageIcon.src = imgDOM.getAttribute("lowres");
    imageIcon.classList.add("enlargeImageIcon");
    iconContainer.appendChild(imageIcon);

    // -> Background (displayed on hover)
    const iconBackground = document.createElement("i");
    iconBackground.classList.add("enlargeImageIconBackground");
    iconBackground.classList.add("fa-solid");  // Requires Font Awesome
    iconBackground.classList.add("fa-circle-plus");  // Requires Font Awesome
    iconContainer.appendChild(iconBackground);

    // Replace the existing image with this DOM, retaining class lists
    imgDOM.classList.forEach(c => {
        iconContainer.classList.add(c);
    });
    // Also retain alt text
    let alt = imgDOM.getAttribute("alt");
    imageIcon.setAttribute("alt", alt);
    imgDOM.replaceWith(iconContainer);

    // Create the fullsize image and background (initially hidden)
    const fullsizeImageContainer = document.createElement("div");
    fullsizeImageContainer.classList.add("fullsizeImageContainer");
    fullsizeImageContainer.style.display = "none";

    // Create a container for the image and caption
    const imageAndCaption = document.createElement("div");
    imageAndCaption.classList.add("imageAndCaption");

    // -> Image
    const fullsizeImage = document.createElement("img");
    fullsizeImage.classList.add("fullsizeImage");
    fullsizeImage.src = imgDOM.getAttribute("highres");
    fullsizeImage.setAttribute("alt", alt);
    // Ensure load visible images before full size alternatives
    fullsizeImage.setAttribute("fetchpriority", "low"); 
    imageAndCaption.appendChild(fullsizeImage);

    // -> Caption
    const caption = document.createElement("p");
    caption.innerHTML = alt;
    imageAndCaption.appendChild(caption);

    // -> Exit button
    const exitButton = document.createElement("i");
    exitButton.className = "fa-solid fa-xmark fullsizeImageExit";  // Requires awesomefonts
    fullsizeImageContainer.appendChild(exitButton);

    fullsizeImageContainer.appendChild(imageAndCaption);
    document.body.appendChild(fullsizeImageContainer);

    // Event listeners to enter fullscreen
    imageIcon.addEventListener("click", (e) => {
        fullsizeImageContainer.style.display = "flex";
    });
    iconBackground.addEventListener("click", (e) => {
        fullsizeImageContainer.style.display = "flex";
    });

    // Event listeners to exit full screen
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            fullsizeImageContainer.style.display = "none";
        }
    });
    exitButton.addEventListener("click", (e) => {
        fullsizeImageContainer.style.display = "none";
    });
    fullsizeImageContainer.addEventListener("click", (e) => {
        fullsizeImageContainer.style.display = "none";
    });
    // Need to prevent clicks on full size image from being propagated to background
    // and triggering full size exit
    fullsizeImage.addEventListener("click", (e) => {
        e.stopPropagation();
    })
}

function applyToAllQualified() {
    // Each element with class targetEnlargeImage must have attributes 'lowres' and 'highres'
    // corresponding to icon src and full-res src.
    const elements = document.getElementsByClassName("targetEnlargeImage");
    for (let i = 0; i < elements.length; i++) {
        enlargeImage(elements[i]);
    }
}