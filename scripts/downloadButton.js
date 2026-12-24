function downloadButton(id, src) {
    const btn = document.getElementById(id);

    btn.addEventListener("click", (e) => {
        const surrogate = document.createElement("a");
        surrogate.setAttribute('download', src);
        surrogate.setAttribute('href', src);
        document.body.appendChild(surrogate);

        surrogate.click();
    });
}