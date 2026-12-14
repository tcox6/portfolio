/**
 * Renders devlog as a chronological timeline, with temporally-accurate spacing between
 *  devlog entries.
 * 
 * The devlog is structured such that each devlog entry gets added to one of two columns,
 *  with a 'stem' separating the two columns. Client-side rendering is used to generate
 *  the DOM structure for the entries themselves, but the stem is rendered on a canvas
 *  element. The stem consists of a vertical line spanning the height of all entries, with
 *  shorter horizontal lines connecting to the entries.
 */

// Get container elements for the devlog
// Note that the contents of the devlog is broken into two columns.
//   Each column has parent devLogContentsContainer.
const devLogContentsContainer = document.getElementById("devLogContents"); // Parent container for all devlog entries (and canvas timeline)
const devlogEven = document.getElementById('devLogEven');                  // Left column of devlog entries
const devlogOdd = document.getElementById('devLogOdd');                    // Right column of devlog entries

// Get canvas element
// This will be used to render the stem of the timeline.
const canvas = document.getElementById('devlogTimeline');
const ctx = canvas.getContext('2d');

// Defines the background colours for the 'author tags' for each devlog item
// Each team member will have their own colour for their 'author tag' in the devlog
const NAME_COLOUR_MAP = {
    "Tim": "#61C9A8",
    "Vanni": "#CD9FCE",
    "Ethan": "#F8DE7E"
}

// Threshold for when devlog should switch to mobile layout
const MOBILE_THRESHOLD_X = 700; // px

// Parameters for the stem of the timeline
const TIMELINE_STEM_WIDTH = 16; // px

// ============================================================
// FUNCTIONS
// ============================================================

/**
 * Checks whether mobile layout should be applied to devlog based on screen width.
 * 
 * @returns Whether mobile layout is active.
 */
function checkMobile() {
    // Devtools doesn't appear to update window.innerWidth properly immediately, so use window.screen.width.
    // window.screen.width becomes the width of the mobile screen when devtools mobile view is enabled.
    // However, window.screen.width is not updated when resize the window.
    // Therefore, need to use the width of the html element: 
    //   window.getComputedStyle(document.getElementsByTagName("html")[0]).width
    let winWidth = parseFloat(window.getComputedStyle(document.getElementsByTagName("html")[0]).width);
    return !(winWidth >= MOBILE_THRESHOLD_X);
}

/**
 * Creates the DOM structure and contents for a single devlog entry (item).
 * 
 * @param Devlog JSON devlog entry
 * @returns Root DOM element (container) for devlog item
*/
function generateLogHTML(log) {
    // Create a container for the devlog item
    const logContainer = document.createElement("div");
    logContainer.className = "item";

    // Create a title for the devlog item and append to the item container
    const logTitle = document.createElement("h3");
    logTitle.innerHTML = log.Title;
    logContainer.appendChild(logTitle);

    // Add the date of the item
    const logDate = document.createElement("p");
    logDate.innerHTML = log.Date;
    logDate.className = "itemDate";
    logContainer.appendChild(logDate);

    // Create the list for the devlog activities
    const activitiesList = document.createElement("ul"); // Unordered list element
    const listItems = [];                      // List of list item elements for the list
    for (let i = 0; i < log.Description.length; i++) {
        // Create list item element and add text to the list item
        listItems[i] = document.createElement("li");
        listItems[i].innerHTML = log.Description[i];
        activitiesList.appendChild(listItems[i]);
    }
    logContainer.appendChild(activitiesList);

    // Add a span for each person who were involved in the devlog entry
    const peopleDiv = document.createElement("div");
    peopleDiv.className = "peopleDiv";
    const people = [];
    for (let p = 0; p < log.People.length; p++) {
        people[p] = document.createElement("span");
        people[p].innerHTML = log.People[p];
        people[p].className = "itemPeopleTag";

        // Set tag background colour
        // Unique colour for each person
        people[p].style.backgroundColor = NAME_COLOUR_MAP[log.People[p]];

        peopleDiv.appendChild(people[p]);
    }
    logContainer.appendChild(peopleDiv);

    // Return the container div for the devlog entry
    return logContainer;
}

/**
 * Generates the DOM elements for all devlog entries.
 * 
 * @param devLog Original devlog in JSON
 * @returns A list of all devlog DOM containers
 */
function generateHTMLAllLogs(devlog) {
    const logs = [];
    for (let i = 0; i < devlog.Entries.length; i++) {
        // Get current log in list of logs
        let currentLog = devlog.Entries[i];
        
        // Generate HTML for current log
        const currentLogDOMElement = generateLogHTML(currentLog);

        // Add HTML to the page
        // TODO: adapt this to support mobile layout
        logs[i] = currentLogDOMElement;
        if (i % 2 == 0 && !checkMobile()) {
            devlogEven.appendChild(logs[i]); // left
        } else {
            devlogOdd.appendChild(logs[i]); // right
        }
    }

    // Return all devlog DOM containers
    return logs;
}

/**
 * Gets the bottom margin of any given DOM element.
 * 
 * @param element Element to get bottom margin of
 * @returns The bottom margin of element
 */
function getMarginBottomPx(element) {
    return parseInt(window.getComputedStyle(element).marginBottom);
}

/**
 * Iterates through the procedurally-generated DOM elements for the devlog, and calculates
 *  the maximum ratio of pixels to date difference for any two consecutive devlog entries
 *  in the same column (i.e., odd/even column).
 * 
 * This ratio determines the scaling for the margin that's needed above/below each devlog
 *  in order for the spacing to be temporally-accurate.
 * 
 * @param logElements DOM elements for each log
 * @param logData Original devlog in JSON
 * @returns The maximum ratio between pixels and time elapsed between any two devlog entries
 *  in the same column (as described above).
 */ 
function calculateMaxPixelsPerDay(logElements, logData) {
    // Initialise the max to zero; all subsequent ratios are guaranteed to be >= 0
    let maxPixelsPerDay = 0;

    // Iterate over all logs
    // If not mobile, the previous log to compare against will be i -2, else i-1
    // Therefore, the start index is dependent on whether mobile layout is active
    let start = 2;
    if (checkMobile()) {
        start = 1;
    }
    for (let i = start; i < logElements.length; i++) {
        // If not mobile, the previous log to compare against will be i -2, else i-1
        let prev = i - 2;
        if (checkMobile()) {
            prev = i - 1;
        }

        // Calculate the gap between the current log and the previous log in the column
        let gap = (logElements[prev].offsetHeight + logElements[i].offsetHeight) / 2;

        // Calculate the time difference between the current log and the previous log in the column
        let daysDiff = dateDiff(logData.Entries[prev].Date, logData.Entries[i].Date);

        // Calculate the ratio of pixels to time, and check whether it exceeds the largest ratio
        let pixelsPerDay = gap / daysDiff;
        if (pixelsPerDay > maxPixelsPerDay) {
            maxPixelsPerDay = pixelsPerDay;
        }
    }
    return maxPixelsPerDay;
}

/**
 * Calculates the difference between two dates in days.
 * Days must be passed as Strings that can be accepted by the Date object constructor.
 * Dates can be passed in any order.
 * 
 * @param dateString1 String of the first date
 * @param dateString2 String of the second date
 * @returns The difference in days between dateString1 and dateString2
 */
function dateDiff(dateString1, dateString2) {
    let date1 = Date.parse(dateString1); // Construct Date object for the first date
    let date2 = Date.parse(dateString2); // Construct Date object for the second date

    // Calculate the difference in days by calculating the difference in milliseconds between the two dates
    //  (default behaviour for the '-' operator between two Date objects). Then divide by the number of
    //  milliseconds in a day (1000 milliseconds in a second, 60 seconds in a minute, 60 minutes in an hour,
    //  and 24 hours in a day.)
    let daysDiff = Math.ceil((date1 - date2) / (1000 * 60 * 60 * 24));

    // Dates can be in any order, so take the absolute value of the difference calculated
    daysDiff = Math.abs(daysDiff);

    // Return the difference between the two dates
    return daysDiff;
}

/**
 * Generates DOM structure for the devlog, and renders timeline on canvas.
 * 
 * @param devlogJSON Original JSON devlog contents
 */
function createDevlogTimeline(devlogJSON) {
    // Remove existing items
    devlogEven.innerHTML = "";
    devlogOdd.innerHTML = "";

    // Generate HTML for all logs
    const logs = generateHTMLAllLogs(devlogJSON);

    // Calculate the maximum gap between the centers of any two logs in the same column
    let pixelsPerDay = calculateMaxPixelsPerDay(logs, devlogJSON);
    
    // Calculate full height of the timeline (px)
    let totalDays = dateDiff(devlogJSON.Entries[0].Date, devlogJSON.Entries[devlogJSON.Entries.length - 1].Date);
    let totalHeight = pixelsPerDay * totalDays;

    // Iterate through all log elements and add appropriate bottom margin
    let startDate = devlogJSON.Entries[0].Date;      // Date of first entry in devlog
    let offsetEven = -logs[0].offsetHeight / 2;  // Offset is the y-value at the bottom of the previous log
    let offsetOdd = offsetEven;                  // Need separate offsets for both columns
    let ycentres = [];                           // The y-values of the center of the devlog items
    for (let i = 0; i < logs.length; i++) {
        // Calculate the extent of the current item along the timeline (pixels)
        let posY = totalHeight * dateDiff(startDate, devlogJSON.Entries[i].Date) / totalDays;

        // Calculate the y-value of the centre of the current devlog item div, accounting for div height
        ycentres[i] = posY + logs[0].offsetHeight / 2;

        // Add top margin and update the offset (differs per column)
        if (i % 2 == 0 && !checkMobile()) {  // Even (left)
            logs[i].style.marginTop = `${posY - logs[i].offsetHeight / 2 - offsetEven}px`;
            offsetEven = posY + logs[i].offsetHeight / 2;
        } else {  // Odd (right)
            logs[i].style.marginTop = `${posY - logs[i].offsetHeight / 2 - offsetOdd}px`;
            offsetOdd = posY + logs[i].offsetHeight / 2;
        }
    }

    // Apply log scaling if mobile layout
    if (checkMobile()) {
        let minMargin = 999999;  // Sufficiently large number
        for (let i = 0; i < logs.length; i++) {
            if (logs[i].style.marginTop < minMargin) {
                minMargin = logs[i].style.marginTop;
            }    
        }
        // Define a constant offset to log equation so that min margin is preserved
        let c = minMargin - 100 * Math.log(0.5*minMargin);
        for (let i = 0; i < logs.length; i++) {
            let initialMargin = parseFloat(logs[i].style.marginTop);
            // Modify top margin
            logs[i].style.marginTop = `${100 * Math.log(0.5*parseFloat(logs[i].style.marginTop))}px`;
            // Changes to margin must be propagated to the centres of the other elements
            for (let j = i; j < logs.length; j++) {
                ycentres[j] += parseFloat(logs[i].style.marginTop) - initialMargin;
            }
        }
    }

    // Set canvas width/height to be the same as the devlog container
    canvas.style.width = window.getComputedStyle(devLogContentsContainer).width;
    canvas.style.height = window.getComputedStyle(devLogContentsContainer).height;
    canvas.width = parseInt(canvas.style.width);
    canvas.height = parseInt(canvas.style.height);

    // Scale canvas to prevent it from becoming blurry
    // https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;


    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw the 'stem' of the timeline
    ctx.fillStyle = "#A3968D";
    if (!checkMobile()) {
        // Parameters are (x,y,width,height)
        ctx.fillRect(canvas.offsetWidth / 2 - TIMELINE_STEM_WIDTH / 2, ycentres[0] - TIMELINE_STEM_WIDTH/4, TIMELINE_STEM_WIDTH, ycentres[ycentres.length - 1] - ycentres[0] + TIMELINE_STEM_WIDTH);
    } else {
        // Parameters are (x,y,width,height)
        ctx.fillRect(0, ycentres[0] - 4, TIMELINE_STEM_WIDTH, ycentres[ycentres.length - 1] - ycentres[0] + TIMELINE_STEM_WIDTH);
    }

    // Draw connecting lines that branch-out from the stalk to devlog items.
    // Define BRANCH_LENGTH here because it does not need to be configured
    const BRANCH_LENGTH = 100; // The length of the branches coming off the main stem; just enough to be hidden behind the DOM elements
    for (let i = 0; i < ycentres.length; i++) {
        if (!checkMobile()) {
            if (i % 2 == 0) {
                ctx.fillRect(canvas.offsetWidth / 2 - BRANCH_LENGTH, ycentres[i] - 4, BRANCH_LENGTH, TIMELINE_STEM_WIDTH);
            } else {
                ctx.fillRect(canvas.offsetWidth / 2, ycentres[i] - 4, BRANCH_LENGTH, TIMELINE_STEM_WIDTH);
            }
        } else {
            ctx.fillRect(0, ycentres[i] - 4, BRANCH_LENGTH, TIMELINE_STEM_WIDTH);
        }
    }
}

// ============================================================

// Get devlog JSON and generate HTML
// Note that the path is relative to the path of the HTML file
fetch('./devlog.json')
    .then(response => {
        return response.json();
    })
    .then(data => {
        // Render the devlog
        createDevlogTimeline(data);

        // Add an event listener for the window being resized so can re-render timeline stem
        window.addEventListener('resize', () => {
            createDevlogTimeline(data);
        });
    })