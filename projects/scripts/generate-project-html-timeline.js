/**
 * IMPORTANT: This is the old code for rendering experience on a timeline (homepage).
 * It will need to be adapted for rendering projects.
 */


/**
 * Renders experience as a chronological timeline, with temporally-accurate spacing between
 *  roles.
 * 
 * The timeline is structured such that each role entry gets added to one of two columns,
 *  with a 'stem' separating the two columns. Client-side rendering is used to generate
 *  the DOM structure for the entries themselves, but the stem is rendered on a canvas
 *  element. The stem consists of a vertical line spanning the height of all entries, with
 *  shorter horizontal lines connecting to the entries.
 */

// Get container elements for the timeline
// Note that the contents of the timeline is broken into two columns.
//   Each column has parent devLogContentsContainer.
const devLogContentsContainer = document.getElementById("experienceContainer"); // Parent container for all roles (and canvas timeline)
const experienceEven = document.getElementById('experienceEven');                  // Left column of roles
const experienceOdd = document.getElementById('experienceOdd');                    // Right column of roles

// Get canvas element
// This will be used to render the stem of the timeline.
const timelineCanvas = document.getElementById('experienceTimelineCanvas');
const timelinectx = timelineCanvas.getContext('2d');

// Threshold for when layout should switch to mobile layout
const MOBILE_THRESHOLD_X = 700; // px

// Parameters for the stem of the timeline
const TIMELINE_STEM_WIDTH = 16; // px

// ============================================================
// FUNCTIONS
// ============================================================

/**
 * Checks whether mobile layout should be applied to timeline based on screen width.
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
 * Creates the DOM structure and contents for a single experience entry (item).
 * 
 * @param role JSON role entry
 * @returns Root DOM element (container) for item
*/
function generateItemHTML(role) {
    // Create a container for the item
    const logContainer = document.createElement("div");
    logContainer.className = "experienceItem";

    // Create a title for the item and append to the item container
    const logTitle = document.createElement("h3");
    logTitle.innerHTML = role.Title;
    logContainer.appendChild(logTitle);

    // Add the date of the item
    const logDate = document.createElement("p");
    logDate.innerHTML = role.TimePeriod[0] + " - " + role.TimePeriod[1];
    logDate.className = "itemPeriod";
    logContainer.appendChild(logDate);

    // Create the list for the description dot-points
    const activitiesList = document.createElement("ul"); // Unordered list element
    const listItems = [];                      // List of list item elements for the list
    for (let i = 0; i < role.Description.length; i++) {
        // Create list item element and add text to the list item
        listItems[i] = document.createElement("li");
        listItems[i].innerHTML = role.Description[i];
        activitiesList.appendChild(listItems[i]);
    }
    logContainer.appendChild(activitiesList);

    // Return the container div for the role
    return logContainer;
}

/**
 * Generates the DOM elements for all role entries.
 * 
 * @param experienceJSON Original JSON
 * @returns A list of all DOM containers
 */
function generateHTMLAllItems(experienceJSON) {
    const roles = [];
    for (let i = 0; i < experienceJSON.length; i++) {
        // Get current log in list of logs
        let currentRole = experienceJSON[i];
        
        // Generate HTML for current log
        const currentRoleDOMElement = generateItemHTML(currentRole);

        // Add HTML to the page
        roles[i] = currentRoleDOMElement;
        if (i % 2 == 0 && !checkMobile()) {
            experienceEven.appendChild(roles[i]); // Left
        } else {
            experienceOdd.appendChild(roles[i]); // Right
        }
    }

    // Return all DOM containers
    return roles;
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
 * Iterates through the procedurally-generated DOM elements for the timeline, and calculates
 *  the maximum ratio of pixels to date difference for any two consecutive entries in the 
 *  same column (i.e., odd/even column).
 * 
 * This ratio determines the scaling for the margin that's needed above/below each item
 *  in order for the spacing to be temporally-accurate.
 * 
 * @param roleElements DOM elements for each role
 * @param roleData Original JSON
 * @returns The maximum ratio between pixels and time elapsed between any two items
 *  in the same column (as described above).
 */ 
function calculateMaxPixelsPerDay(roleElements, roleData) {
    // Initialise the max to zero; all subsequent ratios are guaranteed to be >= 0
    let maxPixelsPerDay = 0;

    // Iterate over all logs
    // If not mobile, the previous log to compare against will be i -2, else i-1
    // Therefore, the start index is dependent on whether mobile layout is active
    let start = 2;
    if (checkMobile()) {
        start = 1;
    }
    for (let i = start; i < roleElements.length; i++) {
        // If not mobile, the previous log to compare against will be i -2, else i-1
        let prev = i - 2;
        if (checkMobile()) {
            prev = i - 1;
        }

        // Calculate the gap between the current log and the previous log in the column
        let gap = (roleElements[prev].offsetHeight + roleElements[i].offsetHeight) / 2;

        // Calculate the time difference between the current log and the previous log in the column
        let daysDiff = dateDiff(roleData[prev].TimePeriod[0], roleData[i].TimePeriod[0]);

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
function createExperienceTimeline(devlogJSON) {
    // Remove existing items
    experienceEven.innerHTML = "";
    experienceOdd.innerHTML = "";

    // Generate HTML for all logs
    const logs = generateHTMLAllItems(devlogJSON);

    // Calculate the maximum gap between the centers of any two logs in the same column
    let pixelsPerDay = calculateMaxPixelsPerDay(logs, devlogJSON);
    
    // Calculate full height of the timeline (px)
    let totalDays = dateDiff(devlogJSON[0].TimePeriod[0], devlogJSON[devlogJSON.length - 1].TimePeriod[0]);
    let totalHeight = pixelsPerDay * totalDays;

    // Iterate through all log elements and add appropriate bottom margin
    let startDate = devlogJSON[0].TimePeriod[1];      // Date of first item (most recent item)
    let offsetEven = -logs[0].offsetHeight / 2;  // Offset is the y-value at the bottom of the previous log
    let offsetOdd = offsetEven;                  // Need separate offsets for both columns
    let ycentres = [];                           // The y-values of the center of the devlog items
    for (let i = 0; i < logs.length; i++) {
        // Calculate the extent of the current item along the timeline (pixels)
        let posY = totalHeight * dateDiff(startDate, devlogJSON[i].TimePeriod[0]) / totalDays;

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
    timelineCanvas.style.width = window.getComputedStyle(devLogContentsContainer).width;
    timelineCanvas.style.height = window.getComputedStyle(devLogContentsContainer).height;
    timelineCanvas.width = parseInt(timelineCanvas.style.width);
    timelineCanvas.height = parseInt(timelineCanvas.style.height);

    // Scale canvas to prevent it from becoming blurry
    // https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas
    const dpr = window.devicePixelRatio || 1;
    const rect = timelineCanvas.getBoundingClientRect();
    timelineCanvas.width = rect.width * dpr;
    timelineCanvas.height = rect.height * dpr;
    timelinectx.scale(dpr, dpr);
    timelineCanvas.style.width = `${rect.width}px`;
    timelineCanvas.style.height = `${rect.height}px`;


    // Clear canvas
    timelinectx.clearRect(0, 0, timelineCanvas.width, timelineCanvas.height);

    // Draw the 'stem' of the timeline
    timelinectx.fillStyle = "rgb(224, 135, 106)";
    if (!checkMobile()) {
        // Parameters are (x,y,width,height)
        timelinectx.fillRect(timelineCanvas.offsetWidth / 2 - TIMELINE_STEM_WIDTH / 2, ycentres[0] - TIMELINE_STEM_WIDTH/4, TIMELINE_STEM_WIDTH, ycentres[ycentres.length - 1] - ycentres[0] + TIMELINE_STEM_WIDTH);
    } else {
        // Parameters are (x,y,width,height)
        timelinectx.fillRect(0, ycentres[0] - 4, TIMELINE_STEM_WIDTH, ycentres[ycentres.length - 1] - ycentres[0] + TIMELINE_STEM_WIDTH);
    }

    // Draw connecting lines that branch-out from the stalk to devlog items.
    // Define BRANCH_LENGTH here because it does not need to be configured
    const BRANCH_LENGTH = 100; // The length of the branches coming off the main stem; just enough to be hidden behind the DOM elements
    for (let i = 0; i < ycentres.length; i++) {
        if (!checkMobile()) {
            if (i % 2 == 0) {
                timelinectx.fillRect(timelineCanvas.offsetWidth / 2 - BRANCH_LENGTH, ycentres[i] - 4, BRANCH_LENGTH, TIMELINE_STEM_WIDTH);
            } else {
                timelinectx.fillRect(timelineCanvas.offsetWidth / 2, ycentres[i] - 4, BRANCH_LENGTH, TIMELINE_STEM_WIDTH);
            }
        } else {
            timelinectx.fillRect(0, ycentres[i] - 4, BRANCH_LENGTH, TIMELINE_STEM_WIDTH);
        }
    }
}

// ============================================================

// Get devlog JSON and generate HTML
// Note that the path is relative to the path of the HTML file
fetch('/data/experience.json')
    .then(response => {
        return response.json();
    })
    .then(data => {
        // Render the devlog
        createExperienceTimeline(data);

        // Add an event listener for the window being resized so can re-render timeline stem
        window.addEventListener('resize', () => {
            createExperienceTimeline(data);
        });
    })