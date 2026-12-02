$(function () {

    /* =====================================================================
       CONFIG
       USE_SAMPLE_DATA = true  -> page works without the API (demo data)
       USE_SAMPLE_DATA = false -> calls your Web API at API_BASE
       ===================================================================== */
    const USE_SAMPLE_DATA = true;
    const API_BASE = "/api/FareChart";   // TODO: set to your Web API base URL

    /* ---------- Page state ---------- */
    let towns = [];           // [{ townName, pinCode }]
    let grid = [];            // rows; state: saved | new | edited
    let deletedIds = [];      // DB rows removed from the list (deleted on Save)
    let status = "Saved";     // Draft | Saved | Submitted
    let editIdx = -1;

    /* =====================================================================
       API helper — adds JWT, shows the layout loader
       ===================================================================== */
    function api(method, url, data) {
        if (USE_SAMPLE_DATA) return sampleApi(method, url, data);
        return $.ajax({
            url: API_BASE + url,
            type: method,
            contentType: "application/json",
            data: method === "GET" ? data : JSON.stringify(data),
            headers: { Authorization: "Bearer " + localStorage.getItem("userJWTTokenStorage") },
            beforeSend: showLoader
        }).always(hideLoader);
    }

    /* =====================================================================
       Hierarchy dropdowns (BM -> State -> ASM -> SO)
       Markup: Views/Shared/_HierarchyDropdowns.cshtml
       Logic : wwwroot/js/Shared/HierarchyDropdowns.js
       ===================================================================== */
    // Any level change: clear the page, then reload towns + fare chart
    // for the lowest level selected (BM, ASM or SO).
    HierarchyDropdowns.init({
        onBMChange: function () { clearAll(); scheduleLoad(); loadISR(); },
        onStateChange: function () { clearAll(); scheduleLoad(); loadISR(); },
        onASMChange: function () { clearAll(); scheduleLoad(); loadISR(); },
        onSOChange: function (soId, $opt) {
            clearAll();
            $("#lblHQ").text($opt.data("hq") || "–");
            scheduleLoad();
        }
    });

    /* =====================================================================
       ISR Fare Chart
       Tick "ISR Fare Chart" -> show the ISR dropdown for the selected ASM.
       GET FareChartMaster/get-active-isr-si-by-asm?asmId=&action=ISR
       Returns [{ ID, NAME }]
       ===================================================================== */
    const ISR_LIST_API = "FareChartMaster/get-active-isr-si-by-asm";
    let isrReq = 0;

    $("#ddlISR").select2({ placeholder: "Select ISR", allowClear: true, width: "100%" });

    function isISR() { return $("#chkISR").is(":checked"); }

    function setISROptions(list) {
        const $d = $("#ddlISR").empty().append('<option value=""></option>');
        $.each(list || [], function (_, x) {
            $d.append($("<option>").val(x.ID).text(x.NAME));
        });
        $d.val("").prop("disabled", !(list && list.length)).trigger("change.select2");
    }

    function loadISR() {
        const req = ++isrReq;
        setISROptions([]);
        if (!isISR()) return;
        const asm = HierarchyDropdowns.get().asm;
        if (!asm) return;                                   // ISR list needs an ASM

        secureApiCall(ISR_LIST_API + "?asmId=" + encodeURIComponent(asm) + "&action=ISR", "GET")
            .then(function (r) {
                if (req !== isrReq) return;                 // ASM changed meanwhile
                const list = (Array.isArray(r) ? r : (r && r.data) || [])
                    .slice().sort((a, b) => String(a.NAME).localeCompare(String(b.NAME)));
                setISROptions(list);
                if (!list.length) iziToast.info({ title: "", message: "No active ISR for this ASM", position: "topRight" });
            })
            .catch(function () { if (req === isrReq) setISROptions([]); });
    }

    $("#chkISR").on("change", function () {
        $("#isrCol").toggleClass("d-none", !this.checked);
        if (this.checked && !HierarchyDropdowns.get().asm)
            iziToast.warning({ title: "", message: "Select an ASM to load ISRs", position: "topRight" });
        loadISR();
        clearAll();                                         // ticked -> empty table until an ISR is picked
        if (!this.checked) loadFareChart();                 // unticked -> back to the ASM / SO chart
    });

    // ISR picked (or cleared) -> reload the fare chart for it
    $("#ddlISR").on("change", function () { clearAll(); loadFareChart(); });

    function selectedISR() { return isISR() ? ($("#ddlISR").val() || null) : null; }

    let loadTimer = null;
    // The cascade fires several change events in a row; load once after they settle.
    function scheduleLoad() {
        clearTimeout(loadTimer);
        loadTimer = setTimeout(function () { loadTowns(); loadFareChart(); }, 50);
    }

    // Only the lowest level selected is sent; the others are left out (null):
    //   SO selected  -> soId=…     ASM selected -> asmId=…     BM only -> bmId=…
    function hierarchyQuery() {
        const h = HierarchyDropdowns.get();
        const isr = selectedISR();
        if (isr) return "isrId=" + encodeURIComponent(isr);   // ISR Fare Chart: ISR is the lowest level
        if (h.so) return "soId=" + encodeURIComponent(h.so);
        if (h.asm) return "asmId=" + encodeURIComponent(h.asm);
        if (h.bm) return "bmId=" + encodeURIComponent(h.bm);
        return "";
    }

    /* =====================================================================
       From / To / Night Halt town list
       GET FareChartMaster/get-rds-town-list?bmId=[&asmId= | &soId=]
       Returns RDS rows -> one entry per town: { townName, pinCode }
       ===================================================================== */
    const TOWN_LIST_API = "FareChartMaster/get-rds-town-list";
    let townReq = 0;

    /* ---------- From / To / Night Halt: selection only (Select2, searchable) ---------- */
    $(".fc-town").each(function () {
        $(this).select2({ width: "100%", placeholder: $(this).data("placeholder") || "Select town" });
    });

    // Fill all three town dropdowns; keep what is already selected.
    function setTowns(list) {
        towns = list;
        $(".fc-town").each(function () {
            const cur = $(this).val();
            const $s = $(this).empty().append('<option value=""></option>');
            // Same town can come with different PINs -> one option each.
            // Value = "Town|PIN" (unique, so Select2 keeps the exact one); data-town / data-pin hold the parts.
            $.each(towns, (_, t) => $s.append(
                $("<option>").val(t.townName + "|" + t.pinCode)
                    .attr({ "data-town": t.townName, "data-pin": t.pinCode })
                    .text(t.townName + (t.pinCode ? " (" + t.pinCode + ")" : ""))));
            setTown(this, cur);
        });
        console.info("[FareChart] town dropdowns filled:", list.length, "towns");
        // A problem in the summary panel must not undo the dropdowns
        try { refresh(); } catch (e) { console.error("[FareChart] refresh after town load failed", e); }
    }

    // Select a town. Accepts an option value ("Town|PIN", exact PIN) or a plain town name
    // (case-insensitive, first PIN). A saved town not in the list is added so an edited row
    // still shows it. Does not fire "change".
    function setTown(sel, name) {
        const $s = $(sel), v = String(name || "").trim();
        if (!v) { $s.val("").trigger("change.select2"); return; }
        const lv = v.toLowerCase();
        let $o = $s.find("option").filter(function () { return this.value.toLowerCase() === lv; }).first();
        if (!$o.length) $o = $s.find("option").filter(function () { return String($(this).attr("data-town") || "").toLowerCase() === lv; }).first();
        if (!$o.length) $o = $("<option>").val(v).attr("data-town", v).text(v).appendTo($s);
        $s.val($o.val()).trigger("change.select2");
    }
    // Selected town name (without PIN) / selected PIN
    function townVal(sel) {
        const $o = $(sel).find("option:selected");
        return String(($o.length && $o.attr("data-town")) || $(sel).val() || "").trim();
    }
    function townPin(sel) { return String($(sel).find("option:selected").attr("data-pin") || "").trim(); }

    // Read a field ignoring case / underscores (RDS_TOWN, rds_town, rdsTown, RdsTown ...)
    function pick(obj, name) {
        if (obj[name] != null) return obj[name];
        const want = name.replace(/_/g, "").toLowerCase();
        for (const k in obj) if (k.replace(/_/g, "").toLowerCase() === want) return obj[k];
        return null;
    }

    // One town list per BM: a single call with bmId only. It is loaded when the BM changes;
    // picking a State / ASM / SO / ISR keeps the same list (no extra calls).
    let townsBm = null;
    function loadTowns() {
        const bm = HierarchyDropdowns.get().bm || null;
        if (bm === townsBm) return;                    // already loaded (or loading) for this BM
        townsBm = bm;
        const req = ++townReq;
        if (!bm) { setTowns([]); return; }
        fetchTowns(TOWN_LIST_API + "?bmId=" + encodeURIComponent(bm), req, null);
    }

    // Load + bind one town list. If an ASM / SO scoped list comes back empty,
    // fall back to the BM's full list so the dropdowns are never left empty.
    function fetchTowns(url, req, fallbackUrl) {
        secureApiCall(url, "GET")
            .then(function (r) {
                if (typeof r === "string") { try { r = JSON.parse(r); } catch (e) { /* leave as is */ } }
                const rows = Array.isArray(r) ? r
                    : (r && (r.data || r.Data || r.result || r.Result || r.items)) || [];
                console.info("[FareChart] town list", url, "->", Array.isArray(rows) ? rows.length : rows, "rows",
                    req !== townReq ? "(ignored: newer request sent)" : "");
                if (req !== townReq) return;               // a newer request was sent

                const byTown = {};
                (Array.isArray(rows) ? rows : []).forEach(function (x) {
                    if (!x) return;
                    const name = String(pick(x, "RDS_TOWN") || "").trim();
                    if (!name) return;
                    const pin = String(pick(x, "PIN") || "").trim();
                    const key = name.toLowerCase();                 // one entry per town: first row (first PIN) wins
                    if (!byTown[key]) byTown[key] = { townName: name, pinCode: pin };
                });
                

                const list = Object.values(byTown).sort((a, b) => a.townName.localeCompare(b.townName));
                if (rows.length && !list.length)
                    console.warn("[FareChart] town rows have no RDS_TOWN value. First row:", rows[0]);
                if (!list.length && fallbackUrl) {
                    console.info("[FareChart] no towns for", url, "- using BM list", fallbackUrl);
                    fetchTowns(fallbackUrl, req, null);
                    return;
                }
                try {
                    setTowns(list);
                } catch (e) {
                    console.error("[FareChart] binding towns failed", e);   // keep whatever was bound
                }
                if (!list.length) iziToast.info({ title: "", message: "No towns found for this selection", position: "topRight" });
            }, function (e) {                                   // API call failed (not a binding error)
                console.error("[FareChart] town list failed", url, e);
                if (req !== townReq) return;
                townsBm = null;                                         // allow a retry on the next selection
                if (fallbackUrl) fetchTowns(fallbackUrl, req, null);   // scoped call failed -> BM list
                else setTowns([]);
            });
    }

    /* =====================================================================
       Saved fare chart for the selected BM / ASM / SO
       GET FareChartMaster/get-fare-chart?userId=&groupCode=&bmId= | asmId= | soId=
       Returns { flags: {...}, fareChart: [...] }
       ===================================================================== */
    const FARE_CHART_API = "FareChartMaster/get-fare-chart";
    let fareFlags = {};        // flags from the API (fc_id, head_qtr, bm_approve, bike_* ...)
    let fareReq = 0;

    function toRow(x) {
        return {
            id: x.id || x.fc_dtl_id || 0,     // API sends no per-row id yet (fc_id is the chart id)
            fcId: x.fc_id,
            state: "saved",
            fromTown: x.from_town || "",
            toTown: x.dest_town || "",
            nightHaltTown: x.night_halt || "",
            distanceKm: +x.dist_km || 0,
            timeHr: +x.time_hr || 0,
            timeMin: +x.time_min || 0,
            taxiFare: +x.f_taxi || 0,
            trainFare: +x.f_train || 0,
            autoFare: +x.f_auto || 0,
            busFare: +x.f_bus || 0,
            airFare: +x.f_air || 0,
            othersFare: +x.f_oth || 0,
            isOS: /^(Y|O|OS)$/i.test(String(x.hq_os || "").trim())
        };
    }

    function loadFareChart() {
        const q = hierarchyQuery();
        const req = ++fareReq;
        if (!q) return;

        const url = FARE_CHART_API
            + "?userId=" + encodeURIComponent(localStorage.getItem("USP_USER_IDN") || "")
            + "&groupCode=" + encodeURIComponent(localStorage.getItem("USP_GROUP_CODE") || "")
            + "&" + q;

        secureApiCall(url, "GET")
            .then(function (r) {
                if (req !== fareReq) return;            // selection changed meanwhile
                fareFlags = (r && r.flags) || {};
                grid = ((r && r.fareChart) || []).map(toRow);
                deletedIds = [];
                status = isTrue(fareFlags.IS_Submited) ? "Submitted" : "Saved";
                $("#lblHQ").text(fareFlags.head_qtr || fareFlags.Head_Qtr || $("#lblHQ").text() || "–");
                clearForm();
                renderGrid();
            })
            .catch(function () {
                if (req !== fareReq) return;
                fareFlags = {};
                grid = []; deletedIds = [];
                clearForm();
                renderGrid();
            });
    }

    function clearAll() {
        grid = []; deletedIds = []; status = "Saved";
        fareFlags = {}; fareReq++;             // drop any fare chart still loading
        $("#lblHQ").text("–");
        clearForm(); renderGrid();
    }

    /* =====================================================================
       Entry form
       ===================================================================== */
    // Bike Allowance checkbox is read-only: it just shows flags.Bike_Approve (1 = checked, 0 = unchecked).
    // It only changes through the Approve Bike Allowance toggle button.
    $("#chkBike").prop("disabled", true);

    /* ---------- Bike allowance approve / revoke (toggle) ----------
       POST FareChartMaster/fare-chart-bike-approve  { fcId, bmId, asmId, soId, bikeApprove }
       Currently approved (1) -> sends false (revoke); not approved (0) -> sends true (approve). */
    const BIKE_APPROVE_API = "FareChartMaster/fare-chart-bike-approve";

    // Current bike approval from the get-fare-chart flags (name not confirmed yet, so accept the likely ones)
    function bikeApproved() {
        const f = fareFlags;
        return isTrue(f.Bike_Approve != null ? f.Bike_Approve
            : f.bike_approve != null ? f.bike_approve
            : f.bikeApprove != null ? f.bikeApprove
            : f.bike_allow_approve != null ? f.bike_allow_approve
            : f.IS_Bike_Approve);
    }

    // BM / ASM / SO users don't see the bike approve button
    const NO_BIKE_APPROVE_GROUPS = ["BM", "ASM", "SO"];
    function canBikeApprove() {
        const g = String(localStorage.getItem("USP_GROUP_CODE") || "").trim().toUpperCase();
        return NO_BIKE_APPROVE_GROUPS.indexOf(g) === -1;
    }

    function renderBikeBtn() {
        const on = bikeApproved();
        $("#btnApproveBike")
            .toggleClass("d-none", !canBikeApprove())
            .toggleClass("btn-outline", !on).toggleClass("btn-success", on)
            .html('<i class="fas fa-motorcycle"></i> ' + (on ? "Bike Allowance Approved (click to revoke)" : "Approve Bike Allowance"));
    }

    $("#btnApproveBike").on("click", function () {
        if (!selectedLevel()) { iziToast.warning({ title: "", message: "Select BM / ASM / SO first", position: "topRight" }); return; }
        if (!requireFcId()) return;
        const next = !bikeApproved();                 // 1 -> 0, 0 -> 1
        const body = $.extend(levelPayload(), { bikeApprove: next });

        Swal.fire({
            title: next ? "Approve bike allowance?" : "Revoke bike allowance approval?",
            icon: "question", showCancelButton: true,
            confirmButtonText: next ? "Approve" : "Revoke"
        }).then(function (res) {
            if (!res.isConfirmed) return;
            secureApiCall(BIKE_APPROVE_API, "POST", JSON.stringify(body))
                .then(function () {
                    fareFlags.Bike_Approve = next ? 1 : 0;
                    renderBikeBtn();
                    iziToast.success({ title: "Done", message: next ? "Bike allowance approved" : "Bike allowance approval revoked", position: "topRight" });
                    loadFareChart();
                })
                .catch(function (x) {
                    iziToast.error({ title: "Error", message: apiErr(x, "Could not update bike allowance"), position: "topRight" });
                });
        });
    });

    $(".fc-town").on("change", function () {
        $(this).removeClass("is-invalid").siblings(".invalid-feedback").hide();
        if (this.id === "txtTo") syncHaltWithTo(townVal(this));   // Outstation is not auto-ticked; user ticks it
        refresh();
    });

    // Night Halt can always be changed. It follows the To town only while the user
    // hasn't picked a different town (empty, or still equal to the previous To).
    let lastTo = "";
    function syncHaltWithTo(to) {
        const halt = townVal("#txtHalt");
        if (!halt || halt.toLowerCase() === lastTo.trim().toLowerCase()) setTown("#txtHalt", $("#txtTo").val() || to);   // same PIN as To
        lastTo = to;
    }

    $("#btnSwap").on("click", function () {
        const f = $("#txtFrom").val();                      // option values keep the PIN
        setTown("#txtFrom", $("#txtTo").val());
        setTown("#txtTo", f);
        $("#txtTo").trigger("change");
    });

    $(".fc-num").on("input", function () { this.value = this.value.replace(/[^0-9]/g, ""); refresh(); });
    $(".fc-fare").on("input", function () { this.value = this.value.replace(/[^0-9.]/g, ""); refresh(); });

    // Enter moves to next field
    $("#frmFare").on("keydown", "input", function (e) {
        if (e.key !== "Enter") return;
        e.preventDefault();
        const $all = $("#frmFare input:visible:not([readonly]):not(:disabled):not([type=checkbox])");
        $all.eq($all.index(this) + 1).focus();
    });

    /* =====================================================================
       Auto distance (Google Distance Matrix via FareChartController.GetDistance)
       Km = From -> To  +  (To -> Night Halt, only when Night Halt is not the To town)
       Each leg of 0 Km counts as 1 Km.
       Runs whenever From / To / Night Halt changes.
       ===================================================================== */
    let distTimer = null, distReq = 0;

    $(".fc-town").on("change", scheduleDistance);

    function scheduleDistance() {
        clearTimeout(distTimer);
        distTimer = setTimeout(calcDistance, 400);
    }

    function calcDistance() {
        const from = townVal("#txtFrom"), to = townVal("#txtTo");
        const halt = townVal("#txtHalt");
        const req = ++distReq;
        if (!from || !to || isLocked()) return;

        // Add state + India so towns with common names resolve to the right place.
        const state = $("#ddlState option:selected").text().trim();
        // PIN is added too, so same-name towns with different PINs get their own distance.
        const place = (t, pin) => t ? [t, pin, state, "India"].filter(Boolean).join(", ") : "";

        $("#warnKm").text("Calculating distance…");
        $.ajax({
            url: $("#txtKm").data("url"),
            type: "GET",
            data: { from: place(from, townPin("#txtFrom")), to: place(to, townPin("#txtTo")), halt: place(halt, townPin("#txtHalt")) }
        })
            .done(function (r) {
                if (req !== distReq) return;               // towns changed again meanwhile
                if (r && r.km) {
                    $("#txtKm").val(r.km);
                    $("#warnKm").text("");
                    refresh();
                } else distanceFailed();
            })
            .fail(function () { if (req === distReq) distanceFailed(); });
    }

    function distanceFailed() {
        $("#warnKm").text("");
        iziToast.error({ title: "", message: "Couldn't get distance — please type it", position: "topRight" });
    }

    // Save Route -> list only (not database)
    $("#frmFare").on("submit", function (e) {
        e.preventDefault();
        if (isLocked()) return;
        if (!selectedLevel()) { iziToast.warning({ title: "", message: "Select BM / ASM / SO first", position: "topRight" }); return; }
        if (!validate()) return;

        const old = editIdx > -1 ? grid[editIdx] : null;
        const r = {
            id: old ? old.id : 0,
            state: !old || old.state === "new" ? "new" : "edited",
            fromTown: townVal("#txtFrom"),
            toTown: townVal("#txtTo"),
            nightHaltTown: townVal("#txtHalt"),
            distanceKm: num("#txtKm"),
            timeHr: num("#txtHr"), timeMin: num("#txtMin"),
            taxiFare: num("#fTaxi"), trainFare: num("#fTrain"), autoFare: num("#fAuto"),
            busFare: num("#fBus"), airFare: num("#fAir"), othersFare: num("#fOthers"),
            isOS: $("#chkOS").is(":checked")
        };

        if (old) { grid[editIdx] = r; iziToast.info({ title: "", message: "Route updated in list — click Save to store it", position: "topRight" }); }
        else { grid.unshift(r); iziToast.info({ title: "", message: "Route added to list — click Save to store it", position: "topRight" }); }

        clearForm(); renderGrid();
    });

    $("#btnClear").on("click", clearForm);
    /* ---------- Print: fare chart sheet (same layout as SST 1.0 Crystal report) ----------
       Prints every row matching the search (all pages), with a Total Expense row.
       Opens in a new window; use "Save as PDF" in the print dialog for a PDF.            */
    $("#btnPrint").on("click", function () {
        const rows = filteredRows();
        if (!rows.length) { iziToast.warning({ title: "", message: "No routes to print", position: "topRight" }); return; }

        const lvl = selectedLevel();                       // SO | ASM | BM
        const ddl = lvl === "SO" ? "#ddlSO" : lvl === "ASM" ? "#ddlASM" : "#ddlBM";
        const name = $(ddl + " option:selected").text().trim() || "–";
        const hq = fareFlags.head_qtr || fareFlags.Head_Qtr || $("#lblHQ").text().trim() || "–";
        const area = fareFlags.zone_name || fareFlags.Zone_Name || $("#ddlState option:selected").text().trim() || "–";
        const n = v => (+v || 0).toLocaleString("en-IN");

        const tot = { km: 0, taxi: 0, train: 0, air: 0, auto: 0, bus: 0, oth: 0, all: 0 };
        const body = rows.map(({ r }, k) => {
            tot.km += +r.distanceKm || 0;
            tot.taxi += +r.taxiFare || 0; tot.train += +r.trainFare || 0; tot.air += +r.airFare || 0;
            tot.auto += +r.autoFare || 0; tot.bus += +r.busFare || 0; tot.oth += +r.othersFare || 0;
            tot.all += rowTotal(r);
            return "<tr>" +
                '<td class="c">' + (k + 1) + "</td>" +
                "<td>" + esc(r.fromTown) + "</td>" +
                "<td>" + esc(r.toTown) + (r.isOS ? ' <span class="os">(OS)</span>' : "") + "</td>" +
                "<td>" + esc(r.nightHaltTown) + "</td>" +
                '<td class="c">' + n(r.distanceKm) + "</td>" +
                '<td class="c">' + (r.timeHr || 0) + " / " + (r.timeMin || 0) + "</td>" +
                '<td class="c">' + n(r.taxiFare) + "</td>" +
                '<td class="c">' + n(r.trainFare) + "</td>" +
                '<td class="c">' + n(r.airFare) + "</td>" +
                '<td class="c">' + n(r.autoFare) + "</td>" +
                '<td class="c">' + n(r.busFare) + "</td>" +
                '<td class="c">' + n(r.othersFare) + "</td>" +
                '<td class="c"><b>' + n(rowTotal(r)) + "</b></td></tr>";
        }).join("");

        const d = new Date(), pad = x => String(x).padStart(2, "0");
        const printed = pad(d.getDate()) + "-" + pad(d.getMonth() + 1) + "-" + d.getFullYear();

        const html = '<!doctype html><html><head><meta charset="utf-8"><title>Fare_Chart</title><style>' +
            "@page{size:A4 landscape;margin:12mm}" +
            "*{box-sizing:border-box}body{font-family:Calibri,Arial,sans-serif;font-size:11px;color:#000;margin:0}" +
            "h1{text-align:center;font-size:14px;margin:0}h2{text-align:center;font-size:13px;margin:2px 0 14px;font-family:'Times New Roman',serif}" +
            ".hd{display:flex;justify-content:space-between;margin-bottom:8px}.hd b{display:inline-block;width:80px}" +
            "table{width:100%;border-collapse:collapse}th,td{border:1px solid #000;padding:3px 5px}" +
            "th{font-weight:700;text-align:center}td.c{text-align:center}.os{font-size:9px}" +
            "tfoot td{font-weight:700;background:#f2f2f2}tr{page-break-inside:avoid}thead{display:table-header-group}" +
            ".sig{display:flex;justify-content:space-between;margin-top:40px}.sig div{width:240px;text-align:center}" +
            ".sig .nm{font-size:12px;text-align:left;min-height:16px}.sig .ln{border-top:1px solid #000;padding-top:4px}" +
            "ol{padding-left:18px;margin-top:22px;line-height:1.5}.pd{text-align:right;font-size:9px;color:#555;margin-top:10px}" +
            "</style></head><body>" +
            "<h1>BISK FARM</h1><h2>FARE CHART</h2>" +
            '<div class="hd"><div><div><b>' + lvl + " Name :</b> " + esc(name) + "</div>" +
            "<div><b>HQ Town :</b> " + esc(hq) + "</div></div>" +
            "<div><b>Area :</b> " + esc(area) + "</div></div>" +
            "<table><thead><tr><th>Sl No</th><th>From</th><th>To</th><th>Night Halt</th><th>Dist.<br>in KM</th><th>Time<br>(Hr/Min)</th>" +
            "<th>S/Taxi<br>Fare</th><th>Train<br>Fare</th><th>Air<br>Fare</th><th>Auto<br>Fare</th><th>Bus<br>Fare</th><th>Others<br>Fare</th><th>Total<br>Fare</th></tr></thead>" +
            "<tbody>" + body + "</tbody>" +
            '<tfoot><tr><td colspan="4" style="text-align:right">Total Expense (' + rows.length + " routes)</td>" +
            '<td class="c">' + n(tot.km) + "</td><td></td>" +
            '<td class="c">' + n(tot.taxi) + '</td><td class="c">' + n(tot.train) + '</td><td class="c">' + n(tot.air) + "</td>" +
            '<td class="c">' + n(tot.auto) + '</td><td class="c">' + n(tot.bus) + '</td><td class="c">' + n(tot.oth) + "</td>" +
            '<td class="c">₹' + n(tot.all) + "</td></tr></tfoot></table>" +
            '<div class="sig"><div><div class="nm">' + esc(name) + '</div><div class="ln">Signature by Sales Personnel</div></div>' +
            '<div><div class="nm"></div><div class="ln">Signature by Approver</div></div></div>' +
            "<ol>" +
            "<li>Fare Should be charged for travelling to single town in single day.</li>" +
            "<li>Fare Should be charged for travelling between two towns only.</li>" +
            "<li>ASM's should spend 9 days in HQ town including adjacent markets (excluding MRM,MMRM and meeting days.)<br>(Any exception to above rule needs to be approved by BM/ VP-Sales.)</li>" +
            "<li>For all outstation towns, list must be approved by immediate Manager and night halt town needs to be mentioned. Over and above this, all outstation markets that are less than 100 KM distance from HQ or time taken to travel is less than 2 Hrs, will require a 2nd confirmation from Branch Controler.</li>" +
            "<li>All hotel bills of ASM/SASM, henceforth are to be attested by immediate Manager. Hotel bills without Tel. No, proper address, hotel registration number will not be treated as a valid document.</li>" +
            "</ol>" +
            '<div class="pd">Printed on ' + printed + "</div>" +
            "<script>window.onload=function(){window.focus();window.print();};<\/script>" +
            "</body></html>";

        const w = window.open("", "_blank", "width=1100,height=750");
        if (!w) { iziToast.error({ title: "", message: "Allow pop-ups to print the fare chart", position: "topRight" }); return; }
        w.document.open(); w.document.write(html); w.document.close();
    });
    $("#txtSearch").on("input", function () { page = 1; renderGrid(); });

    /* ---------- Grid actions ---------- */
    $("#gridBody").on("click", ".fc-edit", function () {
        editIdx = +$(this).data("i");
        const r = grid[editIdx];
        setTown("#txtFrom", r.fromTown); setTown("#txtTo", r.toTown);
        setTown("#txtHalt", r.nightHaltTown); lastTo = r.toTown;
        $("#chkOS").prop("checked", !!r.isOS);
        $("#txtKm").val(r.distanceKm); $("#txtHr").val(r.timeHr); $("#txtMin").val(r.timeMin);
        $("#fTaxi").val(r.taxiFare || ""); $("#fTrain").val(r.trainFare || ""); $("#fAuto").val(r.autoFare || "");
        $("#fBus").val(r.busFare || ""); $("#fAir").val(r.airFare || ""); $("#fOthers").val(r.othersFare || "");
        $("#lblEditing").removeClass("d-none"); $("#btnSaveRoute span").text("Update Route");
        refresh(); renderGrid();
        $("html, body").animate({ scrollTop: $("#frmFare").offset().top - 90 }, 300);
    });

    $("#gridBody").on("click", ".fc-del", function () {
        const i = +$(this).data("i"), r = grid[i];
        Swal.fire({
            title: "Delete route?",
            text: r.fromTown + " → " + r.toTown,
            icon: "warning", showCancelButton: true, confirmButtonText: "Delete"
        }).then(function (res) {
            if (!res.isConfirmed) return;
            // A route already in the database (saved / edited) counts as an unsaved change,
            // so Save is enabled. API rows have no row id, so track the route itself.
            const inDb = r.state !== "new";
            if (inDb) deletedIds.push(r.id || (r.fromTown + "|" + r.toTown + "|" + r.nightHaltTown));
            grid.splice(i, 1);
            if (editIdx === i) clearForm(); else if (editIdx > i) editIdx--;
            renderGrid();
            iziToast.info({ title: "", message: inDb ? "Removed from list — click Save to delete from database" : "Route removed", position: "topRight" });
        });
    });

    /* =====================================================================
       Save / Submit / Unlock
       ===================================================================== */
    $("#btnSave").on("click", function () {
        saveFareChart("SAVE");
    });

    $("#btnSubmit").on("click", function () {
        if (editIdx > -1) { iziToast.warning({ title: "", message: "Finish or clear the route you are editing first", position: "topRight" }); return; }
        Swal.fire({
            title: "Submit fare chart?",
            text: "All routes will be saved and the chart will be locked for approval.",
            icon: "question", showCancelButton: true, confirmButtonText: "Yes, submit"
        }).then(function (res) {
            if (res.isConfirmed) saveFareChart("SUBMIT");
        });
    });

    /* =====================================================================
       Save / Submit — one API for both, the whole tblFareChart is sent.
       action = "SAVE"   -> store routes, chart stays editable
       action = "SUBMIT" -> store routes and lock the chart for approval
       ===================================================================== */
    const SAVE_FARE_CHART_API = "FareChartMaster/save-fare-chart";   // TODO: confirm URL with the API team

    function buildSavePayload(action) {
        // Fare chart owner = lowest level selected (ISR, else SO, else ASM, else BM); the other ids are null.
        const lvl = levelPayload();
        return {
            action: action,                                           // "SAVE" | "SUBMIT"
            userId: +localStorage.getItem("USP_USER_IDN") || 0,
            groupCode: localStorage.getItem("USP_GROUP_CODE") || "",
            bmId: lvl.bmId,
            asmId: lvl.asmId,
            soId: lvl.soId,
            isrId: lvl.isrId,                                         // set when ISR Fare Chart + an ISR is picked
            fcId: lvl.fcId,                                           // 0 = new chart
            bikeAllowApply: $("#chkBike").is(":checked") ? 1 : 0,
            // Same field names as get-fare-chart returns
            fareChart: grid.map(r => ({
                fc_id: currentFcId(),
                from_town: r.fromTown,
                dest_town: r.toTown,
                dist_km: r.distanceKm,
                f_taxi: r.taxiFare,
                f_train: r.trainFare,
                f_auto: r.autoFare,
                f_bus: r.busFare,
                f_air: r.airFare,
                f_oth: r.othersFare,
                f_tot: rowTotal(r),
                hq_os: r.isOS ? "Y" : "N",
                night_halt: r.nightHaltTown,
                time_hr: r.timeHr,
                time_min: r.timeMin
            }))
        };
    }

    function saveFareChart(action) {
        const isSubmit = action === "SUBMIT";
        if (!selectedLevel()) { iziToast.warning({ title: "", message: "Select BM / ASM / SO first", position: "topRight" }); return; }
        // Save may send an empty list (all routes removed); Submit needs at least one route.
        if (isSubmit && !grid.length) { iziToast.warning({ title: "", message: "Add at least one route", position: "topRight" }); return; }

        const $btns = $("#btnSave, #btnSubmit").prop("disabled", true);
        secureApiCall(SAVE_FARE_CHART_API, "POST", JSON.stringify(buildSavePayload(action)))
            .then(function (res) {
                if (res && (res.success === false || res.isSuccess === false)) {
                    iziToast.error({ title: "Error", message: res.message || res.errorMsg || (isSubmit ? "Submit failed" : "Save failed"), position: "topRight" });
                    return;
                }
                iziToast.success({
                    title: isSubmit ? "Submitted" : "Saved",
                    message: isSubmit ? "Fare chart submitted and locked" : "Fare chart saved in database",
                    position: "topRight"
                });
                deletedIds = [];
                $.each(grid, (_, r) => r.state = "saved");
                status = isSubmit ? "Submitted" : "Saved";
                clearForm(); renderGrid();
                loadFareChart();          // reload to get fresh flags (fc_id, IS_Submited ...)
            })
            .catch(function () {
                iziToast.error({ title: "Error", message: (isSubmit ? "Submit" : "Save") + " failed — try again", position: "topRight" });
            })
            .then(function () { $btns.prop("disabled", false); updateStatus(); });
    }

    $("#btnUnlock").on("click", function () {
        if (!canUnlock() || !requireFcId()) return;
        Swal.fire({
            title: "Unlock fare chart?",
            text: "You can edit again, but must Submit again after changes.",
            icon: "warning", showCancelButton: true, confirmButtonText: "Yes, unlock"
        }).then(function (res) {
            if (!res.isConfirmed) return;
            const $b = $("#btnUnlock").prop("disabled", true);
            // Same body as fare-chart-approve: only the lowest selected level, others null.
            secureApiCall(UNLOCK_API, "POST", JSON.stringify(levelPayload()))
                .then(function (r) {
                    if (r && (r.success === false || r.isSuccess === false)) {
                        iziToast.error({ title: "Error", message: r.message || r.errorMsg || "Unlock failed", position: "topRight" });
                        return;
                    }
                    iziToast.success({ title: "Unlocked", message: "You can edit now", position: "topRight" });
                    status = "Saved";
                    fareFlags.IS_Submited = 0;
                    renderGrid();
                    loadFareChart();      // refresh flags from the server
                })
                .catch(x => iziToast.error({ title: "Error", message: apiErr(x, "Unlock failed — try again"), position: "topRight" }))
                .then(() => { $b.prop("disabled", false); updateStatus(); });
        });
    });

    const UNLOCK_API = "FareChartMaster/fare-chart-unlock";

    // { fcId, bmId, asmId, soId } — only the lowest selected level is filled, the others are null.
    // Used by fare-chart-approve and fare-chart-unlock.
    // Fare chart id from the get-fare-chart flags (accept fc_id / FC_ID / fcId)
    function currentFcId() {
        const f = fareFlags;
        return +(f.fc_id || f.FC_ID || f.Fc_Id || f.fcId || 0) || 0;
    }

    // Approve / Unlock / Bike approve need a saved chart (API rejects fcId 0)
    function requireFcId() {
        if (currentFcId() > 0) return true;
        iziToast.warning({ title: "", message: "No saved fare chart for this selection — Save it first", position: "topRight" });
        return false;
    }

    // API error message from a rejected secureApiCall (xhr), or a fallback
    function apiErr(xhr, fallback) {
        const j = xhr && xhr.responseJSON;
        return (j && (j.message || j.title || j.errorMsg)) || fallback;
    }

    function levelPayload() {
        const h = HierarchyDropdowns.get(), isr = selectedISR();
        const lvl = isr ? "ISR" : selectedLevel();          // ISR Fare Chart: ISR is the lowest level
        return {
            fcId: currentFcId(),
            bmId: lvl === "BM" ? +h.bm : null,
            asmId: lvl === "ASM" ? +h.asm : null,
            soId: lvl === "SO" ? +h.so : null,
            isrId: lvl === "ISR" ? +isr : null
        };
    }

    $(window).on("beforeunload", function () { if (dirtyCount()) return "You have unsaved changes."; });

    /* =====================================================================
       Helpers
       ===================================================================== */
    function num(sel) { return parseFloat($(sel).val()) || 0; }
    function isLocked() { return status === "Submitted"; }
    function totalFare() { let t = 0; $(".fc-fare").each(function () { t += parseFloat(this.value) || 0; }); return t; }
    // PIN of the option picked in a town dropdown
    function pinOf(sel) { const p = townPin(sel); return p ? "PIN " + p : ""; }
    function dirtyCount() { return grid.filter(r => r.state !== "saved").length + deletedIds.length; }
    function rowTotal(r) { return r.taxiFare + r.trainFare + r.autoFare + r.busFare + r.airFare + r.othersFare; }
    function esc(s) { return $("<div>").text(s == null ? "" : s).html(); }

    function refresh() {
        const from = townVal("#txtFrom"), to = townVal("#txtTo");
        const km = num("#txtKm"), mins = num("#txtHr") * 60 + num("#txtMin");
        const speed = km && mins ? km / (mins / 60) : 0;

        $("#pinFrom").text(pinOf("#txtFrom")); $("#pinTo").text(pinOf("#txtTo")); $("#pinHalt").text(pinOf("#txtHalt"));
        $("#lblTotal").text(totalFare().toLocaleString("en-IN"));
        $("#lblRoute").text(from && to ? from + " → " + to + (km ? " · " + km + " km" : "") : "Pick a route");
        $("#lblSpeed").text(speed ? Math.round(speed) + " km/h" : "–");


        $("#warnKm").text(from && to && from.toLowerCase() !== to.toLowerCase() && km > 0 && km < 5 ? "Distance looks too small for two towns" : "");
        $("#warnTime").text(speed && speed < 5 ? "Time looks too long for this distance" :
            speed > 100 ? "Time looks too short for this distance" : "");

        tick("route", from && to); tick("halt", townVal("#txtHalt"));
        tick("km", km > 0); tick("time", mins > 0); tick("fare", totalFare() > 0);
    }
    function tick(k, ok) {
        $('#fcChecklist li[data-k="' + k + '"]').toggleClass("ok", !!ok)
            .find("i").attr("class", ok ? "fas fa-check-circle" : "far fa-circle");
    }

    function validate() {
        let ok = true, msgs = [];
        $.each(["#txtFrom", "#txtTo", "#txtHalt"], function (_, s) {
            const bad = !townVal(s);
            $(s).toggleClass("is-invalid", bad).siblings(".invalid-feedback").toggle(bad);
            if (bad) ok = false;
        });
        if (num("#txtKm") <= 0) { msgs.push("Enter distance"); ok = false; }
        if (num("#txtHr") > 23 || num("#txtMin") > 59) { msgs.push("Time must be up to 23 Hr 59 Min"); ok = false; }
        else if (num("#txtHr") * 60 + num("#txtMin") <= 0) { msgs.push("Enter travel time"); ok = false; }
        if (totalFare() <= 0) { msgs.push("Enter at least one fare"); ok = false; }

        const from = townVal("#txtFrom").toLowerCase(), to = townVal("#txtTo").toLowerCase();
        if (grid.some((r, i) => i !== editIdx && r.fromTown.toLowerCase() === from && r.toTown.toLowerCase() === to)) {
            msgs.push("This route already exists (fare is one way only)"); ok = false;
        }
        if (!ok) iziToast.error({ title: "Check", message: msgs.length ? msgs.join("<br>") : "Fill the highlighted fields", position: "topRight" });
        return ok;
    }

    function clearForm() {
        editIdx = -1;
        $("#frmFare")[0].reset();
        $(".fc-town").val("").trigger("change.select2");   // reset() doesn't redraw Select2
        $(".fc-town").removeClass("is-invalid"); $(".invalid-feedback").hide();
        lastTo = "";
        $("#lblEditing").addClass("d-none"); $("#btnSaveRoute span").text("Save Route");
        refresh();
    }

    /* ---------- Paging + CSV ---------- */
    let page = 1, pageSize = 10;

    // Rows matching the search box, with their index in grid (Edit / Delete use that index)
    function filteredRows() {
        const q = $("#txtSearch").val().trim().toLowerCase();
        const out = [];
        $.each(grid, function (i, r) {
            if (!q || (r.fromTown + " " + r.toTown + " " + r.nightHaltTown).toLowerCase().indexOf(q) >= 0) out.push({ i: i, r: r });
        });
        return out;
    }

    $("#ddlPageSize").on("change", function () { pageSize = +this.value || 10; page = 1; renderGrid(); });
    $("#pageLinks").on("click", "button[data-p]", function () { page = +$(this).data("p"); renderGrid(); });

    function renderPager(total, pages) {
        $("#gridPager").toggleClass("d-none", total === 0);
        if (!total) return;
        const first = (page - 1) * pageSize + 1, last = Math.min(page * pageSize, total);
        $("#lblPageInfo").text("Showing " + first + "–" + last + " of " + total);

        // 1 … 4 5 [6] 7 8 … 20
        const nums = [];
        for (let p = 1; p <= pages; p++) {
            if (p === 1 || p === pages || Math.abs(p - page) <= 2) nums.push(p);
            else if (nums[nums.length - 1] !== "…") nums.push("…");
        }
        const btn = (p, label, extra) => '<li><button type="button" data-p="' + p + '"' + (extra || "") + ">" + label + "</button></li>";
        $("#pageLinks").html(
            btn(page - 1, '<i class="fas fa-chevron-left"></i>', page === 1 ? " disabled" : "") +
            nums.map(p => p === "…" ? '<li class="gap">…</li>' : btn(p, p, p === page ? ' class="active"' : "")).join("") +
            btn(page + 1, '<i class="fas fa-chevron-right"></i>', page === pages ? " disabled" : ""));
    }

    // Downloads every row that matches the search (all pages), not just the page on screen.
    $("#btnCsv").on("click", function () {
        const rows = filteredRows();
        if (!rows.length) { iziToast.warning({ title: "", message: "No routes to download", position: "topRight" }); return; }

        const cell = v => {
            const s = String(v == null ? "" : v);
            return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
        };
        const head = ["From", "To", "Km", "Taxi", "Train", "Auto", "Bus", "Air", "Others", "Total", "HQ / OS", "Night Halt", "Time Hr", "Time Min"];
        const lines = [head.join(",")].concat(rows.map(({ r }) => [
            r.fromTown, r.toTown, r.distanceKm,
            r.taxiFare, r.trainFare, r.autoFare, r.busFare, r.airFare, r.othersFare, rowTotal(r),
            r.isOS ? "OS" : "HQ", r.nightHaltTown, r.timeHr, r.timeMin
        ].map(cell).join(",")));

        const who = $("#ddlSO option:selected").text().trim() || $("#ddlASM option:selected").text().trim()
            || $("#ddlBM option:selected").text().trim() || "All";
        const d = new Date(), pad = n => String(n).padStart(2, "0");
        const fileName = "FareChart_" + who.replace(/[^A-Za-z0-9-]+/g, "_") + "_"
            + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + ".csv";

        // BOM so Excel opens ₹ / non-English town names correctly
        const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });

    function renderGrid() {
        const $b = $("#gridBody").empty(), locked = isLocked();
        const rows = filteredRows();
        const pages = Math.max(1, Math.ceil(rows.length / pageSize));
        page = Math.min(Math.max(1, page), pages);   // e.g. after deleting the last row of the last page
        const shown = rows.length;

        $.each(rows.slice((page - 1) * pageSize, page * pageSize), function (_, x) {
            const i = x.i, r = x.r;
            const tag = r.state === "new" ? '<span class="fc-tag new">New</span>' :
                r.state === "edited" ? '<span class="fc-tag edited">Edited</span>' : "";
            const fares = [r.taxiFare, r.trainFare, r.autoFare, r.busFare, r.airFare, r.othersFare]
                .map(v => '<td class="num">' + (v || "–") + "</td>").join("");
            $b.append(
                '<tr class="' + (i === editIdx ? "row-edit" : "") + '">' +
                "<td>" + esc(r.fromTown) + tag + "</td>" +
                "<td>" + esc(r.toTown) + "</td>" +
                '<td class="num">' + r.distanceKm + "</td>" + fares +
                '<td class="num"><b>₹' + rowTotal(r).toLocaleString("en-IN") + "</b></td>" +
                '<td><span class="fc-tag ' + (r.isOS ? "os" : "hq") + '">' + (r.isOS ? "OS" : "HQ") + "</span></td>" +
                "<td>" + esc(r.nightHaltTown) + "</td>" +
                "<td>" + r.timeHr + "h " + r.timeMin + "m</td>" +
                '<td style="white-space:nowrap;">' +
                '<button type="button" class="action-btn edit-btn fc-edit" data-i="' + i + '" title="Edit"' + (locked ? " disabled" : "") + '><i class="fas fa-pen"></i></button>' +
                '<button type="button" class="action-btn delete-btn fc-del" data-i="' + i + '" title="Delete"' + (locked ? " disabled" : "") + '><i class="fas fa-trash"></i></button>' +
                "</td></tr>");
        });

        $("#lblCount").text(grid.length);
        $("#emptyGrid").toggleClass("d-none", shown > 0);
        renderPager(shown, pages);
        updateStatus();
    }

    // true / 1 / "true" / "Y" from the API all mean yes
    function isTrue(v) { return v === true || v === 1 || /^(true|1|y|yes)$/i.test(String(v == null ? "" : v).trim()); }

    // Field roles (BM, ASM, RSM, SO) can't unlock a submitted fare chart; every other group can.
    const NO_UNLOCK_GROUPS = ["BM", "ASM", "RSM", "SO"];
    function canUnlock() {
        const g = String(localStorage.getItem("USP_GROUP_CODE") || "").trim().toUpperCase();
        return NO_UNLOCK_GROUPS.indexOf(g) === -1;
    }

    /* ---------- Approval ----------
       Logged-in group -> the level it approves (the level selected in the dropdowns):
         ASM approves an SO's fare chart   (SO selected)
         ASM approves an ISR's fare chart  (ISR Fare Chart ticked + ISR selected)
         BM  approves an ASM's fare chart  (ASM selected, no SO)
       IS_Submited = 1, bm_approve = 0 -> "Approve" button
       IS_Submited = 1, bm_approve = 1 -> "Approved" text                         */
    const APPROVER_OF = { ASM: ["SO", "ISR"], BM: ["ASM"] };

    // Level whose fare chart is on screen: ISR when an ISR is picked, else SO / ASM / BM
    function chartLevel() { return selectedISR() ? "ISR" : selectedLevel(); }
    const APPROVE_API = "FareChartMaster/fare-chart-approve";

    function selectedLevel() {
        const h = HierarchyDropdowns.get();
        return h.so ? "SO" : h.asm ? "ASM" : h.bm ? "BM" : "";
    }

    // "" (nothing to show) | "pending" | "approved"
    function approvalState() {
        const g = String(localStorage.getItem("USP_GROUP_CODE") || "").trim().toUpperCase();
        if (!APPROVER_OF[g] || APPROVER_OF[g].indexOf(chartLevel()) === -1) return "";
        if (!isTrue(fareFlags.IS_Submited)) return "";
        return isTrue(fareFlags.bm_approve) ? "approved" : "pending";
    }

    $("#btnApprove").on("click", function () {
        if (approvalState() !== "pending" || !requireFcId()) return;
        const h = HierarchyDropdowns.get();
        Swal.fire({
            title: "Approve fare chart?",
            text: ($("#ddl" + chartLevel() + " option:selected").text() || "") + " — " + grid.length + " route(s)",
            icon: "question", showCancelButton: true, confirmButtonText: "Yes, approve"
        }).then(function (res) {
            if (!res.isConfirmed) return;
            const $b = $("#btnApprove").prop("disabled", true);
            // Only the lowest selected level is sent; the other ids are null.
            secureApiCall(APPROVE_API, "POST", JSON.stringify(levelPayload()))
                .then(function (r) {
                    if (r && (r.success === false || r.isSuccess === false)) {
                        iziToast.error({ title: "Error", message: r.message || r.errorMsg || "Approve failed", position: "topRight" });
                        return;
                    }
                    iziToast.success({ title: "Approved", message: "Fare chart approved", position: "topRight" });
                    fareFlags.bm_approve = 1;
                    updateStatus();
                    loadFareChart();      // refresh flags from the server
                })
                .catch(x => iziToast.error({ title: "Error", message: apiErr(x, "Approve failed — try again"), position: "topRight" }))
                .then(() => $b.prop("disabled", false));
        });
    });

    function updateStatus() {
        const d = dirtyCount(), locked = isLocked();
        if (!locked) status = d ? "Draft" : "Saved";

        const s = {
            Draft: ["draft", "fas fa-pen", "Draft — not saved"],
            Saved: ["saved", "fas fa-save", "Saved"],
            Submitted: ["submitted", "fas fa-lock", "Submitted"]
        }[status];
        $("#lblStatus").attr("class", "fc-status " + s[0]).html('<i class="' + s[1] + '"></i> ' + s[2]);

        $("#actionBar").toggleClass("d-none", grid.length === 0 && deletedIds.length === 0);
        $("#lblDirtyCount").text(d);
        $("#msgDirty").toggleClass("d-none", !d || locked);
        $("#msgLocked").toggleClass("d-none", !locked)
            .html('<i class="fas fa-lock"></i> Submitted — locked.' + (canUnlock() ? " Click Unlock to edit." : ""));
        $("#msgSaved").toggleClass("d-none", !!d || locked);
        // Banner above the entry form, so locked (disabled) town lists don't look empty
      
        
        // Submitted (flags.IS_Submited): hide Save + Submit
        $("#btnSave").toggleClass("d-none", locked).prop("disabled", locked || !d);
        // Only one of the two is enabled: unsaved changes -> Save; everything saved -> Submit.
        $("#btnSubmit").toggleClass("d-none", locked).prop("disabled", locked || !!d || grid.length === 0);
        // Unlock: only for groups other than BM / ASM / RSM / SO
        $("#btnUnlock").toggleClass("d-none", !canUnlock()).prop("disabled", !locked);

        // Approve / Approved (flags.IS_Submited + flags.bm_approve)
        const ap = approvalState();
        $("#btnApprove").toggleClass("d-none", ap !== "pending");
        $("#lblApproved").toggleClass("d-none", ap !== "approved");
        // Bike: checkbox mirrors Bike_Approve; the button is a plain toggle (enabled once a BM / ASM / SO is selected)
        $("#chkBike").prop("checked", bikeApproved());
        $("#btnApproveBike").prop("disabled", !selectedLevel());
        renderBikeBtn();

        $("#frmFare :input").prop("disabled", locked);
        // Town lists stay open (to view the towns) even when locked; Save Route stays disabled.
        $(".fc-town").prop("disabled", false);
    }

    /* =====================================================================
       SAMPLE DATA — delete this block once the API is ready
       ===================================================================== */
    function sampleApi(method, url, data) {
        const d = $.Deferred();
        const res = {
        };
        const dist = { "Raipur|Bilaspur": { km: 120, hr: 3, min: 0 }, "Ambikapur|Raipur": { km: 340, hr: 8, min: 30 } };
        showLoader();
        setTimeout(function () {
            hideLoader();
            if (url === "/GetDistance") d.resolve(dist[data.fromTown + "|" + data.toTown] || dist[data.toTown + "|" + data.fromTown] || null);
            else if (url === "/SaveAll") d.resolve({ newIds: (data.added || []).map((_, i) => Date.now() + i) });
            else d.resolve(res[url] !== undefined ? JSON.parse(JSON.stringify(res[url])) : {});
        }, 300);
        return d.promise();
    }

    /* ---------- Start ---------- */
    refresh(); renderGrid();
});
