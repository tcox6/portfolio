function makeHistogram(classes) {
    const ctx = document.getElementById('academicPerformanceHistogram');

    // Create labels (bins)
    let labels = [];
    let counts = [];
    for (let i = 0; i <= 100; i++) {
        labels.push(i);
        counts[i] = 0;
    }

    // Extract mark data
    for (let i = 0; i < classes.length; i++) {
        counts[Number(classes[i]["Mark"])]++;
    }

    new Chart(ctx, {
    type: 'bar',
    data: {
        labels: labels,
        datasets: [{
            label: 'Frequency',
            data: counts,
            borderWidth: 1
        }]
    },
    responsive: true,
    options: {
        plugins: {
            legend: false,
        },

        scales: {
        y: {
            beginAtZero: true
        }
        }
    }
    });
}   
 
function initHistogram() {
    fetch('/data/marks.json')
        .then(response => {
            return response.json();
        })
        .then(data => {
            // Flatten mark data (i.e., remove semesters)
            let classes = [];
            // Iterate over semesters
            for (let i = 0; i < data.length; i++) {
                for (let j = 0; j < data[i]["Classes"].length; j ++) {
                    classes.push(data[i]["Classes"][j]);
                }
            }
            makeHistogram(classes);
        })
}

window.addEventListener("load", (e) => {
    initHistogram(); 
});