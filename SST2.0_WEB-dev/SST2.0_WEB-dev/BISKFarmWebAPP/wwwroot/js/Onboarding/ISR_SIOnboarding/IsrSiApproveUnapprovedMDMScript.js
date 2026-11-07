/* ==========================================================================
   ISR/SI & Route MDM Approval (IsrSiApproveUnapprovedMDM)
   Requires: jQuery, Select2, SweetAlert2, iziToast, site.js (secureApiCall)
   ========================================================================== */

(function ($) {
    "use strict";

    /* ----------------------------------------------------------------------
       HIERARCHY API — cascading dropdowns via Master/GetHierarchy
       (same contract as DsOnboardingCreate)
    ---------------------------------------------------------------------- */

    const HIERARCHY_API = "Master/GetHierarchy";
    // Approval-list API per #ddlDataType value: 0 = Profile, 1 = Route, 2 = Route Visit (all take type, PROFILE, asm_id)
    const APPROVAL_LIST_API = {
        "0": "ISRSIOnboarding/get-isr-si-approval-list-mdm",
        "1": "ISRSIOnboarding/get-isr-si-route-approval-list-mdm",
        "2": "ISRSIOnboarding/get-isr-si-route-visit-approval-list-mdm"
    };

    const APPROVE_API = "ISRSIOnboarding/isr-si-mdm-approve-reject";

    // Action per button (data-cmd): 1 = Approve, 2 = Reject
    const ACTIONS = {
        Approve: { code: 1, verb: "approve", title: "Approve", color: "#16a34a", remarksRequired: false },
        Reject: { code: 2, verb: "reject", title: "Reject", color: "#dc2626", remarksRequired: true }
    };

    // Row ASM id; falls back to the ASM filter when the list doesn't carry it
    const asmOf = function (r) { return parseInt(r.ASM_ID || selection.asm, 10) || 0; };

    // Approve / reject key per Data Type (@Keys contract)
    const ROW_KEY = {
        "0": function (r) { return { DataType: 0, AsmId: asmOf(r), KeyId: r.ISR_SI_ID }; },
        "1": function (r) { return { DataType: 1, AsmId: asmOf(r), RouteCode: String(r.ROUTE_CODE || "").trim() }; },
        // Visit plan is approved per ISR/SI (all days together)
        "2": function (r) { return { DataType: 2, AsmId: asmOf(r), KeyId: parseInt(r.ISR_SI_CODE, 10) }; }
    };

    const USP_USER_ID = localStorage.getItem("USP_USER_ID");
    const USP_USER_IDN = localStorage.getItem("USP_USER_IDN");
    const USP_GROUP_CODE = localStorage.getItem("USP_GROUP_CODE");

    const yesNo = function (v) { return v ? "Yes" : "No"; };
    // ISO "2026-10-13T00:00:00" -> "13/10/2026"
    const isoDate = function (v) {
        const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v || "");
        return m ? m[3] + "/" + m[2] + "/" + m[1] : "-";
    };

    // Grid columns per Data Type: { title, key, fmt? }
    const COLUMNS = {
        "0": [
            { title: "Profile", key: "PROFILE" },
            { title: "ASM Name", key: "ASM_NAME" },
            { title: "ISR/SI Name", key: "ISR_SI_NAME" },
            { title: "Mobile No", key: "DS_MOB_NO" },
            { title: "Type", key: "DS_TYPE" },
            { title: "DOJ", key: "DOJ", fmt: isoDate },
            { title: "ASM Submitted Date", key: "Submitted_DateTime" },
            { title: "Approved By", key: "Approve_By" },
            { title: "Approved Date", key: "Approved_DateTime" },
            { title: "Approved By MDM", key: "Approved_By_MDM" }
        ],
        "1": [
            { title: "Profile", key: "PROFILE" },
            { title: "SO Name", key: "SO_NAME" },
            { title: "RDS Name", key: "RDS_NAME" },
            { title: "ISR/SI Name", key: "ISR_SI_NAME" },
            { title: "Route ID", key: "ROUTE_ID" },
            { title: "Route Code", key: "ROUTE_CODE" },
            { title: "Route Name", key: "ROUTE_NAME" },
            { title: "PIN No", key: "PIN_NO" },
            { title: "Route Type", key: "Route_Type" },
            { title: "Van Market", key: "VAN MARKET", fmt: yesNo },
            { title: "Active", key: "ACTIVE", fmt: yesNo },
            { title: "Created Date", key: "Created_Date" },
            { title: "ASM Submitted Date", key: "Submitted_Date" },
            { title: "Approved By", key: "APPROVE_BY" },
            { title: "Approved Date", key: "Approve_date" },
            { title: "MDM Approved Date", key: "MDM_Approve_Date" }
        ],
        "2": [
            { title: "Profile", key: "PROFILE" },
            { title: "SO Name", key: "SO_NAME" },
            { title: "RDS Name", key: "RDS_NAME" },
            { title: "ISR/SI Code", key: "ISR_SI_CODE" },
            { title: "ISR/SI Name", key: "ISR_SI_NAME" },
            { title: "Day", key: "DOW" },
            { title: "W1 Route ID", key: "ROUTE_ID_W1" },
            { title: "W1 Route Code", key: "ROUTE_CODE_W1" },
            { title: "W1 Route Name", key: "ROUTE_NAME_W1" },
            { title: "W2 Route ID", key: "ROUTE_ID_W2" },
            { title: "W2 Route Code", key: "ROUTE_CODE_W2" },
            { title: "W2 Route Name", key: "ROUTE_NAME_W2" },
            { title: "W3 Route ID", key: "ROUTE_ID_W3" },
            { title: "W3 Route Code", key: "ROUTE_CODE_W3" },
            { title: "W3 Route Name", key: "ROUTE_NAME_W3" },
            { title: "W4 Route ID", key: "ROUTE_ID_W4" },
            { title: "W4 Route Code", key: "ROUTE_CODE_W4" },
            { title: "W4 Route Name", key: "ROUTE_NAME_W4" },
            { title: "Entry Date", key: "ENTRY_DATE" },
            { title: "ASM Submitted Date", key: "SUBMITTED_DATE" },
            { title: "Approved By", key: "APPROVE_BY" },
            { title: "Approved Date", key: "APPROVE_DATE" },
            { title: "Approved By MDM", key: "APPROVED_BY_MDM" }
        ]
    };
    // Submitted-date field per Data Type, used by the From / To date filter (front end only)
    const SUBMITTED_KEY = { "0": "Submitted_DateTime", "1": "Submitted_Date", "2": "SUBMITTED_DATE" };
    const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };

    // Any API date ("2026-10-13T10:20:00", "13/10/2026 10:20", "13-10-2026", "13-Oct-2026") -> "2026-10-13", else null
    function dayKey(v) {
        const s = String(v == null ? "" : v).trim();
        const pad = function (n) { return ("0" + n).slice(-2); };
        let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
        if (m) return m[1] + "-" + pad(m[2]) + "-" + pad(m[3]);
        m = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/.exec(s);
        if (m) return m[3] + "-" + pad(m[2]) + "-" + pad(m[1]);
        m = /^(\d{1,2})[\s\-]([A-Za-z]{3})[A-Za-z]*[\s\-,]+(\d{4})/.exec(s);
        if (m && MONTHS[m[2].toLowerCase()]) return m[3] + "-" + pad(MONTHS[m[2].toLowerCase()]) + "-" + pad(m[1]);
        return null;
    }

    const TITLES = { "0": "ISR/SI Approval", "1": "Route Approval", "2": "Route Visit Approval" };
    // #ddlStatus value is sent to the API as `type`: 0 = Pending, 1 = Approved, 2 = Rejected
    const STATUS_CSS = { "0": "pending", "1": "approved", "2": "rejected" };
    const STATUS_TEXT = { "0": "Pending", "1": "Approved", "2": "Rejected" };

    const selection = { bm: null, state: null, asm: null };
    let allRows = [];   // raw API records
    let rows = [];      // allRows after the From / To date filter (what the grid shows)
    let loadTimer = null;
    let loadSeq = 0;

    /**
     * Calls Master/GetHierarchy and returns a Promise that resolves to
     * an array of { Id, Name } objects.
     *
     * @param {string} action   – "BM" | "STATE" | "ASM" | "SO" | "RDS"
     * @param {number|null} parentId
     * @param {string|null} stateName
     */
    function fetchHierarchy(action, parentId, stateName) {
        const payload = { action: action, USP_USER_IDN: USP_USER_IDN, USP_USER_GROUP_CODE: USP_GROUP_CODE };
        if (parentId != null) payload.parentId = parentId;
        if (stateName != null) payload.state = stateName;

        return secureApiCall(HIERARCHY_API, "POST", JSON.stringify(payload))
            .then(function (response) {
                // API may return the array directly, or wrapped in a data/result property
                if (Array.isArray(response)) return response;
                if (response && Array.isArray(response.data)) return response.data;
                if (response && Array.isArray(response.result)) return response.result;
                return [];
            });
    }

    /**
     * Loads a hierarchy select2. When exactly one row comes back it is
     * auto-selected and the select stays disabled so the user cannot change it;
     * the change event is fired so the next level loads.
     */
    function loadHierarchySelect(sel, action, parentId, stateName) {
        const $sel = $(sel).empty().append('<option value="">Loading…</option>').prop("disabled", true);
        $sel.trigger("change.select2");

        fetchHierarchy(action, parentId, stateName)
            .then(function (list) {
                $sel.empty().append('<option value=""></option>');
                list.forEach(function (item) {
                    $sel.append('<option value="' + esc(item.Id) + '">' + esc(item.Name) + "</option>");
                });

                if (list.length === 1) {
                    // Only one row: lock it in and cascade to the next level
                    $sel.val($sel.find("option").eq(1).val()).prop("disabled", true).trigger("change");
                } else {
                    $sel.prop("disabled", false).trigger("change.select2");
                }
            })
            .catch(function () {
                $sel.empty().append('<option value="">Failed to load</option>').prop("disabled", true);
                $sel.trigger("change.select2");
            });
    }

    /* ----------------------------------------------------------------------
       INIT
    ---------------------------------------------------------------------- */

    $(function () {
        $(".ap-select2").select2({ theme: "default", width: "100%", placeholder: "All", allowClear: true });
        populateBMOptions();
        bindHierarchyCascade();
        bindFilters();
        bindGrid();
        bindActions();
        bindExport();
        loadData();
    });

    /* ----------------------------------------------------------------------
       CASCADING HIERARCHY
    ---------------------------------------------------------------------- */

    function populateBMOptions() {
        loadHierarchySelect("#selBM", "BM", null, null);
    }

    function resetSelect(sel) {
        $(sel).empty().append('<option value=""></option>').prop("disabled", true).val(null).trigger("change");
    }

    function bindHierarchyCascade() {

        // ── BM ──────────────────────────────────────────────────────────────
        $("#selBM").on("change", function () {
            const bmId = $(this).val();
            selection.bm = bmId || null;

            resetSelect("#selState");
            resetSelect("#selASM");
            scheduleLoad();

            if (!bmId) return;

            // Load States for selected BM (for STATE, Id and Name are both the state string)
            loadHierarchySelect("#selState", "STATE", parseInt(bmId, 10), null);
        });

        // ── State ────────────────────────────────────────────────────────────
        $("#selState").on("change", function () {
            const stateVal = $(this).val();
            selection.state = stateVal || null;

            resetSelect("#selASM");
            scheduleLoad();

            if (!stateVal || !selection.bm) return;

            // Load ASMs for selected BM + State
            loadHierarchySelect("#selASM", "ASM", parseInt(selection.bm, 10), stateVal);
        });

        // ── ASM ──────────────────────────────────────────────────────────────
        $("#selASM").on("change", function () {
            selection.asm = $(this).val() || null;
            scheduleLoad();
        });
    }

    /* ----------------------------------------------------------------------
       FILTERS
    ---------------------------------------------------------------------- */

    function bindFilters() {
        $("#ddlDataType, #ddlProfile, #ddlStatus").on("change", scheduleLoad);

        // Date filter works on the loaded rows; no API call
        $("#txtFromDate, #txtToDate").on("change", function () {
            const from = $("#txtFromDate").val();
            const to = $("#txtToDate").val();
            if (from && to && from > to) {
                iziToast.warning({ title: "Invalid dates", message: "From Date cannot be after To Date.", position: "topRight" });
                $(this).val("");
            }
            $("#txtToDate").attr("min", $("#txtFromDate").val() || null);
            $("#txtFromDate").attr("max", $("#txtToDate").val() || null);
            applyDateFilter();
        });

        $("#btnReset").on("click", function () {
            $("#ddlDataType, #ddlProfile, #ddlStatus").prop("selectedIndex", 0);
            $("#txtFromDate, #txtToDate").val("").removeAttr("min max");
            resetSelect("#selBM");
            populateBMOptions();
        });
    }

    // A cascade fires several change events in a row; load the grid once.
    function scheduleLoad() {
        clearTimeout(loadTimer);
        loadTimer = setTimeout(loadData, 0);
    }

    function fetchApprovalList(api) {
        const params = { type: $("#ddlStatus").val(), PROFILE: $("#ddlProfile").val() };
        if (selection.asm) params.asm_id = parseInt(selection.asm, 10);

        // GET: jQuery appends the object as a query string
        return secureApiCall(api, "GET", params)
            .then(function (response) {
                if (Array.isArray(response)) return response;
                if (response && Array.isArray(response.data)) return response.data;
                if (response && Array.isArray(response.result)) return response.result;
                return [];
            });
    }

    function loadData() {
        const seq = ++loadSeq;

        const api = APPROVAL_LIST_API[$("#ddlDataType").val()];

        if (!api) {
            allRows = [];
            applyDateFilter();
            return;
        }

        fetchApprovalList(api)
            .then(function (list) {
                if (seq !== loadSeq) return;   // a newer filter change is in flight
                // API may return rows out of Sl_NO order
                allRows = list.slice().sort(function (a, b) { return (a.Sl_NO || 0) - (b.Sl_NO || 0); });
                applyDateFilter();
            })
            .catch(function () {
                if (seq !== loadSeq) return;
                allRows = [];
                applyDateFilter();
            });
    }

    // Keeps rows whose submitted date is within From / To (inclusive); rows without a date drop out once a date is set
    function applyDateFilter() {
        const from = $("#txtFromDate").val();   // "yyyy-mm-dd" or ""
        const to = $("#txtToDate").val();
        const key = SUBMITTED_KEY[$("#ddlDataType").val()];

        rows = (!from && !to) ? allRows : allRows.filter(function (r) {
            const d = dayKey(r[key]);
            return d != null && (!from || d >= from) && (!to || d <= to);
        });
        render();
    }

    /* ----------------------------------------------------------------------
       GRID
    ---------------------------------------------------------------------- */

    function render() {
        const type = $("#ddlDataType").val();
        const status = $("#ddlStatus").val();
        const cols = COLUMNS[type];

        $("#gridTitle").text(TITLES[type]);
        $("#badgeStatus").text(STATUS_TEXT[status]);
        $("#badgeCount, #totalCount").text(rows.length);

        let head = '<tr><th class="col-check"><input type="checkbox" id="chkAll" title="Select / deselect all" /></th><th>SL No</th>';
        cols.forEach(function (c) { head += "<th>" + esc(c.title) + "</th>"; });
        head += "<th>Status</th></tr>";
        $("#tblApproval thead").html(head);

        let body = "";
        if (!rows.length) {
            body = '<tr><td colspan="' + (cols.length + 3) + '"><div class="approve-empty">' +
                '<i class="fa-regular fa-folder-open"></i>No ' + STATUS_TEXT[status].toLowerCase() +
                " records for the selected filters.</div></td></tr>";
        } else {
            rows.forEach(function (r, i) {
                body += '<tr class="js-data-row"><td class="col-check">' +
                    '<input type="checkbox" class="js-row" value="' + i + '" /></td>' +
                    "<td>" + esc(r.Sl_NO || i + 1) + "</td>";
                cols.forEach(function (c) {
                    // Trim: the API pads blank codes with spaces (e.g. ROUTE_CODE "   ")
                    const v = typeof r[c.key] === "string" ? r[c.key].trim() : r[c.key];
                    body += "<td>" + esc(c.fmt ? c.fmt(v) : (v == null || v === "" ? "-" : v)) + "</td>";
                });
                body += '<td><span class="status-tag ' + STATUS_CSS[status] + '">' + STATUS_TEXT[status] + "</span></td></tr>";
            });
        }
        $("#tblApproval tbody").html(body);
        $("#chkAll").prop("disabled", !rows.length);
        refresh();
    }

    function refresh() {
        const $rows = $(".js-row");
        const n = $rows.filter(":checked").length;
        $rows.each(function () { $(this).closest("tr").toggleClass("is-selected", this.checked); });
        $("#selCount").text(n);
        $("#chkAll").prop("checked", n > 0 && n === $rows.length)
            .prop("indeterminate", n > 0 && n < $rows.length);
        // Approve only applies to the Pending list
        $(".js-act").prop("disabled", n === 0 || $("#ddlStatus").val() !== "0");
    }

    function bindGrid() {
        $("#tblApproval")
            .on("change", "#chkAll", function () {
                $(".js-row").prop("checked", this.checked);
                refresh();
            })
            .on("change", ".js-row", refresh)
            .on("click", "tr.js-data-row", function (e) {
                if ($(e.target).is("input")) return;
                const cb = $(this).find(".js-row")[0];
                cb.checked = !cb.checked;
                refresh();
            });
    }

    /* ----------------------------------------------------------------------
       APPROVE / REJECT
    ---------------------------------------------------------------------- */

    function bindActions() {
        $(".js-act").on("click", function () {
            const act = ACTIONS[$(this).data("cmd")];
            const dataType = $("#ddlDataType").val();
            const keyOf = ROW_KEY[dataType];
            const count = $(".js-row:checked").length;

            // Route Visit has one row per day; the API key is per DS, so de-duplicate
            const seen = {};
            const keys = [];
            $(".js-row:checked").each(function () {
                const k = keyOf(rows[parseInt(this.value, 10)]);
                const sig = JSON.stringify(k);
                if (!seen[sig]) { seen[sig] = true; keys.push(k); }
            });

            if (!act || !keys.length) return;

            // API rejects keys without an ASM id
            if (keys.some(function (k) { return !k.AsmId; })) {
                iziToast.warning({ title: "ASM required", message: "Please select an ASM before you " + act.verb + ".", position: "topRight" });
                return;
            }

            // Remarks modal: mandatory for Reject, optional for Approve
            Swal.fire({
                title: act.title + " " + count + " record(s)",
                input: "textarea",
                inputLabel: "Remarks" + (act.remarksRequired ? " *" : " (optional)"),
                inputPlaceholder: "Enter remarks…",
                inputAttributes: { maxlength: "500" },
                confirmButtonColor: act.color,
                confirmButtonText: act.title,
                showCloseButton: true,
                inputValidator: function (value) {
                    if (act.remarksRequired && !String(value || "").trim()) {
                        return "Remarks are required to reject.";
                    }
                }
            }).then(function (result) {
                if (!result.isConfirmed) return;

                const payload = {
                    action: act.code,
                    uspUserId: USP_USER_ID || USP_USER_IDN || "",
                    profile: $("#ddlProfile").val(),
                    remarks: String(result.value || "").trim() || null,
                    keys: keys
                };

                // suppressErrorAlert: show the API's own message in a toast instead
                secureApiCall(APPROVE_API, "POST", JSON.stringify(payload), true)
                    .then(function (res) {
                        if (res && res.status) {
                            iziToast.success({ title: "Success", message: res.message, position: "topRight" });
                        } else {
                            iziToast.error({ title: "Error", message: (res && res.message) || "Something went wrong.", position: "topRight" });
                        }
                        loadData();
                    })
                    .catch(function (xhr) {
                        const msg = (xhr && xhr.responseJSON && xhr.responseJSON.message) || "Error occurred, data not saved.";
                        iziToast.error({ title: "Error", message: msg, position: "topRight" });
                    });
            });
        });
    }

    /* ----------------------------------------------------------------------
       EXCEL EXPORT — the rows and columns the grid currently shows
    ---------------------------------------------------------------------- */

    function bindExport() {
        $("#btnExportExcel").on("click", exportExcel);
    }

    function exportExcel() {
        if (!rows.length) {
            iziToast.warning({ title: "No data", message: "There are no records to export.", position: "topRight" });
            return;
        }
        if (typeof XLSX === "undefined") {
            iziToast.error({ title: "Error", message: "Excel library not loaded.", position: "topRight" });
            return;
        }

        const type = $("#ddlDataType").val();
        const status = $("#ddlStatus").val();
        const cols = COLUMNS[type];

        const data = [["SL No"].concat(cols.map(function (c) { return c.title; }), ["Status"])];
        rows.forEach(function (r, i) {
            const line = [r.Sl_NO || i + 1];
            cols.forEach(function (c) {
                const v = typeof r[c.key] === "string" ? r[c.key].trim() : r[c.key];
                line.push(c.fmt ? c.fmt(v) : (v == null ? "" : v));
            });
            line.push(STATUS_TEXT[status]);
            data.push(line);
        });

        const ws = XLSX.utils.aoa_to_sheet(data);
        ws["!cols"] = data[0].map(function (h) { return { wch: Math.max(12, String(h).length + 2) }; });
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, TITLES[type].slice(0, 31));

        const today = new Date();
        const stamp = today.getFullYear() + "-" + ("0" + (today.getMonth() + 1)).slice(-2) + "-" + ("0" + today.getDate()).slice(-2);
        XLSX.writeFile(wb, "ISR-SI MDM " + TITLES[type] + " - " + STATUS_TEXT[status] + " - " + stamp + ".xlsx");
    }

    function esc(str) {
        return $("<div>").text(str == null ? "" : str).html();
    }

})(jQuery);
