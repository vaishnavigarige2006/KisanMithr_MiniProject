
/* =====================================================
   KISAN MITHR - LABOUR SERVICES FRONTEND
   Farmer, Labour Group and Public users
===================================================== */

// Check login
const user = requireLogin();

// Farmer chooses a mode; other users use their account role
let mode = user.role === "farmer"
    ? sessionStorage.getItem("labourMode")
    : user.role;

let saved = {
    farmer: null,
    group: null
};

const $ = id => document.getElementById(id);

const when = date =>
    new Date(date).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
    });

// Available tabs
const TABS = {
    farmer: [
        ["form", "New Request"],
        ["mine", "My Requests"]
    ],
    labour: [
        ["group", "Group Details"],
        ["open", "Open Requests"],
        ["apps", "My Applications"]
    ],
    public: [
        ["open", "Open Requests"]
    ]
};

// Available views
const VIEWS = {
    form: farmerForm,
    mine: farmerRequests,
    group: groupForm,
    open: openRequests,
    apps: myApplications
};

// Display messages
function flash(type, message) {
    $("msg").innerHTML = message
        ? `<div class="${type}">${esc(message)}</div>`
        : "";
}

// Form field helper
function field(id, label, value = "", attrs = "", mic = false) {
    return `
        <label for="${id}">${label}</label>
        <div class="row">
            <input id="${id}" value="${esc(value || "")}" ${attrs}>
            ${mic ? `<button type="button" class="icon" data-mic="${id}">🎤</button>` : ""}
        </div>
    `;
}

// Voice input buttons
function wireMic() {
    document.querySelectorAll("[data-mic]").forEach(button => {
        button.onclick = () => {
            listen(text => {
                $(button.dataset.mic).value = text;
            });
        };
    });
}

// Start Labour feature
async function boot() {
    if (!user || !user.role) {
        $("view").innerHTML =
            `<div class="card">Please log in to use Labour Services.</div>`;
        return;
    }

    if (!TABS[mode]) {
        chooser();
        return;
    }

    if (mode !== "public") {
        try {
            const response = await api("/labour/saved");

            saved.farmer = response.farmer || null;
            saved.group = response.group || null;

        } catch (error) {
            flash("err", error.message);
        }
    }

    if (user.role === "farmer") {
        $("switch").hidden = false;

        $("switch").onclick = () => {
            sessionStorage.removeItem("labourMode");
            location.reload();
        };
    }

    $("tabs").innerHTML = TABS[mode]
        .map(([id, label]) =>
            `<button type="button" data-tab="${id}">${label}</button>`
        )
        .join("");

    $("tabs").onclick = event => {
        const button = event.target.closest("[data-tab]");

        if (button) {
            show(button.dataset.tab);
        }
    };

    show(TABS[mode][0][0]);
}

// Farmer role selection
function chooser() {
    $("tabs").innerHTML = "";

    $("view").innerHTML = `
        <div class="card">
            <h2>Choose your role</h2>

            <button class="btn" id="cf" type="button">
                I am a Farmer
            </button>

            <button class="btn alt" id="cl" type="button">
                I am a Labour Group
            </button>
        </div>
    `;

    $("cf").onclick = () => pick("farmer");
    $("cl").onclick = () => pick("labour");
}

function pick(selectedMode) {
    sessionStorage.setItem("labourMode", selectedMode);
    location.reload();
}

// Display selected view
function show(id) {
    flash("", "");

    document.querySelectorAll("[data-tab]").forEach(button => {
        button.classList.toggle("on", button.dataset.tab === id);
    });

    if (VIEWS[id]) {
        VIEWS[id]();
    }
}

/* =====================================================
   FARMER - CREATE REQUEST
===================================================== */

function farmerForm() {
    const s = saved.farmer || {};

    let geo = {
        lat: s.lat,
        lng: s.lng
    };

    $("view").innerHTML = `
        <form class="card" id="farmerForm">

            ${saved.farmer
                ? `<div class="note">Using your saved details.</div>`
                : ""}

            <h2>New Labour Request</h2>

            ${field("farmerName", "Farmer Name", s.farmerName || user.name, "required", true)}

            ${field("phone1", "Mobile Number 1", s.phone1, 'required inputmode="numeric" maxlength="10"')}

            ${field("phone2", "Mobile Number 2", s.phone2, 'required inputmode="numeric" maxlength="10"')}

            <label for="address">Location / Address</label>

            <div class="row">
                <input id="address" value="${esc(s.address || "")}">
                <button type="button" class="icon" id="gps">📍</button>
            </div>

            ${field("village", "Village", s.village, "", true)}

            ${field("farmArea", "Farm Area", s.farmArea, 'inputmode="decimal"')}

            ${field("laboursNeeded", "Number of Labourers Required", s.laboursNeeded, 'type="number" min="1" required')}

            ${field("workType", "Type of Work", s.workType, "required", true)}

            ${field("start", "Work Start Date and Time", "", 'type="datetime-local" required')}

            ${field("duration", "Work Duration", s.duration, "", true)}

            ${field("wageAmount", "Wage Amount", s.wageAmount, 'type="number" min="1" required')}

            <label for="wageType">Wage Type</label>

            <select id="wageType">
                <option value="daily">Daily</option>
                <option value="monthly" ${s.wageType === "monthly" ? "selected" : ""}>
                    Monthly
                </option>
            </select>

            <label for="notes">Additional Notes</label>
            <textarea id="notes" rows="3">${esc(s.notes || "")}</textarea>

            <button class="btn" type="submit">Submit Request</button>
        </form>
    `;

    wireMic();

    $("gps").onclick = async () => {
        try {
            const location = await getLocation();

            geo = location;

            $("address").value = location.address;

           $('village').value = location.village || location.address;

        } catch (error) {
            flash("err", error.message);
        }
    };

    $("farmerForm").onsubmit = async event => {
        event.preventDefault();

        const value = id => $(id).value.trim();

        if (!validPhones(value("phone1"), value("phone2"))) {
            return flash("err", "Enter two different valid 10-digit mobile numbers.");
        }

        const startValue = value("start");

        if (!startValue || isNaN(new Date(startValue).getTime())) {
            return flash("err", "Please select a valid work start date and time.");
        }

        const startDateTime = new Date(startValue);

        if (startDateTime <= new Date()) {
            return flash("err", "Work start date and time must be in the future.");
        }

        const body = {
            farmerName: value("farmerName"),
            phone1: value("phone1"),
            phone2: value("phone2"),
            address: value("address"),
            village: value("village"),
            lat: geo.lat,
            lng: geo.lng,
            farmArea: value("farmArea"),
            laboursNeeded: Number(value("laboursNeeded")),
            workType: value("workType"),
            startDateTime: startDateTime.toISOString(),
            duration: value("duration"),
            wageAmount: Number(value("wageAmount")),
            wageType: $("wageType").value,
            notes: value("notes")
        };

        body.save = confirm("Do you want to save these details for future requests?");

        try {
            await api("/labour/requests", "POST", body);

            if (body.save) {
                const { startDateTime, save, ...rest } = body;
                saved.farmer = rest;
            }

            flash("ok", "Labour request submitted successfully!");

            show("mine");

        } catch (error) {
            flash("err", error.message);
        }
    };
}

/* =====================================================
   FARMER - MY REQUESTS
===================================================== */

async function farmerRequests() {
    try {
        const list = await api("/labour/requests/mine");

        if (!list.length) {
            $("view").innerHTML =
                `<div class="card">No labour requests found.</div>`;
            return;
        }

        $("view").innerHTML = list.map(request => `
            <div class="card">

                <div class="row">
                    <strong>${esc(request.workType)}</strong>
                    <span class="badge ${request.status}">
                        ${esc(request.status)}
                    </span>
                </div>

                <div class="meta">
                    ${request.laboursNeeded} labourers ·
                    ₹${request.wageAmount} ${esc(request.wageType)} ·
                    ${when(request.startDateTime)}
                </div>

                <h3>Groups Applied (${request.applications.length})</h3>

                ${request.applications.map(application => `
                    <div class="app">

                        <strong>
                            ${esc(application.group.leaderName)}
                            · ${application.group.members} members
                        </strong>

                        <div class="meta">
                            ${esc(application.group.village || "")}
                            ${esc(application.group.experience || "")}
                            ${esc(application.group.skills || "")}
                        </div>

                        ${application.status === "accepted" ? `
                            <div>
                                📞 <a href="tel:${application.group.phone1}">
                                    ${application.group.phone1}
                                </a>
                                ·
                                <a href="tel:${application.group.phone2}">
                                    ${application.group.phone2}
                                </a>
                            </div>
                        ` : ""}

                        ${request.status === "open" &&
                        application.status === "requested" ? `
                            <button class="btn"
                                data-act="accept"
                                data-id="${application._id}">
                                Accept Group
                            </button>
                        ` : ""}

                    </div>
                `).join("") || "<p>No applications yet.</p>"}

                ${request.status === "filled" ? `
                    <button class="btn"
                        data-act="complete"
                        data-id="${request._id}">
                        Mark Completed
                    </button>
                ` : ""}

                ${["open", "filled"].includes(request.status) ? `
                    <button class="btn danger"
                        data-act="cancel"
                        data-id="${request._id}">
                        Cancel Request
                    </button>
                ` : ""}

            </div>
        `).join("");

    } catch (error) {
        flash("err", error.message);
    }
}

/* =====================================================
   LABOUR - GROUP DETAILS
===================================================== */

function groupForm() {
    const s = saved.group || {};

    let geo = {
        lat: s.lat,
        lng: s.lng
    };

    $("view").innerHTML = `
        <form class="card" id="groupForm">

            ${saved.group
                ? `<div class="note">Using your saved group details.</div>`
                : ""}

            <h2>Labour Group Details</h2>

            ${field("leaderName", "Group Leader Name", s.leaderName || user.name, "required", true)}

            ${field("members", "Number of Members", s.members, 'type="number" min="1" required')}

            ${field("phone1", "Mobile Number 1", s.phone1, 'required inputmode="numeric" maxlength="10"')}

            ${field("phone2", "Mobile Number 2", s.phone2, 'required inputmode="numeric" maxlength="10"')}

            <label for="village">Village</label>

            <div class="row">
                <input id="village" value="${esc(s.village || "")}">
                <button type="button" class="icon" id="gps">📍</button>
            </div>

            ${field("experience", "Work Experience", s.experience, "", true)}

            ${field("skills", "Work Skills", s.skills, "", true)}

            <button class="btn" type="submit">
                Save Group Details
            </button>

        </form>
    `;

    wireMic();

    $("gps").onclick = async () => {
        try {
            const location = await getLocation();

            geo = location;

            $("village").value =
                location.village || location.address;

        } catch (error) {
            flash("err", error.message);
        }
    };

    $("groupForm").onsubmit = async event => {
        event.preventDefault();

        const value = id => $(id).value.trim();

        if (!validPhones(value("phone1"), value("phone2"))) {
            return flash("err", "Enter two different valid 10-digit mobile numbers.");
        }

        const body = {
            leaderName: value("leaderName"),
            members: Number(value("members")),
            phone1: value("phone1"),
            phone2: value("phone2"),
            village: value("village"),
            lat: geo.lat,
            lng: geo.lng,
            experience: value("experience"),
            skills: value("skills")
        };

        body.save = confirm("Save these group details for future use?");

        try {
            const response = await api("/labour/group", "PUT", body);

            saved.group = response.saved ? response : null;

            flash("ok", "Group details saved successfully!");

        } catch (error) {
            flash("err", error.message);
        }
    };
}

/* =====================================================
   OPEN LABOUR REQUESTS
===================================================== */

async function openRequests() {
    try {
        const list = await api("/labour/requests");

        let apps = [];

        if (mode !== "public") {
            apps = await api("/labour/applications/mine");
        }

        const applied = new Set(
            apps.map(application => application.request._id)
        );

        $("view").innerHTML =
            (mode === "public"
                ? `<div class="note">You are viewing public labour requests.</div>`
                : "") +

            (list.length
                ? list.map(request => `
                    <div class="card">

                        <strong>${esc(request.workType)}</strong>

                        <div class="meta">
                            ${esc(request.village)} ·
                            ${request.laboursNeeded} labourers ·
                            ₹${request.wageAmount} ${esc(request.wageType)}
                        </div>

                        <div class="meta">
                            ${when(request.startDateTime)} ·
                            ${esc(request.duration || "")} ·
                            ${esc(request.farmArea || "")}
                        </div>

                        ${request.address
                            ? `<div class="meta">${esc(request.address)}</div>`
                            : ""}

                        ${request.notes
                            ? `<div>${esc(request.notes)}</div>`
                            : ""}

                        ${mode === "public"
                            ? ""
                            : applied.has(request._id)
                                ? `<span class="badge requested">Already Applied</span>`
                                : `<button class="btn"
                                    data-act="apply"
                                    data-id="${request._id}">
                                    Apply for Work
                                  </button>`
                        }

                    </div>
                `).join("")
                : `<div class="card">No open requests available.</div>`
            );

    } catch (error) {
        flash("err", error.message);
    }
}

/* =====================================================
   LABOUR - MY APPLICATIONS
===================================================== */

async function myApplications() {
    try {
        const applications = await api("/labour/applications/mine");

        if (!applications.length) {
            $("view").innerHTML =
                `<div class="card">You have not applied for any work yet.</div>`;
            return;
        }

        $("view").innerHTML = applications.map(application => {
            const request = application.request;

            return `
                <div class="card">

                    <div class="row">
                        <strong>${esc(request.workType)}</strong>

                        <span class="badge ${application.status}">
                            ${esc(application.status)}
                        </span>
                    </div>

                    <div class="meta">
                        ${esc(request.village)} ·
                        ₹${request.wageAmount} ${esc(request.wageType)} ·
                        ${when(request.startDateTime)}
                    </div>

                    ${application.status === "accepted" ? `
                        <div class="ok">

                            <strong>
                                Work starts at ${when(request.startDateTime)}
                            </strong>

                            <p>
                                Farmer: ${esc(request.farmerName)}
                            </p>

                            <p>
                                <a href="tel:${request.phone1}">
                                    ${request.phone1}
                                </a>
                                ·
                                <a href="tel:${request.phone2}">
                                    ${request.phone2}
                                </a>
                            </p>

                            ${request.address
                                ? `<p>${esc(request.address)}</p>`
                                : ""}

                            ${request.lat != null && request.lng != null ? `
                                <a href="https://www.google.com/maps?q=${request.lat},${request.lng}"
                                   target="_blank"
                                   rel="noopener">
                                    View Location on Map
                                </a>
                            ` : ""}

                        </div>
                    ` : ""}

                </div>
            `;
        }).join("");

    } catch (error) {
        flash("err", error.message);
    }
}

/* =====================================================
   BUTTON ACTIONS
===================================================== */

$("view").addEventListener("click", async event => {

    const button = event.target.closest("[data-act]");

    if (!button) return;

    const { act, id } = button.dataset;

    const endpoints = {
        apply: `/labour/requests/${id}/apply`,
        accept: `/labour/applications/${id}/accept`,
        complete: `/labour/requests/${id}/complete`,
        cancel: `/labour/requests/${id}/cancel`
    };

    if (!endpoints[act]) return;

    if (act === "cancel" &&
        !confirm("Are you sure you want to cancel this request?")) {
        return;
    }

    try {
        await api(endpoints[act], "POST");

        const messages = {
            apply: "Application submitted successfully!",
            accept: "Labour group accepted successfully!",
            complete: "Work marked as completed!",
            cancel: "Request cancelled successfully!"
        };

        flash("ok", messages[act]);

        if (act === "apply") {
            await openRequests();
        } else {
            await farmerRequests();
        }

    } catch (error) {
        flash("err", error.message);
    }
});

// Start the feature
boot();
