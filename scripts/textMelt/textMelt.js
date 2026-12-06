/**
 * 
 */
class TextMeltNumber {
    /**
     * Constructor for class.
     * 
     * @param {*} num String of digits to be rendered.
     * @param {Element} parent_div DOM container for characters
     * @param {*} parameters Object with effect parameters.
     */
    constructor(
        num,
        parent_div,
        parameters = {
            "TOTAL_DIGIT_HEIGHT": 100,
            "INIT_DIGIT_HEIGHT_RATIO": 0.8,
            "BACKGROUND_GP_LENGTHSCALE": 10,
            "FOREGROUND_GP_LENGTHSCALE": 5,
            "BACKGROUND_CONDITION_OFFSET": 5,
            "CONDITION_EXTENT": 40,
            "NUM_CONDITION_POINTS": 6,
            "REFRESH_PERIOD": 250,
        }  
    ) {
        // Ensure all necessary parameters are present
        this.parameters = {
            "TOTAL_DIGIT_HEIGHT": ("TOTAL_DIGIT_HEIGHT" in parameters) ? parameters["TOTAL_DIGIT_HEIGHT"] : 100,
            "INIT_DIGIT_HEIGHT_RATIO": ("INIT_DIGIT_HEIGHT_RATIO" in parameters) ? parameters["INIT_DIGIT_HEIGHT_RATIO"] : 0.8,
            "BACKGROUND_GP_LENGTHSCALE": ("BACKGROUND_GP_LENGTHSCALE" in parameters) ? parameters["BACKGROUND_GP_LENGTHSCALE"] : 10,
            "FOREGROUND_GP_LENGTHSCALE": ("FOREGROUND_GP_LENGTHSCALE" in parameters) ? parameters["FOREGROUND_GP_LENGTHSCALE"] : 5,
            "BACKGROUND_CONDITION_OFFSET": ("BACKGROUND_CONDITION_OFFSET" in parameters) ? parameters["BACKGROUND_CONDITION_OFFSET"] : 5,
            "CONDITION_EXTENT": ("CONDITION_EXTENT" in parameters) ? parameters["CONDITION_EXTENT"] : 40,
            "NUM_CONDITION_POINTS": ("NUM_CONDITION_POINTS" in parameters) ? parameters["NUM_CONDITION_POINTS"] : 6,
            "REFRESH_PERIOD": ("REFRESH_PERIOD" in parameters) ? parameters["REFRESH_PERIOD"] : 250,
        }
        this.DIGIT_HEIGHT = this.parameters["TOTAL_DIGIT_HEIGHT"] * this.parameters["INIT_DIGIT_HEIGHT_RATIO"];

        // Split number into constituent digits (array)
        this.digString = num.split('');

        // Digit polygons
        this.polygons = [];
        // Digit polygon svg containers
        this.svgs = [];

        // Store gps or make new
        this.gps = this.makeGP();

        // Points and distortion extents for polygons
        // These should be nx2 arrays, where n is number of digits.
        // NOTE: These don't actually need to be defined here, also redeclared in makePoints.
        this.digitPolyPoints = [];
        this.distortionExtents = [];

        // Offsets for polygons (predictions from GPs)
        // These should be nx2xk arrays, where n is number of digits.
        this.offsets = []

        this.generateDOM(parent_div);
        this.calculateOffsets();
        
        this.animateInterval = null;
        this.resetPoints();
        setInterval(() => {
            this.resetPoints();
        }, 25 * 1000);
    }

    /**
     * Generates svg and polygon DOM for text melt effect.
     * 
     * @param {Element} container Flex div to contain svgs
     */
    generateDOM(container) {
        const SVG_NS = "http://www.w3.org/2000/svg";

        for (let k = 0; k < this.digString.length; k++) {
            const svg = document.createElementNS(SVG_NS, "svg");
            this.svgs.push(svg);

            const backgroundPoly = document.createElementNS(SVG_NS, "polygon");
            backgroundPoly.classList.add("backgroundPoly");

            const foregroundPoly = document.createElementNS(SVG_NS, "polygon");
            foregroundPoly.classList.add("foregroundPoly");

            this.polygons.push([backgroundPoly, foregroundPoly]);

            svg.appendChild(backgroundPoly);
            svg.appendChild(foregroundPoly);
            container.appendChild(svg);
        }
    }

    makePoints() {
        this.digitPolyPoints = [];
        this.distortionExtents = [];
        for (let i = 0; i < this.digString.length; i++) {
            let pointsAndExtentsBackground = makex(this.digString[i], 
                                                   TEXT_WIDTH[this.digString[i]] * this.DIGIT_HEIGHT, 
                                                   this.DIGIT_HEIGHT);
            let pointsAndExtentsForeground = makex(this.digString[i], 
                                                   TEXT_WIDTH[this.digString[i]] * this.DIGIT_HEIGHT, 
                                                   this.DIGIT_HEIGHT);

            this.digitPolyPoints.push([pointsAndExtentsBackground[0], pointsAndExtentsForeground[0]]);
            this.distortionExtents.push([pointsAndExtentsBackground[1], pointsAndExtentsForeground[1]]);

            this.svgs[i].setAttribute("width", Math.round(TEXT_WIDTH[this.digString[i]] * this.DIGIT_HEIGHT + 10));
            this.svgs[i].setAttribute("height", this.parameters["TOTAL_DIGIT_HEIGHT"]);
        }
    }

    /**
     * Constructs and returns an nx2 array containing randomly-conditioned GPs.
     * Corresponds to background and foreground GPs for each of `n` digits.
     */
    makeGP() {
        let gps = [];
        for (let i = 0; i < this.digString.length; i++) {
            let backgroundGP = new GP(this.parameters["BACKGROUND_GP_LENGTHSCALE"]);
            let foregroundGP = new GP(this.parameters["FOREGROUND_GP_LENGTHSCALE"]);
            
            // Condition
            let xVals = [];
            let yValsBackground = [];
            let yValsForeground = [];
            for (let j = 0; j < this.parameters["NUM_CONDITION_POINTS"]; j++) {
                let x = j * (TEXT_WIDTH[this.digString[i]] * this.DIGIT_HEIGHT / (this.parameters["NUM_CONDITION_POINTS"] - 1));
                xVals.push(x);
                let r = Math.random();
                yValsBackground.push(r * this.parameters["CONDITION_EXTENT"] + this.parameters["BACKGROUND_CONDITION_OFFSET"]);
                yValsForeground.push(r * this.parameters["CONDITION_EXTENT"]);
            }
            backgroundGP.condition(xVals.slice(), yValsBackground);
            foregroundGP.condition(xVals.slice(), yValsForeground);

            gps.push([
                backgroundGP,
                foregroundGP
            ])
        }

        return gps;
    }

    calculateOffsets() {
        for (let i = 0; i < this.digString.length; i++) {
            this.offsets[i] = [];
            for (let j = 0; j < 2; j++) {  // Iterate over background, foreground
                let xQ = [];
                for (let x = 0; x <= TEXT_WIDTH[this.digString[i]] * this.DIGIT_HEIGHT; x++) { xQ.push(x); }
                this.offsets[i][j] = this.gps[i][j].predict(xQ);
            }
        }
    }

    applyOffsets() {
        // Iterate over each digit
        for (let i = 0; i < this.digitPolyPoints.length; i++) {
            // Iterate over background, foreground
            for (let j = 0; j < this.digitPolyPoints[i].length; j++) {
                // Iterate over each point for current polygon
                for (let k = 0; k < this.digitPolyPoints[i][j].length; k++) {
                    let xpxVal = Math.round(this.digitPolyPoints[i][j][k][0]);
                    xpxVal = Math.min(xpxVal, TEXT_WIDTH[this.digString[i]] * this.DIGIT_HEIGHT);
                    xpxVal = Math.max(xpxVal, 0);

                    let currentOffset = this.offsets[i][j][xpxVal][0];
                    this.digitPolyPoints[i][j][k][1] += currentOffset * this.distortionExtents[i][j][k] * 0.01;
                }
                this.polygons[i][j].setAttribute("points", translatePoints(this.digitPolyPoints[i][j]));
            }
        }
    }

    resetPoints() {
        if (this.animateInterval !== null) {
            clearInterval(this.animateInterval);
        }
        this.makePoints();
        this.animateInterval = setInterval(() => {
            this.applyOffsets(); 
        }, this.parameters["REFRESH_PERIOD"]);
    }
}