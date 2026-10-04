// ========================================
// PlasticBlocks3D
// Website Analytics
// COMPLETE analytics.js REPLACEMENT
// ========================================

console.log("Analytics page loaded.");

let visitorChart = null;


// ========================================
// START PAGE
// ========================================

document.addEventListener("DOMContentLoaded", async () => {

    // Protect admin page
    await requireAdminLogin();

    // Set up logout button
    setupLogout();

    // Load analytics
    await loadAnalytics();

});


// ========================================
// LOGOUT
// ========================================

function setupLogout() {

    const logoutButton =
        document.getElementById("logoutButton");

    if (!logoutButton) {
        return;
    }

    logoutButton.addEventListener("click", async () => {

        const { error } =
            await supabaseClient.auth.signOut();

        if (error) {

            console.error(
                "Logout error:",
                error
            );

            alert(
                "There was a problem logging out."
            );

            return;
        }

        window.location.href =
            "login.html";

    });

}


// ========================================
// LOAD EVERYTHING
// ========================================

async function loadAnalytics() {

    try {

        // Visitors first because conversion
        // rate depends on visitor count.

        await loadVisitorAnalytics();

        await loadQuoteAnalytics();

    }

    catch (error) {

        console.error(
            "Analytics loading error:",
            error
        );

    }

}


// ========================================
// VISITOR ANALYTICS
// ========================================

async function loadVisitorAnalytics() {

    // ========================================
    // LOAD ALL SITE VISITS
    //
    // Supabase/PostgREST may limit a request
    // to 1000 rows, so retrieve the table
    // in batches.
    // ========================================

    const visits = [];

    const batchSize = 1000;

    let start = 0;

    let keepLoading = true;


    while (keepLoading) {

        const end =
            start + batchSize - 1;


        const { data, error } =
            await supabaseClient
                .from("site_visits")
                .select(
                    "id, created_at, visitor_id, hour, date, page"
                )
                .order(
                    "created_at",
                    {
                        ascending: true
                    }
                )
                .range(
                    start,
                    end
                );


        if (error) {

            console.error(
                "Could not load site visits:",
                error
            );

            showVisitorError();

            return;
        }


        const batch =
            data || [];


        visits.push(
            ...batch
        );


        console.log(
            `Loaded visitor rows ${start}-${end}:`,
            batch.length
        );


        // If fewer than 1000 rows came back,
        // this was the final batch.

        if (
            batch.length <
            batchSize
        ) {

            keepLoading =
                false;

        }

        else {

            start +=
                batchSize;

        }

    }


    console.log(
        "Total site visit rows loaded:",
        visits.length
    );


    // ========================================
    // TOTAL UNIQUE VISITORS
    // ========================================

    const totalVisitors =
        getUniqueVisitorIDs(
            visits
        ).size;


    setText(
        "totalVisitors",
        totalVisitors
    );


    // ========================================
    // VISITORS TODAY
    // ========================================

    const today =
        getLocalDateString(
            new Date()
        );


    const todayVisits =
        visits.filter(
            visit =>
                getVisitDate(visit) ===
                today
        );


    const todayVisitors =
        getUniqueVisitorIDs(
            todayVisits
        ).size;


    setText(
        "todayVisitors",
        todayVisitors
    );


    // ========================================
    // VISITORS THIS WEEK
    //
    // Current card means unique visitors
    // during the last 7 calendar days.
    // ========================================

    const lastSevenDays =
        getLastSevenDateStrings();


    const validDates =
        new Set(
            lastSevenDays
        );


    const weekVisits =
        visits.filter(
            visit =>
                validDates.has(
                    getVisitDate(visit)
                )
        );


    const weekVisitors =
        getUniqueVisitorIDs(
            weekVisits
        ).size;


    setText(
        "weekVisitors",
        weekVisitors
    );


    console.log(
        "Today's date:",
        today
    );

    console.log(
        "Unique visitors today:",
        todayVisitors
    );

    console.log(
        "Unique visitors last 7 days:",
        weekVisitors
    );


    // ========================================
    // PAGE STATISTICS
    // ========================================

    displayPageStatistics(
        visits
    );


    // ========================================
    // VISITOR CHART
    // ========================================

    createVisitorChart(
        visits
    );

}


// ========================================
// VISITOR ERROR
// ========================================

function showVisitorError() {

    setText(
        "totalVisitors",
        "—"
    );

    setText(
        "todayVisitors",
        "—"
    );

    setText(
        "weekVisitors",
        "—"
    );


    const pageStats =
        document.getElementById(
            "pageStats"
        );


    if (pageStats) {

        pageStats.innerHTML = `

            <tr>

                <td colspan="2">
                    Unable to load visitor data.
                </td>

            </tr>

        `;

    }

}


// ========================================
// GET DATE FROM VISIT
// ========================================

function getVisitDate(visit) {

    // Prefer the PostgreSQL DATE column.
    // Supabase normally returns it as:
    //
    // YYYY-MM-DD

    if (
        visit.date !== null &&
        visit.date !== undefined &&
        String(visit.date).trim() !== ""
    ) {

        return String(
            visit.date
        )
            .trim()
            .substring(
                0,
                10
            );

    }


    // Fall back to created_at for older
    // records that may not contain date.

    if (visit.created_at) {

        const date =
            new Date(
                visit.created_at
            );


        if (
            !Number.isNaN(
                date.getTime()
            )
        ) {

            return getLocalDateString(
                date
            );

        }

    }


    return "";

}


// ========================================
// LOCAL YYYY-MM-DD
// ========================================

function getLocalDateString(date) {

    const year =
        date.getFullYear();


    const month =
        String(
            date.getMonth() + 1
        )
            .padStart(
                2,
                "0"
            );


    const day =
        String(
            date.getDate()
        )
            .padStart(
                2,
                "0"
            );


    return (
        `${year}-${month}-${day}`
    );

}


// ========================================
// LAST 7 DATE STRINGS
// ========================================

function getLastSevenDateStrings() {

    const dates = [];


    for (
        let i = 6;
        i >= 0;
        i--
    ) {

        const date =
            new Date();


        // Noon helps avoid weird behavior
        // around midnight / DST boundaries.

        date.setHours(
            12,
            0,
            0,
            0
        );


        date.setDate(
            date.getDate() - i
        );


        dates.push(
            getLocalDateString(
                date
            )
        );

    }


    return dates;

}


// ========================================
// UNIQUE VISITORS
// ========================================

function getUniqueVisitorIDs(visits) {

    const visitorIDs =
        new Set();


    visits.forEach(
        visit => {

            let visitorID;


            if (
                visit.visitor_id !== null &&
                visit.visitor_id !== undefined &&
                String(
                    visit.visitor_id
                ).trim() !== ""
            ) {

                visitorID =
                    String(
                        visit.visitor_id
                    );

            }

            else {

                // Keep older records without an ID
                // countable without treating every
                // missing ID as the same person.

                visitorID =
                    `row-${visit.id}`;

            }


            visitorIDs.add(
                visitorID
            );

        }
    );


    return visitorIDs;

}


// ========================================
// MOST VISITED PAGES
// ========================================

function displayPageStatistics(visits) {

    const table =
        document.getElementById(
            "pageStats"
        );


    if (!table) {
        return;
    }


    const pageCounts = {};


    visits.forEach(
        visit => {

            const page =
                normalizePagePath(
                    visit.page
                );


            if (
                pageCounts[page] ===
                undefined
            ) {

                pageCounts[page] = 0;

            }


            pageCounts[page]++;

        }
    );


    const sortedPages =
        Object.entries(
            pageCounts
        )
            .sort(
                (a, b) =>
                    b[1] - a[1]
            );


    if (
        sortedPages.length === 0
    ) {

        table.innerHTML = `

            <tr>

                <td colspan="2">
                    No visitor data yet.
                </td>

            </tr>

        `;

        return;
    }


    table.innerHTML =
        sortedPages

            .map(
                ([page, views]) => `

                    <tr>

                        <td>
                            ${escapeHTML(
                                formatPageName(
                                    page
                                )
                            )}
                        </td>

                        <td>
                            ${views}
                        </td>

                    </tr>

                `
            )

            .join("");

}


// ========================================
// NORMALIZE PAGE PATH
// ========================================

function normalizePagePath(path) {

    if (!path) {
        return "/";
    }


    let normalized =
        String(path)
            .trim();


    // Remove query string
    normalized =
        normalized
            .split("?")[0];


    // Remove URL hash
    normalized =
        normalized
            .split("#")[0];


    if (
        normalized === "" ||
        normalized === "/index.html"
    ) {

        return "/";

    }


    return normalized;

}


// ========================================
// FRIENDLY PAGE NAME
// ========================================

function formatPageName(path) {

    if (
        path === "/" ||
        path === "/index.html"
    ) {

        return "Home";

    }


    let name =
        path
            .split("/")
            .filter(Boolean)
            .pop() ||
        "Home";


    name =
        name
            .replace(
                /\.html$/i,
                ""
            )
            .replace(
                /[-_]/g,
                " "
            );


    return name.replace(
        /\b\w/g,
        letter =>
            letter.toUpperCase()
    );

}


// ========================================
// VISITOR ACTIVITY CHART
// ========================================

function createVisitorChart(visits) {

    const canvas =
        document.getElementById(
            "visitorChart"
        );


    if (!canvas) {

        console.error(
            "visitorChart canvas was not found."
        );

        return;
    }


    if (
        typeof Chart ===
        "undefined"
    ) {

        console.error(
            "Chart.js is not loaded."
        );

        return;
    }


    const days = [];


    // ========================================
    // BUILD LAST 7 DAYS
    // ========================================

    for (
        let i = 6;
        i >= 0;
        i--
    ) {

        const date =
            new Date();


        date.setHours(
            12,
            0,
            0,
            0
        );


        date.setDate(
            date.getDate() - i
        );


        const dateString =
            getLocalDateString(
                date
            );


        const label =
            date.toLocaleDateString(
                undefined,
                {
                    month:
                        "short",

                    day:
                        "numeric"
                }
            );


        const visitsForDay =
            visits.filter(
                visit =>
                    getVisitDate(
                        visit
                    ) ===
                    dateString
            );


        const uniqueVisitors =
            getUniqueVisitorIDs(
                visitsForDay
            ).size;


        days.push({

            date:
                dateString,

            label:
                label,

            visitors:
                uniqueVisitors

        });

    }


    console.log(
        "Visitor chart data:",
        days
    );


    // ========================================
    // REMOVE OLD CHART
    // ========================================

    if (visitorChart) {

        visitorChart.destroy();

        visitorChart = null;

    }


    // ========================================
    // CREATE CHART
    // ========================================

    visitorChart =
        new Chart(
            canvas,
            {

                type:
                    "line",


                data: {

                    labels:
                        days.map(
                            day =>
                                day.label
                        ),


                    datasets: [

                        {

                            label:
                                "Unique Visitors",

                            data:
                                days.map(
                                    day =>
                                        day.visitors
                                ),

                            borderColor:
                                "#3b82f6",

                            backgroundColor:
                                "rgba(59, 130, 246, 0.15)",

                            borderWidth:
                                3,

                            tension:
                                0.35,

                            fill:
                                true,

                            pointRadius:
                                4,

                            pointHoverRadius:
                                6

                        }

                    ]

                },


                options: {

                    responsive:
                        true,

                    maintainAspectRatio:
                        false,


                    interaction: {

                        intersect:
                            false,

                        mode:
                            "index"

                    },


                    plugins: {

                        legend: {

                            labels: {

                                color:
                                    "#ffffff"

                            }

                        },


                        tooltip: {

                            callbacks: {

                                title:
                                    function (
                                        items
                                    ) {

                                        if (
                                            !items.length
                                        ) {

                                            return "";

                                        }


                                        const index =
                                            items[0]
                                                .dataIndex;


                                        return days[
                                            index
                                        ].date;

                                    }

                            }

                        }

                    },


                    scales: {

                        x: {

                            ticks: {

                                color:
                                    "#cbd5e1"

                            },

                            grid: {

                                color:
                                    "rgba(255,255,255,0.06)"

                            }

                        },


                        y: {

                            beginAtZero:
                                true,

                            ticks: {

                                color:
                                    "#cbd5e1",

                                precision:
                                    0,

                                stepSize:
                                    1

                            },

                            grid: {

                                color:
                                    "rgba(255,255,255,0.06)"

                            }

                        }

                    }

                }

            }
        );

}


// ========================================
// QUOTE ANALYTICS
// ========================================

async function loadQuoteAnalytics() {

    const { data, error } =
        await supabaseClient
            .from(
                "quote_requests"
            )
            .select("*")
            .order(
                "created_at",
                {
                    ascending: false
                }
            );


    if (error) {

        console.error(
            "Could not load quotes:",
            error
        );

        showQuoteError();

        return;
    }


    const quotes =
        data || [];


    console.log(
        "Quotes loaded:",
        quotes.length
    );


    // ========================================
    // TOTAL QUOTES
    // ========================================

    setText(
        "totalQuotes",
        quotes.length
    );


    // ========================================
    // COMPLETED PROJECTS
    // ========================================

    const completedProjects =
        quotes.filter(
            quote => {

                const status =
                    String(
                        quote.status ||
                        ""
                    )
                        .trim()
                        .toLowerCase();


                return (
                    status ===
                        "completed" ||
                    status ===
                        "complete"
                );

            }
        ).length;


    setText(
        "completedProjects",
        completedProjects
    );


    // ========================================
    // CONVERSION RATE
    //
    // Quote requests / unique visitors
    // ========================================

    const visitorElement =
        document.getElementById(
            "totalVisitors"
        );


    let visitorCount = 0;


    if (visitorElement) {

        visitorCount =
            Number(
                visitorElement
                    .textContent
            ) || 0;

    }


    let conversionRate = 0;


    if (
        visitorCount > 0
    ) {

        conversionRate =
            (
                quotes.length /
                visitorCount
            ) * 100;

    }


    setText(
        "conversionRate",
        `${conversionRate.toFixed(1)}%`
    );


    // ========================================
    // RECENT QUOTE ACTIVITY
    // ========================================

    displayRecentQuotes(
        quotes
    );

}


// ========================================
// QUOTE ERROR
// ========================================

function showQuoteError() {

    setText(
        "totalQuotes",
        "—"
    );

    setText(
        "completedProjects",
        "—"
    );

    setText(
        "conversionRate",
        "—"
    );


    const recentQuotes =
        document.getElementById(
            "recentQuotes"
        );


    if (recentQuotes) {

        recentQuotes.textContent =
            "Unable to load quote activity.";

    }

}


// ========================================
// RECENT QUOTE ACTIVITY
// ========================================

function displayRecentQuotes(quotes) {

    const container =
        document.getElementById(
            "recentQuotes"
        );


    if (!container) {
        return;
    }


    if (
        quotes.length === 0
    ) {

        container.innerHTML = `

            <p>
                No quote requests yet.
            </p>

        `;

        return;
    }


    const recent =
        quotes.slice(
            0,
            5
        );


    container.innerHTML =
        recent

            .map(
                quote => {

                    // Customer name

                    const customer =
                        quote.name ||
                        "Unknown Customer";


                    // Project name

                    const project =
                        quote.project_name ||
                        quote.project_type ||
                        "Unnamed Project";


                    // Status

                    const status =
                        quote.status ||
                        "New";


                    // Date

                    let submitted =
                        "Unknown date";


                    if (
                        quote.created_at
                    ) {

                        const date =
                            new Date(
                                quote.created_at
                            );


                        if (
                            !Number.isNaN(
                                date.getTime()
                            )
                        ) {

                            submitted =
                                date
                                    .toLocaleString();

                        }

                    }


                    return `

                        <div class="recent-quote-item">

                            <div>

                                <strong>
                                    ${escapeHTML(
                                        customer
                                    )}
                                </strong>

                                <p>
                                    ${escapeHTML(
                                        project
                                    )}
                                </p>

                            </div>


                            <div>

                                <strong>
                                    ${escapeHTML(
                                        status
                                    )}
                                </strong>

                                <p>
                                    ${escapeHTML(
                                        submitted
                                    )}
                                </p>

                            </div>

                        </div>

                    `;

                }
            )

            .join("");

}


// ========================================
// SAFE TEXT UPDATE
// ========================================

function setText(
    elementID,
    value
) {

    const element =
        document.getElementById(
            elementID
        );


    if (!element) {
        return;
    }


    element.textContent =
        value;

}


// ========================================
// ESCAPE HTML
// ========================================

function escapeHTML(value) {

    const element =
        document.createElement(
            "div"
        );


    element.textContent =
        String(
            value ?? ""
        );


    return element.innerHTML;

}