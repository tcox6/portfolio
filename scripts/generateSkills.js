const skillsContainer = document.getElementById("skillsContainer");

function generateSkillsDOM(skillsList) {
    // Iterate over all skills
    for (let i = 0; i < skillsList.length; i++) {
        let skill = skillsList[i];
        
        const p = document.createElement("p");
        p.innerHTML = skill;
        skillsContainer.appendChild(p);
    }
}

function initSkills() {
    fetch('/data/coreSkills.json')
        .then(response => {
            return response.json();
        })
        .then(data => {
            generateSkillsDOM(data);
        })
}

window.addEventListener("load", (e) => {
    initSkills(); 
});