/* ==========================================================================
   DS Onboarding — Box Stepper behavior
   Requires: jQuery, Select2, jQuery Validation, SweetAlert2
   (No Bootstrap CSS or JS — offcanvas/select2 are handled natively below)
   ========================================================================== */

(function ($) {
    "use strict";

    const ASM_ID = 10092;
    const TOTAL_STEPS = 4;
    const MIN_ROUTE_COUNT = 1;
    const MAX_ROUTE_COUNT = 7;
    // Saved routes required in Route Master before moving to the next step
    const MIN_ROUTES_TO_PROCEED = 3;
    const TYPE_LABELS = { Old: "Old DS", New: "New DS", Replace: "New Replace DS" };

    /* ----------------------------------------------------------------------
       HIERARCHY API — cascading dropdowns via Master/GetHierarchy
    ---------------------------------------------------------------------- */

    const HIERARCHY_API = "Master/GetHierarchy";
    const DS_ONBOARD_REQUEST_LIST_API = "Master/get-dS-onboard-request-list";
    const GET_EXISTING_DS_LIST = "DSOnboarding/get-existing-dS-List";
    const DS_PERMISSIONS_LIST_API = "DSOnboarding/get-ds-permisions-list";
    const DS_DRAFT_LIST_API = "DSOnboarding/ds-draft-list";
    const TAGGED_ROUTE_LIST_API = "DSOnboarding/get-tagged-route-list";

    const USP_USER_IDN =localStorage.getItem("USP_USER_IDN");
    const USP_GROUP_CODE =localStorage.getItem("USP_GROUP_CODE");

    /**
     * Calls Master/GetHierarchy and returns a Promise that resolves to
     * an array of { Id, Name } objects.
     *
     * @param {string} action   – "BM" | "STATE" | "ASM" | "SO" | "RDS"
     * @param {number|null} parentId
     * @param {string|null} state
     */
    function fetchHierarchy(action, parentId, stateName) {
        const payload = { action: action,USP_USER_IDN :USP_USER_IDN,USP_USER_GROUP_CODE:USP_GROUP_CODE };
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
     *
     * @param {string} sel      – select selector, e.g. "#selState"
     * @param {string} action   – "BM" | "STATE" | "ASM" | "SO" | "RDS"
     * @param {number|null} parentId
     * @param {string|null} stateName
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
    function fatchDSRequestOnboardList(rdsId) {
        const rdsID = { rdsID: rdsId };

        return secureApiCall(DS_ONBOARD_REQUEST_LIST_API, "GET", JSON.stringify(rdsID))
            .then(function (response) {
                // API may return the array directly, or wrapped in a data/result property
                if (Array.isArray(response)) return response;
                if (response && Array.isArray(response.data)) return response.data;
                if (response && Array.isArray(response.result)) return response.result;
                return [];
            });
    }

    // Existing DS records keyed by RDS code
    const dsMasterData = {};

    const approvalListData = [];
    let approvalHistoryData = [];

    /* ----------------------------------------------------------------------
       APPLICATION STATE
    ---------------------------------------------------------------------- */

    const state = {
        currentStep: 1,
        maxStepReached: 1,
        selection: { bm: null, state: null, asm: null, so: null, rds: null, rdsCode: null, rdsName: null, type: null },
        dsPermissions: null,
        dsSaved: false,
        dsSavedName: null,
        // Returned by the API after the first draft save; send it back on updates.
        dsDraftId: null,
        // The existing DS selected in the Replace DS panel. Its DS_ID is sent
        // as OldDSCode by the save-information-ds API contract.
        replacementDs: null,
        savedDsInfo: null,
        dsMode: null,          // 'new' | 'old-update' | 'replace'
        selectedOldDs: null,   // Old DS selected from the existing-DS list
        routeRows: [],         // grid rows (unsaved / saved)
        routes: [],            // committed routes (after Save All Routes) — used in Step 4
        routesSaved: false,    // "Save All Routes" succeeded this session — required before leaving Step 3
        routesLoaded: false,
        routesLoading: false,
        routeLoadPromise: null,
        taggedRoutes: [],
        taggedRoutesRdsId: null,
        taggedRoutesLoading: false,
        deliverySeq: Array(7).fill(""),
        orderSeq: Array(7).fill(""),
        visitDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        visitPlanLoaded: false,
        visitPlanLoading: false,
        visitPlanSaved: false,
        files: []
    };

    let fileIdCounter = 0;
    let rowIdCounter = 0;

    /* ----------------------------------------------------------------------
       INIT
    ---------------------------------------------------------------------- */

    $(function () {
        initSelect2Base();
        setDsTypePermissions([], false);
        $("#dsTypeHint").html('<i class="fa-solid fa-circle-info"></i> Select an RDS above to enable this option.').show();
        populateBMOptions();
        bindHierarchyCascade();
        bindTypeSwitch();
        initBoxStepper();
        bindNavigation();
        initRouteGrid();
        bindRouteGridToolbar();
        bindAddDsRouteModal();
        bindRouteVisitSave();
        initUploader();
        bindFilePreviewModal();
        bindDsDetailSave();
        initApprovalOffcanvas();
        renderStep(1);
    });

    function initSelect2Base() {
        $(".ds-select2").select2({ theme: "default", width: "100%", placeholder: "Select an option" });
    }

    /* ----------------------------------------------------------------------
       STEP 1 — CASCADING HIERARCHY
    ---------------------------------------------------------------------- */

    function populateBMOptions() {
        loadHierarchySelect("#selBM", "BM", null, null);
    }

    function resetSelect(sel, placeholder) {
        const $s = $(sel);
        $s.empty().append('<option value=""></option>').prop("disabled", true).val(null).trigger("change");
    }

    function bindHierarchyCascade() {

        // ── BM ──────────────────────────────────────────────────────────────
        $("#selBM").on("change", function () {
            const bmId = $(this).val();
            state.selection.bm = bmId || null;
            markChain("chainBM", !!bmId);

            resetSelect("#selState");
            resetSelect("#selASM");
            resetSelect("#selSO");
            resetSelect("#selRDS");
            resetType();
            updateCaption1();

            if (!bmId) return;

            // Load States for selected BM (for STATE, Id and Name are both the state string)
            loadHierarchySelect("#selState", "STATE", parseInt(bmId, 10), null);
        });

        // ── State ────────────────────────────────────────────────────────────
        $("#selState").on("change", function () {
            const stateVal = $(this).val();
            state.selection.state = stateVal || null;
            markChain("chainState", !!stateVal);

            resetSelect("#selASM");
            resetSelect("#selSO");
            resetSelect("#selRDS");
            resetType();
            updateCaption1();

            if (!stateVal || !state.selection.bm) return;

            // Load ASMs for selected BM + State
            loadHierarchySelect("#selASM", "ASM", parseInt(state.selection.bm, 10), stateVal);
        });

        // ── ASM ──────────────────────────────────────────────────────────────
        $("#selASM").on("change", function () {
            const asmId = $(this).val();
            state.selection.asm = asmId || null;
            markChain("chainASM", !!asmId);

            resetSelect("#selSO");
            resetSelect("#selRDS");
            resetType();
            updateCaption1();

            if (!asmId) return;

            // Load SOs for selected ASM
            loadHierarchySelect("#selSO", "SO", parseInt(asmId, 10), null);
        });

        // ── SO ───────────────────────────────────────────────────────────────
        $("#selSO").on("change", function () {
            const soId = $(this).val();
            state.selection.so = soId || null;
            markChain("chainSO", !!soId);

            resetSelect("#selRDS");
            resetType();
            updateCaption1();

            if (!soId) return;

            // Load RDS list for selected SO
            loadHierarchySelect("#selRDS", "RDS", parseInt(soId, 10), null);
        });

        // ── RDS ──────────────────────────────────────────────────────────────
        $("#selRDS").on("change", function () {
            const rdsId = $(this).val();
            const rdsName = $(this).find("option:selected").text();
            state.dsDraftId = null;
            state.replacementDs = null;
            state.savedDsInfo = null;
            state.taggedRoutes = [];
            state.taggedRoutesRdsId = null;
            state.taggedRoutesLoading = false;
            resetRouteData();
            state.selection.rds = rdsId || null;
            // Store both the numeric ID (for future API use) and the display name
            state.selection.rdsCode = rdsId || null;
            state.selection.rdsName = rdsName || null;
            markChain("chainRDS", !!rdsId);
            resetType();

            // Clear cached town list so the next form open fetches fresh data
            if (window["townList_" + rdsId + "_" + state.selection.state]) {
                delete window["townList_" + rdsId + "_" + state.selection.state];
            }

            loadDsPermissions(rdsId);
            updateCaption1();
        });
    }

    function markChain(id, filled) {
        $("#" + id).toggleClass("ds-chain-filled", filled);
    }

    function resetType() {
        state.selection.type = null;
        state.replacementDs = null;
        $("#dsTypeSwitch input").prop("checked", false);
        markChain("chainType", false);
    }

    function setDsTypePermissions(records, loading) {
        const permissions = Array.isArray(records) ? records : [];

        const canUse = function (field) {
            return permissions.some(function (record) {
                return record && record[field] === true;
            });
        };

        const types = [
            { input: "#typeOld", field: "ALLOW_EDIT_DS" },
            { input: "#typeNew", field: "ALLOW_NEW_DS" },
            { input: "#typeReplace", field: "ALLOW_REPLACE_DS" },
            { input: "#btnOpenAddDsRouteModal", field: "ALLOW_NEW_ROUTE" }
        ];

        let enabledCount = 0;

        types.forEach(function (type) {
            const allowed = !loading && canUse(type.field);
            const $input = $(type.input);

            // Keep the option visible, only disable/enable it
            $input.prop("disabled", !allowed);

            if (allowed) {
                enabledCount++;
            }
        });

        const hint = loading
            ? "Loading DS permissions…"
            : enabledCount
                ? "Select an available onboarding type."
                : "No DS onboarding type is permitted for this RDS.";

        $("#dsTypeHint")
            .html('<i class="fa-solid fa-circle-info"></i> ' + hint)
            .show();
    }

    function getDsPermissionRecords(ds) {
        const permissions = Array.isArray(state.dsPermissions) ? state.dsPermissions : [];
        if (!ds) return permissions;

        const dsId = String(ds.DS_ID || ds.dS_ID || ds.dsId || ds.DS_CODE || ds.dsCode || "");
        const matches = permissions.filter(function (record) {
            if (!record) return false;
            const permissionDsId = record.DS_ID || record.dS_ID || record.dsId || record.DS_CODE || record.dsCode;
            return permissionDsId != null && String(permissionDsId) === dsId;
        });

        // RDS-level permission responses do not include a DS identifier.
        return matches.length ? matches : permissions;
    }

    function hasDsPermission(field, ds) {
        return getDsPermissionRecords(ds || state.selectedOldDs).some(function (record) {
            return record && record[field] === true;
        });
    }

    function loadDsPermissions(rdsId) {
        state.dsPermissions = null;
        setDsTypePermissions([], true);

        if (!rdsId) {
            setDsTypePermissions([], false);
            $("#dsTypeHint").html('<i class="fa-solid fa-circle-info"></i> Select an RDS above to enable this option.').show();
            return;
        }

        secureApiCall(
            DS_PERMISSIONS_LIST_API
            + "?RDS_ID=" + encodeURIComponent(rdsId)
            + "&USP_USER_IDN=" + encodeURIComponent(USP_USER_IDN),
            "GET"
        )
            .then(function (response) {
                // Ignore a slower response from a previously selected RDS.
                if (String(state.selection.rds) !== String(rdsId)) return;

                const records = Array.isArray(response) ? response :
                    (response && (response.data || response.result || response.lastCallData)) || [];
                state.dsPermissions = Array.isArray(records) ? records : [];
                setDsTypePermissions(state.dsPermissions, false);
            })
            .catch(function () {
                if (String(state.selection.rds) !== String(rdsId)) return;
                state.dsPermissions = [];
                setDsTypePermissions([], false);
                $("#dsTypeHint").html('<i class="fa-solid fa-circle-exclamation"></i> Could not load DS permissions for this RDS.').show();
            });
    }

    function bindTypeSwitch() {
        $('input[name="OnboardType"]').on("change", function () {
            state.dsDraftId = null;
            state.replacementDs = null;
            state.savedDsInfo = null;
            state.selection.type = $(this).val();
            resetRouteData();
            markChain("chainType", true);
            updateCaption1();
        });
    }

    function updateCaption1() {
        const s = state.selection;
        if (s.type) {
            $("#dsCaption1").text((s.rdsName || s.rds || "") + " · " + TYPE_LABELS[s.type]);
        } else if (s.rds) {
            $("#dsCaption1").text("RDS selected — choose type");
        } else {
            $("#dsCaption1").text("BM → State → ASM → SO → RDS");
        }
    }

    /* ----------------------------------------------------------------------
       BOX STEPPER NAVIGATION
    ---------------------------------------------------------------------- */

    function initBoxStepper() {
        $("#dsBoxStepper .ds-step-box").on("click", function () {
            const target = parseInt($(this).data("step"), 10);
            if (target <= state.maxStepReached) goToStep(target);
        });
    }

    function bindNavigation() {
        $("#btnNextStep").on("click", function () {

            // Step 2 → API save before advancing
            if (state.currentStep === 2) {
                if (!state.dsSaved) {
                    toastWarn("DS details not saved", "Please save the DS details before proceeding.");
                    return;
                }
                saveDsInformationAndAdvance();
                return;
            }

            if (!validateStep(state.currentStep)) return;
            state.maxStepReached = Math.max(state.maxStepReached, state.currentStep + 1);

            if (state.currentStep === 3) prepareVisitEntry();

            if (state.currentStep < TOTAL_STEPS) goToStep(state.currentStep + 1);
        });

        $("#btnPrevStep").on("click", function () {
            if (state.currentStep === 3 && state.selection.rds && state.dsDraftId) {
                loadSavedDsInformation()
                    .then(function () { goToStep(2); });
                return;
            }
            if (state.currentStep > 1) goToStep(state.currentStep - 1);
        });

        $("#btnChangeType").on("click", function () {
            goToStep(1);
        });

        $("#dsOnboardingForm").on("submit", function (e) {
            e.preventDefault();
            if (!validateStep(4)) return;

            Swal.fire({
                icon: "question",
                title: "Submit DS onboarding?",
                html: "This application will be routed for approval covering <strong>onboarding</strong>, <strong>route tagging</strong> and <strong>route visit</strong> sign-off.",
                showCancelButton: true,
                confirmButtonText: "Yes, submit",
                cancelButtonText: "Keep editing",
                confirmButtonColor: "#0C9C8D",
                cancelButtonColor: "#7C8AA0",
                customClass: { popup: "ds-swal" }
            }).then(result => {
                if (result.isConfirmed) {
                    const rdsId = Number(state.selection.rds);
                    const dsId = Number(state.dsDraftId);
                    if (!rdsId || !dsId) {
                        toastWarn("Missing onboarding details", "RDS or DS ID is missing. Return to DS Information and save it again.");
                        return;
                    }

                    const $submitButton = $("#btnSubmitForm").prop("disabled", true);
                    const url = "DSOnboarding/final-ds-onboarding-submit?rdsId=" +
                        encodeURIComponent(rdsId) + "&dsId=" + encodeURIComponent(dsId)
                        + "&USP_USER_IDN=" + encodeURIComponent(USP_USER_IDN)
                        + "&USP_GROUP_CODE=" + encodeURIComponent(USP_GROUP_CODE);

                    secureApiCall(url, "Post")
                        .then(function (response) {
                            if (response && response.success === false) {
                                toastWarn("Onboarding not submitted", response.message || "The API could not submit the onboarding request.");
                                return;
                            }

                            const message = typeof response === "string" ? response :
                                (response && (response.message || response.data || response.result)) ||
                                "Data submitted successfully.";
                            $("#dsCaption4").text("Submitted — awaiting approval");
                            goToStep(1);
                            Swal.fire({
                                icon: "success",
                                title: "Application submitted",
                                text: String(message),
                                confirmButtonColor: "#0C9C8D",
                                customClass: { popup: "ds-swal" }
                            });
                        })
                        .catch(function () { /* secureApiCall displays the API error */ })
                        .then(function () { $submitButton.prop("disabled", false); });
                }
            });
        });
    }

    function goToStep(target) {
        if (target < 1 || target > TOTAL_STEPS) return;

        if (state.dsMode === "old-update" && target === 3 && !hasDsPermission("ALLOW_EDIT_ROUTE")) {
            toastWarn("Access denied", "You do not have permission to edit routes for this Old DS.");
            return;
        }
        if (state.dsMode === "old-update" && target === 4 && !hasDsPermission("ALLOW_DS_VISIT")) {
            toastWarn("Access denied", "You do not have permission to enter route visits for this Old DS.");
            return;
        }

        state.currentStep = target;
        renderStep(target);
    }

    function renderStep(step) {
        $(".ds-step-pane").removeClass("ds-pane-active");
        $('.ds-step-pane[data-pane="' + step + '"]').addClass("ds-pane-active");

        $("#dsBoxStepper .ds-step-box").each(function () {
            const s = parseInt($(this).data("step"), 10);
            $(this).removeClass("ds-box-active ds-box-completed");
            if (s === step) $(this).addClass("ds-box-active");
            else if (s < state.maxStepReached || (s < step)) $(this).addClass("ds-box-completed");
        });
        $(".ds-box-connector").each(function (i) {
            $(this).toggleClass("ds-connector-done", (i + 1) < state.maxStepReached);
        });

        const pct = Math.round((step / TOTAL_STEPS) * 100);
        $("#dsProgressFill").css("width", pct + "%");
        $("#dsProgressPct").text(pct + "%");
        $("#dsStepCurrent").text(step);
        $("#btnPrevStep").prop("disabled", step === 1);
        // A replacement DS can only view the inherited Route Master data.
        $("#btnPrevStep").toggleClass("d-none", step === 1);

        if (step === TOTAL_STEPS) {
            $("#btnNextStep").addClass("d-none");
            $("#btnSubmitForm").removeClass("d-none");
        } else {
            $("#btnNextStep").removeClass("d-none");
            $("#btnSubmitForm").addClass("d-none");
        }

        if (step === 2) preparePanelForType();
        if (step === 3) loadRoutesOnFirstEntry();
        if (step === 4) prepareVisitEntry();

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function validateStep(step) {
        if (step === 1) {
            const s = state.selection;
            if (!s.bm || !s.state || !s.asm || !s.so || !s.rds) {
                toastWarn("Incomplete hierarchy", "Please select BM, State, ASM, SO and RDS before continuing.");
                return false;
            }
            if (!s.type) {
                toastWarn("Onboarding type required", "Choose Old DS, New DS or New Replace DS to continue.");
                return false;
            }
            return true;
        }

        if (step === 2) {
            if (!state.dsSaved) {
                toastWarn("DS details not saved", "Please save the DS details before proceeding.");
                return false;
            }
            return true;
        }

        if (step === 3) {
            if (state.routesLoading) {
                toastWarn("Routes loading", "Please wait for the saved routes to load.");
                return false;
            }
            if (state.routes.length === 0) {
                toastWarn("No routes saved", 'Add at least ' + MIN_ROUTES_TO_PROCEED + ' routes and click "Save All Routes" before continuing.');
                return false;
            }
            if (state.routes.length < MIN_ROUTES_TO_PROCEED) {
                toastWarn("Minimum " + MIN_ROUTES_TO_PROCEED + " routes required",
                    "Only " + state.routes.length + " route(s) saved. Add at least " + MIN_ROUTES_TO_PROCEED +
                    ' routes and click "Save All Routes" before continuing.');
                return false;
            }
            if (!state.routesSaved && !isRouteGridReadOnly()) {
                toastWarn("Routes not saved", 'Please click "Save All Routes" before continuing.');
                return false;
            }
            return true;
        }

        if (step === 4) {
            if (!state.visitPlanSaved) {
                toastWarn("Save visit plan", "Save the Route Visit Plan before submitting the onboarding request.");
                return false;
            }
            if (!$("#dsConsent").is(":checked")) {
                toastWarn("Consent required", "Please confirm the declaration checkbox before submitting.");
                return false;
            }
            return true;
        }

        return true;
    }

    function toastWarn(title, text) {
        Swal.fire({ icon: "warning", title, text, confirmButtonColor: "#E8912D", customClass: { popup: "ds-swal" } });
    }

    /* ------------------------------------------------------------------
       SAVE DS INFORMATION — called by Next button on Step 2
       Validates all fields, calls save-information-ds, then advances.
    ------------------------------------------------------------------ */
    function saveDsInformationAndAdvance() {
        if (!validateAllDsFields()) return;
        callSaveDsApi(false);
    }

    /* ----------------------------------------------------------------------
       STEP 2 — DS INFORMATION (Old / New / Replace)
    ---------------------------------------------------------------------- */

    function preparePanelForType() {
        const type = state.selection.type;
        $("#dsTypeBadge").text("Type: " + (TYPE_LABELS[type] || "—"));
        $(".ds-type-panel").removeClass("ds-type-panel-active").hide();
        $("#dsDetailFormWrap").hide();
        $("#replaceRefCard").removeClass("ds-visible");

        if (type === "Old") {
            // Reset list/form section visibility before loading
            $("#oldDsListSection").show();
            $("#oldDsFormSection").hide();
            $("#oldDsSearch").val("");
            renderOldDsTable();
            $("#panelOldDs").show();
        } else if (type === "Replace") {
            populateReplaceDropdown();
            $("#panelReplaceDs").show();
        } else if (type === "New") {
            openDsDetailForm("new", state.savedDsInfo);
        }
    }

    function loadSavedDsInformation() {
        const url = "DSOnboarding/get-ds-unapprove-by-id?RDS_ID=" +
            encodeURIComponent(state.selection.rds) +
            "&DS_ID=" + encodeURIComponent(state.dsDraftId) +
            "&ACTION=DS_INFO";



        return secureApiCall(url, "GET")
            .then(function (response) {
                const record = Array.isArray(response) ? response[0] :
                    (response && (response.data || response.result));
                state.savedDsInfo = Array.isArray(record) ? record[0] : record;

                if (!state.savedDsInfo) {
                    toastWarn("DS details unavailable", "No saved DS information was returned.");
                }
            })
            .catch(function () {
                toastWarn("DS details unavailable", "Could not retrieve the saved DS information.");
            });
    }

    function renderOldDsTable() {
        const rdsId = state.selection.rds;
        const $body = $("#oldDsTableBody").empty();

        if (!rdsId) {
            $body.append(
                '<tr><td colspan="10"><div class="ds-empty-state">' +
                '<i class="fa-regular fa-folder-open"></i>' +
                '<h6>No RDS selected</h6>' +
                '<p>Please select an RDS in Step 1 first.</p>' +
                '</div></td></tr>'
            );
            return;
        }

        // Show loading state
        $body.html(
            '<tr><td colspan="10" class="text-center py-3">' +
            '<i class="fa-solid fa-spinner fa-spin me-2"></i>Loading DS records…' +
            '</td></tr>'
        );

        secureApiCall(
            "DSOnboarding/get-existing-dS-List?DS_ID=" + encodeURIComponent(rdsId),
            "GET"
        )
            .then(function (response) {
                const raw = Array.isArray(response) ? response :
                    Array.isArray(response.data) ? response.data :
                        Array.isArray(response.result) ? response.result : [];

                // Cache on the panel so populateReplaceDropdown can reuse it
                $("#panelOldDs").data("cachedDsList", raw);

                $body.empty();

                if (raw.length === 0) {
                    $body.append(
                        '<tr><td colspan="10"><div class="ds-empty-state">' +
                        '<i class="fa-regular fa-folder-open"></i>' +
                        '<h6>No existing DS found</h6>' +
                        '<p>There are no DS records under this RDS yet.</p>' +
                        '</div></td></tr>'
                    );
                    return;
                }

                raw.forEach(function (ds, idx) {
                    const isSubmitted = ds.is_submit === true;
                    const isActive = ds.Active === true;

                    // Status pill
                    const statusUpper = (ds.STATUS || "").toUpperCase();
                    let pillClass = "ds-status-pending";
                    if (statusUpper.includes("APPROVED")) pillClass = "ds-status-approved";
                    if (statusUpper === "REJECT" || statusUpper === "REJECTED") pillClass = "ds-status-rejected";

                    // Active badge
                    const activeBadge = isActive
                        ? "<span class='ds-status-pill ds-status-approved'>Yes</span>"
                        : "<span class='ds-status-pill ds-status-pending'>No</span>";

                    // Action button — Edit (pencil only) if already submitted, Update otherwise
                    const actionBtn = isSubmitted
                        ? "<button type='button' class='btn btn-ds-outline btn-sm-ds ds-btn-update-old' title='Edit — record already submitted'>" +
                        "<i class='fa-solid fa-pen-to-square'></i> Edit</button>"
                        : "";

                    const $row = $(
                        "<tr" + (isSubmitted ? " class='ds-row-submitted'" : "") + ">" +
                        "<td style='font-size:12px;color:#718096;'>" + ds.Sl_NO + "</td>" +
                        "<td><span class='ds-mono-input' style='font-size:12px;'>" + esc(ds.DS_ID) + "</span></td>" +
                        "<td><strong>" + esc(ds.DS_NAME) + "</strong></td>" +
                        "<td class='ds-mono-input' style='font-size:12.5px;'>" + esc(ds.MOBILE_NO) + "</td>" +
                        "<td class='ds-mono-input' style='font-size:12px;'>" + esc(ds.BANK_AC_NO) + "</td>" +
                        "<td class='ds-mono-input' style='font-size:12px;'>" + esc(ds.IFSC_CODE) + "</td>" +
                        "<td style='font-size:12.5px;'>" + esc(ds.TOWN_NAME) + "</td>" +
                        "<td>" + activeBadge + "</td>" +
                        "<td><span class='ds-status-pill " + pillClass + "'>" + esc(ds.STATUS) + "</span></td>" +
                        "<td class='text-end'>" + actionBtn + "</td>" +
                        "</tr>"
                    );

                    $row.find(".ds-btn-update-old").on("click", function () {
                        $("#oldDsTableBody tr").removeClass("ds-row-selected");
                        $row.addClass("ds-row-selected");

                        // Route permissions are applicable only when an existing (Old) DS is selected.
                        state.selection.type = "Old";
                        state.dsMode = "old-update";
                        state.dsDraftId = ds.DS_ID || ds.dS_ID || ds.dsId || null;

                        state.selectedOldDs = ds;

                        //loadTaggedRoutes();
                        resetRouteData();

                        if (hasDsPermission("ALLOW_DS_INFORMATION", ds)) {
                            state.maxStepReached = Math.max(state.maxStepReached, 2);
                            goToStep(2);
                            $("#oldDsListSection").hide();
                            $("#oldDsFormSection").show();
                            $("#oldDsFormTitle").text("Edit DS — " + esc(ds.DS_NAME));
                            openDsDetailForm("old-update", ds, isSubmitted);
                            return;
                        }

                        if (hasDsPermission("ALLOW_EDIT_ROUTE")) {
                            state.maxStepReached = Math.max(state.maxStepReached, 3);

                            goToStep(3);
                            return;
                        }

                        if (hasDsPermission("ALLOW_DS_VISIT")) {
                            state.maxStepReached = Math.max(state.maxStepReached, 4);
                            goToStep(4);
                            return;
                        }

                        toastWarn("Access denied", "You do not have permission to edit routes or enter route visits for this Old DS.");
                    });

                    $body.append($row);
                });

                // Update record count badge
                $("#oldDsCount").text(raw.length + " record" + (raw.length !== 1 ? "s" : ""));

                // Live name search — filters visible rows without re-rendering
                $("#oldDsSearch").off("input.dsSearch").on("input.dsSearch", function () {
                    const term = $(this).val().trim().toLowerCase();
                    $("#oldDsTableBody tr").each(function () {
                        const name = $(this).find("td:nth-child(3)").text().toLowerCase();
                        $(this).toggle(!term || name.includes(term));
                    });
                });
            })
            .catch(function () {
                $body.html(
                    '<tr><td colspan="10"><div class="ds-empty-state">' +
                    '<i class="fa-solid fa-circle-exclamation"></i>' +
                    '<h6>Failed to load</h6>' +
                    '<p>Could not fetch DS records. Please try again.</p>' +
                    '</div></td></tr>'
                );
            });
    }

    function populateReplaceDropdown() {
        const rdsId = state.selection.rds;
        const $sel = $("#selReplaceOldDs");
        const $panel = $("#panelReplaceDs");

        // Try to reuse the list already fetched by renderOldDsTable (cached on #panelOldDs)
        const cached = $("#panelOldDs").data("cachedDsList");

        if (Array.isArray(cached)) {
            _buildReplaceDropdown($sel, cached);
            return;
        }

        // Not cached yet — fetch now (happens when user jumps straight to Replace without visiting Old)
        if (!rdsId) {
            $sel.empty().append('<option value=""></option>').prop("disabled", true).trigger("change.select2");
            return;
        }

        $sel.empty().append('<option value="">Loading…</option>').prop("disabled", true).trigger("change.select2");

        secureApiCall(
            "DSOnboarding/get-existing-dS-List?DS_ID=" + encodeURIComponent(rdsId),
            "GET"
        )
            .then(function (response) {
                const raw = Array.isArray(response) ? response :
                    Array.isArray(response.data) ? response.data :
                        Array.isArray(response.result) ? response.result : [];

                // Cache so future calls (and renderOldDsTable if triggered later) can reuse it
                $("#panelOldDs").data("cachedDsList", raw);
                _buildReplaceDropdown($sel, raw);
            })
            .catch(function () {
                $sel.empty().append('<option value="">Failed to load</option>').prop("disabled", true).trigger("change.select2");
            });
    }

    /**
     * Populate the Replace DS select2 from a list of raw API records.
     * Only non-submitted records are offered as replacement candidates.
     */
    function _buildReplaceDropdown($sel, list) {
        // Only allow replacing DS records that have NOT been submitted yet
        const eligible = list.filter(function (ds) { return ds.is_submit !== true; });

        $sel.empty().append('<option value=""></option>');

        if (eligible.length === 0) {
            $sel.prop("disabled", true).trigger("change.select2");
            $("#replaceRefCard").removeClass("ds-visible");
            $("#dsDetailFormWrap").hide();
            return;
        }

        eligible.forEach(function (ds) {
            $sel.append(
                '<option value="' + esc(ds.DS_ID) + '">' +
                esc(ds.DS_ID) + " — " + esc(ds.DS_NAME) +
                '</option>'
            );
        });

        $sel.prop("disabled", false).trigger("change.select2");

        $sel.off("change.replace").on("change.replace", function () {
            const dsId = $(this).val();

            if (!dsId) {
                state.replacementDs = null;
                $("#replaceRefCard").removeClass("ds-visible");
                $("#dsDetailFormWrap").hide();
                return;
            }

            // Find the full record by DS_ID
            const ds = eligible.find(function (d) { return String(d.DS_ID) === String(dsId); });
            if (!ds) return;

            state.replacementDs = ds;
            renderReplaceRefCard(ds);
            openDsDetailForm("replace", state.savedDsInfo);
        });
    }

    function renderReplaceRefCard(ds) {
        const $grid = $("#replaceRefGrid").empty();

        // Support both API (UPPER_SNAKE) and old mock (camelCase) shapes
        const fields = [
            ["DS ID", ds.DS_ID || ds.dsId],
            ["Name", ds.DS_NAME || ds.name],
            ["Mobile", ds.MOBILE_NO || ds.mobile],
            ["Bank A/C No.", ds.BANK_AC_NO || ds.acNumber],
            ["IFSC Code", ds.IFSC_CODE || ds.ifsc],
            ["Branch Code", ds.BANK_BRANCH_CODE || ds.branch],
            ["PAN", ds.PAN || "—"],
            ["Date of Joining", fmtDateInput(ds.CHARGE_TAKEN_DATE || ds.doj) || "—"],
            ["Town", ds.TOWN_NAME || "—"],
            ["Status", ds.STATUS || "—"]
        ];

        fields.forEach(function (pair) {
            $grid.append(
                "<div><dt>" + pair[0] + "</dt><dd>" + esc(pair[1] || "—") + "</dd></div>"
            );
        });

        $("#replaceRefCard").addClass("ds-visible");
    }

    function openDsDetailForm(mode, data, isSubmitted) {
        state.dsMode = mode;
        state.dsSaved = false;
        state.dsDraftId = data && (data.DS_ID || data.dS_ID || data.dsId) ?
            (data.DS_ID || data.dS_ID || data.dsId) : null;

        // ── Clear all fields ──────────────────────────────────────────────
        $("#DsFullName, #DsMobile, #WhMobile,  #DoJ").val("");
        $("#DsTown, #DsTownClass, #BankDocType").val("").trigger("change");
        $("#AcHolderName, #AcNumber, #IFSC, #BranchName").val("");
        $("#NameAsPerPan, #DsPan, #SubsidyAmt, #DsSalary").val("");
        $("input[name='OwnerAsDs'][value='No']").prop("checked", true);
        $("#chkSubsidy").prop("checked", false);
        $("#subsidyAmountWrap").hide();
        // Clear file slots
        clearFileSlot("pan");
        clearFileSlot("bankDoc");
        clearFileSlot("dsPhoto");
        $("#panFileInput, #bankDocInput, #dsPhotoInput").prop("disabled", false);
        $(".ds-file-slot").removeClass("ds-slot-readonly");

        // Load town list for current RDS + state (always needed)

        if (data && data.ZONE_STATE && data.RDS_ID) {
            state.selection.rds = data.RDS_ID;
            state.selection.state = data.ZONE_STATE;
        }
        if (typeof window._loadTownDropdown === "function") {
            window._loadTownDropdown("");
        }

        // ── Populate from data ────────────────────────────────────────────
        if (data) {
            $("#DsFullName").val(data.DS_NAME || data.name || "");
            $("#DsMobile").val(data.DS_MOB_NO || data.MOBILE_NO || data.mobile || "");
            $("#WhMobile").val(data.WhatsAppNo || data.WH_NO || data.WH || "");
            //$("#DsEmail").val(      data.EMAIL             || data.email       || "");
            // $("#DsDob").val(        fmtDateInput(data.CHARGE_TAKEN_DATE || data.dob) || "");
            $("#DoJ").val(fmtDateInput(data.CRG_TKN_DATE || data.CHARGE_TAKEN_DATE || data.doj) || "");
            $("#AcHolderName").val(data.NAME_AS_PER_PAN || data.bankHolder || "");
            $("#AcNumber").val(data.BNK_AC_NO || data.BANK_AC_NO || data.acNumber || "");
            $("#IFSC").val(data.IFSC_CODE || data.ifsc || "");
            $("#BranchName").val(data.BNK_BRNCH_CODE || data.BANK_BRANCH_CODE || data.branch || "");
            $("#DsSalary").val(data.DS_SALARY || data.DSSalary || data.dsSalary || "");
            $("#NameAsPerPan").val(data.NAME_AS_PER_PAN || "");
            $("#DsPan").val(data.PAN || "");

            // Town — load from API, then preselect saved value
            const preselectedTown = (data.TOWN_NAME || data.town || "");
            if (typeof window._loadTownDropdown === "function") {
                window._loadTownDropdown(preselectedTown);
            }

            // Town Class — map POP_STRATA from API
            if (data.POP_STRATA || data.townClass) {
                $("#DsTownClass").val(data.POP_STRATA || data.townClass).trigger("change");
            }
            //Bank doc type select
            if (data.DOC_TYPE) {
                $("#BankDocType").val(data.DOC_TYPE).trigger("change");
            }

            // Existing files are returned as server paths. Convert them to the
            // read-only /documents URL so they can be previewed in the browser.
            showStoredFile("pan", data.PAN_ACTUAL_PATH, data.PAN_LINK);
            showStoredFile("bankDoc", data.DOC_ACTUAL_PATH, data.DOC_LINK);
            showStoredFile("dsPhoto", data.DS_IMAGE_ACTUAL_PATH, data.DS_IMAGE);


            // Owner as DS
            const ownerVal = (data.OWNER_DS === true || data.Owner_DS === true || data.ownerAsDs === "Yes") ? "Yes" : "No";
            $("input[name='OwnerAsDs'][value='" + ownerVal + "']").prop("checked", true);

            // Subsidy
            const hasSub = data.GOT_SUBCIDY === true || data.Subcidy === true || data.getSubsidy === true;
            $("#chkSubsidy").prop("checked", hasSub);
            if (hasSub) {
                $("#subsidyAmountWrap").show();
                $("#SubsidyAmt").val(data.SUBSIDY_AMT || data.subsidyAmt || 0);
            }
        }

        // Old DS records keep their identity and PAN details unchanged, but
        // all other DS Information fields remain available for editing.
        const lockOldDsIdentity = mode === "old-update";
        const lock = isSubmitted === true && !lockOldDsIdentity;
        $("#dsDetailFormWrap :input:not(.ds-slot-input)").prop("readonly", lock).prop("disabled", function () {
            return lock && ($(this).is("select") || $(this).is("[type='radio']") || $(this).is("[type='checkbox']"));
        });
        $("#DsFullName, #NameAsPerPan, #DsPan").prop("readonly", lock || lockOldDsIdentity);
        $("#panFileInput").prop("disabled", lock || lockOldDsIdentity);
        $("#panFileSlot").toggleClass("ds-slot-readonly", lock || lockOldDsIdentity);
        if (lock) {
            $("#DsTown, #DsTownClass, #BankDocType").trigger("change");
        }

        $("#dsSubmittedBanner").remove();
        if (lock) {
            $("#dsDetailFormWrap").prepend(
                '<div id="dsSubmittedBanner" class="ds-info-banner mb-3">' +
                '<i class="fa-solid fa-circle-info me-2"></i>' +
                'This DS has already been submitted for approval. Fields are read-only.' +
                '</div>'
            );
        }

        const labelMap = {
            "new": "Save New DS",
            "old-update": lock ? "Close" : "Update DS",
            "replace": "Save Replacement DS"
        };
        $("#btnSaveDsDetailLabel").text(labelMap[mode] || "Save DS");
        $("#btnSaveDsDetail").toggle(!lock);
        $("#dsDetailFormWrap").slideDown(180);
    }

    /**
     * Convert an ISO datetime string ("2024-09-01T00:00:00") to a date-input
     * compatible value ("2024-09-01"). Returns "" for null / epoch / 1900 dates.
     */
    function fmtDateInput(val) {
        if (!val) return "";
        const d = new Date(val);
        if (isNaN(d.getTime())) return "";
        if (d.getFullYear() <= 1900) return "";
        return d.toISOString().slice(0, 10);
    }

    function bindDsDetailSave() {

        // ── Back to list ──────────────────────────────────────────────────
        $(document).on("click", "#btnBackToDsList", function () {
            $("#oldDsFormSection").hide();
            $("#oldDsListSection").show();
            $("#dsDetailFormWrap").hide();
            $("#oldDsTableBody tr").removeClass("ds-row-selected");
            $("#dsSubmittedBanner").remove();
            $("#dsDetailFormWrap :input").prop("readonly", false).prop("disabled", false);
            $("#btnSaveDsDetail, #btnSaveDsDetailDraft").show();
        });

        // ── Subsidy toggle ────────────────────────────────────────────────
        $(document).on("change", "#chkSubsidy", function () {
            $("#subsidyAmountWrap").toggle($(this).is(":checked"));
            if (!$(this).is(":checked")) $("#SubsidyAmt").val("").removeClass("is-invalid");
        });

        // ── Town dropdown — loaded once from API when form opens ──────────
        function loadTownDropdown(preselect) {
            const rdsId = state.selection.rds;
            const zoneState = state.selection.state;

            if (!rdsId || !zoneState) return;

            const cacheKey = "townList_" + rdsId + "_" + zoneState;
            const cached = window[cacheKey];
            const $sel = $("#DsTown");

            function buildOptions(list) {
                $sel.empty().append('<option value=""></option>');
                list.forEach(function (t) {
                    const name = t.TOWN_NAME || t.Name || t.name || "";
                    $sel.append('<option value="' + esc(name) + '">' + esc(name) + '</option>');
                });
                $sel.prop("disabled", false);
                if (preselect) $sel.val(preselect);
                $sel.trigger("change");
            }

            if (Array.isArray(cached)) { buildOptions(cached); return; }

            $sel.empty().append('<option value="">Loading…</option>').prop("disabled", true).trigger("change");

            secureApiCall(
                "DSOnboarding/get-town-List-by-rds?zoneState=" + encodeURIComponent(zoneState) +
                "&rdsID=" + encodeURIComponent(rdsId),
                "GET"
            )
                .then(function (response) {
                    const list = Array.isArray(response) ? response :
                        Array.isArray(response.data) ? response.data :
                            Array.isArray(response.result) ? response.result : [];
                    window[cacheKey] = list;
                    buildOptions(list);
                })
                .catch(function () {
                    $sel.empty().append('<option value="">Failed to load</option>')
                        .prop("disabled", true).trigger("change");
                });
        }

        window._loadTownDropdown = loadTownDropdown;

        // ── File slots ────────────────────────────────────────────────────
        initFileSlot("panFileSlot", "panFileInput", "panFilePreview", false);
        initFileSlot("bankDocSlot", "bankDocInput", "bankDocPreview", false);
        initFileSlot("dsPhotoSlot", "dsPhotoInput", "dsPhotoPreview", true);

        // ── Save Draft — personal details only ────────────────────────────
        $("#btnSaveDsDetailDraft").on("click", function () {
            if (!validatePersonalDetails()) return;
            callSaveDsApi(true);
        });

        // ── Save DS — all fields ──────────────────────────────────────────
        $("#btnSaveDsDetail").on("click", function () {
            if (!validateAllDsFields()) return;
            callSaveDsApi(false);
        });
    }

    /* ------------------------------------------------------------------
       VALIDATION HELPERS
    ------------------------------------------------------------------ */

    /** Personal Details only — used by Save Draft */
    function validatePersonalDetails() {
        let valid = true;
        ["#DsFullName", "#DsMobile", "#WhMobile", "#DoJ", "#DsTown", "#DsTownClass"].forEach(function (sel) {
            const empty = !$(sel).val();
            $(sel).toggleClass("is-invalid", empty);
            if (empty) valid = false;
        });
        if (!/^[6-9][0-9]{9}$/.test($("#DsMobile").val())) { $("#DsMobile").addClass("is-invalid"); valid = false; }
        if (!/^[6-9][0-9]{9}$/.test($("#WhMobile").val())) { $("#WhMobile").addClass("is-invalid"); valid = false; }
        if (!valid) toastWarn("Missing fields", "Please fill in all Personal Details before saving a draft.");
        return valid;
    }

    /** All fields — used by Save DS button and Next */

    $("#SubsidyAmt, #DsSalary").on("input", function () {

        let value = Number($(this).val());

        if (value > 100000) {
            $(this).val(100000);
        }

    });

    function validateAllDsFields() {
        let valid = true;
        ["#DsFullName", "#DsMobile", '#WhMobile', "#DoJ", "#DsSalary",
            "#DsTown", "#DsTownClass",
            "#NameAsPerPan", "#DsPan",
            "#AcHolderName", "#AcNumber", "#IFSC", "#BranchName",
            "#BankDocType"
        ].forEach(function (sel) {
            const empty = !$(sel).val();
            $(sel).toggleClass("is-invalid", empty);
            if (empty) valid = false;
        });
        if (!/^[6-9][0-9]{9}$/.test($("#DsMobile").val())) { $("#DsMobile").addClass("is-invalid"); valid = false; }
        if (!/^[6-9][0-9]{9}$/.test($("#WhMobile").val())) { $("#WhMobile").addClass("is-invalid"); valid = false; }
        if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test($("#IFSC").val().toUpperCase())) { $("#IFSC").addClass("is-invalid"); valid = false; }
        if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test($("#DsPan").val().toUpperCase())) { $("#DsPan").addClass("is-invalid"); valid = false; }
        if ($("#chkSubsidy").is(":checked") && !$("#SubsidyAmt").val()) { $("#SubsidyAmt").addClass("is-invalid"); valid = false; }
        if (!valid) toastWarn("Missing or invalid fields", "Please check the highlighted fields and try again.");
        return valid;
    }

    /* ------------------------------------------------------------------
       SHARED FormData BUILDER
    ------------------------------------------------------------------ */

    function buildDsFormData(draftStatus) {
        const s = state.selection;
        const fd = new FormData();


        fd.append("RDSId", s.rds || "");
        fd.append("RDS", "RDS");
        // This field is part of the save-information-ds multipart contract.
        // It must be present even for a new record, where its value is blank.
        fd.append("DSId_DRAFT", state.dsDraftId || "");
        fd.append("DraftStatus", draftStatus);
        // An Old DS update targets the existing record through DSId_DRAFT.
        // For a replacement, OldDSCode contains the DS_ID of the old DS that
        // was selected in the Replace DS dropdown.
        fd.append("OldDSCode", state.dsMode === "replace" && state.replacementDs
            ? (state.replacementDs.DS_ID || state.replacementDs.dsId || "") : "");
        fd.append("IsReplaceDS", state.dsMode === "replace" ? "true" : "false");
        fd.append("Channel", "Urban");
        fd.append("Type", s.type);
        console.log(s.type); //Old / New / Replase
        // Personal
        fd.append("DSName", $("#DsFullName").val().trim());
        fd.append("MobileNo", $("#DsMobile").val().trim());
        fd.append("WhatsAppNo", $("#WhMobile").val().trim());
        fd.append("TownName", $("#DsTown").val() || "");
        fd.append("TownClass", $("#DsTownClass").val() || "");
        fd.append("PopStrata", $("#DsTownClass").val() || "");
        // API contract uses a numeric flag (the working API request sends 0),
        // not the UI labels "Yes" and "No".
        fd.append("OwnerDS", $("input[name='OwnerAsDs']:checked").val() === "Yes" ? "1" : "0");
        fd.append("SubsidyAmount", $("#chkSubsidy").is(":checked") ? ($("#SubsidyAmt").val() || "0") : "0");
        fd.append("DSSalary", $("#DsSalary").val() || "");

        // PAN
        fd.append("NameAsPerPAN", $("#NameAsPerPan").val().trim());
        fd.append("PAN", $("#DsPan").val().trim().toUpperCase());

        // Bank
        fd.append("BankAccountNo", $("#AcNumber").val().trim());
        fd.append("IFSCCode", $("#IFSC").val().trim().toUpperCase());
        fd.append("BankBranchCode", $("#BranchName").val().trim());
        fd.append("DocType", $("#BankDocType").val() || "");

        // Files
        const panFile = $("#panFileInput")[0].files[0];
        const bankDocFile = $("#bankDocInput")[0].files[0];
        const dsPhotoFile = $("#dsPhotoInput")[0].files[0];
        // Preserve the empty multipart fields used by the API's successful
        // request example, but only attach a file when the user selected one.
        if (panFile) fd.append("PANFile", panFile, panFile.name);
        else fd.append("PANFile", "");
        if (bankDocFile) fd.append("BankDocument", bankDocFile, bankDocFile.name);
        else fd.append("BankDocument", "");
        if (dsPhotoFile) fd.append("DSPhoto", dsPhotoFile, dsPhotoFile.name);
        else fd.append("DSPhoto", "");



        return fd;
    }

    /* ------------------------------------------------------------------
       SHARED API CALL
       isDraft = true  → partial save, stay on Step 2
       isDraft = false → full save, advance to Step 3
    ------------------------------------------------------------------ */

    function callSaveDsApi(isDraft) {
        const formData = buildDsFormData(isDraft ? "1" : "2");

        const requestFields = {};
        formData.forEach(function (value, key) {
            requestFields[key] = value instanceof File ? value.name : value;
        });
        console.log("DS information save request:", requestFields);
        callApiWithFiles("DSOnboarding/save-information-ds", "POST", formData)
            .then(function (response) {
                const ok = !response ||
                    response.isValid === true ||
                    response.success === true ||
                    response.status === "success" ||
                    Array.isArray(response);

                if (!ok && response && response.message) {
                    toastWarn("Save failed", response.message);
                    return;
                }

                if (response && response.dsCode) state.savedDsCode = response.dsCode;
                if (response && (response.dS_ID || response.dsIdDraft || response.DSId_DRAFT)) {
                    state.dsDraftId = response.dS_ID || response.dsIdDraft || response.DSId_DRAFT;
                }

                state.dsSaved = true;
                state.dsSavedName = $("#DsFullName").val().trim();
                $("#dsCaption2").text(state.dsSavedName + " · " + (TYPE_LABELS[state.selection.type] || ""));

                if (isDraft) {
                    Swal.fire({
                        icon: "success",
                        title: "Draft saved",
                        text: state.dsSavedName + "'s details have been saved as a draft.",
                        timer: 1800,
                        showConfirmButton: false,
                        customClass: { popup: "ds-swal" }
                    });
                } else {
                    state.maxStepReached = Math.max(state.maxStepReached, 3);
                    goToStep(3);
                }
            })
            .catch(function (xhr) {
                const response = xhr && (xhr.responseJSON || xhr.responseText);
                console.error("DS information save failed:", response || xhr);
                const detail = response && typeof response === "object"
                    ? (response.message || response.title || Object.values(response.errors || {}).flat().join(" "))
                    : response;
                toastWarn("Update DS failed", detail || "The server rejected the update. Check the browser console for the request details.");
            });
    }

    /* ------------------------------------------------------------------
       FILE SLOT HELPERS
       Each slot is a labelled drop-zone that accepts one file at a time.
       photoMode=true shows an image preview circle instead of a name pill.
    ------------------------------------------------------------------ */
    const FILE_MAX_BYTES = 5 * 1024 * 1024;
    const FILE_ACCEPT_ALL = ["application/pdf", "image/jpeg", "image/png"];
    const FILE_ACCEPT_IMAGE = ["image/jpeg", "image/png"];

    function initFileSlot(slotId, inputId, previewId, photoMode) {
        const $slot = $("#" + slotId);
        const $input = $("#" + inputId);
        const $preview = $("#" + previewId);

        // Click on slot triggers file input
        $slot.on("click", function (e) {
            if (!$(e.target).is("input")) $input.trigger("click");
        });

        // Drag-and-drop
        $slot.on("dragover dragenter", function (e) {
            e.preventDefault(); e.stopPropagation();
            $slot.addClass("ds-slot-dragover");
        }).on("dragleave drop", function (e) {
            e.preventDefault(); e.stopPropagation();
            $slot.removeClass("ds-slot-dragover");
            if (e.type === "drop") handleSlotFile(e.originalEvent.dataTransfer.files[0], slotId, previewId, photoMode);
        });

        // Normal file-input change
        $input.on("change", function () {
            if (this.files && this.files[0]) handleSlotFile(this.files[0], slotId, previewId, photoMode);
        });
    }

    function handleSlotFile(file, slotId, previewId, photoMode) {
        if (!file) return;
        const $slot = $("#" + slotId);
        const $preview = $("#" + previewId);
        const allowed = photoMode ? FILE_ACCEPT_IMAGE : FILE_ACCEPT_ALL;

        if (!allowed.includes(file.type)) {
            $slot.addClass("ds-slot-error");
            $preview.html('<span class="ds-slot-err-msg"><i class="fa-solid fa-triangle-exclamation"></i> ' +
                (photoMode ? "Only JPG / PNG allowed." : "Only PDF, JPG or PNG allowed.") + '</span>');
            return;
        }
        if (file.size > FILE_MAX_BYTES) {
            $slot.addClass("ds-slot-error");
            $preview.html('<span class="ds-slot-err-msg"><i class="fa-solid fa-triangle-exclamation"></i> File exceeds 5 MB limit.</span>');
            return;
        }

        $slot.removeClass("ds-slot-error").addClass("ds-slot-filled");

        if (photoMode || file.type.startsWith("image/")) {
            const reader = new FileReader();
            reader.onload = function (ev) {
                if (photoMode) {
                    $("#dsPhotoPreviewWrap").html('<img src="' + ev.target.result + '" alt="DS Photo" class="ds-photo-img ds-preview-open" data-preview-url="' + ev.target.result + '" data-preview-kind="image" data-preview-title="DS Photo">');
                } else {
                    $preview.html('<img src="' + ev.target.result + '" class="ds-slot-img-thumb ds-preview-open" alt="preview" data-preview-url="' + ev.target.result + '" data-preview-kind="image" data-preview-title="Document Preview">');
                }
            };
            reader.readAsDataURL(file);
        } else {
            const reader = new FileReader();
            reader.onload = function (ev) {
                $preview.html(
                    '<div class="ds-slot-pill ds-preview-open" data-preview-url="' + ev.target.result + '" data-preview-kind="pdf" data-preview-title="' + esc(file.name) + '">' +
                    '<i class="fa-solid fa-file-pdf"></i> <span>' + esc(file.name) + '</span>' +
                    '<button type="button" class="ds-slot-remove" data-slot="' + slotId + '" data-preview="' + previewId + '" title="Remove">' +
                    '<i class="fa-solid fa-xmark"></i></button></div>'
                );
            };
            reader.readAsDataURL(file);
        }

        // Remove button
        $preview.off("click.slotRemove").on("click.slotRemove", ".ds-slot-remove", function () {
            clearFileSlot($("#" + slotId).data("slot"));
        });
    }

    function clearFileSlot(slotKey) {
        const map = {
            pan: ["panFileSlot", "panFileInput", "panFilePreview", false],
            bankDoc: ["bankDocSlot", "bankDocInput", "bankDocPreview", false],
            dsPhoto: ["dsPhotoSlot", "dsPhotoInput", "dsPhotoPreview", true]
        };
        const cfg = map[slotKey];
        if (!cfg) return;
        $("#" + cfg[0]).removeClass("ds-slot-filled ds-slot-error");
        $("#" + cfg[1]).val("");
        if (cfg[3]) {
            $("#dsPhotoPreviewWrap").html('<i class="fa-solid fa-user-circle ds-photo-placeholder"></i>');
        } else {
            $("#" + cfg[2]).empty();
        }
    }

    function showStoredFile(slotKey, actualPath, fileName) {
        const documentUrl = getDocumentUrl(actualPath);
        if (!documentUrl) return;

        const map = {
            pan: ["panFileSlot", "panFilePreview", false],
            bankDoc: ["bankDocSlot", "bankDocPreview", false],
            dsPhoto: ["dsPhotoSlot", "dsPhotoPreview", true]
        };
        const cfg = map[slotKey];
        if (!cfg) return;

        $("#" + cfg[0]).removeClass("ds-slot-error").addClass("ds-slot-filled");
        if (cfg[2]) {
            $("#dsPhotoPreviewWrap").html(
                '<img src="' + esc(documentUrl) + '" alt="DS Photo" class="ds-photo-img ds-preview-open" data-preview-url="' + esc(documentUrl) + '" data-preview-kind="image" data-preview-title="' + esc(fileName || "DS Photo") + '">'
            );
            return;
        }

        const isImage = /\.(png|jpe?g|gif|webp)$/i.test(actualPath || fileName || documentUrl);
        if (isImage) {
            $("#" + cfg[1]).html(
                '<a href="' + esc(documentUrl) + '" class="ds-preview-open" target="_blank" rel="noopener noreferrer" data-preview-url="' + esc(documentUrl) + '" data-preview-kind="image" data-preview-title="' + esc(fileName || "Document preview") + '">' +
                '<img src="' + esc(documentUrl) + '" class="ds-slot-img-thumb" alt="' + esc(fileName || "Document preview") + '"></a>'
            );
        } else {
            $("#" + cfg[1]).html(
                '<a class="ds-slot-pill ds-preview-open" href="' + esc(documentUrl) + '" target="_blank" rel="noopener noreferrer" data-preview-url="' + esc(documentUrl) + '" data-preview-kind="pdf" data-preview-title="' + esc(fileName || "View document") + '">' +
                '<i class="fa-solid fa-file"></i> <span>' + esc(fileName || "View document") + '</span></a>'
            );
        }
    }

    function bindFilePreviewModal() {
        $(document).on("click", ".ds-preview-open", function (event) {
            if ($(event.target).closest(".ds-slot-remove").length) return;
            event.preventDefault();

            const $preview = $(this);
            const url = $preview.attr("data-preview-url");
            const kind = $preview.attr("data-preview-kind") || "image";
            const title = $preview.attr("data-preview-title") || "Document Preview";
            if (!url) return;

            $("#dsFilePreviewModalTitle").text(title);
            $("#dsFilePreviewModalBody").html(kind === "pdf"
                ? '<iframe src="' + url + '" title="' + esc(title) + '"></iframe>'
                : '<img src="' + url + '" alt="' + esc(title) + '">');
            $("#dsFilePreviewModal").addClass("active").attr("aria-hidden", "false");
            $("body").css("overflow", "hidden");
        });

        function closeFilePreviewModal() {
            $("#dsFilePreviewModal").removeClass("active").attr("aria-hidden", "true");
            $("#dsFilePreviewModalBody").empty();
            $("body").css("overflow", "");
        }

        $("#btnCloseDsFilePreview").on("click", closeFilePreviewModal);
        $("#dsFilePreviewModal").on("click", function (event) {
            if (event.target === this) closeFilePreviewModal();
        });
        $(document).on("keydown", function (event) {
            if (event.key === "Escape" && $("#dsFilePreviewModal").hasClass("active")) {
                closeFilePreviewModal();
            }
        });
    }

    function getDocumentUrl(actualPath) {
        if (!actualPath) return null;

        const pathStr = String(actualPath).trim();
        if (!pathStr) return null;

        // If it is already a full URL, protocol-relative, data URL or starts with /documents/
        if (/^(https?:|\/\/|data:|\/documents\/)/i.test(pathStr)) {
            return pathStr;
        }

        // Normalize backslashes to forward slashes
        const normalized = pathStr.replace(/\\/g, "/");
        const lowerNorm = normalized.toLowerCase();

        // Possible document root prefixes (all lowercased with trailing slash)
        const possibleRoots = [
            "c:/bisk_farm_api_new/document/sst_document/",
            "c:/bisk_farm_api_new/document/sst_document_isr_si/",
            "c:/bisk_farm_api_new/document/"

        ];

        for (let i = 0; i < possibleRoots.length; i++) {
            const root = possibleRoots[i];
            if (lowerNorm.startsWith(root)) {
                const relativePath = normalized.slice(root.length);
                return "/documents/" + relativePath.split("/").filter(Boolean).map(encodeURIComponent).join("/");
            }
            const idx = lowerNorm.indexOf(root);
            if (idx !== -1) {
                const relativePath = normalized.slice(idx + root.length);
                return "/documents/" + relativePath.split("/").filter(Boolean).map(encodeURIComponent).join("/");
            }
        }

        // Subfolder matchers (e.g. PAN_DOCUMENT, BANK_DOCUMENT, DS_PHOTO)
        const knownFolders = ["pan_document", "bank_document", "ds_photo", "isr_si_photo", "salary_document", "salary_documentt"];
        for (let i = 0; i < knownFolders.length; i++) {
            const folder = knownFolders[i];
            const idx = lowerNorm.indexOf("/" + folder + "/");
            if (idx !== -1) {
                const relativePath = normalized.slice(idx + 1);
                return "/documents/" + relativePath.split("/").filter(Boolean).map(encodeURIComponent).join("/");
            }
            if (lowerNorm.startsWith(folder + "/")) {
                return "/documents/" + normalized.split("/").filter(Boolean).map(encodeURIComponent).join("/");
            }
        }

        // If it does not start with a drive letter, treat as relative path
        if (!/^[a-zA-Z]:\//.test(normalized)) {
            return "/documents/" + normalized.replace(/^\/+/, "").split("/").filter(Boolean).map(encodeURIComponent).join("/");
        }

        // Fallback for full Windows path where specific root wasn't matched
        const parts = normalized.split("/").filter(Boolean);
        if (parts.length >= 2) {
            return "/documents/" + parts.slice(-2).map(encodeURIComponent).join("/");
        }

        return "/documents/" + encodeURIComponent(parts[parts.length - 1] || "");
    }

    /* ----------------------------------------------------------------------
       STEP 3 — ROUTE MASTER (bulk inline grid)
    ---------------------------------------------------------------------- */

    function newBlankRow() {
        return { id: ++rowIdCounter, routeId: "", code: "", name: "", pincode: "", active: "Yes", vanMarket: "No", startDate: "", status: "New", saved: false };
    }

    function createBlankRouteRows() {
        const count = 7;
        return Array.from({ length: count }, newBlankRow);
    }

    function initRouteGrid() {
        state.routeRows = createBlankRouteRows();
        renderRouteGrid();
    }

    function resetRouteData() {
        state.routesLoaded = false;
        state.routesLoading = false;
        state.routeLoadPromise = null;
        state.routes = [];
        state.routesSaved = false;
        state.routeRows = createBlankRouteRows();
        state.deliverySeq = Array(7).fill("");
        state.orderSeq = Array(7).fill("");
        state.visitDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
        state.visitPlanLoaded = false;
        state.visitPlanLoading = false;
        state.visitPlanSaved = false;
    }

    function loadTaggedRoutes() {
        const rdsId = state.selection.rds;
        const dsId = state.dsDraftId;
        if (!rdsId || !dsId) return Promise.resolve([]);
        const taggedRoutesKey = String(rdsId) + "_" + String(dsId);
        if (state.taggedRoutesRdsId === taggedRoutesKey && !state.taggedRoutesLoading) {
            return Promise.resolve(state.taggedRoutes);
        }

        state.taggedRoutesLoading = true;
        return secureApiCall(TAGGED_ROUTE_LIST_API + "?RDS_ID=" + encodeURIComponent(rdsId) + "&dsId=" + encodeURIComponent(dsId), "GET")
            .then(function (response) {
                const list = Array.isArray(response) ? response :
                    (response && (response.data || response.result)) || [];


                // Route codes are not unique. Keep every record and use ROUTE_ID as
                // the dropdown value so the selected record can be identified exactly.
                state.taggedRoutes = list;
                state.taggedRoutesRdsId = taggedRoutesKey;
                return state.taggedRoutes;
            })
            .catch(function () {
                state.taggedRoutes = [];
                state.taggedRoutesRdsId = taggedRoutesKey;
                toastWarn("Routes unavailable", "Could not retrieve the tagged route list.");
                return [];
            })
            .then(function (routes) {
                state.taggedRoutesLoading = false;
                renderRouteGrid();
                return routes;
            });
    }

    function isRouteGridReadOnly() {
        return state.selection.type === "Replace" && state.selection.type === "New";
    }

    function canAddOrDeleteRouteRows() {
        if (isRouteGridReadOnly()) return false;

        // ADD/DELETE permissions are restricted only for the Old DS route flow.
        return state.dsMode !== "old-update" || hasDsPermission("ALLOW_NEW_ROUTE");
    }

    function loadRoutesOnFirstEntry() {
        loadTaggedRoutes();

        if (state.routesLoaded) return Promise.resolve();
        if (state.routesLoading) return state.routeLoadPromise || Promise.resolve();
        if (!state.selection.rds || !state.dsDraftId) return Promise.resolve();

        state.routesLoading = true;
        $("#btnNextStep").prop("disabled", true);

        // const url = "DSOnboarding/get-ds-unapprove-by-id?RDS_ID=" +get-ds-unapprove-by-id
        //     encodeURIComponent(state.selection.rds) +
        //     "&DS_ID=" + encodeURIComponent(state.dsDraftId) +
        //     "&ACTION=DS_ROUTE";

        const url = "DSOnboarding/get-ds-route-by-asm?asId=" + encodeURIComponent(USP_USER_IDN) +
            "&rdsId=" + encodeURIComponent(state.selection.rds) + "&dsId=" + encodeURIComponent(state.dsDraftId);


        state.routeLoadPromise = secureApiCall(url, "GET")
            .then(function (response) {
                const list = Array.isArray(response) ? response :
                    (response && (response.data || response.result)) || [];

                state.routeRows = list.map(function (route) {
                    return {
                        id: ++rowIdCounter,
                        routeId: String(route.ROUTE_ID ?? route.RouteId ?? route.routeId ?? ""),
                        code: String(route.ROUTE_CODE ?? route.RouteCode ?? route.routeCode ?? "").toUpperCase(),
                        name: route.ROUTE_NAME ?? route.RouteName ?? route.routeName ?? "",
                        pincode: route.PIN_NO ?? route.PinNo ?? route.pinNo ?? "",
                        active: route.ROUTE_STAT ?? route.RouteStat ?? route.routeStat ?? "No",
                        vanMarket: route.VAN_MRKT ?? route.VanMrkt ?? route.vanMrkt ?? "No",
                        startDate: fmtDateInput(route.RT_START_DATE ?? route.RtStartDate ?? route.rtStartDate),
                        status: route.STATUS ?? route.Status ?? route.status ?? "Saved",
                        saved: true
                    };
                });
                const hasSavedRoutes = state.routeRows.length > 0;
                if (!hasSavedRoutes) {
                    state.routeRows = createBlankRouteRows();
                }
                state.routes = hasSavedRoutes ? state.routeRows.map(function (route) {
                    return {
                        code: route.code,
                        name: route.name,
                        pincode: route.pincode,
                        active: route.active,
                        vanMarket: route.vanMarket,
                        startDate: route.startDate
                    };
                }) : [];
                state.routesLoaded = true;
                renderRouteGrid();
            })
            .catch(function () {
                toastWarn("Routes unavailable", "Could not retrieve the saved route information.");
            })
            .then(function () {
                state.routesLoading = false;
                $("#btnNextStep").prop("disabled", false);
            });

        return state.routeLoadPromise;
    }
    function renderRouteGrid() {

        const $body = $("#dsRouteGridBody").empty();
        const readOnly = isRouteGridReadOnly();

        // =========================================================
        // DEFAULT: GENERATE 7 ROWS
        // =========================================================
        while (state.routeRows.length < MAX_ROUTE_COUNT) {
            state.routeRows.push(newBlankRow());
        }

        // Never allow more than MAX_ROUTE_COUNT rows
        if (state.routeRows.length > MAX_ROUTE_COUNT) {
            state.routeRows = state.routeRows.slice(0, MAX_ROUTE_COUNT);
        }

        // =========================================================
        // RENDER ROWS
        // =========================================================
        state.routeRows.forEach(function (row, idx) {


            const $tr = $(
                '<tr data-row-id="' + row.id + '" class="' +
                (row.saved ? "" : "ds-grid-row-new") +
                '"></tr>'
            );

            // =====================================================
            // ROUTE CODE DROPDOWN
            // =====================================================
            $tr.append(
                gridCell(
                    routeCodeSelectHtml(
                        row.routeId,
                        row.code
                    )
                )
            );

            // =====================================================
            // ROUTE CODE - READ ONLY
            // =====================================================
            $tr.append(
                gridCell(
                    readOnlyInputHtml(
                        "code",
                        row.code
                    )
                )
            );

            // =====================================================
            // PIN CODE - EDITABLE
            // =====================================================

            if (row.pincode.length < 6) {

                $tr.append(
                    gridCell(
                        '<input type="text" ' +
                        'class="form-control" ' +
                        'data-field="pincode" ' +
                        'value="' + esc(row.pincode || "") + '" ' +
                        'maxlength="6" ' +
                        'inputmode="numeric" ' +
                        'autocomplete="postal-code" />'
                    )
                );
            } else {
                $tr.append(
                    gridCell(
                        readOnlyInputHtml(
                            "pincode",
                            row.pincode
                        )
                    )
                );
            }
            // =====================================================
            // START DATE - READ ONLY
            // =====================================================
            $tr.append(
                gridCell(
                    readOnlyDateHtml(
                        "startDate",
                        row.startDate
                    )
                )
            );

            // =====================================================
            // DELETE BUTTON
            // =====================================================
            $tr.append(
                '<td class="ds-col-action">' +
                (
                    canAddOrDeleteRouteRows()
                        ? '<button type="button" ' +
                        'class="ds-row-action-btn ds-btn-remove-row" ' +
                        'title="Remove row">' +
                        '<i class="fa-solid fa-trash"></i>' +
                        '</button>'
                        : ''
                ) +
                '</td>'
            );

            if (readOnly) {
                $tr.find(".ds-col-action").empty();
            }

            $body.append($tr);
        });

        // =========================================================
        // INITIALIZE SELECT2
        // =========================================================
        $body.find("select[data-field='code']").select2({
            theme: "default",
            width: "100%",
            placeholder: "Select Route Code"
        });

        // =========================================================
        // ROUTE CODE CHANGE
        // =========================================================
        $body
            .off(
                "change.routeCode",
                "select[data-field='code']"
            )
            .on(
                "change.routeCode",
                "select[data-field='code']",
                function () {

                    const $select = $(this);
                    const $tr = $select.closest("tr");

                    const rowId = parseInt(
                        $tr.attr("data-row-id"),
                        10
                    );

                    const row = state.routeRows.find(function (r) {
                        return r.id === rowId;
                    });

                    if (!row) return;

                    const routeId = String(
                        $select.val() || ""
                    ).trim();

                    // =================================================
                    // FIND SELECTED ROUTE
                    // =================================================
                    const taggedRoute = state.taggedRoutes.find(function (route) {

                        return String(
                            route.ROUTE_ID ??
                            route.RouteId ??
                            route.routeId ??
                            ""
                        ).trim() === routeId;

                    });

                    const code = String(
                        taggedRoute &&
                        (
                            taggedRoute.ROUTE_CODE ??
                            taggedRoute.RouteCode ??
                            taggedRoute.routeCode
                        ) ||
                        ""
                    )
                        .trim()
                        .toUpperCase();

                    // =================================================
                    // RESET CURRENT ROW
                    // =================================================
                    row.routeId = routeId;
                    row.code = code;
                    row.name = "";
                    row.pincode = "";
                    row.startDate = "";
                    row.active = "Yes";
                    row.vanMarket = "No";
                    row.saved = false;
                    row.status = "New";

                    $tr.find(
                        "input[data-field='code']"
                    ).val("");

                    $tr.find(
                        "input[data-field='pincode']"
                    ).val("");

                    $tr.find(
                        "input[data-field='startDate']"
                    ).val("");

                    $tr.addClass("ds-grid-row-new");

                    // =================================================
                    // NO ROUTE SELECTED
                    // =================================================
                    if (!routeId) {
                        updateRouteCaption();
                        return;
                    }

                    // =================================================
                    // USE LOCAL TAGGED ROUTE DATA FIRST
                    // =================================================
                    if (taggedRoute) {

                        const routeName =
                            taggedRoute.ROUTE_NAME ??
                            taggedRoute.RouteName ??
                            taggedRoute.routeName ??
                            "";

                        const pinCode =
                            taggedRoute.PIN_NO ??
                            taggedRoute.PinNo ??
                            taggedRoute.pinNo ??
                            "";

                        const startDateRaw =
                            taggedRoute.RT_START_DATE ??
                            taggedRoute.StartDate ??
                            taggedRoute.startDate ??
                            "";

                        const routeStatus =
                            taggedRoute.ROUTE_STAT ??
                            taggedRoute.RouteStat ??
                            taggedRoute.routeStat;

                        const vanMarket =
                            taggedRoute.VAN_MRKT ??
                            taggedRoute.VanMrkt ??
                            taggedRoute.vanMarket;

                        // =================================================
                        // UPDATE STATE
                        // =================================================
                        row.name = String(routeName);
                        row.pincode = String(pinCode);
                        row.startDate = startDateRaw
                            ? fmtDateInput(startDateRaw)
                            : "";

                        row.active =
                            routeStatus === false ||
                                routeStatus === 0 ||
                                String(routeStatus).toLowerCase() === "false"
                                ? "No"
                                : "Yes";

                        row.vanMarket =
                            vanMarket === true ||
                                vanMarket === 1 ||
                                String(vanMarket).toLowerCase() === "true"
                                ? "Yes"
                                : "No";

                        // =================================================
                        // UPDATE DOM
                        // =================================================
                        $tr.find(
                            "input[data-field='code']"
                        ).val(row.code);

                        $tr.find(
                            "input[data-field='pincode']"
                        ).val(row.pincode);

                        $tr.find(
                            "input[data-field='startDate']"
                        ).val(row.startDate);

                        const rowIndex =
                            state.routeRows.findIndex(function (r) {
                                return r.id === row.id;
                            });

                        console.log("Selected Route:", {
                            row: rowIndex + 1,
                            routeId: row.routeId,
                            code: row.code,
                            name: row.name,
                            pinCode: row.pincode,
                            startDate: row.startDate,
                            active: row.active,
                            vanMarket: row.vanMarket,
                            apiData: taggedRoute
                        });
                    }

                    // =================================================
                    // API CALL - GET SELECTED ROUTE DETAILS
                    // =================================================
                    secureApiCall(
                        TAGGED_ROUTE_LIST_API +
                        "?RDS_ID=" +
                        encodeURIComponent(state.selection.rds) +
                        "&routeId=" +
                        encodeURIComponent(routeId) +
                        "&dsId=" +
                        encodeURIComponent(state.dsDraftId),
                        "GET"
                    )
                        .then(function (response) {

                            const list =
                                Array.isArray(response)
                                    ? response
                                    : (
                                        response &&
                                        (
                                            response.data ||
                                            response.result
                                        )
                                    ) || [];

                            const selected = list[0];

                            // =================================================
                            // ROUTE WAS CHANGED BEFORE API RETURNED
                            // =================================================
                            if (
                                !selected ||
                                row.routeId !== routeId ||
                                String($select.val() || "").trim() !== routeId
                            ) {
                                return;
                            }

                            // =================================================
                            // UPDATE ROUTE CODE
                            // =================================================
                            row.code = String(
                                selected.ROUTE_CODE ??
                                selected.RouteCode ??
                                selected.routeCode ??
                                row.code
                            )
                                .trim()
                                .toUpperCase();

                            // =================================================
                            // UPDATE ROUTE NAME
                            // =================================================
                            row.name = String(
                                selected.ROUTE_NAME ??
                                selected.RouteName ??
                                selected.routeName ??
                                ""
                            );

                            // =================================================
                            // UPDATE PIN CODE
                            // =================================================
                            row.pincode = String(
                                selected.PIN_NO ??
                                selected.PinNo ??
                                selected.pinNo ??
                                ""
                            );

                            // =================================================
                            // UPDATE START DATE
                            // =================================================
                            row.startDate = fmtDateInput(
                                selected.RT_START_DATE ??
                                selected.StartDate ??
                                selected.startDate ??
                                ""
                            );

                            // =================================================
                            // UPDATE DOM
                            // =================================================
                            $tr.find(
                                "input[data-field='code']"
                            ).val(row.code);

                            $tr.find(
                                "input[data-field='pincode']"
                            ).val(row.pincode);

                            $tr.find(
                                "input[data-field='startDate']"
                            ).val(row.startDate);

                            console.log("Route API Updated:", {
                                row: idx + 1,
                                routeId: row.routeId,
                                code: row.code,
                                name: row.name,
                                pincode: row.pincode,
                                startDate: row.startDate
                            });

                            updateRouteCaption();
                        })
                        .catch(function (error) {

                            console.warn(
                                "Unable to load route details:",
                                error
                            );

                            // Local tagged route data remains available
                            updateRouteCaption();
                        });

                    updateRouteCaption();
                }
            );

        // =========================================================
        // PIN CODE CHANGE
        // =========================================================
        $body
            .off(
                "input.pinCode",
                "input[data-field='pincode']"
            )
            .on(
                "input.pinCode",
                "input[data-field='pincode']",
                function () {

                    const $input = $(this);
                    const $tr = $input.closest("tr");

                    const rowId = parseInt(
                        $tr.attr("data-row-id"),
                        10
                    );

                    const row = state.routeRows.find(function (r) {
                        return r.id === rowId;
                    });

                    if (!row) return;

                    // =================================================
                    // ONLY NUMBERS
                    // MAXIMUM 6 DIGITS
                    // =================================================
                    const pinCode = String(
                        $input.val() || ""
                    )
                        .replace(/\D/g, "")
                        .substring(0, 6);

                    // Update input
                    $input.val(pinCode);

                    // =================================================
                    // IMPORTANT:
                    // UPDATE STATE
                    // =================================================
                    row.pincode = pinCode;

                    // Mark row changed
                    row.saved = false;
                    row.status = "New";

                    $tr.addClass("ds-grid-row-new");

                    // Invalid until exactly 6 digits
                    $tr.toggleClass(
                        "ds-grid-row-invalid",
                        pinCode.length !== 6
                    );

                    console.log("Pin Code Changed:", {
                        rowId: row.id,
                        routeCode: row.code,
                        pinCode: row.pincode
                    });
                }
            );

        // =========================================================
        // DELETE ROW
        // =========================================================
        $body.find(".ds-btn-remove-row").on(
            "click",
            function () {

                if (readOnly) return;

                const rowId = parseInt(
                    $(this)
                        .closest("tr")
                        .attr("data-row-id"),
                    10
                );

                if (state.routeRows.length === 1) {

                    state.routeRows = [
                        newBlankRow()
                    ];

                } else {

                    state.routeRows =
                        state.routeRows.filter(function (r) {
                            return r.id !== rowId;
                        });
                }

                renderRouteGrid();

                // =================================================
                // ADD ROUTE BUTTON
                // =================================================
                if (
                    state.selection.type === "Old" &&
                    hasDsPermission("ALLOW_NEW_ROUTE")
                ) {
                    $("#btnOpenAddDsRouteModal").show();
                }
            }
        );

        // =========================================================
        // UPDATE CAPTION
        // =========================================================
        updateRouteCaption();

        // =========================================================
        // SAVE BUTTON
        // =========================================================
        $("#btnSaveRoutes").toggle(!readOnly);
    }
    // function renderRouteGrid() {
    //     const $body = $("#dsRouteGridBody").empty();
    //     const readOnly = isRouteGridReadOnly();

    //     // =========================================================
    //     // DEFAULT: GENERATE 7 ROWS
    //     // =========================================================
    //     while (state.routeRows.length < MAX_ROUTE_COUNT) {
    //         state.routeRows.push(newBlankRow());
    //     }

    //     // Never allow more than MAX_ROUTE_COUNT rows
    //     if (state.routeRows.length > MAX_ROUTE_COUNT) {
    //         state.routeRows = state.routeRows.slice(0, MAX_ROUTE_COUNT);
    //     }

    //     // =========================================================
    //     // RENDER ROWS
    //     // =========================================================
    //     state.routeRows.forEach((row, idx) => {

    //         console.log("Row Number:", idx + 1);

    //         const $tr = $('<tr data-row-id="' + row.id + '" class="' +
    //             (row.saved ? "" : "ds-grid-row-new") +
    //             '"></tr>');

    //         $tr.append(
    //             gridCell(routeCodeSelectHtml(row.routeId, row.code))
    //         );

    //         $tr.append(
    //             gridCell(readOnlyInputHtml("code", row.code))
    //         );

    //         $tr.append(
    //             gridCell(
    //                 '<input type="text" class="form-control" ' +
    //                 'data-field="pincode" ' +
    //                 'value="' + esc(row.pincode || "") + '" ' +
    //                 'maxlength="6" />'
    //             )
    //         );

    //         $tr.append(
    //             gridCell(readOnlyDateHtml("startDate", row.startDate))
    //         );

    //         $tr.append(
    //             '<td class="ds-col-action">' +
    //             (
    //                 canAddOrDeleteRouteRows()
    //                     ? '<button type="button" class="ds-row-action-btn ds-btn-remove-row" title="Remove row">' +
    //                     '<i class="fa-solid fa-trash"></i>' +
    //                     '</button>'
    //                     : ''
    //             ) +
    //             '</td>'
    //         );

    //         if (readOnly) {
    //             $tr.find(".ds-col-action").empty();
    //         }

    //         $body.append($tr);
    //     });

    //     // =========================================================
    //     // SELECT2
    //     // =========================================================
    //     $body.find("select[data-field='code']").select2({
    //         theme: "default",
    //         width: "100%",
    //         placeholder: "Select Route Code"
    //     });

    //     // =========================================================
    //     // ROUTE CODE CHANGE
    //     // =========================================================
    //     $body.off("change.routeCode", "select[data-field='code']")
    //         .on("change.routeCode", "select[data-field='code']", function () {

    //             const $select = $(this);
    //             const $tr = $select.closest("tr");

    //             const rowId = parseInt(
    //                 $tr.data("row-id"),
    //                 10
    //             );

    //             const row = state.routeRows.find(
    //                 r => r.id === rowId
    //             );

    //             if (!row) return;

    //             const routeId = String(
    //                 $select.val() || ""
    //             ).trim();

    //             // =====================================================
    //             // FIND ROUTE
    //             // =====================================================
    //             const taggedRoute = state.taggedRoutes.find(function (route) {

    //                 return String(
    //                     route.ROUTE_ID ??
    //                     route.RouteId ??
    //                     route.routeId ??
    //                     ""
    //                 ).trim() === routeId;

    //             });

    //             const code = String(
    //                 taggedRoute &&
    //                 (
    //                     taggedRoute.ROUTE_CODE ??
    //                     taggedRoute.RouteCode ??
    //                     taggedRoute.routeCode
    //                 ) ||
    //                 ""
    //             ).trim().toUpperCase();

    //             // =====================================================
    //             // CLEAR CURRENT ROW
    //             // =====================================================
    //             row.routeId = routeId;
    //             row.code = code;
    //             row.name = "";
    //             row.pincode = "";
    //             row.startDate = "";
    //             row.active = "Yes";
    //             row.vanMarket = "No";
    //             row.saved = false;
    //             row.status = "New";

    //             //$tr.find("input[data-field='name']").val("");
    //             $tr.find("input[data-field='code']").val("");
    //             $tr.find("input[data-field='pincode']").val("");
    //             $tr.find("input[data-field='startDate']").val("");

    //             $tr.addClass("ds-grid-row-new");

    //             // No route selected
    //             if (!routeId) {
    //                 updateRouteCaption();
    //                 return;
    //             }

    //             // =====================================================
    //             // FIRST: USE LOCAL TAGGED ROUTE DATA
    //             // =====================================================
    //             if (taggedRoute) {

    //                 const routeName =
    //                     taggedRoute.ROUTE_NAME ??
    //                     taggedRoute.RouteName ??
    //                     taggedRoute.routeName ??
    //                     "";

    //                 const pinCode =
    //                     taggedRoute.PIN_NO ??
    //                     taggedRoute.PinNo ??
    //                     taggedRoute.pinNo ??
    //                     "";

    //                 const startDateRaw =
    //                     taggedRoute.RT_START_DATE ??
    //                     taggedRoute.StartDate ??
    //                     taggedRoute.startDate ??
    //                     "";

    //                 const routeStatus =
    //                     taggedRoute.ROUTE_STAT ??
    //                     taggedRoute.RouteStat ??
    //                     taggedRoute.routeStat;

    //                 const vanMarket =
    //                     taggedRoute.VAN_MRKT ??
    //                     taggedRoute.VanMrkt ??
    //                     taggedRoute.vanMarket;

    //                 row.name = String(routeName);
    //                 row.pincode = String(pinCode);

    //                 row.startDate = startDateRaw
    //                     ? fmtDateInput(startDateRaw)
    //                     : "";

    //                 row.active =
    //                     routeStatus === false ||
    //                         routeStatus === 0 ||
    //                         String(routeStatus).toLowerCase() === "false"
    //                         ? "No"
    //                         : "Yes";

    //                 row.vanMarket =
    //                     vanMarket === true ||
    //                         vanMarket === 1 ||
    //                         String(vanMarket).toLowerCase() === "true"
    //                         ? "Yes"
    //                         : "No";

    //                 // =================================================
    //                 // UPDATE DOM
    //                 // =================================================
    //                 //SAIKAT MONDAL START
    //                 // $tr.find("input[data-field='name']")
    //                 //     .val(row.name);
    //                 $tr.find("input[data-field='code']")
    //                     .val(row.code);
    //                 //SAIKAT MONDAL END 
    //                 $tr.find("input[data-field='pincode']")
    //                     .val(row.pincode);

    //                 $tr.find("input[data-field='startDate']")
    //                     .val(row.startDate);

    //                 const rowIndex = state.routeRows.findIndex(function (r) {
    //                     return r.id === row.id;
    //                 });
    //                 console.log("Selected Route:", {
    //                     row: rowIndex + 1,
    //                     routeId: row.routeId,
    //                     code: row.code,
    //                     name: row.name,
    //                     pinCode: row.pincode,
    //                     startDate: row.startDate,
    //                     active: row.active,
    //                     vanMarket: row.vanMarket,
    //                     apiData: taggedRoute
    //                 });
    //             }

    //             // =====================================================
    //             // API CALL
    //             // =====================================================
    //             secureApiCall(
    //                 TAGGED_ROUTE_LIST_API +
    //                 "?RDS_ID=" +
    //                 encodeURIComponent(state.selection.rds) +
    //                 "&routeId=" +
    //                 encodeURIComponent(routeId)+
    //                 "&dsId=" +
    //                 encodeURIComponent(state.dsDraftId) ,
    //                 "GET"
    //             )
    //                 .then(function (response) {

    //                     const list = Array.isArray(response)
    //                         ? response
    //                         : (
    //                             response &&
    //                             (
    //                                 response.data ||
    //                                 response.result
    //                             )
    //                         ) || [];

    //                     const selected = list[0];

    //                     // Selected route changed while API was running
    //                     if (
    //                         !selected ||
    //                         row.routeId !== routeId ||
    //                         String($select.val() || "").trim() !== routeId
    //                     ) {
    //                         return;
    //                     }

    //                     row.code = String(
    //                         selected.ROUTE_CODE ??
    //                         selected.RouteCode ??
    //                         selected.routeCode ??
    //                         row.code
    //                     ).trim().toUpperCase();

    //                     row.name = String(
    //                         selected.ROUTE_NAME ??
    //                         selected.RouteName ??
    //                         selected.routeName ??
    //                         ""
    //                     );

    //                     row.pincode = String(
    //                         selected.PIN_NO ??
    //                         selected.PinNo ??
    //                         selected.pinNo ??
    //                         ""
    //                     );

    //                     row.startDate = fmtDateInput(
    //                         selected.RT_START_DATE ??
    //                         selected.StartDate ??
    //                         selected.startDate ??
    //                         ""
    //                     );

    //                     // =================================================
    //                     // UPDATE DOM FROM API
    //                     // =================================================
    //                     // $tr.find("input[data-field='name']")
    //                     //     .val(row.name);
    //                     //data-field
    //                     $tr.find("input[data-field='code']")
    //                         .val(row.code);

    //                     $tr.find("input[data-field='pincode']")
    //                         .val(row.pincode);

    //                     $tr.find("input[data-field='startDate']")
    //                         .val(row.startDate);

    //                     console.log("Route API Updated:", {
    //                         row: idx + 1,
    //                         routeId: row.routeId,
    //                         code: row.code,
    //                         name: row.name,
    //                         pincode: row.pincode,
    //                         startDate: row.startDate
    //                     });

    //                     updateRouteCaption();
    //                 })
    //                 .catch(function (error) {

    //                     console.warn(
    //                         "Unable to load route details:",
    //                         error
    //                     );

    //                     // Local tagged route data remains available
    //                     updateRouteCaption();
    //                 });

    //             updateRouteCaption();
    //         });

    //     // =========================================================
    //     // DELETE ROW
    //     // =========================================================
    //     $body.find(".ds-btn-remove-row").on("click", function () {

    //         if (readOnly) return;

    //         const rowId = parseInt(
    //             $(this).closest("tr").data("row-id"),
    //             10
    //         );

    //         if (state.routeRows.length === 1) {

    //             state.routeRows = [
    //                 newBlankRow()
    //             ];

    //         } else {

    //             state.routeRows =
    //                 state.routeRows.filter(
    //                     r => r.id !== rowId
    //                 );
    //         }

    //         renderRouteGrid();

    //         // Hide Add Route button after delete
    //         alert('Test Test');


    //     });

    //     // =========================================================
    //     // CAPTION / SAVE BUTTON
    //     // =========================================================
    //     updateRouteCaption();

    //     $("#btnSaveRoutes").toggle(!readOnly);
    // }
    function gridCell(html) { return "<td>" + html + "</td>"; }

    function routeCodeSelectHtml(routeIdValue, codeValue) {
        const routeId = String(routeIdValue || "");
        const code = String(codeValue || "").toUpperCase();

        const hasCurrentRoute = state.taggedRoutes.some(function (route) {
            return String(
                route.ROUTE_ID ||
                route.RouteId ||
                route.routeId ||
                ""
            ) === routeId;
        });

        let options = '<option value="">Select Route</option>';

        options += state.taggedRoutes.map(function (route) {

            const routeName =
                route.ROUTE_NAME ||
                route.RouteName ||
                route.routeName ||
                "";

            const selectedRouteId = String(
                route.ROUTE_ID ||
                route.RouteId ||
                route.routeId ||
                ""
            );

            const selected =
                selectedRouteId === routeId ? " selected" : "";

            return (
                '<option value="' + esc(selectedRouteId) + '"' +
                selected +
                '>' +
                esc(routeName) +
                '</option>'
            );

        }).join("");

        return '<select class="form-select" data-field="code">' +
            options +
            '</select>';
    }

    function editableInputHtml(field, value) {
        return '<input type="text" class="form-control" ' +
            'data-field="' + field + '" ' +
            'value="' + esc(value) + '">';
    }
    function readOnlyInputHtml(field, value) {
        return '<input type="text" class="form-control" data-field="' + field + '" value="' + esc(value) + '" readonly>';
    }
    function readOnlyDateHtml(field, value) {
        return '<input type="date" class="form-control" data-field="' + field + '" value="' + esc(value) + '" readonly>';
    }

    function maybeAppendTrailingRow(changedRowId) {
        const lastRow = state.routeRows[state.routeRows.length - 1];
        if (state.routeRows.length < MAX_ROUTE_COUNT && lastRow.id === changedRowId && lastRow.code.trim() !== "" && lastRow.name.trim() !== "") {
            state.routeRows.push(newBlankRow());
            renderRouteGrid();
        }
    }

    function bindRouteGridToolbar() {
        // $("#btnAdd5Rows").on("click", function () {
        //     if (!canAddOrDeleteRouteRows()) return;
        //     if (state.routeRows.length >= MAX_ROUTE_COUNT) {
        //         toastWarn("Maximum routes reached", "You can add a maximum of " + MAX_ROUTE_COUNT + " routes.");
        //         return;
        //     }
        //     state.routeRows.push(newBlankRow());
        //     renderRouteGrid();
        // });

        $("#btnSaveRoutes").on("click", function () {
            if (isRouteGridReadOnly()) return;

            const filled = state.routeRows.filter(r => r.code.trim() || r.name.trim());
            let valid = true;
            const codes = new Set();
            const names = new Set();

            filled.forEach(row => {
                const code = row.code.trim().toUpperCase();
                const name = row.name.trim().toUpperCase();
                const rowValid = code && code.length <= 3 && name && row.pincode.trim().length === 6 && row.startDate;

                $('#dsRouteGridBody tr[data-row-id="' + row.id + '"]').toggleClass("ds-grid-row-invalid", !rowValid);
                if (!rowValid) valid = false;
                if (codes.has(code) || names.has(name)) valid = false;
                codes.add(code);
                names.add(name);
            });

            if (filled.length < MIN_ROUTE_COUNT) {
                toastWarn("Minimum routes required", "Add at least one route before saving.");
                return;
            }
            if (filled.length > MAX_ROUTE_COUNT) {
                toastWarn("Maximum routes exceeded", "You can save a maximum of " + MAX_ROUTE_COUNT + " routes.");
                return;
            }
            if (!valid) {
                toastWarn("Check route rows", "Each route needs a unique Route Code (maximum 3 characters), a unique Route Name, a 6-digit Pin Code, and a Start Date.");
                return;
            }

            const rdsId = Number(state.selection.rds);
            const soId = Number(state.selection.so);
            const dsId = Number(state.dsDraftId);
            //alert('RDS-'+rdsId + 'SO ID- ' + soId + 'DS' + dsId)
            if (!rdsId || !soId || !dsId) {
                toastWarn("Missing route details", "RDS, SO, or DS ID is missing. Return to DS Information and save it again.");
                return;
            }

            const payload = {
                rdsId: rdsId,
                soId: soId,
                routes: filled.map(function (row) {
                    return {
                        routeCode: row.code.trim().toUpperCase(),
                        routeName: row.name.trim(),
                        dsId: dsId,
                        pinNo: row.pincode.trim(),
                        isActive: row.active === "Yes",
                        isVanMarket: row.vanMarket === "Yes",
                        startDate: row.startDate + "T00:00:00.000Z"
                    };
                })
            };
            const $button = $(this).prop("disabled", true);
            secureApiCall("DSOnboarding/insert-update-route-dS", "POST", JSON.stringify(payload))
                .then(function (response) {


                    // Handle array response and check for PascalCase "Success"
                    // If response is an array, grab the first element
                    const res = Array.isArray(response) ? response[0] : response;

                    if (res && res.Success === false) {
                        toastWarn("Routes not saved", res.Message || "The API could not save the routes.");
                        Swal.fire({
                            icon: "error",
                            title: "Error saving routes",
                            // Display the actual database error message (e.g., "Minimum 3 routes are required...")
                            text: res.Message || ("Failed to save " + state.routes.length + " route(s) to Route Master."),
                            timer: 3000,
                            showConfirmButton: true, // Recommended for errors so users can read it carefully
                            customClass: { popup: "ds-swal" }
                        });
                        return;
                    }

                    filled.forEach(function (row) {
                        row.saved = true;
                        row.status = "Saved";
                    });
                    state.routes = filled.map(function (row) {
                        return { code: row.code.trim().toUpperCase(), name: row.name.trim(), pincode: row.pincode.trim(), active: row.active, vanMarket: row.vanMarket, startDate: row.startDate };
                    });
                    state.routesSaved = true;
                    renderRouteGrid();
                    updateRouteCaption();

                    Swal.fire({
                        icon: "success",
                        title: "Routes saved",
                        text: state.routes.length + " route(s) saved to Route Master.",
                        timer: 1600,
                        showConfirmButton: false,
                        customClass: { popup: "ds-swal" }
                    });
                })
                .catch(function () { /* secureApiCall displays the API error */ })
                .then(function () { $button.prop("disabled", false); });
        });
    }

    function bindAddDsRouteModal() {
        const $modal = $("#addDsRouteModal");
        const $routeCode = $("#modalDsRouteCode");
        //const $startDate = $("#modalDsRouteStartDate");

        function getCurrentDate() {
            const now = new Date();
            const month = String(now.getMonth() + 1).padStart(2, "0");
            const day = String(now.getDate()).padStart(2, "0");
            return now.getFullYear() + "-" + month + "-" + day;
        }

        function clearRouteForm() {
            $routeCode.val("");
            $("#modalDsRouteName, #modalDsRoutePin").val("");
            //$("#modalDsRouteStartDate").val(getCurrentDate());
        }

        function closeModal() {
            $modal.removeClass("is-open").attr("aria-hidden", "true");
            clearRouteForm();
        }

        $("#btnOpenAddDsRouteModal").on("click", function () {
            if (isRouteGridReadOnly()) return;
            clearRouteForm();
            $modal.addClass("is-open").attr("aria-hidden", "false");
            $routeCode.trigger("focus");
        });

        $routeCode.on("input", function () {
            this.value = this.value.toUpperCase().replace(/[^A-Z]/g, "");
        });

        // $startDate.on("click", function () {
        //     if (typeof this.showPicker === "function") {
        //         try {
        //             this.showPicker();
        //         } catch (error) {
        //             // The browser will open the native picker from the click itself.
        //         }
        //     }
        // });

        $("#btnCloseAddDsRouteModal, #btnCancelAddDsRouteModal").on("click", closeModal);
        $modal.on("click", function (event) { if (event.target === this) closeModal(); });

        $("#btnSaveAddDsRoute").on("click", function () {


            if (!state.selection.rds || !state.selection.so || !state.dsDraftId) {
                toastWarn("Missing DS details", "Save the DS information before saving a route.");
                return;
            }

            const routeName = String($("#modalDsRouteName").val() || "").trim();
            const pinNo = String($("#modalDsRoutePin").val() || "").trim();
            // const startDate = String($("#modalDsRouteStartDate").val() || "").trim();

            if (!routeName || !/^\d{6}$/.test(pinNo)) {
                toastWarn("Invalid route", "Enter a Route Name and 6-digit Pin Code.");
                return;
            }
            if (state.routeRows.some(function (row) { return row.name.trim().toUpperCase() === routeName.toUpperCase(); })) {
                toastWarn("Route already added", "This route is already assigned to the current DS.");
                return;
            }
            if (state.routeRows.length >= MAX_ROUTE_COUNT && !state.routeRows.some(function (row) { return !row.code.trim() && !row.name.trim(); })) {
                toastWarn("Maximum routes reached", "You can add a maximum of " + MAX_ROUTE_COUNT + " routes.");
                return;
            }

            const payload = {
                rdsId: Number(state.selection.rds),
                soId: Number(state.selection.so),
                // Route Code is no longer entered here; send it empty
                routes: [{ routeCode: "", routeName: routeName, dsId: Number(state.dsDraftId), pinNo: pinNo, isActive: true, isVanMarket: false }]
            };
            const $button = $(this).prop("disabled", true);

            secureApiCall("DSOnboarding/insert-update-route-one-dS", "POST", JSON.stringify(payload))
                .then(function (response) {
                    const result = Array.isArray(response) ? response[0] : response;
                    if (result && result.Success === false) {
                        toastWarn("Route not saved", result.Message || "The API could not save the route.");
                        return;
                    }

                    // Reload from the API so the grid and its Route Code selectors show the saved server data.
                    state.routesLoaded = false;
                    state.routesLoading = false;
                    state.routeLoadPromise = null;
                    // Force refresh: the tagged-route list is cached during the page session,
                    // but a newly created route is only available after fetching it again.
                    state.taggedRoutesRdsId = null;
                    return loadTaggedRoutes().then(function () {
                        return loadRoutesOnFirstEntry();
                    }).then(function () {
                        // Find the saved route by name and pin code (no Route Code is submitted).
                        let savedRow = state.routeRows.find(function (item) {
                            return item.name.trim().toUpperCase() === routeName.toUpperCase() &&
                                item.pincode.trim() === pinNo;
                        });

                        if (!savedRow) {
                            savedRow = newBlankRow();
                            const blankRowIndex = state.routeRows.findIndex(function (item) {
                                return !item.code.trim() && !item.name.trim();
                            });
                            if (blankRowIndex >= 0) state.routeRows[blankRowIndex] = savedRow;
                            else state.routeRows.push(savedRow);
                        }

                        savedRow.name = routeName;
                        savedRow.pincode = pinNo;

                        savedRow.saved = true;
                        savedRow.status = "Saved";
                        state.routes = state.routeRows.filter(function (item) { return item.saved && item.code.trim(); }).map(function (item) {
                            return { code: item.code, name: item.name, pincode: item.pincode, active: item.active, vanMarket: item.vanMarket };
                        });
                        renderRouteGrid();
                        closeModal();
                        Swal.fire({ icon: "success", title: "Route saved", text: routeName + " was added to this DS.", timer: 1600, showConfirmButton: false, customClass: { popup: "ds-swal" } });
                    });
                })
                .catch(function () { /* secureApiCall displays the API error */ })
                .then(function () { $button.prop("disabled", false); });
        });
    }

    function updateRouteCaption() {
        $("#dsRouteCount").text(state.routes.length);
        $("#dsCaption3").text(state.routes.length > 0 ? state.routes.length + " routes saved" : "No routes added");
    }

    /* ----------------------------------------------------------------------
       STEP 4 — ROUTE VISIT ENTRY (dual sequence lists)
    ---------------------------------------------------------------------- */

    function prepareVisitEntry() {


        $("#dsRoutesAvailable").text(state.routes.length);

        if (state.routes.length === 0) {
            // A resumed draft can open directly on Step 4. Load its saved
            // route master records first, then continue with the visit plan.
            if (!state.routesLoaded && state.selection.rds && state.dsDraftId) {
                $("#deliverySeqBody, #orderSeqBody").html('<div class="ds-empty-state"><i class="fa-solid fa-spinner fa-spin"></i><h6>Loading routes</h6></div>');
                loadRoutesOnFirstEntry().then(function () {
                    prepareVisitEntry();
                });
                return;
            }

            $("#deliverySeqBody, #orderSeqBody").html('<div class="ds-empty-state"><i class="fa-solid fa-route"></i><h6>No routes available</h6><p>Save routes in Route Master (Step 3) first.</p></div>');
            return;
        }

        if (!state.visitPlanLoaded && !state.visitPlanLoading && state.selection.rds && state.dsDraftId) {
            loadRouteVisitPlan();
            return;
        }
        if (state.visitPlanLoading) return;

        renderSeqPanel("deliverySeqBody", state.deliverySeq, "delivery");
        renderSeqPanel("orderSeqBody", state.orderSeq, "order");
        updateVisitStats();
    }

    function loadRouteVisitPlan() {

        state.visitPlanLoading = true;
        const loadingHtml = '<div class="ds-empty-state"><i class="fa-solid fa-spinner fa-spin"></i><h6>Loading visit plan</h6></div>';
        $("#deliverySeqBody, #orderSeqBody").html(loadingHtml);

        const url = "DSOnboarding/get-ds-route-visit-plan-unapprove?rdsId=" +
            encodeURIComponent(state.selection.rds) +
            "&dsId=" + encodeURIComponent(state.dsDraftId);

        secureApiCall(url, "GET")
            .then(function (response) {
                const list = Array.isArray(response) ? response :
                    (response && (response.data || response.result)) || [];
                state.deliverySeq = Array(7).fill("");
                state.orderSeq = Array(7).fill("");
                state.visitDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

                list.forEach(function (item) {
                    const dayIndex = Number(item.DOWInt) - 1;
                    if (dayIndex < 0 || dayIndex > 6) return;
                    state.deliverySeq[dayIndex] = item.RouteCode || "";
                    state.orderSeq[dayIndex] = item.OrderRouteCode || "";
                    if (item.DayName) state.visitDays[dayIndex] = item.DayName;
                });
                state.visitPlanLoaded = true;
            })
            .catch(function () {
                toastWarn("Visit plan unavailable", "Could not retrieve the saved route visit plan.");
            })
            .then(function () {
                state.visitPlanLoading = false;
                renderSeqPanel("deliverySeqBody", state.deliverySeq, "delivery");
                renderSeqPanel("orderSeqBody", state.orderSeq, "order");
                updateVisitStats();
            });
    }

    function renderSeqPanel(containerId, seqArray, kind) {
        const $wrap = $("#" + containerId).empty();

        for (let i = 0; i < 7; i++) {
            const filled = !!seqArray[i];
            const $row = $('<div class="ds-seq-row ' + (filled ? "ds-seq-filled" : "") + '"></div>');
            $row.append('<span class="ds-seq-badge">' + esc(state.visitDays[i]) + "</span>");

            const $select = $('<select class="form-select form-select-sm ds-seq-select" data-kind="' + kind + '" data-pos="' + i + '"><option value="">Select market / route</option></select>');
            // The same route may be picked on several days of the week
            state.routes.forEach(r => {
                $select.append('<option value="' + esc(r.code) + '" ' + (seqArray[i] === r.code ? "selected" : "") + ">" + esc(r.code + " - " + r.name) + "</option>");
            });
            $row.append($select);
            $wrap.append($row);
        }

        $wrap.find(".ds-seq-select").on("change", function () {
            const kind = $(this).data("kind");
            const pos = parseInt($(this).data("pos"), 10);
            const val = $(this).val();
            const arr = kind === "delivery" ? state.deliverySeq : state.orderSeq;
            arr[pos] = val;
            state.visitPlanSaved = false;
            renderSeqPanel(kind === "delivery" ? "deliverySeqBody" : "orderSeqBody", arr, kind);
            updateVisitStats();
        });
    }

    function bindRouteVisitSave() {
        $("#btnSaveRouteVisitPlan").on("click", function () {
            if (state.visitPlanLoading) {
                toastWarn("Visit plan loading", "Please wait for the saved visit plan to finish loading.");
                return;
            }

            const rdsId = Number(state.selection.rds);
            const dsId = Number(state.dsDraftId);
            if (!rdsId || !dsId) {
                toastWarn("Missing visit-plan details", "RDS or DS ID is missing. Return to DS Information and save it again.");
                return;
            }

            // A route may repeat across days, but every route must be used at least once in each plan
            const missingIn = function (seq) {
                return state.routes.filter(function (r) { return seq.indexOf(r.code) === -1; });
            };
            const missingOrder = missingIn(state.orderSeq);
            const missingDelivery = missingIn(state.deliverySeq);
            if (missingOrder.length || missingDelivery.length) {
                const list = function (routes) {
                    return "<ul style='text-align:left;margin:.25rem 0 .75rem'>" + routes.map(function (r) {
                        return "<li>" + esc(r.code + " - " + r.name) + "</li>";
                    }).join("") + "</ul>";
                };
                Swal.fire({
                    icon: "warning",
                    title: "Routes not mapped",
                    html: "Every route must be selected at least once in the week." +
                        (missingOrder.length ? "<div style='text-align:left;margin-top:.75rem'><b>Market as per Order Date</b></div>" + list(missingOrder) : "") +
                        (missingDelivery.length ? "<div style='text-align:left'><b>Market as per Delivery Date</b></div>" + list(missingDelivery) : ""),
                    customClass: { popup: "ds-swal" }
                });
                return;
            }

            const payload = {
                rdsId: rdsId,
                dsId: dsId,
                visitPlan: state.visitDays.map(function (dayName, index) {
                    return {
                        dowInt: index + 1,
                        dayName: dayName,
                        routeCode: state.deliverySeq[index] || "",
                        orderRouteCode: state.orderSeq[index] || ""
                    };
                })
            };

            const $button = $(this).prop("disabled", true);
            secureApiCall("DSOnboarding/save-ds-route-visit-plan", "POST", JSON.stringify(payload))
                .then(function (response) {
                    if (response && response.success === false) {
                        toastWarn("Visit plan not saved", response.message || "The API could not save the visit plan.");
                        return;
                    }

                    state.visitPlanSaved = true;
                    Swal.fire({
                        icon: "success",
                        title: "Visit plan saved",
                        text: "You can now confirm the declaration and submit the onboarding request.",
                        timer: 1800,
                        showConfirmButton: false,
                        customClass: { popup: "ds-swal" }
                    });
                })
                .catch(function () { /* secureApiCall displays the API error */ })
                .then(function () { $button.prop("disabled", false); });
        });
    }

    function updateVisitStats() {
        $("#dsDeliveryMapped").text(state.deliverySeq.filter(Boolean).length);
        $("#dsOrderMapped").text(state.orderSeq.filter(Boolean).length);
    }

    /* ----------------------------------------------------------------------
       DOCUMENT UPLOAD (lightweight — drag & drop, preview, progress)
    ---------------------------------------------------------------------- */

    function initUploader() {
        const dropzone = document.getElementById("dsDropzone");
        const fileInput = document.getElementById("dsFileInput");
        if (!dropzone) return;

        dropzone.addEventListener("click", () => fileInput.click());
        dropzone.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInput.click(); } });

        ["dragenter", "dragover"].forEach(evt => dropzone.addEventListener(evt, (e) => { e.preventDefault(); e.stopPropagation(); dropzone.style.borderColor = "var(--ds-blue)"; }));
        ["dragleave", "drop"].forEach(evt => dropzone.addEventListener(evt, (e) => { e.preventDefault(); e.stopPropagation(); dropzone.style.borderColor = ""; }));
        dropzone.addEventListener("drop", (e) => handleFiles(e.dataTransfer.files));
        fileInput.addEventListener("change", (e) => { handleFiles(e.target.files); fileInput.value = ""; });
    }

    function handleFiles(fileListRaw) {
        Array.from(fileListRaw).forEach(file => {
            const id = ++fileIdCounter;
            const oversized = file.size > 5 * 1024 * 1024;
            const record = { id, name: file.name, size: file.size, progress: 0, error: oversized ? "File exceeds 5MB limit" : null, dataUrl: null, type: file.type };
            state.files.push(record);
            renderFileList();
            if (record.error) return;

            if (file.type.startsWith("image/")) {
                const reader = new FileReader();
                reader.onload = (ev) => { record.dataUrl = ev.target.result; renderFileList(); };
                reader.readAsDataURL(file);
            }
            simulateProgress(record);
        });
    }

    function simulateProgress(record) {
        const interval = setInterval(() => {
            record.progress = Math.min(100, record.progress + Math.random() * 28 + 12);
            $('.ds-file-progress-fill[data-file-id="' + record.id + '"]').css("width", record.progress + "%");
            if (record.progress >= 100) clearInterval(interval);
        }, 200);
    }

    function renderFileList() {
        const $list = $("#dsFileList").empty();
        state.files.forEach(f => {
            const thumb = f.dataUrl
                ? '<img src="' + f.dataUrl + '" alt="" style="width:100%;height:100%;object-fit:cover;">'
                : '<i class="fa-solid fa-' + (f.type === "application/pdf" ? "file-pdf" : "file-lines") + '"></i>';

            const $item = $(
                '<div class="ds-file-item" style="display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid var(--ds-slate-200);border-radius:8px;background:#fff;">' +
                '<div style="width:38px;height:38px;border-radius:8px;background:var(--ds-slate-100);display:flex;align-items:center;justify-content:center;color:var(--ds-blue);flex-shrink:0;overflow:hidden;">' + thumb + "</div>" +
                '<div style="flex:1;min-width:0;">' +
                '<div style="font-size:12.5px;font-weight:600;color:var(--ds-slate-900);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(f.name) + "</div>" +
                (f.error
                    ? '<div class="text-danger small"><i class="fa-solid fa-triangle-exclamation"></i> ' + f.error + "</div>"
                    : '<div style="height:5px;border-radius:6px;background:var(--ds-slate-100);margin-top:5px;overflow:hidden;"><div class="ds-file-progress-fill" data-file-id="' + f.id + '" style="height:100%;background:var(--ds-teal);width:' + f.progress + '%;"></div></div>'
                ) +
                "</div>" +
                '<button type="button" class="ds-row-action-btn ds-btn-remove-file" title="Remove"><i class="fa-solid fa-trash"></i></button>' +
                "</div>"
            );
            $item.find(".ds-btn-remove-file").on("click", () => { state.files = state.files.filter(x => x.id !== f.id); renderFileList(); });
            $list.append($item);
        });
    }

    /* ----------------------------------------------------------------------
       APPROVAL LIST OFFCANVAS
    ---------------------------------------------------------------------- */

    /**
     * Convert the integer status flags from the API to a human-readable label.
     * 1 = Approved, 0 = Pending  (extend if the API adds Rejected = 2, etc.)
     */
    function mapStatus(flag) {
        if (flag === 1) return "Approved";
        if (flag === 2) return "Rejected";
        return "Pending";
    }

    /**
     * Fetch DS onboarding request list for the currently selected RDS and
     * populate the in-memory approvalListData array, then re-render the table.
     */
    // function loadApprovalList() {
    //     const asmID = 10092;
    //     if (!asmID) {
    //         renderApprovalTable([]);
    //         return;
    //     }

    //     const $body = $("#approvalTableBody");
    //     $body.html(
    //         '<tr><td colspan="7" class="text-center py-3">' +
    //         '<i class="fa-solid fa-spinner fa-spin me-2"></i>Loading…</td></tr>'
    //     );

    //     secureApiCall(
    //         "Master/get-dS-onboard-request-list?asmID=" + encodeURIComponent(asmID),
    //         "GET"
    //     )
    //     .then(function (response) {
    //         // Normalise — API may return the array directly or wrapped
    //         const raw = Array.isArray(response)       ? response :
    //                     Array.isArray(response.data)  ? response.data :
    //                     Array.isArray(response.result)? response.result : [];

    //         // Map API fields → internal shape
    //         const mapped = raw.map(function (item) {
    //             return {
    //                 slNo:       item.Sl_NO,
    //                 dsId:       item.DS_ID,
    //                 name:       item.DS_NAME,
    //                 type:       item.DS_TYPE,           // "OLD" | "NEW" | "REPLACE"
    //                 onboarding: mapStatus(item.ON_BOARD_STATUS),
    //                 routeTag:   mapStatus(item.RT_STATUS),
    //                 routeVisit: mapStatus(item.VISIT_STATUS)
    //             };
    //         });

    //         renderApprovalTable(mapped);
    //     })
    //     .catch(function () {
    //         $body.html(
    //             '<tr><td colspan="6"><div class="ds-empty-state">' +
    //             '<i class="fa-solid fa-circle-exclamation"></i>' +
    //             '<h6>Failed to load</h6>' +
    //             '<p>Could not fetch the approval list. Please try again.</p>' +
    //             '</div></td></tr>'
    //         );
    //     });
    // }

    function populateApprovalRdsFilter(list) {

        const $select = $("#approvalRdsFilter");

        // Keep currently selected value
        const selectedValue = $select.val() || "";

        // Clear existing options
        $select.empty();

        // Default option
        $select.append(
            '<option value="">All RDS</option>'
        );

        // Remove duplicate RDS
        const rdsMap = {};

        list.forEach(function (item) {

            if (!item.rdsId) return;

            if (!rdsMap[item.rdsId]) {

                rdsMap[item.rdsId] = {
                    id: item.rdsId,
                    name: item.rdsName || ("RDS - " + item.rdsId)
                };

            }

        });

        // Sort by RDS name
        Object.values(rdsMap)
            .sort(function (a, b) {
                return a.name.localeCompare(b.name);
            })
            .forEach(function (rds) {

                $select.append(
                    $("<option>", {
                        value: rds.id,
                        text: rds.name
                    })
                );

            });

        // Restore selected value if it still exists
        if (
            selectedValue &&
            $select.find("option[value='" + selectedValue + "']").length
        ) {
            $select.val(selectedValue);
        }
    }
    /* ----------------------------------------------------------------------
       ROUTE DETAILS — ASM DS route status report, downloaded as CSV
       (same SheetJS approach as exportInExcelAndCsV in Report/ReportPanel.js)
    ---------------------------------------------------------------------- */

    const ROUTE_DETAILS_API = "DSOnboarding/get-asm-ds-route-status-report";
    const ROUTE_DETAILS_COLUMNS = [
        { title: "ASM ID", key: "ASM_ID" },
        { title: "ASM Name", key: "ASM_NAME" },
        { title: "SO ID", key: "SO_ID" },
        { title: "SO Name", key: "SO_NAME" },
        { title: "RDS ID", key: "RDS_ID" },
        { title: "RDS Name", key: "RDS_NAME" },
        { title: "DS ID", key: "DS_ID" },
        { title: "DS Name", key: "DS_NAME" },
        { title: "Route ID", key: "ROUTE_ID" },
        { title: "Route Code", key: "ROUTE_CODE" },
        { title: "Route Name", key: "ROUTE_NAME" },
        { title: "Route Type", key: "ROUTE_TYPE" }
    ];

    function downloadRouteDetails() {
        // Same ASM as the Previous Approvals list
        const asmId = Number(USP_USER_IDN || state.selection.asm || 0);
        if (!asmId) {
            toastWarn("ASM required", "ASM ID not found. Please log in again or select an ASM.");
            return;
        }
        if (typeof XLSX === "undefined") {
            toastWarn("Download failed", "Excel library not loaded.");
            return;
        }

        secureApiCall(ROUTE_DETAILS_API + "?ASM_ID=" + encodeURIComponent(asmId), "GET")
                .then(function (response) {
                    const list = Array.isArray(response) ? response :
                        (response && (response.data || response.result)) || [];
                    if (!list.length) {
                        toastWarn("No data available", "No route details found for this ASM.");
                        return;
                    }

                    const exportData = list.map(function (row) {
                        const obj = {};
                        ROUTE_DETAILS_COLUMNS.forEach(function (c) {
                            const v = row[c.key];
                            obj[c.title] = typeof v === "string" ? v.trim() : (v == null ? "" : v);
                        });
                        return obj;
                    });

                    const ws = XLSX.utils.json_to_sheet(exportData);
                    const wb = XLSX.utils.book_new();
                    XLSX.utils.book_append_sheet(wb, ws, "Route Details");

                    XLSX.writeFile(wb, "DS Route Details - ASM " + asmId + ".csv", { bookType: "csv" });
                })
                .catch(function () { /* secureApiCall displays the API error */ });
    }

    function loadApprovalList() {

        const asmID = USP_USER_IDN;

        if (!asmID) {
            renderApprovalTable([]);
            return;
        }

        const $body = $("#approvalTableBody");

        $body.html(
            '<tr><td colspan="7" class="text-center py-3">' +
            '<i class="fa-solid fa-spinner fa-spin me-2"></i>Loading…</td></tr>'
        );

        secureApiCall(
            "Master/get-dS-onboard-request-list?asmID=" +
            encodeURIComponent(asmID),
            "GET"
        )
            .then(function (response) {

                const raw =
                    Array.isArray(response) ? response :
                        Array.isArray(response.data) ? response.data :
                            Array.isArray(response.result) ? response.result :
                                [];


                const mapped = raw.map(function (item) {

                    return {
                        slNo: item.Sl_NO,

                        // RDS
                        rdsId: item.RDS_ID,
                        rdsName: item.RDS_NAME,

                        // DS
                        dsId: item.DS_ID,
                        name: item.DS_NAME,
                        type: item.DS_TYPE,

                        // Status
                        onboarding: mapStatus(item.ON_BOARD_STATUS),
                        routeTag: mapStatus(item.RT_STATUS),
                        routeVisit: mapStatus(item.VISIT_STATUS),

                        // Saved date (yyyy-mm-dd) for the From/To filter
                        savedDate: String(item.DataSaved_datetime ?? item.DATASAVED_DATETIME ?? "").slice(0, 10)
                    };

                });

                // Populate RDS dropdown
                populateApprovalRdsFilter(mapped);

                // Render table
                renderApprovalTable(mapped);

            })
            .catch(function () {

                $body.html(
                    '<tr><td colspan="7">' +
                    '<div class="ds-empty-state">' +
                    '<i class="fa-solid fa-circle-exclamation"></i>' +
                    '<h6>Failed to load</h6>' +
                    '<p>Could not fetch the approval list. Please try again.</p>' +
                    '</div>' +
                    '</td></tr>'
                );

            });
    }
    function initApprovalOffcanvas() {

        $("#btnRouteDetails").on("click", downloadRouteDetails);

        // Approval filters
        $("#approvalStatusFilter, #approvalTypeFilter, #approvalRdsFilter")
            .on("change", function () {

                const cached =
                    $("#approvalOffcanvas").data("cachedList") || [];

                renderApprovalTable(cached);
            });

        // Saved date range — From can't be after To
        $("#approvalFromDate, #approvalToDate").on("change", function () {
            const from = $("#approvalFromDate").val();
            const to = $("#approvalToDate").val();

            if (from && to && from > to) {
                iziToast.warning({ title: "Invalid range", message: "From Date cannot be after To Date.", position: "topRight" });
                $(this).val("");
            }

            $("#approvalToDate").attr("min", $("#approvalFromDate").val() || null);
            $("#approvalFromDate").attr("max", $("#approvalToDate").val() || null);

            renderApprovalTable($("#approvalOffcanvas").data("cachedList") || []);
        });

        // Draft filters
        $("#draftTypeFilter, #draftRdsFilter").on("change", function () {

            const cached =
                $("#draftListOffcanvas").data("cachedDrafts") || [];

            renderDraftTable(cached);
        });

        $("#btnRefreshDrafts").on("click", function () {
            loadDraftList();
        });

        $(document).on("click", ".ds-view-approval-history", function () {
            loadApprovalHistory(
                $(this).data("rds-id"),
                $(this).data("rds-name"),
                $(this).data("ds-id"),
                $(this).data("ds-name")
            );
        });

        bindOffcanvas();
    }

    function iconClassFor(type) {
        if (type === "DS") return "type-ds";
        if (type === "ROUTE") return "type-route";
        if (type === "VISIT") return "type-visit";
        return "type-ds";
    }

    function iconLetterFor(type) {
        if (type === "DS") return "D";
        if (type === "ROUTE") return "R";
        if (type === "VISIT") return "V";
        return "?";
    }

    function statusClassFor(status) {
        const normalized = String(status || "").toUpperCase();
        if (normalized === "APPROVED" || normalized === "APPROVE") return "status-approved";
        if (normalized === "REJECTED" || normalized === "REJECT") return "status-rejected";
        return "status-pending";
    }

    function renderApprovalHistorySummary(data) {
        const counts = data.reduce(function (result, item) {
            result[item.APPROVAL_TYPE] = (result[item.APPROVAL_TYPE] || 0) + 1;
            return result;
        }, {});

        $("#summaryRow").html(Object.keys(counts).map(function (type) {

            const actualCount = Math.ceil(counts[type] / 2);

            return '<div class="summary-chip">' +
                '<div class="num">' + actualCount + '</div>' +
                '<div class="lbl">' + esc(type) + '</div>' +
                '</div>';

        }).join(""));
    }

    function approvalStageName(item) {
        const approvalName = String(item.APPROVAL_NAME || "");
        const separatorIndex = approvalName.lastIndexOf(" - ");
        return separatorIndex >= 0
            ? approvalName.slice(separatorIndex + 3).replace(/\s+APPROVAL$/i, "")
            : approvalName;
    }

    function approvalGroupStatus(items) {
        const statuses = items.map(function (item) {
            return String(item.APPROVAL_STATUS || "PENDING").toUpperCase();
        });

        if (statuses.some(function (status) { return status === "REJECTED" || status === "REJECT"; })) return "REJECTED";
        if (statuses.length > 0 && statuses.every(function (status) {
            return status === "APPROVED" || status === "APPROVE";
        })) return "APPROVED";
        return "PENDING";
    }

    function approvalGroupTitle(type) {
        if (type === "DS") return "DS ONBOARDING";
        if (type === "ROUTE") return "ROUTE";
        if (type === "VISIT") return "ROUTE VISIT";
        return type;
    }

    function aggregateApprovalStages(items) {
        const stages = {
            MIS: { statuses: [], dateTime: null },
            MDM: { statuses: [], dateTime: null }
        };

        items.forEach(function (item) {
            const stage = approvalStageName(item).toUpperCase();
            const stageKey = stage === "MIS" || stage === "MDM" ? stage : null;
            if (!stageKey) return;

            stages[stageKey].statuses.push(String(item.APPROVAL_STATUS || "PENDING").toUpperCase());
            if (item.APPROVAL_DATETIME) stages[stageKey].dateTime = item.APPROVAL_DATETIME;
        });

        return ["MIS", "MDM"].map(function (stage) {
            const stageData = stages[stage];
            let status = "PENDING";

            if (stageData.statuses.some(function (value) {
                return value === "REJECTED" || value === "REJECT";
            })) {
                status = "REJECTED";
            } else if (stageData.statuses.some(function (value) {
                return value === "APPROVED" || value === "APPROVE";
            })) {
                status = "APPROVED";
            }

            return {
                stage: stage,
                status: status,
                dateTime: stageData.dateTime
            };
        });
    }

    function renderApprovalHistoryGroup(type, items) {
        const groupStatus = approvalGroupStatus(items);
        const rows = type === "ROUTE" || type === "VISIT"
            ? aggregateApprovalStages(items)
            : items.map(function (item) {
                return {
                    stage: approvalStageName(item),
                    status: item.APPROVAL_STATUS || "PENDING",
                    dateTime: item.APPROVAL_DATETIME
                };
            });

        const subRows = rows.map(function (row) {
            return '<div class="group-sub-item"><div class="sub-body"><p class="sub-name">' +
                esc(row.stage) + '</p></div><span class="status-badge ' + statusClassFor(row.status) + '">' +
                esc(row.status) + '</span><span class="approval-time">' +
                esc(row.dateTime || "Awaiting date") + '</span></div>';
        }).join("");

        return '<div class="approval-group approval-group-' + type.toLowerCase() + '">' +
            '<div class="group-header"><div class="approval-icon ' + iconClassFor(type) + '">' +
            iconLetterFor(type) + '</div><div class="group-title-wrap"><p class="group-title">' +
            approvalGroupTitle(type) + '</p><div class="group-subtitle">' + rows.length +
            ' approval step' + (items.length !== 1 ? 's' : '') + '</div></div>' +
            '<span class="status-badge ' + statusClassFor(groupStatus) + '">' +
            esc(groupStatus) + '</span></div><div class="group-sub-list">' +
            subRows + '</div></div>';
    }

    function renderApprovalHistory(data) {
        const $timeline = $("#timelineList");
        const $empty = $("#emptyState");

        if (!data.length) {
            $timeline.empty();
            $empty.show();
            return;
        }

        $empty.hide();
        const groupOrder = ["DS", "ROUTE", "VISIT"];
        $timeline.html(groupOrder.map(function (type) {
            const items = data.filter(function (item) { return item.APPROVAL_TYPE === type; });
            return items.length ? renderApprovalHistoryGroup(type, items) : "";
        }).join(""));
    }

    function loadApprovalHistory(rdsId, rdsName, dsId, dsName) {

        const $popup = $("#approvalPopup");

        // RDS: Name (ID)
        $("#rdsIdLabel").text(
            (rdsName || "-") + " (" + (rdsId || "-") + ")"
        );

        // DS: Name (ID)
        $("#dsIdLabel").text(
            (dsName || "-") + " (" + (dsId || "-") + ")"
        );

        $("#summaryRow").empty();

        $("#emptyState").hide();

        $("#timelineList").html(
            '<div class="text-center py-3">' +
            '<i class="fa-solid fa-spinner fa-spin me-2"></i>' +
            'Loading...' +
            '</div>'
        );

        $popup.addClass("active");


        secureApiCall(
            "DSOnboarding/get-ds-previous-history?rdsId=" +
            encodeURIComponent(rdsId) +
            "&dsId=" +
            encodeURIComponent(dsId),
            "GET"
        )
            .then(function (response) {

                const data =
                    Array.isArray(response) ? response :
                        Array.isArray(response.data) ? response.data :
                            Array.isArray(response.result) ? response.result :
                                [];

                approvalHistoryData = data;

                renderApprovalHistorySummary(data);

                renderApprovalHistory(data);

            })
            .catch(function () {

                approvalHistoryData = [];

                $("#summaryRow").empty();

                $("#timelineList").empty();

                $("#emptyState")
                    .text("Could not fetch approval history. Please try again.")
                    .show();
            });
    }

    // function initApprovalOffcanvas() {
    //     // Approval filters — re-slice cached data without a new API call
    //     $("#approvalStatusFilter, #approvalTypeFilter").on("change", function () {
    //         const cached = $("#approvalOffcanvas").data("cachedList") || [];
    //         renderApprovalTable(cached);
    //     });

    //     // Draft filters
    //     $("#draftTypeFilter").on("change", function () {
    //         const cached = $("#draftListOffcanvas").data("cachedDrafts") || [];
    //         renderDraftTable(cached);
    //     });
    //     $("#btnRefreshDrafts").on("click", function () {
    //         loadDraftList();
    //     });

    //     bindOffcanvas();
    // }

    /* ---- Minimal offcanvas controller (no Bootstrap JS required) ----
       Triggers: [data-ds-toggle="offcanvas"][data-ds-target="#id"]
       Dismiss:  [data-ds-dismiss="offcanvas"], backdrop click, or Escape */
    function populateDraftRdsFilter(list) {

        const $select = $("#draftRdsFilter");

        const selectedValue = $select.val() || "";

        $select.empty().append(
            '<option value="">All RDS</option>'
        );

        const rdsMap = {};

        list.forEach(function (d) {

            const rdsId = d.RDS_ID;
            const rdsName = d.RDS_NAME || "";

            if (!rdsId) return;

            if (!rdsMap[rdsId]) {
                rdsMap[rdsId] = {
                    id: rdsId,
                    name: rdsName
                };
            }
        });

        Object.values(rdsMap)
            .sort(function (a, b) {
                return a.name.localeCompare(b.name);
            })
            .forEach(function (rds) {

                $select.append(
                    $("<option>", {
                        value: rds.id,
                        text: rds.name
                    })
                );

            });

        if (
            selectedValue &&
            $select.find("option[value='" + selectedValue + "']").length
        ) {
            $select.val(selectedValue);
        }
    }

    function bindOffcanvas() {
        const $backdrop = $("#dsOffcanvasBackdrop");

        function openOffcanvas($panel) {
            $panel.addClass("show").attr("aria-hidden", "false");
            $backdrop.addClass("show");
            $("body").css("overflow", "hidden");

            // Reset filters and fetch fresh data every time the panel opens
            if ($panel.attr("id") === "approvalOffcanvas") {
                $("#approvalStatusFilter, #approvalTypeFilter,#approvalRdsFilter, #approvalFromDate, #approvalToDate").val("");
                $("#approvalFromDate, #approvalToDate").removeAttr("min max");
                loadApprovalList();
            }

            if ($panel.attr("id") === "draftListOffcanvas") {
                $("#draftTypeFilter, #draftRdsFilter").val("");
                loadDraftList();
            }
        }

        function closeOffcanvas($panel) {
            $panel.removeClass("show").attr("aria-hidden", "true");
            $backdrop.removeClass("show");
            $("body").css("overflow", "");
        }

        $(document).on("click", "[data-ds-toggle='offcanvas']", function (e) {
            e.preventDefault();
            const target = $(this).attr("data-ds-target");
            const $panel = $(target);
            if ($panel.length) openOffcanvas($panel);
        });

        $(document).on("click", "[data-ds-dismiss='offcanvas']", function (e) {
            e.preventDefault();
            const $panel = $(this).closest(".offcanvas");
            closeOffcanvas($panel);
        });

        $backdrop.on("click", function () {
            $(".offcanvas.show").each(function () { closeOffcanvas($(this)); });
        });

        $(document).on("keydown", function (e) {
            if (e.key === "Escape") {
                $(".offcanvas.show").each(function () { closeOffcanvas($(this)); });
            }
        });
    }

    /**
     * @param {Array} list – already-mapped internal records
     */
    function renderApprovalTable(list) {

        const statusFilter = $("#approvalStatusFilter").val();
        const typeFilter = $("#approvalTypeFilter").val();
        const rdsFilter = $("#approvalRdsFilter").val();
        const fromDate = $("#approvalFromDate").val() || "";
        const toDate = $("#approvalToDate").val() || "";

        const $body = $("#approvalTableBody").empty();

        // Cache complete list
        $("#approvalOffcanvas").data("cachedList", list);

        const filtered = list.filter(function (a) {

            const matchStatus =
                !statusFilter ||
                a.onboarding === statusFilter ||
                a.routeTag === statusFilter ||
                a.routeVisit === statusFilter;

            const matchType =
                !typeFilter ||
                (a.type || "").toUpperCase() ===
                typeFilter.toUpperCase();

            const matchRds =
                !rdsFilter ||
                String(a.rdsId) === String(rdsFilter);

            // savedDate and the date inputs are both yyyy-mm-dd, so string compare works
            const matchDate =
                (!fromDate || (a.savedDate && a.savedDate >= fromDate)) &&
                (!toDate || (a.savedDate && a.savedDate <= toDate));

            return matchStatus &&
                matchType &&
                matchRds &&
                matchDate;
        });

        if (filtered.length === 0) {

            $body.append(
                '<tr>' +
                '<td colspan="7">' +
                '<div class="ds-empty-state">' +
                '<i class="fa-regular fa-folder-open"></i>' +
                '<h6>No matching records</h6>' +
                '<p>' +
                (list.length === 0
                    ? 'No approval records found.'
                    : 'Try a different filter.') +
                '</p>' +
                '</div>' +
                '</td>' +
                '</tr>'
            );

            return;
        }

        filtered.forEach(function (a) {

            const typeKey =
                (a.type || "").charAt(0).toUpperCase() +
                (a.type || "").slice(1).toLowerCase();

            const typeLabel =
                TYPE_LABELS[typeKey] || a.type;

            $body.append(
                "<tr>" +

                "<td>" +
                "<span class='ds-mono-input' style='font-size:12px;'>" +
                esc(a.dsId) +
                "</span>" +
                "</td>" +

                "<td>" +
                esc(a.name) +
                "</td>" +

                "<td>" +
                esc(typeLabel) +
                "</td>" +

                "<td>" +
                statusPill(a.onboarding) +
                "</td>" +

                "<td>" +
                statusPill(a.routeTag) +
                "</td>" +

                "<td>" +
                statusPill(a.routeVisit) +
                "</td>" +

                "<td class=\"text-end\">" +
                "<button type=\"button\" class=\"btn btn-ds-outline btn-sm-ds ds-view-approval-history\"" +
                " data-rds-id=\"" + esc(a.rdsId) + "\" data-ds-id=\"" + esc(a.dsId) + "\"" +
                " data-rds-name=\"" + esc(a.rdsName) + "\" data-ds-name=\"" + esc(a.name) + "\"" +
                " title=\"View approval history\">" +
                "<i class=\"fa-solid fa-clock-rotate-left\"></i>" +
                "</button>" +
                "</td>" +

                "</tr>"
            );

        });
    }
    // function renderApprovalTable(list) {
    //     const statusFilter = $("#approvalStatusFilter").val();
    //     const typeFilter   = $("#approvalTypeFilter").val();
    //     const $body        = $("#approvalTableBody").empty();

    //     // Cache the full list so filters can re-slice without another API call
    //     $("#approvalOffcanvas").data("cachedList", list);

    //     const filtered = list.filter(function (a) {
    //         const matchStatus = !statusFilter ||
    //             a.onboarding === statusFilter ||
    //             a.routeTag   === statusFilter ||
    //             a.routeVisit === statusFilter;
    //         const matchType = !typeFilter ||
    //             a.type.toUpperCase() === typeFilter.toUpperCase();
    //         return matchStatus && matchType;
    //     });

    //     if (filtered.length === 0) {
    //         $body.append(
    //             '<tr><td colspan="6"><div class="ds-empty-state">' +
    //             '<i class="fa-regular fa-folder-open"></i>' +
    //             '<h6>No matching records</h6>' +
    //             '<p>' + (list.length === 0 ? 'Select an RDS first, then open this panel.' : 'Try a different filter.') + '</p>' +
    //             '</div></td></tr>'
    //         );
    //         return;
    //     }

    //     filtered.forEach(function (a) {
    //         // DS_TYPE from API is uppercase ("OLD", "NEW", "REPLACE")
    //         // TYPE_LABELS keys are title-case ("Old", "New", "Replace")
    //         const typeKey   = a.type.charAt(0).toUpperCase() + a.type.slice(1).toLowerCase();
    //         const typeLabel = TYPE_LABELS[typeKey] || a.type;

    //         $body.append(
    //             "<tr>" +
    //             "<td><span class='ds-mono-input' style='font-size:12px;'>" + esc(a.dsId) + "</span></td>" +
    //             "<td>" + esc(a.name) + "</td>" +
    //             "<td>" + esc(typeLabel) + "</td>" +
    //             "<td>" + statusPill(a.onboarding) + "</td>" +
    //             "<td>" + statusPill(a.routeTag)   + "</td>" +
    //             "<td>" + statusPill(a.routeVisit) + "</td>" +
    //             "</tr>"
    //         );
    //     });
    // }

    function statusPill(status) {
        const cls = status === "Approved" ? "ds-status-approved" : (status === "Rejected" ? "ds-status-rejected" : "ds-status-pending");
        return "<span class='ds-status-pill " + cls + "'>" + esc(status) + "</span>";
    }

    /* ----------------------------------------------------------------------
       DRAFT LIST OFFCANVAS
    ---------------------------------------------------------------------- */
    function loadDraftList() {

        const $body = $("#draftTableBody");

        $body.html(
            '<tr><td colspan="7" class="text-center py-3">' +
            '<i class="fa-solid fa-spinner fa-spin me-2"></i>Loading…</td></tr>'
        );

        const asmId = USP_USER_IDN;


        secureApiCall(
            DS_DRAFT_LIST_API +
            "?asmId=" +
            encodeURIComponent(asmId),
            "GET"
        )
            .then(function (response) {

                const raw =
                    Array.isArray(response) ? response :
                        Array.isArray(response.data) ? response.data :
                            Array.isArray(response.result) ? response.result :
                                [];

                // Build RDS dropdown from API response
                populateDraftRdsFilter(raw);

                // Render table
                renderDraftTable(raw);
            })
            .catch(function () {

                $body.html(
                    '<tr><td colspan="7">' +
                    '<div class="ds-empty-state">' +
                    '<i class="fa-solid fa-circle-exclamation"></i>' +
                    '<h6>Failed to load</h6>' +
                    '<p>Could not fetch drafts. Please try again.</p>' +
                    '</div>' +
                    '</td></tr>'
                );

            });
    }
    // function loadDraftList() {
    //     const $body = $("#draftTableBody");
    //     $body.html(
    //         '<tr><td colspan="6" class="text-center py-3">' +
    //         '<i class="fa-solid fa-spinner fa-spin me-2"></i>Loading…</td></tr>'
    //     );

    //     // A selected RDS takes precedence; 4647 is used when opening the list
    //     // before an RDS has been selected in the onboarding form.
    //     const rdsId = 10092;
    //     secureApiCall(DS_DRAFT_LIST_API + "?asmId=" + encodeURIComponent(rdsId), "GET")
    //         .then(function (response) {
    //             const raw = Array.isArray(response)        ? response :
    //                         Array.isArray(response.data)   ? response.data :
    //                     Array.isArray(response.result) ? response.result : [];
    //             populateDraftRdsFilter(raw);
    //             renderDraftTable(raw);
    //         })
    //         .catch(function () {
    //             $body.html(
    //                 '<tr><td colspan="7"><div class="ds-empty-state">' +
    //                 '<i class="fa-solid fa-circle-exclamation"></i>' +
    //                 '<h6>Failed to load</h6>' +
    //                 '<p>Could not fetch drafts. Please try again.</p>' +
    //                 '</div></td></tr>'
    //             );
    //         });
    // }
    function renderDraftTable(list) {

        const typeFilter =
            ($("#draftTypeFilter").val() || "").toLowerCase();

        const rdsFilter =
            ($("#draftRdsFilter").val() || "").toString();

        const $body = $("#draftTableBody").empty();

        // Cache complete API response
        $("#draftListOffcanvas").data("cachedDrafts", list);

        const filtered = list.filter(function (d) {

            const dsType =
                (d.DS_TYPE || d.dsType || "").toLowerCase();


            const rdsId =
                String(d.RDS_ID || d.rdsId || "");

            const matchType =
                !typeFilter ||
                dsType === typeFilter;

            const matchRds =
                !rdsFilter ||
                rdsId === rdsFilter;

            return matchType && matchRds;
        });

        if (filtered.length === 0) {

            $body.html(
                '<tr><td colspan="7">' +
                '<div class="ds-empty-state">' +
                '<i class="fa-regular fa-folder-open"></i>' +
                '<h6>' +
                (list.length === 0
                    ? 'No drafts yet'
                    : 'No matching drafts') +
                '</h6>' +
                '<p>' +
                (list.length === 0
                    ? 'Drafts saved during onboarding will appear here.'
                    : 'Try a different RDS or type filter.') +
                '</p>' +
                '</div>' +
                '</td></tr>'
            );

            return;
        }

        filtered.forEach(function (d, idx) {

            const dsName =
                esc(d.DS_NAME || d.dsName || "—");

            const dsType =
                d.DS_TYPE || d.dsType || "";

            const dsId =
                d.DS_ID ||
                d.dS_ID ||
                d.dsId ||
                d.DRAFT_ID ||
                d.draftId ||
                d.id;

            const rdsName =
                d.RDS_NAME ||
                d.rdsName ||
                "—";

            const dsInfoStatus =
                Number(
                    d.DSInformationStatus ||
                    d.dsInformationStatus ||
                    1
                );

            const routeStatus =
                Number(
                    d.RouteMasterStatus ||
                    d.routeMasterStatus ||
                    1
                );

            const visitStatus =
                Number(
                    d.RouteVisitStatus ||
                    d.routeVisitStatus ||
                    1
                );

            const typeKey =
                dsType.charAt(0).toUpperCase() +
                dsType.slice(1).toLowerCase();

            const typeLabel =
                esc(TYPE_LABELS[typeKey] || dsType || "—");
            $body.append(
                "<tr>" +

                "<td style='font-size:12px;color:#718096;'>" +
                (idx + 1) +
                "</td>" +

                // RDS Name hidden
                "<td style='display:none;'>" +
                esc(rdsName) +
                "</td>" +

                // DS Name
                "<td><strong>" +
                dsName +
                "</strong></td>" +

                // DS Type
                "<td>" +
                typeLabel +
                "</td>" +

                // DS Information
                "<td>" +
                draftStatusBadge(
                    d.DSInformation,
                    dsInfoStatus
                ) +
                "</td>" +

                // Route Master
                "<td>" +
                draftStatusBadge(
                    d.RouteMaster,
                    routeStatus
                ) +
                "</td>" +

                // Route Visit
                "<td>" +
                draftStatusBadge(
                    d.RouteVisitEntry,
                    visitStatus
                ) +
                "</td>" +

                // Action
                "<td class='text-end'>" +

                "<button type='button' " +
                "class='btn btn-ds-outline btn-sm-ds ds-btn-resume-draft' " +

                "data-ds-id='" +
                esc(dsId) +
                "' " +

                "data-rds-id='" +
                esc(
                    d.RDS_ID ||
                    d.rdsId ||
                    d.RDSId ||
                    ""
                ) +
                "' " +

                "data-so-id='" +
                esc(
                    d.SO_ID ||
                    d.soId ||
                    d.SOID ||
                    ""
                ) +
                "' " +

                "data-so-name='" +
                esc(
                    d.SO_NAME ||
                    d.soName ||
                    ""
                ) +
                "' " +

                "data-ds-type='" +
                esc(dsType) +
                "' " +

                "data-ds-info-status='" +
                dsInfoStatus +
                "' " +

                "data-route-status='" +
                routeStatus +
                "' " +

                "data-visit-status='" +
                visitStatus +
                "'>" +

                "<i class='fa-solid fa-pen-to-square'></i> Resume" +

                "</button>" +

                "</td>" +

                "</tr>"
            );
        });

        // Resume draft click
        // Resume draft click
        $body.find(".ds-btn-resume-draft").on("click", function () {

            const $button = $(this);

            // =========================================================
            // GET IDs FROM BUTTON
            // =========================================================

            const soId = $button.data("so-id");

            const dsId = $button.data("ds-id");

            const rdsId = $button.data("rds-id");


            const dsInfoStatus =
                Number($button.data("ds-info-status"));

            const routeStatus =
                Number($button.data("route-status"));

            const visitStatus =
                Number($button.data("visit-status"));


            // =========================================================
            // DS TYPE
            // =========================================================

            const rawType =
                String($button.data("ds-type") || "").toLowerCase();

            const type =
                rawType === "old"
                    ? "Old"
                    : rawType === "replace"
                        ? "Replace"
                        : "New";


            console.log("Resume Draft:", {
                dsId: dsId,
                rdsId: rdsId,
                soId: soId,
                type: type,
                dsInfoStatus: dsInfoStatus,
                routeStatus: routeStatus,
                visitStatus: visitStatus
            });


            // =========================================================
            // VALIDATION
            // =========================================================

            if (!dsId) {

                toastWarn(
                    "Draft unavailable",
                    "The selected draft does not contain a DS ID."
                );

                return;
            }


            if (!rdsId) {

                toastWarn(
                    "Draft unavailable",
                    "The selected draft does not contain an RDS ID."
                );

                return;
            }


            if (!soId) {

                toastWarn(
                    "Draft unavailable",
                    "The selected draft does not contain an SO ID."
                );

                return;
            }


            // =========================================================
            // CLOSE OFFCANVAS
            // =========================================================

            $("#draftListOffcanvas")
                .removeClass("show")
                .attr("aria-hidden", "true");

            $("#dsOffcanvasBackdrop").removeClass("show");

            $("body").css("overflow", "");


            // =========================================================
            // SET RESUMED DRAFT STATE
            // =========================================================

            state.dsDraftId = dsId;


            // =========================================================
            // RDS
            // =========================================================

            state.selection.rds = rdsId;

            state.selection.rdsCode = rdsId;


            // =========================================================
            // SO
            // =========================================================

            state.selection.so = soId;


            // =========================================================
            // DS TYPE
            // =========================================================

            state.selection.type = type;

            state.dsMode =
                type === "Old"
                    ? "old-update"
                    : type.toLowerCase();


            // =========================================================
            // DS INFORMATION STATUS
            // =========================================================

            state.dsSaved =
                dsInfoStatus >= 2;


            // =========================================================
            // RESET ROUTE / VISIT STATE
            // =========================================================

            resetRouteData();

            state.routesSaved =
                routeStatus >= 2;

            state.visitPlanSaved =
                visitStatus >= 2;


            // =========================================================
            // FIND FIRST INCOMPLETE STEP
            // =========================================================

            let targetStep = 4;


            if (dsInfoStatus === 1) {

                targetStep = 2;

            }
            else if (routeStatus === 1) {

                targetStep = 3;

            }
            else if (visitStatus === 1) {

                targetStep = 4;

            }


            state.maxStepReached = targetStep;


            // =========================================================
            // LOAD PERMISSIONS
            // =========================================================

            loadDsPermissions(rdsId);


            // =========================================================
            // LOAD SAVED DS INFORMATION
            // =========================================================

            loadSavedDsInformation()
                .then(function () {

                    console.log("Resume state:", {

                        RDS_ID:
                            state.selection.rds,

                        SO_ID:
                            state.selection.so,

                        DS_ID:
                            state.dsDraftId,

                        TYPE:
                            state.selection.type,

                        TARGET_STEP:
                            targetStep
                    });


                    goToStep(targetStep);

                });

        });
    }
    // function renderDraftTable(list) {
    //     const typeFilter = ($("#draftTypeFilter").val() || "").toLowerCase();
    //     const $body      = $("#draftTableBody").empty();

    //     // Cache for filter/refresh
    //     $("#draftListOffcanvas").data("cachedDrafts", list);

    //     const filtered = list.filter(function (d) {
    //         return !typeFilter || (d.DS_TYPE || d.dsType || "").toLowerCase() === typeFilter;
    //     });

    //     if (filtered.length === 0) {
    //         $body.html(
    //             '<tr><td colspan="7"><div class="ds-empty-state">' +
    //             '<i class="fa-regular fa-folder-open"></i>' +
    //             '<h6>' + (list.length === 0 ? 'No drafts yet' : 'No matching drafts') + '</h6>' +
    //             '<p>' + (list.length === 0 ? 'Drafts saved during onboarding will appear here.' : 'Try a different filter.') + '</p>' +
    //             '</div></td></tr>'
    //         );
    //         return;
    //     }

    //     filtered.forEach(function (d, idx) {
    //         const dsName   = esc(d.DS_NAME   || d.dsName   || "—");
    //         const dsType   = d.DS_TYPE   || d.dsType   || "";
    //         const dsId     = d.DS_ID || d.dS_ID || d.dsId || d.DRAFT_ID || d.draftId || d.id;
    //         const dsInfoStatus = Number(d.DSInformationStatus || d.dsInformationStatus || 1);
    //         const routeStatus  = Number(d.RouteMasterStatus || d.routeMasterStatus || 1);
    //         const visitStatus  = Number(d.RouteVisitStatus || d.routeVisitStatus || 1);

    //         const typeKey   = dsType.charAt(0).toUpperCase() + dsType.slice(1).toLowerCase();
    //         const typeLabel = esc(TYPE_LABELS[typeKey] || dsType || "—");

    //         $body.append(
    //             "<tr>" +
    //             "<td style='font-size:12px;color:#718096;'>" + (idx + 1) + "</td>" +
    //             "<td><strong>" + dsName + "</strong></td>" +
    //             "<td>" + typeLabel + "</td>" +
    //             "<td>" + draftStatusBadge(d.DSInformation, dsInfoStatus) + "</td>" +
    //             "<td>" + draftStatusBadge(d.RouteMaster, routeStatus) + "</td>" +
    //             "<td>" + draftStatusBadge(d.RouteVisitEntry, visitStatus) + "</td>" +
    //             "<td class='text-end'>" +
    //             "<button type='button' class='btn btn-ds-outline btn-sm-ds ds-btn-resume-draft' data-ds-id='" + esc(dsId) + "' data-ds-type='" + esc(dsType) + "' data-ds-info-status='" + dsInfoStatus + "' data-route-status='" + routeStatus + "' data-visit-status='" + visitStatus + "'>" +
    //             "<i class='fa-solid fa-pen-to-square'></i> Resume" +
    //             "</button>" +
    //             "</td>" +
    //             "</tr>"
    //         );
    //     });

    //     // Resume draft click
    //     $body.find(".ds-btn-resume-draft").on("click", function () {
    //         const $button = $(this);
    //         const dsId = $button.data("ds-id");
    //         const dsInfoStatus = Number($button.data("ds-info-status"));
    //         const routeStatus = Number($button.data("route-status"));
    //         const visitStatus = Number($button.data("visit-status"));
    //         const rawType = String($button.data("ds-type") || "").toLowerCase();
    //         const type = rawType === "old" ? "Old" : rawType === "replace" ? "Replace" : "New";

    //         if (!dsId) {
    //             toastWarn("Draft unavailable", "The selected draft does not contain a DS ID.");
    //             return;
    //         }

    //         // Close the offcanvas first
    //         $("#draftListOffcanvas").removeClass("show").attr("aria-hidden", "true");
    //         $("#dsOffcanvasBackdrop").removeClass("show");
    //         $("body").css("overflow", "");
    //         state.dsDraftId = dsId;
    //         state.selection.rds = state.selection.rds;
    //         state.selection.rdsCode = state.selection.rds;
    //         state.selection.type = type;
    //         state.dsMode = type === "Old" ? "old-update" : type.toLowerCase();
    //         state.dsSaved = dsInfoStatus >= 2;
    //         resetRouteData();
    //         state.visitPlanSaved = visitStatus >= 2;

    //         // Status 1 = first incomplete tab; status 2 = completed, final submit pending;
    //         // status 3 = completed and submitted. Resume at the first unfinished tab.
    //         let targetStep = 4;
    //         if (dsInfoStatus === 1) targetStep = 2;
    //         else if (routeStatus === 1) targetStep = 3;
    //         else if (visitStatus === 1) targetStep = 4;

    //         state.maxStepReached = targetStep;
    //         loadSavedDsInformation().then(function () {
    //             goToStep(targetStep);
    //         });
    //     });
    // }

    function draftStatusBadge(label, status) {
        const text = esc(label || (status === 1 ? "Not Completed" : status === 2 ? "Final Submit Pending" : "Submitted"));
        const cssClass = status === 3 ? "ds-status-approved" : "ds-status-pending";
        return "<span class='ds-status-pill " + cssClass + "'>" + text + "</span>";
    }

    /* ----------------------------------------------------------------------
       UTILITIES
    ---------------------------------------------------------------------- */

    function esc(str) {
        return String(str == null ? "" : str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }


    $("#chkSameMobile").on("change", function () {

        if ($(this).is(":checked")) {

            var mobile = $("#DsMobile").val().trim();

            if (mobile === "") {
                alert("Please enter Mobile Number first.");
                $(this).prop("checked", false);
                $("#DsMobile").focus();
                return;
            }

            if (!/^[6-9]\d{9}$/.test(mobile)) {
                alert("Please enter a valid 10-digit Mobile Number.");
                $(this).prop("checked", false);
                $("#DsMobile").focus();
                return;
            }

            $("#WhMobile").val(mobile);
            $("#WhMobile").prop("readonly", true);

        } else {

            $("#WhMobile")
                .val("")
                .prop("readonly", false);
        }
    });

    // Optional:
    // If Mobile Number changes while "Same as Mobile" is checked,
    // automatically update WhatsApp Number.
    $("#DsMobile").on("input", function () {

        if ($("#chkSameMobile").is(":checked")) {
            $("#WhMobile").val($(this).val());
        }

    });

    function initAddRouteModal() {

        $("#modalRouteCode").select2({
            width: "100%",
            dropdownParent: $("#addRouteModal"),
            placeholder: "Select Route Code",
            allowClear: true
        });

        $("#modalRouteName").select2({
            width: "100%",
            dropdownParent: $("#addRouteModal"),
            placeholder: "Select Route Name",
            allowClear: true
        });

        $("#modalRouteCode").on("change", function () {

            const code = $(this).val();

            $("#modalRouteName")
                .empty()
                .append('<option value=""></option>');

            if (!code) {
                $("#modalRouteName").trigger("change");
                return;
            }

            const route = routeMasterList.find(function (x) {
                return x.routeCode === code;
            });

            if (route) {
                $("#modalRouteName").append(
                    '<option value="' +
                    esc(route.routeName) +
                    '" selected>' +
                    esc(route.routeName) +
                    '</option>'
                );
            }

            $("#modalRouteName").trigger("change");
        });
    }


})(jQuery);
