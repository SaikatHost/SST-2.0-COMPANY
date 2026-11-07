/* ==========================================================================
   DS Onboarding — Box Stepper behavior
   Requires: jQuery, Select2, jQuery Validation, SweetAlert2
   (No Bootstrap CSS or JS — offcanvas/select2 are handled natively below)
   ========================================================================== */

(function ($) {
    "use strict";

    const ASM_ID = 10029;
    const TOTAL_STEPS = 4;
    const MIN_MANDATORY_ROUTES = 0;
    const MIN_ROUTE_COUNT = 3;
    const DEFAULT_ROUTE_ROW_COUNT = 12;
    const EDITABLE_BM_ID = "1006";
    const TYPE_LABELS = { Old: "Old ISR/SI", New: "New ISR/SI", Replace: "New Replace ISR/SI" };

    /* ----------------------------------------------------------------------
       HIERARCHY API — cascading dropdowns via Master/GetHierarchy
    ---------------------------------------------------------------------- */

    const HIERARCHY_API = "Master/GetHierarchy";
    const DS_ONBOARD_REQUEST_LIST_API = "ISRSIOnboarding/get-isr-si-onboard-list";
    const GET_EXISTING_DS_LIST = "DSOnboarding/get-existing-dS-List";
    const DS_PERMISSIONS_LIST_API = "ISRSIOnboarding/get-isr-si-permisions-list";
    const DS_DRAFT_LIST_API = "ISRSIOnboarding/get-isr-si-draft-list-by-asm";
    const TAGGED_ROUTE_LIST_API = "DSOnboarding/get-tagged-route-list";
    const SUBMIT_APPROVAL_API = "ISRSIOnboarding/submit-isr-si-approval";
    const SEND_ROUTE_REQUEST_API = "ISRSIOnboarding/send-route-request";

    const USP_USER_IDN = localStorage.getItem("USP_USER_IDN");
    const USP_GROUP_CODE = localStorage.getItem("USP_GROUP_CODE");

    /**
     * Calls Master/GetHierarchy and returns a Promise that resolves to
     * an array of { Id, Name } objects.
     *
     * @param {string} action   – "BM" | "STATE" | "ASM" | "SO" | "RDS"
     * @param {number|null} parentId
     * @param {string|null} state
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
     *
     * @param {string} sel      – select selector, e.g. "#selState"
     * @param {string} action   – "BM" | "STATE" | "ASM"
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

    function isApiResponseError(res) {
        if (!res) return false;
        if (res.Success === false || res.success === false || res.SUCCESS === false) return true;
        if (res.Success === 0 || res.Success === "0" || res.success === 0 || res.success === "0" || res.SUCCESS === 0 || res.SUCCESS === "0") return true;
        if (res.Result === 0 || res.Result === "0" || res.result === 0 || res.result === "0" || res.RESULT === 0 || res.RESULT === "0") return true;
        if (res.Status === 0 || res.Status === "0" || res.status === 0 || res.status === "0" || res.STATUS === 0 || res.STATUS === "0") return true;
        if (res.Status === "ERROR" || res.Status === "Error" || res.status === "error" || res.STATUS === "ERROR") return true;
        if (res.isValid === false || res.IsValid === false) return true;
        return false;
    }

    function extractApiMessage(res, defaultMsg) {
        if (!res) return defaultMsg || "";
        if (typeof res === "string") return res;
        return res.Message || res.message || res.MSG || res.msg || res.MESSAGE || res.ErrorMessage || res.errorMessage || res.ResultMessage || res.title || defaultMsg || "";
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
        tafIsrSi: "ISR",
        dsPermissions: null,
        dsSaved: false,
        dsSavedName: null,
        // Returned by the API after the first draft save; send it back on updates.
        IsrSiDraftId: null,
        // The existing DS selected in the Replace DS panel. Its DS_ID is sent
        // as OldDSCode by the save-information-ds API contract.
        replacementDs: null,
        savedDsInfo: null,
        dsMode: null,          // 'new' | 'old-update' | 'replace'
        selectedOldDs: null,   // Old DS selected from the existing-DS list
        routeRows: [],         // grid rows (unsaved / saved)
        deletedRouteRows: [],  // loaded rows removed from the grid; sent with active_status 0 on next save
        superRdsLoaded: false,
        superRdsLoading: false,
        selectedSuperRdsIds: [],
        superRdsOptions: [],
        soOptions: [],          // SO list for the selected ASM (Master/GetHierarchy, action SO)
        soOptionsAsmId: null,
        soPromise: null,
        isrSiOptions: [],
        isrSiOptionsLoaded: false,
        isrSiOptionsLoading: false,
        subRdsOptionsBySuperId: {},
        routes: [],            // committed routes (after Save All Routes) — used in Step 4
        routesLoaded: false,
        routesLoading: false,
        routesSaved: false,     // true only after "Save All Routes" succeeds — required to leave Step 3
        routeLoadPromise: null,
        shortRoutes: [],       // res.routes from save-route-mast-unapprove (minimum-route check failed)
        taggedRoutes: [],
        taggedRoutesRdsId: null,
        taggedRoutesLoading: false,
        visitPlanGrid: [
            { day: 1, dayOfWeek: "Monday", week1: "", week2: "", week3: "", week4: "" },
            { day: 2, dayOfWeek: "Tuesday", week1: "", week2: "", week3: "", week4: "" },
            { day: 3, dayOfWeek: "Wednesday", week1: "", week2: "", week3: "", week4: "" },
            { day: 4, dayOfWeek: "Thursday", week1: "", week2: "", week3: "", week4: "" },
            { day: 5, dayOfWeek: "Friday", week1: "", week2: "", week3: "", week4: "" },
            { day: 6, dayOfWeek: "Saturday", week1: "", week2: "", week3: "", week4: "" },
            { day: 7, dayOfWeek: "Sunday", week1: "", week2: "", week3: "", week4: "" }
        ],
        selectedVisitIsrSiId: null,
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
       ISR / SI LABELS — every "ISR/SI" on the page shows only the selected
       profile (ISR or SI). Elements inside [data-keep-isrsi] are left as-is.
    ---------------------------------------------------------------------- */

    const ISR_SI_TOKEN = /ISR\s*\/\s*SI/g;
    const ISR_SI_ATTRS = ["placeholder", "data-placeholder", "title", "alt", "aria-label"];
    const isrSiTextOrig = new WeakMap();   // text node -> { orig, applied }
    const isrSiAttrOrig = new WeakMap();   // element   -> { attr: { orig, applied } }

    function currentIsrSiLabel() {
        return String(state.tafIsrSi || "ISR").toUpperCase() === "SI" ? "SI" : "ISR";
    }

    function hasIsrSiToken(value) {
        return value != null && value.search(ISR_SI_TOKEN) !== -1;
    }

    function relabelIsrSiNode(node, label) {
        let entry = isrSiTextOrig.get(node);
        // Text changed by other code since we last touched it: take it as the new original
        if (!entry || entry.applied !== node.nodeValue) {
            if (!hasIsrSiToken(node.nodeValue)) return;
            entry = { orig: node.nodeValue };
            isrSiTextOrig.set(node, entry);
        }
        entry.applied = entry.orig.replace(ISR_SI_TOKEN, label);
        if (node.nodeValue !== entry.applied) node.nodeValue = entry.applied;
    }

    function relabelIsrSiAttrs(el, label) {
        let map = isrSiAttrOrig.get(el);
        ISR_SI_ATTRS.forEach(function (attr) {
            const value = el.getAttribute(attr);
            if (value == null) return;
            let entry = map && map[attr];
            if (!entry || entry.applied !== value) {
                if (!hasIsrSiToken(value)) return;
                if (!map) { map = {}; isrSiAttrOrig.set(el, map); }
                entry = map[attr] = { orig: value };
            }
            entry.applied = entry.orig.replace(ISR_SI_TOKEN, label);
            if (value !== entry.applied) el.setAttribute(attr, entry.applied);
        });
    }

    function applyIsrSiLabels(root) {
        root = root || document.body;
        if (!root) return;
        const label = currentIsrSiLabel();
        const skip = function (node) {
            const el = node.nodeType === 1 ? node : node.parentElement;
            return !el || !!el.closest("[data-keep-isrsi], script, style, textarea");
        };

        if (root.nodeType === 3) {
            if (!skip(root)) relabelIsrSiNode(root, label);
            return;
        }
        if (root.nodeType !== 1 || skip(root)) return;

        relabelIsrSiAttrs(root, label);
        root.querySelectorAll("*").forEach(function (el) {
            if (!skip(el)) relabelIsrSiAttrs(el, label);
        });

        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        let node;
        while ((node = walker.nextNode())) {
            if (!skip(node)) relabelIsrSiNode(node, label);
        }
    }

    // Keeps dynamically rendered content (grids, toasts, SweetAlert, select2) in sync
    function watchIsrSiLabels() {
        applyIsrSiLabels(document.body);
        new MutationObserver(function (mutations) {
            mutations.forEach(function (m) {
                m.addedNodes.forEach(function (n) { applyIsrSiLabels(n); });
            });
        }).observe(document.body, { childList: true, subtree: true });
    }

    /* ----------------------------------------------------------------------
       INIT
    ---------------------------------------------------------------------- */

    $(function () {
        watchIsrSiLabels();
        initSelect2Base();
        setIsrSiSelectorEnabled(false);
        setDsTypePermissions([], false);
        $("#dsTypeHint").html('<i class="fa-solid fa-circle-info"></i> Select an RDS above to enable this option.').show();
        populateBMOptions();
        bindHierarchyCascade();
        bindTypeSwitch();
        initBoxStepper();
        bindNavigation();
        bindRouteSoSelector();
        bindSuperRdsSelector();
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


            resetType();
            setIsrSiSelectorEnabled(false);
            loadTownClassDropdown();
            state.dsPermissions = [];
            setDsTypePermissions([], false);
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


            resetType();
            setIsrSiSelectorEnabled(false);
            loadTownClassDropdown();
            state.dsPermissions = [];
            setDsTypePermissions([], false);
            updateCaption1();

            if (!stateVal || !state.selection.bm) return;

            // Load ASMs for selected BM + State
            loadHierarchySelect("#selASM", "ASM", parseInt(state.selection.bm, 10), stateVal);
        });

        // ── ASM ──────────────────────────────────────────────────────────────
        $("#selASM").on("change", function () {
            //Permison

            const rdsId = $(this).val();
            const rdsName = $(this).find("option:selected").text();
            state.selection.asm = rdsId || null;
            setIsrSiSelectorEnabled(!!rdsId);
            loadTownClassDropdown();
            state.IsrSiDraftId = null;
            state.superRdsLoaded = false;
            state.superRdsLoading = false;
            state.selectedSuperRdsIds = [];
            state.superRdsOptions = [];
            state.isrSiOptions = [];
            state.isrSiOptionsLoaded = false;
            state.subRdsOptionsBySuperId = {};
            $("#selSuperRds").empty().prop("disabled", true).trigger("change");
            state.soOptions = [];
            state.soOptionsAsmId = null;
            state.selection.so = null;
            $("#selRouteSo").empty().append('<option value=""></option>').trigger("change.select2");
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
            if (window["isrSiTownList_" + rdsId]) {
                delete window["isrSiTownList_" + rdsId];
            }

            if (rdsId) {
                loadDsPermissions(0);
            }
            if (typeof window._loadTownDropdown === "function") {
                window._loadTownDropdown("");
            }
            updateCaption1();
        });

        $(document).on("change", "input[name='TagIsrSi']", function () {
            state.tafIsrSi = $(this).val() || "ISR";
            applyIsrSiLabels();
            state.superRdsLoaded = false;
            state.selectedSuperRdsIds = [];
            state.superRdsOptions = [];
            state.isrSiOptions = [];
            state.isrSiOptionsLoaded = false;
            state.subRdsOptionsBySuperId = {};
            $("#selSuperRds").empty().prop("disabled", true).trigger("change");
            loadTownClassDropdown();
            if (state.selection.asm) {
                loadDsPermissions(0);
            }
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

    function setIsrSiSelectorEnabled(enabled) {
        const $selector = $("#rdiIsIsrSi");
        $selector.find("input[name='TagIsrSi']").prop("disabled", !enabled);
        $selector.toggleClass("ds-chain-filled", enabled);
    }

    let townClassLoadSeq = 0;

    function loadTownClassDropdown(preselect) {
        const channel = state.tafIsrSi === "SI" ? "URBAN" : "RURAL";
        const cacheKey = "isrSiTownClassList_" + channel;
        const $select = $("#DsTownClass");
        // openDsDetailForm calls this twice (blank, then saved value); only the latest call may fill the list
        const seq = ++townClassLoadSeq;

        if (!$select.length || !state.tafIsrSi) {
            $select.empty().append('<option value=""></option>').prop("disabled", true).trigger("change");
            return;
        }

        function buildOptions(list) {
            if (seq !== townClassLoadSeq) return;
            $select.empty().append('<option value=""></option>');
            list.forEach(function (item) {
                const townType = item.TOWN_TYPE || item.townType || item.Name || item.name || "";
                if (townType) $select.append('<option value="' + esc(townType) + '">' + esc(townType) + "</option>");
            });
            $select.prop("disabled", false);

            // Saved value when it exists in the list, otherwise default to the first Town Class
            const hasPreselect = preselect && $select.find("option").filter(function () {
                return this.value === String(preselect);
            }).length > 0;
            const firstValue = $select.find("option").eq(1).val() || "";
            $select.val(hasPreselect ? preselect : firstValue).trigger("change");
        }

        if (Array.isArray(window[cacheKey])) {
            buildOptions(window[cacheKey]);
            return;
        }

        $select.empty().append('<option value="">Loading…</option>').prop("disabled", true).trigger("change");
        secureApiCall(
            "ISRSIOnboarding/get-town-type-channel?channel=" + encodeURIComponent(channel),
            "GET"
        )
            .then(function (response) {
                const list = Array.isArray(response) ? response :
                    (response && (response.data || response.result || response.lastCallData)) || [];
                window[cacheKey] = Array.isArray(list) ? list : [];
                buildOptions(window[cacheKey]);
            })
            .catch(function () {
                if (seq !== townClassLoadSeq) return;
                $select.empty().append('<option value="">Failed to load</option>')
                    .prop("disabled", true).trigger("change");
            });
    }

    function setDsTypePermissions(records, loading) {
        const permissions = Array.isArray(records) ? records : [];
        const isrSi = state.tafIsrSi || "ISR";

        const canUse = function (field) {
            // No permission row: onboarding types stay disabled; route button keeps its old default
            if (permissions.length === 0) return field === "ALLOW_NEW_ROUTE";
            return permissions.some(function (record) {
                if (!record) return false;
                if (field === "ALLOW_EDIT_DS") {
                    return isrSi === "SI"
                        ? (record.ALLOW_EDIT_SI === true || record.ALLOW_EDIT_DS === true)
                        : (record.ALLOW_EDIT_ISR === true || record.ALLOW_EDIT_DS === true);
                }
                if (field === "ALLOW_NEW_DS") {
                    return isrSi === "SI"
                        ? (record.ALLOW_NEW_SI === true || record.ALLOW_NEW_DS === true)
                        : (record.ALLOW_NEW_ISR === true || record.ALLOW_NEW_DS === true);
                }
                if (field === "ALLOW_REPLACE_DS") {
                    return isrSi === "SI"
                        ? (record.ALLOW_REPLACE_SI === true || record.ALLOW_REPLACE_DS === true)
                        : (record.ALLOW_REPLACE_ISR === true || record.ALLOW_REPLACE_DS === true);
                }
                if (field === "ALLOW_NEW_ROUTE") {
                    return record.ALLOW_NEW_ROUTE === true;
                }
                if (field === "ALLOW_EDIT_ROUTE") {
                    return record.ALLOW_EDIT_ROUTE === true;
                }
                if (field === "ALLOW_DS_VISIT") {
                    return isrSi === "SI"
                        ? (record.ALLOW_SI_VISIT === true || record.ALLOW_DS_VISIT === true)
                        : (record.ALLOW_ISR_VISIT === true || record.ALLOW_DS_VISIT === true);
                }
                return record[field] === true;
            });
        };

        const types = [
            { input: "#typeOld", field: "ALLOW_EDIT_DS", isType: true },
            { input: "#typeNew", field: "ALLOW_NEW_DS", isType: true },
            { input: "#typeReplace", field: "ALLOW_REPLACE_DS", isType: true },
            { input: "#btnOpenAddDsRouteModal", field: "ALLOW_NEW_ROUTE", isType: false }
        ];

        let enabledCount = 0;

        types.forEach(function (type) {
            const allowed = !loading && canUse(type.field);
            const $input = $(type.input);

            // Keep the option visible, only disable/enable it
            $input.prop("disabled", !allowed);

            // A disabled onboarding type must not stay selected
            if (!allowed && type.isType && $input.is(":checked")) {
                $input.prop("checked", false);
            }

            if (allowed && type.isType) {
                enabledCount++;
            }
        });

        const hint = loading
            ? "Loading " + esc(isrSi) + " permissions…"
            : enabledCount
                ? "Select an available onboarding type."
                : permissions.length === 0
                    ? "Select an ASM above to enable this option."
                    : "No onboarding type is permitted for this " + esc(isrSi) + ".";

        $("#dsTypeHint")
            .html('<i class="fa-solid fa-circle-info"></i> ' + hint)
            .show();
    }

    function getDsPermissionRecords(ds) {
        const permissions = Array.isArray(state.dsPermissions) ? state.dsPermissions : [];
        if (!ds) return permissions;

        const isrSiId = String(ds.ID || ds.Id || ds.id || ds.ISR_SI_ID || ds.DS_ID || "");
        const matches = permissions.filter(function (record) {
            if (!record) return false;
            const permissionId = record.ID || record.Id || record.id || record.ISR_SI_ID || record.SI_ID || record.DS_ID;
            return permissionId != null && String(permissionId) === isrSiId;
        });

        return matches.length ? matches : permissions;
    }

    function hasDsPermission(field, ds) {
        const isrSi = state.tafIsrSi || "ISR";
        const permissions = Array.isArray(state.dsPermissions) ? state.dsPermissions : [];
        if (!permissions.length) return false;

        const isTrue = function (val) {
            return val === true || val === 1 || val === "true" || val === "1" || val === "Y";
        };

        return permissions.some(function (record) {
            if (!record) return false;
            if (field === "ALLOW_ISR_SI_INFORMATION" || field === "ALLOW_DS_INFORMATION") {
                return isTrue(record.ALLOW_ISR_SI_INFORMATION) || isTrue(record.ALLOW_DS_INFORMATION);
            }
            if (field === "ALLOW_EDIT_DS" || field === "ALLOW_EDIT_ISR" || field === "ALLOW_EDIT_SI") {
                return isrSi === "SI" ? (isTrue(record.ALLOW_EDIT_SI) || isTrue(record.ALLOW_EDIT_DS))
                    : (isTrue(record.ALLOW_EDIT_ISR) || isTrue(record.ALLOW_EDIT_DS));
            }
            if (field === "ALLOW_NEW_DS" || field === "ALLOW_NEW_ISR" || field === "ALLOW_NEW_SI") {
                return isrSi === "SI" ? (isTrue(record.ALLOW_NEW_SI) || isTrue(record.ALLOW_NEW_DS))
                    : (isTrue(record.ALLOW_NEW_ISR) || isTrue(record.ALLOW_NEW_DS));
            }
            if (field === "ALLOW_REPLACE_DS" || field === "ALLOW_REPLACE_ISR" || field === "ALLOW_REPLACE_SI") {
                return isrSi === "SI" ? (isTrue(record.ALLOW_REPLACE_SI) || isTrue(record.ALLOW_REPLACE_DS))
                    : (isTrue(record.ALLOW_REPLACE_ISR) || isTrue(record.ALLOW_REPLACE_DS));
            }
            if (field === "ALLOW_EDIT_ROUTE") {
                return isTrue(record.ALLOW_EDIT_ROUTE);
            }
            if (field === "ALLOW_NEW_ROUTE") {
                return isTrue(record.ALLOW_NEW_ROUTE);
            }
            if (field === "ALLOW_DS_VISIT" || field === "ALLOW_ISR_VISIT" || field === "ALLOW_SI_VISIT") {
                return isrSi === "SI" ? (isTrue(record.ALLOW_SI_VISIT) || isTrue(record.ALLOW_DS_VISIT))
                    : (isTrue(record.ALLOW_ISR_VISIT) || isTrue(record.ALLOW_DS_VISIT));
            }
            return isTrue(record[field]);
        });
    }

    function loadDsPermissions(isrSiId) {
   
        state.dsPermissions = null;
        setDsTypePermissions([], true);

        const asmId = state.selection.asm;
        const desigCode = state.tafIsrSi || "ISR";
        const id = isrSiId != null ? isrSiId : (state.IsrSiDraftId || 0);

        if (!asmId) {
            setDsTypePermissions([], false);
            $("#dsTypeHint").html('<i class="fa-solid fa-circle-info"></i> Select an ASM above to enable this option.').show();
            return Promise.resolve([]);
        }

        const url = DS_PERMISSIONS_LIST_API +
            "?DESIG_CODE=" + encodeURIComponent(desigCode) +
            "&ASM_ID=" + encodeURIComponent(asmId) +
            "&ISR_SI_ID=" + encodeURIComponent(id);

        return secureApiCall(url, "GET")
            .then(function (response) {
                const records = Array.isArray(response) ? response :
                    (response && (response.data || response.result || response.lastCallData)) || [];
                state.dsPermissions = Array.isArray(records) ? records : [];
                setDsTypePermissions(state.dsPermissions, false);
                if (!state.dsPermissions.length) {
                    $("#dsTypeHint").html('<i class="fa-solid fa-circle-info"></i> No onboarding permission found for this ' + esc(desigCode) + '.').show();
                }
                return state.dsPermissions;
            })
            .catch(function (err) {
                console.error("Failed to load ISR/SI permissions:", err);
                state.dsPermissions = [];
                setDsTypePermissions([], false);
                $("#dsTypeHint").html('<i class="fa-solid fa-circle-exclamation"></i> Could not load permissions for this ' + esc(desigCode) + '.').show();
                return [];
            });
    }

    function bindTypeSwitch() {
        $('input[name="OnboardType"]').on("change", function () {
            state.IsrSiDraftId = null;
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
            if (state.currentStep === 3 && state.selection.rds && state.IsrSiDraftId) {

                loadIsrSiInformation(
                    state.IsrSiDraftId,
                    state.selection.asm,
                    state.selectedOldDs && state.selectedOldDs.DESIG_CODE || state.tafIsrSi
                )
                    .then(function (information) {
                        state.savedDsInfo = information || state.savedDsInfo || state.selectedOldDs;
                        goToStep(2);
                    });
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

            const desigCode = (state.tafIsrSi || $('input[name="TagIsrSi"]:checked').val() || "ISR").toUpperCase() === "SI" ? "SI" : "ISR";

            const USP_USER_IDN = localStorage.getItem("USP_USER_IDN");
            const USP_GROUP_CODE = localStorage.getItem("USP_GROUP_CODE");

            Swal.fire({
                icon: "question",
                title: "Submit " + desigCode + " onboarding?",
                html: "This application will be routed for approval covering <strong>onboarding</strong>, <strong>route tagging</strong> and <strong>route visit</strong> sign-off.",
                showCancelButton: true,
                confirmButtonText: "Yes, submit",
                cancelButtonText: "Keep editing",
                confirmButtonColor: "#0C9C8D",
                cancelButtonColor: "#7C8AA0",
                customClass: { popup: "ds-swal" }
            }).then(result => {
                if (result.isConfirmed) {
                    const asmId = Number(state.selection.asm || $("#selASM").val() || 0);
                    const isrSiId = Number(state.IsrSiDraftId || state.selectedVisitIsrSiId || $("#selVisitIsrSi").val() || (state.selectedOldDs && (state.selectedOldDs.ID || state.selectedOldDs.Id || state.selectedOldDs.isR_SI_ID)) || 0);

                    if (!asmId || !isrSiId) {
                        toastWarn("Missing onboarding details", "ASM or " + desigCode + " ID is missing. Return to ISR/SI Information and save it again.");
                        return;
                    }

                    const payload = {
                        asM_ID: asmId,
                        isR_SI_ID: isrSiId,
                        desiG_CODE: desigCode,
                        USP_USERID: USP_USER_IDN,
                        USP_USER_GROUP_CODE: USP_GROUP_CODE
                    };

                    const $submitButton = $("#btnSubmitForm").prop("disabled", true);

                    secureApiCall(SUBMIT_APPROVAL_API, "POST", JSON.stringify(payload))
                        .then(function (response) {
                            const res = Array.isArray(response) ? response[0] : response;
                            const message = extractApiMessage(res, "Submitted for approval successfully.");

                            if (isApiResponseError(res)) {
                                Swal.fire({
                                    icon: "error",
                                    title: "Error",
                                    text: message || "The API could not submit the onboarding request.",
                                    customClass: { popup: "ds-swal" }
                                });
                                return;
                            }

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
                        .catch(function (err) {
                            const errRes = err && err.responseJSON ? (Array.isArray(err.responseJSON) ? err.responseJSON[0] : err.responseJSON) : err;
                            const errMsg = (errRes && (errRes.Message || errRes.message || errRes.MSG || errRes.msg || errRes.MESSAGE)) || (typeof err === "string" ? err : "Failed to submit onboarding application.");
                            Swal.fire({
                                icon: "error",
                                title: "Error",
                                text: errMsg,
                                customClass: { popup: "ds-swal" }
                            });
                        })
                        .then(function () { $submitButton.prop("disabled", false); });
                }
            });
        });
    }

    function goToStep(target) {
        if (target < 1 || target > TOTAL_STEPS) return;
       
        if (state.dsMode === "old-update" && target === 2 && !hasDsPermission("ALLOW_ISR_SI_INFORMATION")) {
            toastWarn("Access denied", "You do not have permission to edit ISR/SI Information for this record.");
            return;
        }
        if (state.dsMode === "old-update" && target === 3 && !hasDsPermission("ALLOW_EDIT_ROUTE")) {
            toastWarn("Access denied", "You do not have permission to edit routes for this Old ISR/SI.");
            return;
        }
        if (state.dsMode === "old-update" && target === 4 && !hasDsPermission("ALLOW_DS_VISIT")) {
            toastWarn("Access denied", "You do not have permission to enter route visits for this Old ISR/SI.");
            return;
        }

        debugger;
        state.currentStep = target;
        renderStep(target);
    }

    function renderStep(step) {
        debugger;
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
        if (step === 3) {
            loadSuperRdsOptions();
            loadSoOptions();
            loadIsrSiOptions();
        }
        if (step === 4) prepareVisitEntry();

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function validateStep(step) {
        if (step === 1) {
            const s = state.selection;
            if (!s.bm || !s.state || !s.asm) {
                toastWarn("Incomplete hierarchy", "Please select BM, State and ASM continuing.");
                return false;
            }
            if (!s.type) {
                toastWarn("Onboarding type required", "Choose Old ISR/SI, New ISR/SI or New Replace ISR/SI to continue.");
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
                toastWarn("No routes saved", 'Add at least one route and click "Save All Routes" before continuing.');
                return false;
            }
            if (!state.routesSaved) {
                toastWarn("Routes not saved", 'Please click "Save All Routes" before proceeding to Route Visit Entry.');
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

    const Toast = Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3500,
        timerProgressBar: true,
        didOpen: function (toast) {
            toast.addEventListener("mouseenter", Swal.stopTimer);
            toast.addEventListener("mouseleave", Swal.resumeTimer);
        }
    });

    function toastWarn(title, text) {
        Toast.fire({
            icon: "warning",
            title: title || "Validation Alert",
            text: text || ""
        });
    }

    function toastError(title, text) {
        Toast.fire({
            icon: "error",
            title: title || "Error",
            text: text || ""
        });
    }

    function toastSuccess(title, text) {
        Toast.fire({
            icon: "success",
            title: title || "Success",
            text: text || ""
        });
    }

    /* ------------------------------------------------------------------
       SAVE DS INFORMATION — called by Next button on Step 2
       Validates all fields, calls save-information-ds, then advances.
    ------------------------------------------------------------------ */
    function saveDsInformationAndAdvance() {
        if (!validateAllDsFields()) return;
        callSaveIsrSiApi(false);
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
            if (state.dsMode === "old-update") {
                $("#oldDsListSection").hide();
                $("#oldDsFormSection").show();
                openDsDetailForm("old-update", state.savedDsInfo || state.selectedOldDs,
                    state.selectedOldDs && state.selectedOldDs.is_submit === true);
            } else {
                $("#oldDsListSection").show();
                $("#oldDsFormSection").hide();
                $("#oldDsSearch").val("");
                renderOldDsTable();
            }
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
            "&DS_ID=" + encodeURIComponent(state.IsrSiDraftId) +
            "&ACTION=DS_INFO";



        return secureApiCall(url, "GET")
            .then(function (response) {
                const record = Array.isArray(response) ? response[0] :
                    (response && (response.data || response.result));
                state.savedDsInfo = Array.isArray(record) ? record[0] : record;

                if (!state.savedDsInfo) {
                    toastWarn("ISR/SI details unavailable", "No saved ISR/SI information was returned.");
                }
            })
            .catch(function () {
                toastWarn("ISR/SI details unavailable", "Could not retrieve the saved ISR/SI information.");
            });
    }

    function renderOldDsTable() {
        const asmId = state.selection.asm;
        const $body = $("#oldDsTableBody").empty();

        if (!asmId) {
            $body.append(
                '<tr><td colspan="7"><div class="ds-empty-state">' +
                '<i class="fa-regular fa-folder-open"></i>' +
                '<h6>No ASM selected</h6>' +
                '<p>Please select an ASM in Step 1 first.</p>' +
                '</div></td></tr>'
            );
            return;
        }

        const action = state.tafIsrSi || "ISR";

        // Show loading state
        $body.html(
            '<tr><td colspan="7" class="text-center py-3">' +
            '<i class="fa-solid fa-spinner fa-spin me-2"></i>Loading ' + esc(action) + ' records…' +
            '</td></tr>'
        );

        const url = "ISRSIOnboarding/get-isr-si-allow-edit-list?ASM_ID=" + encodeURIComponent(asmId) +
            "&DESIG_CODE=" + encodeURIComponent(action);

        secureApiCall(url, "GET")
            .then(function (response) {
                const raw = Array.isArray(response) ? response :
                    Array.isArray(response.data) ? response.data :
                        Array.isArray(response.result) ? response.result : [];

                // Cache on the panel so populateReplaceDropdown can reuse it
                $("#panelOldDs").data("cachedDsList", raw);

                $body.empty();

                if (raw.length === 0) {
                    $body.append(
                        '<tr><td colspan="7"><div class="ds-empty-state">' +
                        '<i class="fa-regular fa-folder-open"></i>' +
                        '<h6>No existing ' + esc(action) + ' found</h6>' +
                        '<p>There are no ' + esc(action) + ' records with edit permissions under this ASM yet.</p>' +
                        '</div></td></tr>'
                    );
                    $("#oldDsCount").text("0");
                    return;
                }

                $("#oldDsCount").text(raw.length + " record" + (raw.length !== 1 ? "s" : ""));

                raw.forEach(function (ds, idx) {
                    const id = ds.ID ?? ds.Id ?? ds.id ?? ds.ISR_SI_ID ?? "";
                    const name = ds.EMP_NAME ?? ds.NAME ?? ds.Name ?? "";
                    const src = ds.SRC ?? ds.src ?? "—";
                    const allowEdit = ds.ALLOW_EDIT === true || ds.ALLOW_EDIT === "true" || ds.ALLOW_EDIT === 1 || ds.ALLOW_EDIT === "1";
                    const dtFrom = fmtDateInput(ds.ALLOW_DT_TIME_FROM);
                    const dtTo = fmtDateInput(ds.ALLOW_DT_TIME_TO);

                    // Allow Edit badge
                    const allowEditBadge = allowEdit
                        ? "<span class='ds-status-pill ds-status-approved'><i class='fa-solid fa-check me-1'></i>Yes</span>"
                        : "<span class='ds-status-pill ds-status-rejected'><i class='fa-solid fa-xmark me-1'></i>No</span>";

                    // Action button — enabled only if allowEdit
                    const actionBtn = allowEdit
                        ? "<button type='button' class='btn btn-ds-outline btn-sm-ds ds-btn-update-old' title='Edit " + esc(action) + "'>" +
                        "<i class='fa-solid fa-pen-to-square'></i> Edit</button>"
                        : "<button type='button' class='btn btn-ds-outline btn-sm-ds' disabled title='Edit not allowed'>" +
                        "<i class='fa-solid fa-lock'></i> Edit</button>";

                    const $row = $(
                        "<tr>" +
                        "<td style='font-size:12px;color:#718096;'>" + (idx + 1) + "</td>" +
                        "<td><span class='ds-mono-input' style='font-size:12px;'>" + esc(id) + "</span></td>" +
                        "<td><strong>" + esc(name) + "</strong></td>" +
                        "<td><span class='badge bg-light text-dark border' style='font-size:11.5px;padding:4px 8px;'>" + esc(src) + "</span></td>" +
                        // "<td>" + allowEditBadge + "</td>" +
                        "<td style='font-size:12px;color:#475569;'>" + esc(dtFrom || "—") + "</td>" +
                        "<td style='font-size:12px;color:#475569;'>" + esc(dtTo || "—") + "</td>" +
                        "<td class='text-end'>" + actionBtn + "</td>" +
                        "</tr>"
                    );

                    $row.find(".ds-btn-update-old").on("click", function () {
                        $("#oldDsTableBody tr").removeClass("ds-row-selected");
                        $row.addClass("ds-row-selected");

                        state.selection.type = "Old";
                        state.dsMode = "old-update";
                        state.IsrSiDraftId = id;
                        state.selectedOldDs = ds;

                        resetRouteData();

                        loadDsPermissions(id).then(function () {
                            const canEditInfo = hasDsPermission("ALLOW_ISR_SI_INFORMATION", ds);
                            const canEditRoute = hasDsPermission("ALLOW_EDIT_ROUTE", ds);
                            const canVisit = hasDsPermission("ALLOW_DS_VISIT", ds);
                           
                            if (canEditInfo) {
                                loadIsrSiInformation(id, state.selection.asm, ds.DESIG_CODE || state.tafIsrSi)
                                    .then(function (information) {
                                        const fullData = information || ds;
                                        state.savedDsInfo = fullData;
                                        state.maxStepReached = Math.max(state.maxStepReached, 2);
                                        goToStep(2);
                                        $("#oldDsListSection").hide();
                                        $("#oldDsFormSection").show();
                                        $("#oldDsFormTitle").text("Edit " + (state.tafIsrSi || "ISR/SI") + " — " + esc(name));
                                        openDsDetailForm("old-update", fullData, false);
                                    });
                            } else if (canEditRoute) {
                                loadIsrSiInformation(id, state.selection.asm, ds.DESIG_CODE || state.tafIsrSi)
                                    .then(function (information) {
                                        const fullData = information || ds;
                                        state.savedDsInfo = fullData;
                                        state.maxStepReached = Math.max(state.maxStepReached, 3);
                                        goToStep(3);
                                    });
                            } else if (canVisit) {
                                loadIsrSiInformation(id, state.selection.asm, ds.DESIG_CODE || state.tafIsrSi)
                                    .then(function (information) {
                                        const fullData = information || ds;
                                        state.savedDsInfo = fullData;
                                        state.maxStepReached = Math.max(state.maxStepReached, 4);
                                        goToStep(4);
                                    });
                            } else {
                                toastWarn("Access denied", "You do not have permission to edit ISR/SI Information or Route Master for this record.");
                            }
                        });
                    });

                    $body.append($row);
                });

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
                    '<tr><td colspan="7"><div class="ds-empty-state">' +
                    '<i class="fa-solid fa-circle-exclamation"></i>' +
                    '<h6>Failed to load</h6>' +
                    '<p>Could not fetch ' + esc(action) + ' records. Please try again.</p>' +
                    '</div></td></tr>'
                );
            });
    }

    function populateReplaceDropdown() {
        const asmId = state.selection.asm || 10029;
        const action = state.tafIsrSi || "ISR";
        const $sel = $("#selReplaceOldIsrSi");
        if (!$sel.length) return;

        $sel.empty().append('<option value="">Loading…</option>').prop("disabled", true);
        if ($sel.data("select2")) {
            $sel.trigger("change.select2");
        }

        const url = "ISRSIOnboarding/get-isr-si-by-asm-mast?asmId=" +
            encodeURIComponent(asmId) + "&action=" + encodeURIComponent(action);

        secureApiCall(url, "GET")
            .then(function (response) {
                const raw = Array.isArray(response) ? response :
                    (response && (response.data || response.result || response.lastCallData)) || [];
                const list = Array.isArray(raw) ? raw : [];
                _buildReplaceDropdown($sel, list);
            })
            .catch(function () {
                $sel.empty().append('<option value="">Failed to load</option>').prop("disabled", true);
                if ($sel.data("select2")) {
                    $sel.trigger("change.select2");
                }
            });
    }

    /**
     * Populate the Replace ISR/SI select2 from a list of raw API records.
     * Response shape: [ { ID: 100418, EMP_NAME: "SOUVIK DAS", ACC_NO: "...", ... }, ... ]
     */
    function _buildReplaceDropdown($sel, list) {
        $sel.empty().append('<option value=""></option>');

        if (!list || list.length === 0) {
            $sel.prop("disabled", true);
            if ($sel.data("select2")) $sel.trigger("change.select2");
            $("#replaceRefCard").removeClass("ds-visible");
            $("#dsDetailFormWrap").hide();
            return;
        }

        list.forEach(function (item) {
            const id = item.ID ?? item.Id ?? item.id ?? item.DS_ID ?? item.dsId;
            const name = item.EMP_NAME ?? item.NAME ?? item.Name ?? item.name ?? item.DS_NAME ?? item.dsName ?? id;
            if (id != null) {
                $sel.append(
                    '<option value="' + esc(id) + '">' +
                    esc(id) + " — " + esc(name) +
                    '</option>'
                );
            }
        });

        $sel.prop("disabled", false);
        if ($sel.data("select2")) $sel.trigger("change.select2");

        $sel.off("change.replace").on("change.replace", function () {
            const isrSiId = $(this).val();

            if (!isrSiId) {
                state.replacementDs = null;
                state.IsrSiReplaceOldId = null;
                $("#replaceRefCard").removeClass("ds-visible");
                $("#dsDetailFormWrap").hide();
                return;
            }

            state.IsrSiReplaceOldId = isrSiId;

            const asmId = state.selection.asm || 10029;
            const desigCode = state.tafIsrSi || "ISR";

            const matched = list.find(function (d) {
                const id = d.ID ?? d.Id ?? d.id ?? d.DS_ID ?? d.dsId;
                return String(id) === String(isrSiId);
            });

            // Call get-isr-si-info API to fetch the full record
            loadIsrSiInformation(isrSiId, asmId, desigCode)
                .then(function (info) {
                    const fullData = info || matched || { ID: isrSiId };
                    state.replacementDs = fullData;
                    renderReplaceRefCard(fullData);
                    openDsDetailForm("replace", state.savedDsInfo);
                });
        });
    }

    function loadIsrSiInformation(isrSiId, asmId, desigCode) {
        const desig = desigCode || state.tafIsrSi || "ISR";
        const asm = asmId || state.selection.asm || 10029;
        const url = "ISRSIOnboarding/get-isr-si-info?desigCode=" + encodeURIComponent(desig) +
            "&isrSiId=" + encodeURIComponent(isrSiId || "") +
            "&asmId=" + encodeURIComponent(asm);

        return secureApiCall(url, "GET")
            .then(function (response) {
                const records = Array.isArray(response) ? response :
                    (response && (response.data || response.result || response.lastCallData));
                return Array.isArray(records) ? records[0] : records;
            })
            .catch(function () {
                toastWarn("ISR/SI details unavailable", "Could not retrieve the ISR/SI information.");
                return null;
            });
    }

    function renderReplaceRefCard(ds) {
        if (!ds) return;
        const $grid = $("#replaceRefGrid").empty();

        const id = ds.ID ?? ds.Id ?? ds.id ?? ds.DS_ID ?? ds.dsId ?? "—";
        const name = ds.EMP_NAME ?? ds.NAME ?? ds.Name ?? ds.name ?? ds.DS_NAME ?? ds.dsName ?? "—";
        const mobile = ds.MOBILE_NO ?? ds.mobileNo ?? ds.MOBILE ?? ds.mobile ?? "—";
        const bankAcNo = ds.ACC_NO ?? ds.accNo ?? ds.BANK_AC_NO ?? ds.bankAcNo ?? ds.acNumber ?? "—";
        const ifsc = ds.IFSC ?? ds.ifsc ?? ds.IFSC_CODE ?? ds.ifscCode ?? "—";
        const branch = ds.BANK_BRANCH ?? ds.bankBranch ?? ds.BANK_BRANCH_CODE ?? ds.bankBranchCode ?? ds.branch ?? "—";
        const pan = ds.PAN ?? ds.pan ?? "—";
        const doj = fmtDateInput(ds.DOJ ?? ds.doj ?? ds.CHARGE_TAKEN_DATE ?? ds.chargeTakenDate) || "—";
        const town = ds.HEAD_QTR ?? ds.headQtr ?? ds.TOWN_NAME ?? ds.townName ?? ds.town ?? "—";
        const status = ds.STATUS ?? ds.status ?? (ds.ACTIVE === "Y" ? "Active" : (ds.ACTIVE === "N" ? "Inactive" : (ds.ACTIVE ?? "—")));

        const fields = [
            ["ISR/SI ID", id],
            ["Name", name],
            ["Mobile", mobile],
            ["Bank A/C No.", bankAcNo],
            ["IFSC Code", ifsc],
            ["Branch Code", branch],
            ["PAN", pan],
            ["Date of Joining", doj],
            ["Town", town]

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
        state.IsrSiDraftId = data && (data.ID || data.DS_ID || data.dS_ID || data.dsId) ?
            (data.ID || data.DS_ID || data.dS_ID || data.dsId) : null;

        // ── Clear all fields ──────────────────────────────────────────────
        $("#DsFullName, #DsMobile, #WhMobile, #DoJ, #IsrSiBikeNumber").val("");
        $("#IsrSiTown, #IsrSiHeadQuarter, #DsTownClass, #BankDocType").val("").trigger("change");
        $("#AcHolderName, #AcNumber, #IFSC, #BranchName").val("");
        $("#NameAsPerPan, #DsPan, #DsSalary").val("");
        $("input[name='OwnBike'][value='No']").prop("checked", true);

        $("#subsidyAmountWrap").hide();
        // Clear file slots
        clearFileSlot("pan");
        clearFileSlot("bankDoc");
        clearFileSlot("dsPhoto");
        clearFileSlot("salaryDoc");
        $("#panFileInput, #bankDocInput, #dsPhotoInput, #salaryDocInput").prop("disabled", false);
        $(".ds-file-slot").removeClass("ds-slot-readonly");

        // Load town list for current RDS + state (always needed)

        if (data && data.ZONE_STATE && data.RDS_ID) {
            state.selection.rds = data.RDS_ID;
            state.selection.state = data.ZONE_STATE;
        }
        if (typeof window._loadTownDropdown === "function") {
            window._loadTownDropdown("");
        }
        if (typeof loadTownClassDropdown === "function") {
            loadTownClassDropdown("");
        }

        // ── Populate from data ────────────────────────────────────────────
        if (data) {
            $("#DsFullName").val(data.EMP_NAME || "");
            $("#DsMobile").val(data.DS_MOB_NO || data.MOBILE_NO || data.mobile || "");
            $("#WhMobile").val(data.WHATSAPP_NO || data.WhatsAppNo || data.WH_NO || data.WH || data.whatsappNo || "");
            //$("#DsEmail").val(      data.EMAIL             || data.email       || "");
            // $("#DsDob").val(        fmtDateInput(data.CHARGE_TAKEN_DATE || data.dob) || "");
            $("#DoJ").val(fmtDateInput(data.DOJ || data.CRG_TKN_DATE || data.CHARGE_TAKEN_DATE || data.doj) || "");

            $("#AcHolderName").val(data.NAME_AS_PER_PAN || data.bankHolder || "");
            $("#AcNumber").val(data.ACC_NO || data.BNK_AC_NO || data.BANK_AC_NO || data.acNumber || "");
            $("#IFSC").val(data.IFSC || data.IFSC_CODE || data.ifsc || "");
            $("#BranchName").val(data.BANK_BRANCH || data.BNK_BRNCH_CODE || data.BANK_BRANCH_CODE || data.branch || "");
            $("#DsSalary").val(data.SALARY || data.DS_SALARY || data.DSSalary || data.dsSalary || "");
            $("#NameAsPerPan").val(data.NAME_AS_PER_PAN || "");
            $("#DsPan").val(data.PAN || "");

            // Town — load from API, then preselect saved value
            const preselectedTown = (data.TOWN_NAME || data.town || "");
            const preselectedHq = (data.HEAD_QTR || data.headQuarter || "");
            if (typeof window._loadTownDropdown === "function") {
                window._loadTownDropdown(preselectedTown, preselectedHq);
            }

            // Town Class — load channel options, then preselect the saved value.
            loadTownClassDropdown(data.POP_STRATA || data.townClass || "");
            //Bank doc type select
            if (data.DOC_TYPE) {
                $("#BankDocType").val(data.DOC_TYPE).trigger("change");
            }

            // Existing files are returned as server paths. Convert them to the
            // read-only /documents URL so they can be previewed in the browser.

            showStoredFile("pan", data.PAN_ACTUAL_PATH, data.PAN_LINK);
            showStoredFile("bankDoc", data.DOC_ACTUAL_PATH, data.DOC_LINK);
            showStoredFile("dsPhoto", data.ISR_SI_IMAGE_ACTUAL_PATH || data.DS_IMAGE_ACTUAL_PATH, data.IMAGE_LINK || data.DS_IMAGE);
            showStoredFile("salaryDoc", data.ISR_SI_SALARY_DOC_ACTUAL_PATH || data.SALARY_DOC_ACTUAL_PATH, data.SALARY_DOC_LINK || data.SALARY_DOC);

            const ownsBike = data.OWN_BIKE === true || data.OWN_BIKE === "true" || data.OWN_BIKE === "Yes";
            $("input[name='OwnBike'][value='" + (ownsBike ? "Yes" : "No") + "']").prop("checked", true).trigger("change");
            $("#IsrSiBikeNumber").val(data.BIKE_NUMBER || "");

            // Subsidy
            const hasSub = data.GOT_SUBCIDY === true || data.Subcidy === true || data.getSubsidy === true;

        }

        // Old DS records keep their identity and PAN details unchanged, but
        // all other DS Information fields remain available for editing.
        const lockOldDsIdentity = mode === "old-update";
        const lock = isSubmitted === true && !lockOldDsIdentity;
        $("#dsDetailFormWrap :input:not(.ds-slot-input)").prop("readonly", lock).prop("disabled", function () {
            return lock && ($(this).is("select") || $(this).is("[type='radio']") || $(this).is("[type='checkbox']"));
        });
        $("#DsFullName, #NameAsPerPan, #DsPan").prop("readonly", lock || lockOldDsIdentity);

        // Date of Joining: defaults to today on first entry and is never user-editable
        if (!$("#DoJ").val()) $("#DoJ").val(todayDateInput());
        $("#DoJ").prop("readonly", true);
        $("#panFileInput").prop("disabled", lock || lockOldDsIdentity);
        $("#panFileSlot").toggleClass("ds-slot-readonly", lock || lockOldDsIdentity);
        if (lock) {
            $("#IsrSiTown, #IsrSiHeadQuarter, #DsTownClass, #BankDocType").trigger("change");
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
            "new": "Save New ISR/SI",
            "old-update": lock ? "Close" : "Update ISR/SI",
            "replace": "Save Replacement DS"
        };
        $("#btnSaveIsrSiDetailLabel").text(labelMap[mode] || "Save ISR/SI");
        $("#btnSaveIsrSiDetail").toggle(!lock);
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

    // Today as yyyy-MM-dd in local time (toISOString would shift to UTC)
    function todayDateInput() {
        const d = new Date();
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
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
            $("#btnSaveIsrSiDetail, #btnSaveIsrSiDetailDraft").show();
        });



        // ── Town / Headquarters dropdowns — same town list, loaded once from API when form opens ──
        function loadTownDropdown(preselect, preselectHq) {
            const asmId = state.selection.asm;

            if (!asmId) return;

            const cacheKey = "isrSiTownList_" + asmId;
            const cached = window[cacheKey];
            const $sel = $("#IsrSiTown, #IsrSiHeadQuarter");

            function buildOptions(list) {
                $sel.empty().append('<option value=""></option>');
                list.forEach(function (t) {
                    const name = t.TOWN_NAME || t.Name || t.name || "";
                    $sel.append('<option value="' + esc(name) + '">' + esc(name) + '</option>');
                });
                $sel.prop("disabled", false);
                if (preselect) $("#IsrSiTown").val(preselect);
                if (preselectHq) $("#IsrSiHeadQuarter").val(preselectHq);
                $sel.trigger("change");
            }

            if (Array.isArray(cached)) { buildOptions(cached); return; }

            $sel.empty().append('<option value="">Loading…</option>').prop("disabled", true).trigger("change");

            secureApiCall(
                "ISRSIOnboarding/get-town-List-by-asm?asmID=" + encodeURIComponent(asmId),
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
        initFileSlot("salaryDocSlot", "salaryDocInput", "salaryDocPreview", false);

        $(document).on("change", "input[name='OwnBike']", function () {
            const ownsBike = $(this).val() === "Yes";
            $("#isrSiBikeNumberWrap").toggle(ownsBike);
            if (!ownsBike) $("#IsrSiBikeNumber").val("").removeClass("is-invalid");
        });

        // ── Save Draft — personal details only ────────────────────────────
        $("#btnSaveIsrSiDetailDraft").on("click", function () {
            if (!validatePersonalDetails()) return;
            callSaveIsrSiApi(true);
        });

        // ── Save ISR/SI — all fields ───────────────────────────────────────
        $("#btnSaveIsrSiDetail").on("click", function () {
            if (!validateAllDsFields()) return;
            callSaveIsrSiApi(false);
        });
    }

    /* ------------------------------------------------------------------
       VALIDATION HELPERS
    ------------------------------------------------------------------ */

    /** Personal Details only — used by Save Draft */
    function validatePersonalDetails() {
        let valid = true;
        ["#DsFullName", "#DsMobile", "#WhMobile", "#DoJ", "#IsrSiTown", "#IsrSiHeadQuarter", "#DsTownClass"].forEach(function (sel) {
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

    $("#DsSalary").on("input", function () {

        let value = Number($(this).val());

        if (value > 100000) {
            $(this).val(100000);
        }

    });

    function validateAllDsFields() {
        let valid = true;
        ["#DsFullName", "#DsMobile", '#WhMobile', "#DoJ", "#DsSalary",
            "#IsrSiTown", "#IsrSiHeadQuarter", "#DsTownClass",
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
        if (!$("input[name='OwnBike']:checked").val()) { $("input[name='OwnBike']").closest(".ds-yn-group").addClass("is-invalid"); valid = false; }
        if ($("input[name='OwnBike']:checked").val() === "Yes" && !$("#IsrSiBikeNumber").val()) { $("#IsrSiBikeNumber").addClass("is-invalid"); valid = false; }
        const hasSalaryDoc = ($("#salaryDocInput")[0] && $("#salaryDocInput")[0].files && $("#salaryDocInput")[0].files.length > 0) || $("#salaryDocSlot").hasClass("ds-slot-filled");
        if (!hasSalaryDoc) {
            $("#salaryDocSlot").addClass("ds-slot-error");
            valid = false;
        } else {
            $("#salaryDocSlot").removeClass("ds-slot-error");
        }
        if (!valid) toastWarn("Missing or invalid fields", "Please check the highlighted fields and try again.");
        return valid;
    }

    /* ------------------------------------------------------------------
       SHARED FormData BUILDER
    ------------------------------------------------------------------ */

    function buildIsrSiFormData(draftStatus) {
        const s = state.selection;
        const fd = new FormData();
        const fileOrEmpty = function (inputId, fieldName) {
            const file = $(inputId)[0] && $(inputId)[0].files && $(inputId)[0].files[0];
            if (file) fd.append(fieldName, file, file.name);
            else fd.append(fieldName, "");
        };

        // Keep all names aligned with ISRSIOnboarding/save-information-isr-si.
        fileOrEmpty("#salaryDocInput", "SalaryDocumentFile");
        fd.append("RDS", s.rds || "");
        fd.append("DOC_TYPE", $("#BankDocType").val() || "");
        fd.append("DOC_LINK", "");
        fd.append("NAME_AS_PER_PAN", $("#NameAsPerPan").val().trim());
        fd.append("EMP_NAME", $("#DsFullName").val().trim());
        const channel = state.tafIsrSi === "SI" ? "URBAN" : "RURAL";
        fd.append("CHANNEL", channel);
        fd.append("BANK_BRANCH", $("#BranchName").val().trim());
        fd.append("BIKE_NUMBER", $("#IsrSiBikeNumber").val().trim());
        fd.append("SALARY", $("#DsSalary").val() || "");
        fd.append("POP_STRATA", $("#DsTownClass").val() || "");
        fd.append("IFSC", $("#IFSC").val().trim().toUpperCase());
        fd.append("ISR_SI_ID", state.IsrSiDraftId || "");
        fd.append("WHATSAPP_NO", $("#WhMobile").val().trim());
        fd.append("DRAFT_STATUS", draftStatus || "");
        fd.append("HEAD_QTR", $("#IsrSiHeadQuarter").val() || "");

        const oldIsrSiId = state.dsMode === "replace"
            ? (state.IsrSiReplaceOldId || (state.replacementDs && (state.replacementDs.ID || state.replacementDs.Id || state.replacementDs.id || state.replacementDs.DS_ID || state.replacementDs.dsId)) || "")
            : "";
        fd.append("OLD_ISR_SI_ID", oldIsrSiId);

        fd.append("SALARY_DOC_LINK", "");
        fileOrEmpty("#bankDocInput", "DocumentFile");
        fileOrEmpty("#dsPhotoInput", "ImageFile");
        fd.append("TOWN_NAME", $("#IsrSiTown").val() || "");
        fileOrEmpty("#panFileInput", "PANFile");
        fd.append("OWN_BIKE", $("input[name='OwnBike']:checked").val() === "Yes" ? "true" : "false");
        fd.append("DESIG_CODE", state.tafIsrSi || "ISR");
        fd.append("PAN_LINK", "");
        fd.append("PAN", $("#DsPan").val().trim().toUpperCase());
        fd.append("IMAGE_LINK", "");
        fd.append("MOBILE_NO", $("#DsMobile").val().trim());
        fd.append("ASM_ID", s.asm || "");
        fd.append("ACC_NO", $("#AcNumber").val().trim());

        return fd;
    }

    function callSaveIsrSiApi(isDraft) {
        const formData = buildIsrSiFormData(isDraft ? "1" : "2");

        const requestFields = {};
        formData.forEach(function (value, key) {
            requestFields[key] = value instanceof File ? value.name : value;
        });
        console.log("ISR/SI information save request:", requestFields);
        callApiWithFiles("ISRSIOnboarding/save-information-isr-si", "POST", formData)
            .then(function (response) {
                const res = Array.isArray(response) ? response[0] : response;
                const message = extractApiMessage(res, "");

                // If Result is 0 (or Success is false / Status is 0 / Error), do not proceed to next step
                if (isApiResponseError(res)) {
                    state.dsSaved = false;
                    Swal.fire({
                        icon: "error",
                        title: "Error",
                        text: message || "The API could not save the ISR/SI information.",
                        customClass: { popup: "ds-swal" }
                    });
                    return;
                }

                if (res && (res.id || res.isrSiId || res.ISR_SI_ID || res.isrSiDraftId || res.ID)) {
                    state.IsrSiDraftId = res.id || res.isrSiId || res.ISR_SI_ID || res.isrSiDraftId || res.ID;
                }
                state.dsSaved = true;
                state.dsSavedName = $("#DsFullName").val().trim();
                $("#dsCaption2").text(state.dsSavedName + " · " + (TYPE_LABELS[state.selection.type] || ""));

                if (isDraft) {
                    Swal.fire({
                        icon: "success",
                        title: "Success",
                        text: message || (state.dsSavedName + "'s details have been saved as a draft."),
                        customClass: { popup: "ds-swal" }
                    });
                } else {
                    // Result is 1 / Success -> Proceed to next step
                    Swal.fire({
                        icon: "success",
                        title: "Success",
                        text: message || "ISR/SI details saved successfully.",
                        timer: 1600,
                        showConfirmButton: false,
                        customClass: { popup: "ds-swal" }
                    });
                    state.maxStepReached = Math.max(state.maxStepReached, 3);
                    goToStep(3);
                }
            })
            .catch(function (xhr) {
                state.dsSaved = false;
                const response = xhr && (xhr.responseJSON || xhr.responseText);
                console.group("ISR/SI information save failed");
                console.error("HTTP status:", xhr && xhr.status);
                console.error("Status text:", xhr && xhr.statusText);
                console.error("Response body:", response || "<empty response>");
                if (formData) {
                    const submittedFields = {};
                    formData.forEach(function (value, key) {
                        submittedFields[key] = value instanceof File
                            ? { name: value.name, size: value.size, type: value.type }
                            : value;
                    });
                    console.table(submittedFields);
                }
                console.groupEnd();
                const detail = response && typeof response === "object"
                    ? (response.message || response.Message || response.title || Object.values(response.errors || {}).flat().join(" "))
                    : response;
                Swal.fire({
                    icon: "error",
                    title: "Error",
                    text: detail || "The server rejected the ISR/SI details.",
                    customClass: { popup: "ds-swal" }
                });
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
            dsPhoto: ["dsPhotoSlot", "dsPhotoInput", "dsPhotoPreview", true],
            salaryDoc: ["salaryDocSlot", "salaryDocInput", "salaryDocPreview", false]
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
            dsPhoto: ["dsPhotoSlot", "dsPhotoPreview", true],
            salaryDoc: ["salaryDocSlot", "salaryDocPreview", false]
        };

        const cfg = map[slotKey];
        if (!cfg) return;

        $("#" + cfg[0])
            .removeClass("ds-slot-error")
            .addClass("ds-slot-filled");

        // DS Photo / ISR/SI Photo
        if (cfg[2]) {
            $("#dsPhotoPreviewWrap").html(
                '<img src="' + esc(documentUrl) + '" ' +
                'alt="ISR/SI Photo" ' +
                'class="ds-photo-img ds-preview-open" ' +
                'data-preview-url="' + esc(documentUrl) + '" ' +
                'data-preview-kind="image" ' +
                'data-preview-title="' + esc(fileName || "ISR/SI Photo") + '">'
            );
            return;
        }

        // Check image file
        const isImage = /\.(png|jpe?g|gif|webp)$/i.test(actualPath || fileName || documentUrl);

        if (isImage) {
            $("#" + cfg[1]).html(
                '<a href="' + esc(documentUrl) + '" ' +
                'class="ds-preview-open" ' +
                'target="_blank" ' +
                'rel="noopener noreferrer" ' +
                'data-preview-url="' + esc(documentUrl) + '" ' +
                'data-preview-kind="image" ' +
                'data-preview-title="' + esc(fileName || "Document preview") + '">' +

                '<img src="' + esc(documentUrl) + '" ' +
                'class="ds-slot-img-thumb" ' +
                'alt="' + esc(fileName || "Document preview") + '">' +

                '</a>'
            );
        }
        else {
            $("#" + cfg[1]).html(
                '<a class="ds-slot-pill ds-preview-open" ' +
                'href="' + esc(documentUrl) + '" ' +
                'target="_blank" ' +
                'rel="noopener noreferrer" ' +
                'data-preview-url="' + esc(documentUrl) + '" ' +
                'data-preview-kind="pdf" ' +
                'data-preview-title="' + esc(fileName || "View document") + '">' +

                '<i class="fa-solid fa-file"></i> ' +
                '<span>' + esc(fileName || "View document") + '</span>' +

                '</a>'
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
            "c:/bisk_farm_api_new/document/sst_document_isr_si/",
            "c:/bisk_farm_api_new/document/sst_document/",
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

        // Subfolder matchers (e.g. PAN_DOCUMENT, BANK_DOCUMENT, ISR_SI_PHOTO, Salary_Document, Salary_Documentt)
        const knownFolders = ["pan_document", "bank_document", "isr_si_photo", "ds_photo", "salary_document", "salary_documentt"];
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
        return { id: ++rowIdCounter, isrId: "", isrName: "", subRdsId: "", subRdsName: "", superRdsId: String(state.selectedSuperRdsIds[0] || ""), depotCode: "", routeId: "", code: "", name: "", pincode: "", active: "Yes", vanMarket: "No", startDate: "", status: "New", eType: "NEW", saved: false };
    }

    function createBlankRouteRows() {
        const count = DEFAULT_ROUTE_ROW_COUNT;
        return Array.from({ length: count }, newBlankRow);
    }

    function initRouteGrid() {
        state.routeRows = createBlankRouteRows();
        renderRouteGrid();
    }

    function resetRouteData() {
        state.routesLoaded = false;
        state.routesLoading = false;
        state.routesSaved = false;
        state.routeLoadPromise = null;
        state.routes = [];
        state.routeRows = createBlankRouteRows();
        state.deletedRouteRows = [];
        state.visitPlanGrid = [
            { day: 1, dayOfWeek: "Monday", week1: "", week2: "", week3: "", week4: "" },
            { day: 2, dayOfWeek: "Tuesday", week1: "", week2: "", week3: "", week4: "" },
            { day: 3, dayOfWeek: "Wednesday", week1: "", week2: "", week3: "", week4: "" },
            { day: 4, dayOfWeek: "Thursday", week1: "", week2: "", week3: "", week4: "" },
            { day: 5, dayOfWeek: "Friday", week1: "", week2: "", week3: "", week4: "" },
            { day: 6, dayOfWeek: "Saturday", week1: "", week2: "", week3: "", week4: "" },
            { day: 7, dayOfWeek: "Sunday", week1: "", week2: "", week3: "", week4: "" }
        ];
        state.selectedVisitIsrSiId = null;
        state.deliverySeq = Array(7).fill("");
        state.orderSeq = Array(7).fill("");
        state.visitDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
        state.visitPlanLoaded = false;
        state.visitPlanLoading = false;
        state.visitPlanSaved = false;
    }

    function loadTaggedRoutes() {
        const rdsId = state.selection.rds;
        const dsId = state.IsrSiDraftId;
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



    // ── SO dropdown (Route Master) — Master/GetHierarchy, action SO, parentId = ASM ──
    function loadSoOptions() {
        const asmId = state.selection.asm;
        const $sel = $("#selRouteSo");
        if (!asmId) return Promise.resolve();
        if (String(state.soOptionsAsmId) === String(asmId)) return state.soPromise || Promise.resolve();

        state.soOptionsAsmId = asmId;
        $sel.empty().append('<option value="">Loading…</option>').prop("disabled", true).trigger("change.select2");

        state.soPromise = fetchHierarchy("SO", parseInt(asmId, 10), null)
            .then(function (list) {
                state.soOptions = list;
                $sel.empty().append('<option value=""></option>');
                list.forEach(function (item) {
                    $sel.append('<option value="' + esc(item.Id) + '">' + esc(item.Name) + "</option>");
                });
                $sel.prop("disabled", false).trigger("change.select2");
            })
            .catch(function () {
                state.soOptions = [];
                state.soOptionsAsmId = null;
                $sel.empty().append('<option value="">Failed to load</option>').prop("disabled", true).trigger("change.select2");
            });
        return state.soPromise;
    }

    // SO → Super RDS cascade: a new SO clears the chosen Super RDS (and their routes) and reloads the list
    function bindRouteSoSelector() {
        $("#selRouteSo").on("change", function () {
            const soId = $(this).val() || null;
            if (String(soId) === String(state.selection.so)) return;

            state.selection.so = soId;
            state.superRdsLoaded = false;
            state.superRdsLoading = false;
            state.superRdsPromise = null;
            state.superRdsOptions = [];
            state.selectedSuperRdsIds = [];
            state.subRdsOptionsBySuperId = {};
            state.routesLoaded = false;

            loadSuperRdsOptions();
            loadRoutesBySuperRdsIds([]);
        });
    }

    function superRdsBySoUrl(soId) {
        const action = state.tafIsrSi === "SI" ? "RDS" : "SUPER";
        return "ISRSIOnboarding/get-super-rds-by-soId?soId=" + encodeURIComponent(soId) + "&action=" + action;
    }

    function fetchSuperRdsBySo(soId) {
        return secureApiCall(superRdsBySoUrl(soId), "GET")
            .then(function (response) {
                const list = Array.isArray(response) ? response :
                    (response && (response.data || response.result || response.lastCallData)) || [];
                return Array.isArray(list) ? list : [];
            });
    }

    function loadSuperRdsOptions() {

        if (state.superRdsLoaded)
            return Promise.resolve();

        if (state.superRdsLoading)
            return state.superRdsPromise || Promise.resolve();

        if (!state.selection.asm)
            return Promise.resolve();

        const $select = $("#selSuperRds");
        const $tableBody = $("#superRdsTableBody");

        // Super RDS cascades from SO — nothing to load until an SO is chosen
        if (!state.selection.so) {
            $select.prop("disabled", true).empty();
            $tableBody.empty().append(`
                <tr>
                    <td class="ds-super-rds-empty">
                        Select an SO first
                    </td>
                </tr>
            `);
            return Promise.resolve();
        }

        const url = superRdsBySoUrl(state.selection.so);

        state.superRdsLoading = true;

        // =========================================================
        // LOADING
        // =========================================================

        $select
            .prop("disabled", true)
            .empty();

        if ($tableBody.length) {
            $tableBody
                .empty()
                .append(`
                <tr>
                    <td class="ds-super-rds-empty">
                        Loading Super RDS…
                    </td>
                </tr>
            `);
        }

        // =========================================================
        // API
        // =========================================================

        state.superRdsPromise = secureApiCall(url, "GET")

            .then(function (response) {

                const list =
                    Array.isArray(response)
                        ? response
                        : (
                            response &&
                            (
                                response.data ||
                                response.result ||
                                response.lastCallData
                            )
                        ) || [];

                // Store API list
                state.superRdsOptions = Array.isArray(list)
                    ? list
                    : [];

                // =====================================================
                // BUILD SELECT OPTIONS
                // =====================================================

                $select.empty();

                state.superRdsOptions.forEach(function (item) {

                    const id =
                        item.RDS_ID ??
                        item.rdsId ??
                        item.Id ??
                        item.id;

                    const name =
                        item.RDS_NAME ??
                        item.rdsName ??
                        item.Name ??
                        item.name ??
                        id;

                    if (id == null)
                        return;

                    $select.append(
                        '<option value="' +
                        esc(id) +
                        '">' +
                        esc(name) +
                        '</option>'
                    );
                });

                // =====================================================
                // ENABLE SELECT
                // =====================================================

                $select
                    .prop("disabled", false);

                state.superRdsLoaded = true;

                // Restore existing selections if any
                if (state.selectedSuperRdsIds.length) {

                    $select
                        .val(
                            state.selectedSuperRdsIds.map(String)
                        );
                }

                // Render table
                renderSelectedSuperRds();

                // Existing route-grid logic
                if (state.currentStep === 3) {
                    renderRouteGrid();
                }
            })

            .catch(function (error) {

                console.error(
                    "Failed to load Super RDS:",
                    error
                );

                $select
                    .empty()
                    .prop("disabled", true);

                if ($tableBody.length) {
                    $tableBody
                        .empty()
                        .append(`
                        <tr>
                            <td class="ds-super-rds-empty">
                                Failed to load Super RDS
                            </td>
                        </tr>
                    `);
                }
            })

            .then(function () {
                state.superRdsLoading = false;
            });

        return state.superRdsPromise;
    }
    // function loadSuperRdsOptions() {
    //     if (state.superRdsLoaded) return Promise.resolve();
    //     if (state.superRdsLoading) return state.superRdsPromise || Promise.resolve();
    //     if (!state.selection.asm) return Promise.resolve();

    //     const $select = $("#selSuperRds");
    //     const action = state.tafIsrSi === "ISR" ? "SUPER" : "RDS";
    //     const url = "ISRSIOnboarding/get-super-rds-by-asmId?asmId=" +
    //         encodeURIComponent(state.selection.asm) + "&action=" + action;

    //     state.superRdsLoading = true;
    //     $select.prop("disabled", true).empty().append('<option value="">Loading…</option>').trigger("change");

    //     state.superRdsPromise = secureApiCall(url, "GET")
    //         .then(function (response) {
    //             const list = Array.isArray(response) ? response :
    //                 (response && (response.data || response.result || response.lastCallData)) || [];

    //             $select.empty();
    //             list.forEach(function (item) {
    //                 const id = item.RDS_ID ?? item.rdsId ?? item.Id ?? item.id;
    //                 const name = item.RDS_NAME ?? item.rdsName ?? item.Name ?? item.name ?? id;
    //                 if (id != null) {
    //                     $select.append('<option value="' + esc(id) + '">' + esc(name) + '</option>');
    //                 }
    //             });
    //             $select.prop("disabled", false).trigger("change");
    //             state.superRdsLoaded = true;
    //             state.superRdsOptions = list;
    //             if (state.currentStep === 3) renderRouteGrid();
    //         })
    //         .catch(function () {
    //             $select.empty().append('<option value="">Failed to load</option>').prop("disabled", true).trigger("change");
    //         })
    //         .then(function () {
    //             state.superRdsLoading = false;
    //         });

    //     return state.superRdsPromise;
    // }

    function loadIsrSiOptions() {
        const action = state.tafIsrSi || "ISR";
        if (action !== "ISR" && action !== "SI") return Promise.resolve([]);
        if (state.isrSiOptionsLoaded && state.isrSiOptions.length > 0) return Promise.resolve(state.isrSiOptions);
        if (state.isrSiOptionsLoading) return state.isrSiOptionsPromise || Promise.resolve([]);

        const asmId = state.selection.asm || 10029;
        state.isrSiOptionsLoading = true;
        const url = "ISRSIOnboarding/get-isr-si-by-asm?asmId=" +
            encodeURIComponent(asmId) + "&action=" + encodeURIComponent(action);

        state.isrSiOptionsPromise = secureApiCall(url, "GET")
            .then(function (response) {
                const list = Array.isArray(response) ? response :
                    (response && (response.data || response.result || response.lastCallData)) || [];
                state.isrSiOptions = Array.isArray(list) ? list : [];
                state.isrSiOptionsLoaded = true;
                return state.isrSiOptions;
            })
            .catch(function () {
                state.isrSiOptions = [];
                return [];
            })
            .then(function (list) {
                state.isrSiOptionsLoading = false;
                if (state.currentStep === 3) renderRouteGrid();
                return list;
            });

        return state.isrSiOptionsPromise;
    }

    function loadSubRdsOptions(superIds) {
        if (state.tafIsrSi !== "ISR" || !superIds.length) return Promise.resolve();

        const requests = superIds.map(function (superId) {
            if (state.subRdsOptionsBySuperId[superId]) {
                return Promise.resolve();
            }

            return secureApiCall(
                "ISRSIOnboarding/get-rds-sub-list?superID=" + encodeURIComponent(superId),
                "GET"
            ).then(function (response) {
                const list = Array.isArray(response) ? response :
                    (response && (response.data || response.result || response.lastCallData)) || [];
                state.subRdsOptionsBySuperId[superId] = Array.isArray(list) ? list : [];
            }).catch(function () {
                state.subRdsOptionsBySuperId[superId] = [];
            });
        });

        return Promise.all(requests);
    }

    function loadRoutesBySuperRdsIds(ids) {
        // Fresh data from the API replaces any pending deletions
        state.deletedRouteRows = [];
        if (!ids.length) {
            state.routeRows = createBlankRouteRows();
            state.routes = [];
            state.routesLoaded = true;
            renderRouteGrid();
            return Promise.resolve();
        }

        return secureApiCall(
            "ISRSIOnboarding/route-list-by-super-ids",
            "POST",
            JSON.stringify(JSON.stringify(ids))
        ).then(function (response) {
            const list = Array.isArray(response) ? response :
                (response && (response.data || response.result || response.lastCallData)) || [];
            state.routeRows = mapRouteRows(list);
            return loadIsrSiOptions()
                .then(function () { return loadSubRdsOptions(state.selectedSuperRdsIds); })
                .then(function () {
                    state.routes = state.routeRows.map(function (route) {
                        return {
                            code: route.code,
                            name: route.name,
                            pincode: route.pincode,
                            active: route.active,
                            vanMarket: route.vanMarket,
                            startDate: route.startDate
                        };
                    });
                    state.routesLoaded = true;
                    renderRouteGrid();
                });
        }).catch(function () {
            toastWarn("Routes unavailable", "Could not retrieve routes for the selected Super RDS.");
        });
    }

    function mapRouteRows(list) {
        return list.map(function (route) {
            return {
                id: ++rowIdCounter,
                // The ISR/SI column holds ISR_ID for ISR and SI_ID for SI
                isrId: String((state.tafIsrSi === "SI"
                    ? (route.SI_ID ?? route.SiId ?? route.siId)
                    : null) ?? route.ISR_ID ?? route.IsrId ?? route.isrId ?? ""),
                isrName: (state.tafIsrSi === "SI"
                    ? (route.SI_NAME ?? route.SiName ?? route.siName)
                    : null) ?? route.ISR_NAME ?? route.IsrName ?? route.isrName ?? "",
                subRdsId: String(route.RDS_IDSUB ?? route.SubRdsId ?? route.subRdsId ?? ""),
                subRdsName: route.RDS_NAMESUB ?? route.SubRdsName ?? route.subRdsName ?? "",
                superRdsId: String(route.RDS_CODE ?? route.SuperRdsId ?? route.superRdsId ?? state.selectedSuperRdsIds[0] ?? ""),
                superRdsName: route.RDS_NAME ?? route.SuperRdsName ?? route.superRdsName ?? "",
                depotCode: String(route.DEPOT_CODE ?? route.DepotCode ?? route.depotCode ?? ""),
                routeId: String(route.ROUTE_ID ?? route.RDS_IDSUB ?? route.RouteId ?? route.routeId ?? ""),
                code: String(route.ROUTE_CODE ?? route.RouteCode ?? route.routeCode ?? "").toUpperCase(),
                name: route.ROUTE_NAME ?? route.RouteName ?? route.routeName ?? "",
                pincode: String(route.PIN_NO ?? route.PinNo ?? route.pinNo ?? "").trim(),
                active: route.ROUTE_STAT ?? route.RouteStat ?? route.routeStat ?? "No",
                vanMarket: route.VAN_MRKT ?? route.VanMrkt ?? route.vanMrkt ?? "No",
                startDate: fmtDateInput(route.RT_START_DATE ?? route.RtStartDate ?? route.rtStartDate),
                status: route.STATUS ?? route.Status ?? route.status ?? "Saved",
                eType: String(route.E_TYPE ?? route.eType ?? route.EType ?? "OLD").trim().toUpperCase(),
                saved: true,
                original: route        // raw API record, kept as loaded
            };
        });
    }

    // Builds the save-route-mast-unapprove routes from the stored grid rows
    // (state.routeRows), which the grid change handlers keep up to date.
    // Grid rows go with active_status 1; rows removed via the delete button with 0.
    function buildRouteMastPayload(rows, draftStatus) {
        const deleted = state.deletedRouteRows.filter(function (row) {
            return String(row.code || "").trim() || String(row.name || "").trim();
        });
        return {
            iS_ISR_SI: state.tafIsrSi,
            routes: rows.map(function (row) { return toRouteMastRow(row, 1, draftStatus); })
                .concat(deleted.map(function (row) { return toRouteMastRow(row, 0, draftStatus); }))
        };
    }

    function toRouteMastRow(row, activeStatus, draftStatus) {
        const isrId = Number(row.isrId) || 0;
        const routeStatus = row.active === "Yes" || row.active === true || row.active === 1 ? 1 : 0;
        return {
            depoT_CODE: Number(row.depotCode) || 0,
            routE_CODE: String(row.code || "").trim().toUpperCase(),
            routE_NAME: String(row.name || "").trim(),
            rdS_CODE: Number(row.superRdsId) || 0,
            rdS_NAME: row.superRdsName || "",
            routE_STAT: routeStatus,
            taggeD_IIMS: 1,
            piN_NO: String(row.pincode || "").trim(),
            rdS_ID_SUB: Number(row.subRdsId) || 0,
            // Deleted rows skip validation, so they may have no start date
            rT_START_DATE: row.startDate ? row.startDate + "T00:00:00.000Z" : new Date().toISOString(),
            isR_ID: state.tafIsrSi === "ISR" ? isrId : 0,
            sI_ID: state.tafIsrSi === "SI" ? isrId : 0,
            status: "PENDING",
            // E_TYPE as loaded (OLD / NEW); row.status changes on edit/save
            e_TYPE: row.eType || "NEW",
            drafT_STATUS: draftStatus,   // 1 = Save Draft, 2 = Save All Routes
            active_status: activeStatus   // 1 = in grid, 0 = deleted
        };
    }

    function renderSelectedSuperRds() {

        const $body = $("#superRdsTableBody");

        if (!$body.length) return;

        $body.empty();

        const selectedIds = state.selectedSuperRdsIds || [];

        // =========================================================
        // SELECTED ROWS
        // =========================================================

        selectedIds.forEach(function (selectedId) {

            const item = state.superRdsOptions.find(function (option) {

                const id =
                    option.RDS_ID ??
                    option.rdsId ??
                    option.Id ??
                    option.id;

                return String(id) === String(selectedId);
            });

            if (!item) return;

            const id =
                item.RDS_ID ??
                item.rdsId ??
                item.Id ??
                item.id;

            const name =
                item.RDS_NAME ??
                item.rdsName ??
                item.Name ??
                item.name ??
                id;

            $body.append(`
            <tr class="ds-super-rds-selected-row"
                data-rds-id="${esc(id)}">

                <td>
                    <div class="ds-super-rds-row">

                        <button
                            type="button"
                            class="ds-super-rds-remove"
                            data-rds-id="${esc(id)}"
                            title="Remove">
                            ×
                        </button>

                        <span
                            class="ds-super-rds-name"
                            title="${esc(name)}">
                            ${esc(name)}
                        </span>

                    </div>
                </td>

            </tr>
        `);
        });


        // =========================================================
        // ALWAYS ADD ONE BLANK SEARCH ROW
        // =========================================================

        $body.append(`
        <tr class="ds-super-rds-blank-row">

            <td>

                <select
                    class="form-select ds-super-rds-row-select">
                    <option value=""></option>
                </select>

            </td>

        </tr>
    `);


        // =========================================================
        // INITIALIZE SELECT2 FOR BLANK ROW
        // =========================================================

        const $blankSelect = $body.find(".ds-super-rds-row-select");

        state.superRdsOptions.forEach(function (item) {

            const id =
                item.RDS_ID ??
                item.rdsId ??
                item.Id ??
                item.id;

            const name =
                item.RDS_NAME ??
                item.rdsName ??
                item.Name ??
                item.name ??
                id;

            if (id == null) return;

            // Do not show already selected items
            if (
                selectedIds.some(function (selectedId) {
                    return String(selectedId) === String(id);
                })
            ) {
                return;
            }

            $blankSelect.append(
                $("<option>", {
                    value: id,
                    text: name
                })
            );
        });


        const label = state.tafIsrSi === "SI" ? "RDS" : "SUPER RDS";
        const placeholder = state.tafIsrSi === "SI" ? "Select RDS" : "Select Super RDS";
        $("#dsSuperRdsHeaderTitle").text(label);

        // =========================================================
        // SELECT2 SEARCH
        // =========================================================

        $blankSelect.select2({
            width: "100%",
            placeholder: placeholder,
            allowClear: true
        });


        // =========================================================
        // SELECT NEW SUPER RDS
        // =========================================================

        $blankSelect.on("change", function () {

            const selectedId = $(this).val();

            if (!selectedId) return;

            const numericId = Number(selectedId);

            if (!Number.isFinite(numericId)) return;

            // Prevent duplicate
            if (
                state.selectedSuperRdsIds.some(function (id) {
                    return Number(id) === numericId;
                })
            ) {
                return;
            }

            // Add to state
            state.selectedSuperRdsIds.push(numericId);

            // Existing route logic
            state.routesLoaded = false;

            // Re-render:
            // selected row + new blank row
            renderSelectedSuperRds();

            // Load Sub RDS and Routes
            loadSubRdsOptions(state.selectedSuperRdsIds)
                .then(function () {
                    return loadRoutesBySuperRdsIds(
                        state.selectedSuperRdsIds
                    );
                });
        });
    }
    function bindSuperRdsSelector() {

        // =========================================================
        // REMOVE SUPER RDS
        // =========================================================

        $(document)
            .off("click.removeSuperRds", ".ds-super-rds-remove")
            .on(
                "click.removeSuperRds",
                ".ds-super-rds-remove",
                function () {

                    const removeId = String(
                        $(this).attr("data-rds-id") || ""
                    );

                    if (!removeId) return;

                    // Remove from state
                    state.selectedSuperRdsIds =
                        state.selectedSuperRdsIds.filter(function (id) {
                            return String(id) !== removeId;
                        });

                    // Re-render
                    renderSelectedSuperRds();

                    // Existing API logic
                    state.routesLoaded = false;

                    loadSubRdsOptions(
                        state.selectedSuperRdsIds
                    )
                        .then(function () {
                            return loadRoutesBySuperRdsIds(
                                state.selectedSuperRdsIds
                            );
                        });
                }
            );
    }
    // function bindSuperRdsSelector() {
    //     $("#selSuperRds").on("change", function () {
    //         state.selectedSuperRdsIds = ($(this).val() || []).map(function (id) {
    //             return Number(id);
    //         }).filter(function (id) { return Number.isFinite(id); });
    //         state.routesLoaded = false;
    //         loadSubRdsOptions(state.selectedSuperRdsIds).then(function () {
    //             loadRoutesBySuperRdsIds(state.selectedSuperRdsIds);
    //         });
    //     });
    // }
    function superRdsSelectHtml(row) {
        const currentId = String(row.superRdsId || "");
        let options = '<option value="">Select Super RDS</option>';
        let found = false;

        options += state.superRdsOptions.map(function (item) {
            const id = String(item.RDS_ID ?? item.rdsId ?? item.Id ?? item.id ?? "");
            const name = item.RDS_NAME ?? item.rdsName ?? item.Name ?? item.name ?? id;
            const selected = id === currentId ? " selected" : "";
            if (selected) found = true;
            return '<option value="' + esc(id) + '"' + selected + '>' + esc(name) + '</option>';
        }).join("");

        if (currentId && !found) {
            options += '<option value="' + esc(currentId) + '" selected>' + esc(row.superRdsName || currentId) + '</option>';
        }

        return '<select class="form-select" data-field="superRdsId">' + options + '</select>';
    }

    function renderRouteGrid() {

        const $body = $("#dsRouteGridBody").empty();
        const readOnly = isRouteGridReadOnly();

        // Keep all returned rows. Generate the editable starter rows only
        // before a Super RDS has supplied route data.
        if (state.routeRows.length === 0) {
            state.routeRows = createBlankRouteRows();
        }

        // =========================================================
        // RENDER ROWS
        // =========================================================
        state.routeRows.forEach(function (row, idx) {


            const $tr = $(
                '<tr data-row-id="' + row.id + '" data-rds-id="' + esc(row.superRdsId || '') + '" data-depot-code="' + esc(row.depotCode || '') + '" class="' +
                (row.saved ? "" : "ds-grid-row-new") +
                '"></tr>'
            );

            $tr.append(gridCell('<span class="ds-route-row-number">' + (idx + 1) + '</span>'));
            $tr.append(gridCell(isrSiSelectHtml(row)));
            $tr.append(gridCell(subRdsSelectHtml(row)));

            $tr.append(
                gridCell(
                    readOnlyInputHtml("name", row.name)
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
            // DELETE BUTTON (only show when E_TYPE is NEW)
            // =====================================================
            const isNewType = String(row.eType || "").trim().toUpperCase() === "NEW";
            $tr.append(
                '<td class="ds-col-action">' +
                (
                    !readOnly && isNewType && canAddOrDeleteRouteRows()
                        ? '<button type="button" ' +
                        'class="ds-row-action-btn ds-btn-remove-row" ' +
                        'title="Remove row">' +
                        '<i class="fa-solid fa-trash"></i>' +
                        '</button>'
                        : ''
                ) +
                '</td>'
            );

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

        $body.find("select[data-field='superRdsId'], select[data-field='isrId'], select[data-field='subRdsId']").select2({
            theme: "default",
            width: "100%"
        });

        $body
            .off("change.routeAssignment", "select[data-field='isrId'], select[data-field='subRdsId']")
            .on("change.routeAssignment", "select[data-field='isrId'], select[data-field='subRdsId']", function () {
                const $select = $(this);
                const rowId = parseInt($select.closest("tr").attr("data-row-id"), 10);
                const row = state.routeRows.find(function (item) { return item.id === rowId; });
                if (!row) return;

                if ($select.data("field") === "isrId") {
                    row.isrId = String($select.val() || "");
                    const selected = state.isrSiOptions.find(function (item) {
                        return String(item.ID || item.Id || item.id || "") === row.isrId;
                    });
                    row.isrName = selected ? (selected.NAME || selected.Name || selected.name || "") : "";
                } else {
                    row.subRdsId = String($select.val() || "");
                    // Rows without a Super RDS list the Sub RDS of every selected Super RDS
                    const options = row.superRdsId
                        ? (state.subRdsOptionsBySuperId[row.superRdsId] || [])
                        : [].concat.apply([], state.selectedSuperRdsIds.map(function (superId) {
                            return state.subRdsOptionsBySuperId[superId] || [];
                        }));
                    const selected = options.find(function (item) {
                        return String(item.RDS_IDSUB || item.Id || item.id || "") === row.subRdsId;
                    });
                    row.subRdsName = selected ? (selected.RDS_NAMESUB || selected.Name || selected.name || "") : "";
                }

                // Mark the row changed (same as a Pin Code edit) so the next save sends the new value
                row.saved = false;
                row.status = "New";
                $select.closest("tr").addClass("ds-grid-row-new");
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
                        encodeURIComponent(state.IsrSiDraftId),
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

                // Keep rows that came from the API so the next save sends them with active_status 0
                const removed = state.routeRows.find(function (r) { return r.id === rowId; });
                if (removed && removed.original) {
                    state.deletedRouteRows.push(removed);
                }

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

    function isrSiSelectHtml(row) {
        const currentId = String(row.isrId || "");
        let options = '<option value="">Select ISR/SI</option>';
        let found = false;

        options += state.isrSiOptions.map(function (item) {
            const id = String(item.ID ?? item.Id ?? item.id ?? "");
            const name = item.NAME ?? item.Name ?? item.name ?? id;
            const selected = id === currentId ? " selected" : "";
            if (selected) found = true;
            return '<option value="' + esc(id) + '"' + selected + '>' + esc(name) + '</option>';
        }).join("");

        if (currentId && !found) {
            options += '<option value="' + esc(currentId) + '" selected>' + esc(row.isrName || currentId) + '</option>';
        }

        return '<select class="form-select" data-field="isrId">' + options + '</select>';
    }

    function subRdsSelectHtml(row) {
        if (state.tafIsrSi !== "ISR") return '<span class="text-muted">—</span>';

        const currentId = String(row.subRdsId || "");
        const optionLists = row.superRdsId
            ? [state.subRdsOptionsBySuperId[row.superRdsId] || []]
            : state.selectedSuperRdsIds.map(function (superId) {
                return state.subRdsOptionsBySuperId[superId] || [];
            });
        const optionsForRow = optionLists.reduce(function (all, options) {
            options.forEach(function (option) {
                const id = String(option.RDS_IDSUB ?? option.Id ?? option.id ?? "");
                if (!all.some(function (item) {
                    return String(item.RDS_IDSUB ?? item.Id ?? item.id ?? "") === id;
                })) {
                    all.push(option);
                }
            });
            return all;
        }, []);
        let options = '<option value="">Select Sub RDS</option>';
        let found = false;

        options += optionsForRow.map(function (item) {
            const id = String(item.RDS_IDSUB ?? item.Id ?? item.id ?? "");
            const name = item.RDS_NAMESUB ?? item.Name ?? item.name ?? id;
            const selected = id === currentId ? " selected" : "";
            if (selected) found = true;
            return '<option value="' + esc(id) + '"' + selected + '>' + esc(name) + '</option>';
        }).join("");

        if (currentId && !found) {
            options += '<option value="' + esc(currentId) + '" selected>' + esc(row.subRdsName || currentId) + '</option>';
        }

        return '<select class="form-select" data-field="subRdsId">' + options + '</select>';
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
    //                 encodeURIComponent(state.IsrSiDraftId) ,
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
        if (lastRow && lastRow.id === changedRowId && lastRow.code.trim() !== "" && lastRow.name.trim() !== "") {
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

        // Every filled route must have ISR/SI selected; ISR routes also need Sub RDS.
        // Marks the missing rows and shows a warning; returns false when any is missing.
        function validateRouteAssignments(filled) {
            const missing = filled.filter(function (row) {
                const noIsrSi = !String(row.isrId || "").trim();
                const noSubRds = state.tafIsrSi === "ISR" && !String(row.subRdsId || "").trim();
                return noIsrSi || noSubRds;
            });

            missing.forEach(function (row) {
                $('#dsRouteGridBody tr[data-row-id="' + row.id + '"]').addClass("ds-grid-row-invalid");
            });

            if (missing.length) {
                const fields = state.tafIsrSi === "ISR" ? "ISR/SI and Sub RDS Name" : "ISR/SI";
                toastWarn("Selection required", "Please select " + fields + " for every route before saving.");
                return false;
            }
            return true;
        }

        // Reads a field from an API row regardless of casing (ROUTE_COUNT / routE_COUNT / routeCount ...)
        function pickField(obj, name) {
            const target = name.replace(/_/g, "").toUpperCase();
            const key = Object.keys(obj || {}).find(function (k) { return k.replace(/_/g, "").toUpperCase() === target; });
            return key ? obj[key] : "";
        }

        // save-route-mast-unapprove returns res.routes when the minimum-route check fails.
        // Shows those rows with Cancel / Send Route Request; returns true when the popup was shown.
        function showShortRoutesPopup(res, message) {
            const routes = (res && (res.routes || res.Routes)) || [];
            state.shortRoutes = Array.isArray(routes) ? routes.slice() : [];
            if (state.shortRoutes.length === 0) return false;

            const rowsHtml = routes.map(function (r, i) {
                return "<tr>" +
                    "<td>" + (i + 1) + "</td>" +
                    "<td>" + esc(pickField(r, "ISR_SI_NAME")) + "</td>" +
                    "<td>" + esc(pickField(r, "ROUTE_NAME")) + "</td>" +
                    "<td>" + esc(pickField(r, "SO_NAME")) + "</td>" +
                    "<td>" + esc(pickField(r, "ASM_NAME")) + "</td>" +
                    "</tr>";
            }).join("");

            const html =
                (message ? '<p style="margin-bottom:8px;">' + esc(message) + "</p>" : "") +
                '<p style="margin-bottom:8px;"><strong>Total Routes: ' + routes.length + "</strong></p>" +
                '<div style="max-height:300px;overflow:auto;">' +
                '<table class="table table-sm table-bordered" style="font-size:12px;text-align:left;">' +
                "<thead><tr><th>#</th><th>ISR/SI</th><th>Route</th><th>SO</th><th>ASM</th></tr></thead>" +
                "<tbody>" + rowsHtml + "</tbody></table></div>" +
                '<div style="text-align:left;margin-top:10px;">' +
                '<label for="swalRouteRequestRemarks" class="form-label" style="font-size:13px;font-weight:600;">Remarks</label>' +
                '<textarea id="swalRouteRequestRemarks" class="form-control" rows="3" maxlength="500" placeholder="Enter remarks"></textarea>' +
                "</div>";

            Swal.fire({
                icon: "warning",
                title: "Route Request",
                html: html,
                width: 900,
                showCancelButton: true,
                confirmButtonText: "Send Route Request",
                cancelButtonText: "Cancel",
                customClass: { popup: "ds-swal" },
                preConfirm: function () {
                    return String($("#swalRouteRequestRemarks").val() || "").trim();
                }
            }).then(function (result) {
                if (result.isConfirmed) {
                    sendRouteRequest(state.shortRoutes, result.value);
                }
            });
            return true;
        }

        function sendRouteRequest(routes, remarks) {
            const payload = {
                IS_ISR_SI: currentIsrSiLabel(),
                CREATED_BY: USP_USER_IDN,
                REMARKS: remarks || "",
                Routes: routes
            };

            secureApiCall(SEND_ROUTE_REQUEST_API, "POST", JSON.stringify(payload))
                .then(function (response) {
                    const res = Array.isArray(response) ? response[0] : response;
                    const message = extractApiMessage(res, "");

                    if (isApiResponseError(res)) {
                        Swal.fire({
                            icon: "error",
                            title: "Error",
                            text: message || "Failed to send route request.",
                            customClass: { popup: "ds-swal" }
                        });
                        return;
                    }

                    state.shortRoutes = [];
                    Swal.fire({
                        icon: "success",
                        title: "Success",
                        text: message || (routes.length + " route request(s) sent."),
                        customClass: { popup: "ds-swal" }
                    });
                })
                .catch(function (err) {
                    const errRes = err && err.responseJSON ? (Array.isArray(err.responseJSON) ? err.responseJSON[0] : err.responseJSON) : err;
                    const errMsg = (errRes && (errRes.Message || errRes.message || errRes.MSG || errRes.msg)) || (typeof err === "string" ? err : "Failed to send route request.");
                    Swal.fire({
                        icon: "error",
                        title: "Error",
                        text: errMsg,
                        customClass: { popup: "ds-swal" }
                    });
                });
        }

        //Save Route DRAFT
        $("#btnSaveIsrSiRouteMastDraft").on("click", function () {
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
            // if (filled.length > MAX_ROUTE_COUNT) {
            //     toastWarn("Maximum routes exceeded", "You can save a maximum of " + MAX_ROUTE_COUNT + " routes.");
            //     return;
            // }
            if (!valid) {
                toastWarn("Check route rows", "Each route needs a unique Route Code (maximum 3 characters), a unique Route Name, a 6-digit Pin Code, and a Start Date.");
                return;
            }

            if (!validateRouteAssignments(filled)) return;

            const payload = buildRouteMastPayload(filled, 1);
            const $button = $(this).prop("disabled", true);
            secureApiCall("ISRSIOnboarding/save-route-mast-unapprove", "POST", JSON.stringify(payload))
                .then(function (response) {
                    const res = Array.isArray(response) ? response[0] : response;
                    const message = extractApiMessage(res, "");
                    if (showShortRoutesPopup(res, message)) return;
                    if (isApiResponseError(res)) {
                        Swal.fire({
                            icon: "error",
                            title: "Error",
                            text: message || "Failed to save route draft.",
                            customClass: { popup: "ds-swal" }
                        });
                        return;
                    }

                    filled.forEach(function (row) {
                        row.saved = true;
                        row.status = "Saved";
                    });
                    state.deletedRouteRows = [];   // deletions sent with active_status 0
                    state.routes = filled.map(function (row) {
                        return { code: row.code.trim().toUpperCase(), name: row.name.trim(), pincode: row.pincode.trim(), active: row.active, vanMarket: row.vanMarket, startDate: row.startDate };
                    });
                    renderRouteGrid();
                    updateRouteCaption();

                    Swal.fire({
                        icon: "success",
                        title: "Success",
                        text: message || (state.routes.length + " route(s) saved to Route Master."),
                        customClass: { popup: "ds-swal" }
                    });
                })
                .catch(function (err) {
                    const errRes = err && err.responseJSON ? (Array.isArray(err.responseJSON) ? err.responseJSON[0] : err.responseJSON) : err;
                    const errMsg = (errRes && (errRes.Message || errRes.message || errRes.MSG || errRes.msg)) || (typeof err === "string" ? err : "Failed to save route draft.");
                    Swal.fire({
                        icon: "error",
                        title: "Error",
                        text: errMsg,
                        customClass: { popup: "ds-swal" }
                    });
                })
                .then(function () { $button.prop("disabled", false); });
        });


        //Save Route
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

            if (filled.length < MIN_MANDATORY_ROUTES) {
                toastWarn("Minimum routes required", "A minimum of " + MIN_MANDATORY_ROUTES + " routes is mandatory for " + (state.tafIsrSi || "ISR/SI") + " before saving.");
                return;
            }
            if (!valid) {
                toastWarn("Check route rows", "Each route needs a unique Route Code (maximum 3 characters), a unique Route Name, a 6-digit Pin Code, and a Start Date.");
                return;
            }

            if (!validateRouteAssignments(filled)) return;

            const payload = buildRouteMastPayload(filled, 2);
            const $button = $(this).prop("disabled", true);
            secureApiCall("ISRSIOnboarding/save-route-mast-unapprove", "POST", JSON.stringify(payload))
                .then(function (response) {
                    const res = Array.isArray(response) ? response[0] : response;
                    const message = extractApiMessage(res, "");
                    if (showShortRoutesPopup(res, message)) return;

                    if (isApiResponseError(res)) {
                        Swal.fire({
                            icon: "error",
                            title: "Error",
                            text: message || "The API could not save the routes.",
                            customClass: { popup: "ds-swal" }
                        });
                        return;
                    }

                    filled.forEach(function (row) {
                        row.saved = true;
                        row.status = "Saved";
                    });
                    state.deletedRouteRows = [];   // deletions sent with active_status 0
                    state.routes = filled.map(function (row) {
                        return { code: row.code.trim().toUpperCase(), name: row.name.trim(), pincode: row.pincode.trim(), active: row.active, vanMarket: row.vanMarket, startDate: row.startDate };
                    });
                    renderRouteGrid();
                    updateRouteCaption();

                    state.routesSaved = true;
                    state.maxStepReached = Math.max(state.maxStepReached, 4);
                    goToStep(4);

                    Swal.fire({
                        icon: "success",
                        title: "Success",
                        text: message || (state.routes.length + " route(s) saved to Route Master."),
                        customClass: { popup: "ds-swal" }
                    });
                })
                .catch(function (err) {
                    const errRes = err && err.responseJSON ? (Array.isArray(err.responseJSON) ? err.responseJSON[0] : err.responseJSON) : err;
                    const errMsg = (errRes && (errRes.Message || errRes.message || errRes.MSG || errRes.msg)) || (typeof err === "string" ? err : "Failed to save routes.");
                    Swal.fire({
                        icon: "error",
                        title: "Error",
                        text: errMsg,
                        customClass: { popup: "ds-swal" }
                    });
                })
                .then(function () { $button.prop("disabled", false); });
        });
    }

    function bindAddDsRouteModal() {
        const $modal = $("#addDsRouteModal");
        const $routeCode = $("#modalDsRouteCode");
        const $superRds = $("#modalDsRouteSuperRds");
        const $isrSi = $("#modalDsRouteIsrSi");
        const $subRds = $("#modalDsRouteSubRds");
        const $subRdsWrap = $("#modalDsRouteSubRdsWrap");
        const $so = $("#modalDsRouteSo");
        // Super RDS list for the SO picked in the modal (may differ from the page's SO)
        let modalSuperRdsOptions = [];

        function fillModalSuperRds(list) {
            modalSuperRdsOptions = Array.isArray(list) ? list : [];
            $superRds.empty().append('<option value=""></option>');
            modalSuperRdsOptions.forEach(function (item) {
                const id = item.RDS_ID ?? item.rdsId ?? item.Id ?? item.id;
                const name = item.RDS_NAME ?? item.rdsName ?? item.Name ?? item.name ?? id;
                const depotId = item.DEPOT_ID ?? item.depotId ?? item.DepotId ?? item.DEPOT_CODE ?? item.depotCode ?? 0;
                if (id != null) {
                    $superRds.append('<option value="' + esc(id) + '" data-depot-id="' + esc(depotId) + '">' + esc(name) + '</option>');
                }
            });
            $superRds.val("").trigger("change.select2");
            $subRds.empty().append('<option value=""></option>').val("").trigger("change.select2");
        }

        function populateModalSoSelector() {
            $so.empty().append('<option value=""></option>');
            (state.soOptions || []).forEach(function (item) {
                $so.append('<option value="' + esc(item.Id) + '">' + esc(item.Name) + '</option>');
            });
            // Default to the SO chosen on the Route Master page, whose Super RDS list is already loaded
            $so.val(state.selection.so || "").trigger("change.select2");
            fillModalSuperRds(state.selection.so ? state.superRdsOptions : []);
        }

        function populateModalSelectors() {
            const isrSiOptions = Array.isArray(state.isrSiOptions) ? state.isrSiOptions : [];

            $isrSi.empty().append('<option value=""></option>');
            isrSiOptions.forEach(function (item) {
                const id = item.ID ?? item.Id ?? item.id;
                const name = item.NAME ?? item.Name ?? item.name ?? id;
                if (id != null) {
                    $isrSi.append('<option value="' + esc(id) + '">' + esc(name) + '</option>');
                }
            });
            $isrSi.val("").trigger("change.select2");

            $subRds.empty().append('<option value=""></option>');
            $subRds.val("").trigger("change.select2");
            $subRdsWrap.toggle(state.tafIsrSi === "ISR");
        }

        function refreshModalSubRds(superId) {
            const numericSuperId = superId ? Number(superId) : null;
            if (numericSuperId && !state.subRdsOptionsBySuperId[numericSuperId]) {
                loadSubRdsOptions([numericSuperId]).then(function () {
                    const options = state.subRdsOptionsBySuperId[numericSuperId] || [];
                    $subRds.empty().append('<option value=""></option>');
                    options.forEach(function (item) {
                        const id = item.RDS_IDSUB ?? item.Id ?? item.id;
                        const name = item.RDS_NAMESUB ?? item.Name ?? item.name ?? id;
                        if (id != null) {
                            $subRds.append('<option value="' + esc(id) + '">' + esc(name) + '</option>');
                        }
                    });
                    $subRds.val("").trigger("change.select2");
                });
                return;
            }

            const options = numericSuperId ? (state.subRdsOptionsBySuperId[numericSuperId] || []) : [];
            $subRds.empty().append('<option value=""></option>');
            options.forEach(function (item) {
                const id = item.RDS_IDSUB ?? item.Id ?? item.id;
                const name = item.RDS_NAMESUB ?? item.Name ?? item.name ?? id;
                if (id != null) {
                    $subRds.append('<option value="' + esc(id) + '">' + esc(name) + '</option>');
                }
            });
            $subRds.val("").trigger("change.select2");
        }

        function clearRouteForm() {
            $routeCode.val("");
            $("#modalDsRouteName, #modalDsRoutePin").val("");
            $superRds.val("").trigger("change.select2");
            $isrSi.val("").trigger("change.select2");
            $subRds.val("").trigger("change.select2");
            $subRdsWrap.toggle(state.tafIsrSi === "ISR");
            populateModalSoSelector();
        }

        function closeModal() {
            $modal.removeClass("is-open").attr("aria-hidden", "true");
            clearRouteForm();
        }

        $superRds.select2({ theme: "default", width: "100%", placeholder: "Select Super RDS" });
        $isrSi.select2({ theme: "default", width: "100%", placeholder: "Select ISR/SI" });
        $subRds.select2({ theme: "default", width: "100%", placeholder: "Select Sub RDS" });
        $so.select2({ theme: "default", width: "100%", placeholder: "Select SO" });

        // SO → Super RDS cascade inside the modal
        $so.on("change", function () {
            const soId = $(this).val();
            if (!soId) { fillModalSuperRds([]); return; }
            if (String(soId) === String(state.selection.so) && state.superRdsLoaded) {
                fillModalSuperRds(state.superRdsOptions);
                return;
            }

            $superRds.empty().append('<option value="">Loading…</option>').prop("disabled", true).trigger("change.select2");
            fetchSuperRdsBySo(soId)
                .then(function (list) {
                    if (String($so.val()) !== String(soId)) return; // SO changed again meanwhile
                    fillModalSuperRds(list);
                })
                .catch(function () {
                    if (String($so.val()) !== String(soId)) return;
                    $superRds.empty().append('<option value="">Failed to load</option>');
                })
                .then(function () { $superRds.prop("disabled", false).trigger("change.select2"); });
        });

        $superRds.on("change", function () {
            const superId = $(this).val();
            if (state.tafIsrSi === "ISR") {
                refreshModalSubRds(superId);
            } else {
                $subRds.empty().append('<option value=""></option>').val("").trigger("change.select2");
            }
        });

        $("#btnOpenAddDsRouteModal").on("click", function () {
            if (isRouteGridReadOnly()) return;
            populateModalSelectors();
            clearRouteForm();
            loadSoOptions().then(populateModalSoSelector);
            $modal.addClass("is-open").attr("aria-hidden", "false");
            $routeCode.trigger("focus");
        });

        $routeCode.on("input", function () {
            this.value = this.value.toUpperCase().replace(/[^A-Z]/g, "");
        });

        $("#btnCloseAddDsRouteModal, #btnCancelAddDsRouteModal").on("click", closeModal);
        $modal.on("click", function (event) { if (event.target === this) closeModal(); });

        $("#btnSaveAddDsRoute").on("click", function () {
            if (!state.selection.rds || !state.selection.asm || !state.IsrSiDraftId) {
                toastWarn("Missing ISR/SI details", "Save the ISR/SI information before saving a route.");
                return;
            }

            const soId = String($so.val() || "").trim();
            const superRdsId = String($superRds.val() || "").trim();
            const isrSiId = String($isrSi.val() || "").trim();
            const subRdsId = String($subRds.val() || "").trim();
            const routeName = String($("#modalDsRouteName").val() || "").trim();
            const pinNo = String($("#modalDsRoutePin").val() || "").trim();
            const superRdsName = $superRds.find("option:selected").text().trim();

            if (!soId) {
                toastWarn("Mandatory field missing", "Please select SO.");
                return;
            }
            if (!superRdsId) {
                toastWarn("Mandatory field missing", "Please select Super RDS.");
                return;
            }
            if (!isrSiId) {
                toastWarn("Mandatory field missing", "Please select ISR/SI.");
                return;
            }
            if (state.tafIsrSi === "ISR" && !subRdsId) {
                toastWarn("Mandatory field missing", "Please select Sub RDS Name.");
                return;
            }
            if (!routeName) {
                toastWarn("Mandatory field missing", "Please enter Route Name.");
                return;
            }
            if (!/^\d{6}$/.test(pinNo)) {
                toastWarn("Mandatory field missing", "Please enter a valid 6-digit Pin Code.");
                return;
            }
            if (state.routeRows.some(function (row) { return row.name.trim().toUpperCase() === routeName.toUpperCase(); })) {
                toastWarn("Route already added", "This route is already assigned to the current ISR/SI.");
                return;
            }
            // if (state.routeRows.length >= MAX_ROUTE_COUNT && !state.routeRows.some(function (row) { return !row.code.trim() && !row.name.trim(); })) {
            //     toastWarn("Maximum routes reached", "You can add a maximum of " + MAX_ROUTE_COUNT + " routes.");
            //     return;
            // }

            const selectedSuperOption = modalSuperRdsOptions.find(function (opt) {
                const optId = opt.RDS_ID ?? opt.rdsId ?? opt.Id ?? opt.id;
                return String(optId) === String(superRdsId);
            });
            const depotCode = Number(
                $superRds.find("option:selected").data("depot-id") ||
                (selectedSuperOption && (selectedSuperOption.DEPOT_ID ?? selectedSuperOption.depotId ?? selectedSuperOption.DepotId ?? selectedSuperOption.DEPOT_CODE ?? selectedSuperOption.depotCode)) ||
                0
            );

            const payload = {
                iS_ISR_SI: state.tafIsrSi,
                routes: [{
                    depoT_CODE: depotCode,
                    routE_NAME: routeName,
                    rdS_CODE: Number(superRdsId) || 0,
                    rdS_NAME: superRdsName,
                    routE_STAT: 1,
                    taggeD_IIMS: 1,
                    piN_NO: pinNo,
                    rdS_ID_SUB: Number(subRdsId) || 0,
                    rT_START_DATE: new Date().toISOString(),
                    isR_ID: state.tafIsrSi === "ISR" ? Number(isrSiId) || 0 : 0,
                    sI_ID: state.tafIsrSi === "SI" ? Number(isrSiId) || 0 : 0,
                    status: "PENDING",
                    e_TYPE: "NEW",
                    DRAFT_STATUS: 1
                }]
            };

            const $button = $(this).prop("disabled", true);

            secureApiCall("ISRSIOnboarding/save-one-route-mast-unapprove", "POST", JSON.stringify(payload))
                .then(function (response) {
                    const result = Array.isArray(response) ? response[0] : response;
                    const message = extractApiMessage(result, "");

                    if (isApiResponseError(result)) {
                        Swal.fire({
                            icon: "error",
                            title: "Error",
                            text: message || "The API could not save the route.",
                            customClass: { popup: "ds-swal" }
                        });
                        return;
                    }

                    // Route was saved under the modal's SO — switch the page to that SO
                    // (reloading its Super RDS list) so the new Super RDS can be shown.
                    let soReady = Promise.resolve();
                    if (soId !== String(state.selection.so || "")) {
                        $("#selRouteSo").val(soId).trigger("change");
                        soReady = state.superRdsPromise || Promise.resolve();
                    }

                    return soReady
                        .then(function () {
                            const selectedSuperId = Number(superRdsId);
                            if (Number.isFinite(selectedSuperId)) {
                                const exists = state.selectedSuperRdsIds.some(function (id) {
                                    return Number(id) === selectedSuperId;
                                });

                                if (!exists) {
                                    state.selectedSuperRdsIds.push(selectedSuperId);
                                }
                            }

                            state.routesLoaded = false;
                            state.routesLoading = false;
                            state.routeLoadPromise = null;
                            state.taggedRoutesRdsId = null;

                            return loadSubRdsOptions(state.selectedSuperRdsIds);
                        })
                        .then(function () {
                            renderSelectedSuperRds();
                            return loadRoutesBySuperRdsIds(state.selectedSuperRdsIds);
                        })
                        .then(function () {
                            renderRouteGrid();
                            updateRouteCaption();
                            closeModal();
                            Swal.fire({
                                icon: "success",
                                title: "Success",
                                text: message || (routeName + " was added to this ISR/SI route master."),
                                customClass: { popup: "ds-swal" }
                            });
                        });
                })
                .catch(function (err) {
                    const errRes = err && err.responseJSON ? (Array.isArray(err.responseJSON) ? err.responseJSON[0] : err.responseJSON) : err;
                    const errMsg = (errRes && (errRes.Message || errRes.message || errRes.MSG || errRes.msg)) || (typeof err === "string" ? err : "The API could not save the route.");
                    Swal.fire({
                        icon: "error",
                        title: "Error",
                        text: errMsg,
                        customClass: { popup: "ds-swal" }
                    });
                })
                .then(function () {
                    $button.prop("disabled", false);
                });
        });
    }

    function updateRouteCaption() {
        $("#dsRouteCount").text(state.routes.length);
        $("#dsCaption3").text(state.routes.length > 0 ? state.routes.length + " routes saved" : "No routes added");
    }

    /* ----------------------------------------------------------------------
       STEP 4 — ROUTE VISIT ENTRY (Weekly Schedule Table)
    ---------------------------------------------------------------------- */

    function loadRoutesByIsrSi(isrSiId) {
        if (!isrSiId) {
            state.currentAvailableRoutes = [];
            return Promise.resolve([]);
        }
        const desigCode = state.tafIsrSi || "ISR";
        const url = "ISRSIOnboarding/get-route-list-by-isr-si?ISR_SI_ID=" +
            encodeURIComponent(isrSiId) + "&DESIG_CODE=" + encodeURIComponent(desigCode);

        return secureApiCall(url, "GET")
            .then(function (response) {
                const list = Array.isArray(response) ? response :
                    (response && (response.data || response.result || response.lastCallData)) || [];
                const mappedRoutes = [];
                const seenCodes = {};
                let rdsCode = null;

                (list || []).forEach(function (r) {
                    const code = String(r.ROUTE_CODE || r.RouteCode || r.routeCode || r.code || "").trim().toUpperCase();
                    const name = String(r.ROUTE_NAME || r.RouteName || r.routeName || r.name || code).trim();
                    const itemRdsCode = Number(r.RDS_CODE || r.RdsCode || r.rdsCode || r.rds_code || 0);
                    if (itemRdsCode) {
                        rdsCode = itemRdsCode;
                    }
                    if (code && !seenCodes[code]) {
                        seenCodes[code] = true;
                        mappedRoutes.push({
                            code: code,
                            name: name,
                            ROUTE_CODE: code,
                            ROUTE_NAME: name,
                            RDS_CODE: itemRdsCode,
                            RDS_IDSUB: Number(r.RDS_IDSUB || r.rdsIdSub || 0),
                            RDS_NAMESUB: r.RDS_NAMESUB || r.rdsNameSub || "",
                            DEPOT_CODE: Number(r.DEPOT_CODE || r.depotCode || 0),
                            PIN_NO: r.PIN_NO || r.pinNo || "",
                            ISR_ID: Number(r.ISR_ID || r.isrId || 0)
                        });
                    }
                });

                if (rdsCode) {
                    state.visitIsrSiRdsCode = rdsCode;
                    $("#selVisitIsrSi").data("rds-code", rdsCode);
                }

                state.currentAvailableRoutes = mappedRoutes.length ? mappedRoutes : getRoutesForSelectedIsrSi(isrSiId);
                return state.currentAvailableRoutes;
            })
            .catch(function () {
                state.currentAvailableRoutes = getRoutesForSelectedIsrSi(isrSiId);
                return state.currentAvailableRoutes;
            });
    }

    function getRoutesForSelectedIsrSi(isrSiId) {
        let routes = [];
        if (state.routeRows && state.routeRows.length) {
            if (isrSiId) {
                routes = state.routeRows.filter(function (r) {
                    return String(r.isrId) === String(isrSiId) && r.code;
                });
            }
            if (!routes.length) {
                routes = state.routeRows.filter(function (r) { return !!r.code; });
            }
        }
        if (!routes.length && state.routes && state.routes.length) {
            routes = state.routes.filter(function (r) { return !!r.code; });
        }
        // Deduplicate by route code
        const seenCodes = {};
        return routes.filter(function (r) {
            const code = String(r.ROUTE_CODE || r.code || "").toUpperCase();
            if (!code || seenCodes[code]) return false;
            seenCodes[code] = true;
            return true;
        }).map(function (r) {
            return {
                code: String(r.ROUTE_CODE || r.code || "").toUpperCase(),
                name: String(r.ROUTE_NAME || r.name || r.ROUTE_CODE || r.code || ""),
                ROUTE_CODE: String(r.ROUTE_CODE || r.code || "").toUpperCase(),
                ROUTE_NAME: String(r.ROUTE_NAME || r.name || r.ROUTE_CODE || r.code || ""),
                RDS_CODE: Number(r.RDS_CODE || r.rdsCode || 0)
            };
        });
    }

    function loadRouteVisitPlan(isrSiId) {
        if (!isrSiId) return Promise.resolve();

        state.visitPlanLoading = true;
        const desigCode = state.tafIsrSi || "ISR";
        const url = "ISRSIOnboarding/get-isr-si-route-visit-plan?ISR_SI_ID=" +
            encodeURIComponent(isrSiId) +
            "&DESIG_CODE=" + encodeURIComponent(desigCode);

        return secureApiCall(url, "GET")
            .then(function (response) {
                const list = Array.isArray(response) ? response :
                    (response && (response.data || response.result || response.lastCallData)) || [];
                if (list.length > 0) {
                    state.visitPlanGrid = [
                        { day: 1, dayOfWeek: "Monday", week1: "", week2: "", week3: "", week4: "" },
                        { day: 2, dayOfWeek: "Tuesday", week1: "", week2: "", week3: "", week4: "" },
                        { day: 3, dayOfWeek: "Wednesday", week1: "", week2: "", week3: "", week4: "" },
                        { day: 4, dayOfWeek: "Thursday", week1: "", week2: "", week3: "", week4: "" },
                        { day: 5, dayOfWeek: "Friday", week1: "", week2: "", week3: "", week4: "" },
                        { day: 6, dayOfWeek: "Saturday", week1: "", week2: "", week3: "", week4: "" },
                        { day: 7, dayOfWeek: "Sunday", week1: "", week2: "", week3: "", week4: "" }
                    ];

                    list.forEach(function (item) {
                        const dayIndex = Number(item.DOWInt) - 1;
                        if (dayIndex < 0 || dayIndex > 6) return;
                        state.visitPlanGrid[dayIndex].week1 = String(item.ROUTE_CODE_W1 || item.routeCodeW1 || item.Week1RouteCode || item.week1RouteCode || item.RouteCode || item.routeCode || "").trim().toUpperCase();
                        state.visitPlanGrid[dayIndex].week2 = String(item.ROUTE_CODE_W2 || item.routeCodeW2 || item.Week2RouteCode || item.week2RouteCode || item.OrderRouteCode || item.orderRouteCode || "").trim().toUpperCase();
                        state.visitPlanGrid[dayIndex].week3 = String(item.ROUTE_CODE_W3 || item.routeCodeW3 || item.Week3RouteCode || item.week3RouteCode || "").trim().toUpperCase();
                        state.visitPlanGrid[dayIndex].week4 = String(item.ROUTE_CODE_W4 || item.routeCodeW4 || item.Week4RouteCode || item.week4RouteCode || "").trim().toUpperCase();
                        if (item.DayName || item.dayName) state.visitDays[dayIndex] = item.DayName || item.dayName;
                        if (item.RDS_CODE || item.rdsCode) {
                            state.visitIsrSiRdsCode = Number(item.RDS_CODE || item.rdsCode);
                        }
                    });
                    state.visitPlanLoaded = true;
                }
            })
            .catch(function () {
                // Non-fatal if no saved visit plan
            })
            .then(function () {
                state.visitPlanLoading = false;
            });
    }

    function prepareVisitEntry() {
        const $select = $("#selVisitIsrSi");
        $select.empty().append('<option value="">Loading ISR/SI…</option>');

        loadIsrSiOptions().then(function (isrSiList) {
            $select.empty().append('<option value="">Select ISR/SI</option>');
            (isrSiList || []).forEach(function (item) {
                const id = item.ID ?? item.Id ?? item.id;
                const name = item.NAME ?? item.Name ?? item.name ?? id;
                if (id != null) {
                    $select.append('<option value="' + esc(id) + '">' + esc(name) + '</option>');
                }
            });

            const currentSelected = state.selectedVisitIsrSiId || state.IsrSiDraftId;
            if (currentSelected && $select.find('option[value="' + currentSelected + '"]').length) {
                $select.val(currentSelected);
            } else if (isrSiList && isrSiList.length > 0) {
                const firstId = isrSiList[0].ID ?? isrSiList[0].Id ?? isrSiList[0].id;
                if (firstId != null) {
                    $select.val(String(firstId));
                }
            }

            $select.trigger("change.select2");
            const selectedId = $select.val();
            state.selectedVisitIsrSiId = selectedId || null;

            if (selectedId) {
                loadRoutesByIsrSi(selectedId).then(function (routes) {
                    return loadRouteVisitPlan(selectedId).then(function () {
                        renderVisitPlanTable(routes || []);
                        updateVisitStats(routes || []);
                    });
                });
            } else {
                renderVisitPlanTable([]);
                updateVisitStats([]);
            }
        }).catch(function () {
            $select.empty().append('<option value="">Select ISR/SI</option>').trigger("change.select2");
            renderVisitPlanTable([]);
            updateVisitStats([]);
        });
    }

    function renderVisitPlanTable(routes) {
        const $tbody = $("#visitPlanTableBody");

        // Destroy existing Select2 instances to avoid detached nodes
        $tbody.find(".ds-week-select").each(function () {
            if ($(this).data("select2")) {
                $(this).select2("destroy");
            }
        });

        $tbody.empty();
        const days = state.visitDays || ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
        const availableRoutes = routes || [];

        days.forEach(function (dayName, dayIndex) {
            const rowData = state.visitPlanGrid[dayIndex] || {
                day: dayIndex + 1,
                dayOfWeek: dayName,
                week1: "",
                week2: "",
                week3: "",
                week4: ""
            };

            const $tr = $("<tr></tr>");
            $tr.append('<td>' + (dayIndex + 1) + '</td>');
            $tr.append('<td>' + esc(dayName) + '</td>');

            for (let w = 1; w <= 4; w++) {
                const weekKey = "week" + w;
                const selectedVal = rowData[weekKey] || "";
                let selectHtml = '<select class="form-select ds-week-select ds-select2" data-placeholder="Select route" data-day="' + dayIndex + '" data-week="' + w + '">';
                selectHtml += '<option value=""></option>';

                availableRoutes.forEach(function (r) {
                    const code = String(r.ROUTE_CODE || r.code || "").toUpperCase();
                    const text = String(r.ROUTE_NAME || r.name || code);
                    const rdsCode = r.RDS_CODE || state.visitIsrSiRdsCode || "";
                    const isSelected = code === String(selectedVal).toUpperCase() ? " selected" : "";
                    selectHtml += '<option value="' + esc(code) + '" data-rds-code="' + esc(rdsCode) + '"' + isSelected + '>' + esc(text) + '</option>';
                });

                selectHtml += '</select>';
                $tr.append('<td>' + selectHtml + '</td>');
            }

            $tbody.append($tr);
        });

        // Initialize Select2 to make all 4 weekly dropdowns searchable
        $tbody.find(".ds-week-select").select2({
            theme: "default",
            width: "100%",
            placeholder: "Select route",
            allowClear: true
        });

        $tbody.find(".ds-week-select").off("change.visitGrid").on("change.visitGrid", function () {
            const dayIdx = parseInt($(this).data("day"), 10);
            const weekNum = parseInt($(this).data("week"), 10);
            const val = $(this).val() || "";
            const selectedOpt = $(this).find("option:selected");
            const optRdsCode = selectedOpt.data("rds-code");
            if (optRdsCode) {
                state.visitIsrSiRdsCode = Number(optRdsCode);
            }
            if (state.visitPlanGrid[dayIdx]) {
                state.visitPlanGrid[dayIdx]["week" + weekNum] = val;
            }
            state.visitPlanSaved = false;
            updateVisitStats(availableRoutes);
        });
    }

    function updateVisitStats(routes) {
        const currentRoutes = routes || [];
        const grid = state.visitPlanGrid || [];

        $("#dsWeek1Mapped").text(grid.filter(function (r) { return !!r.week1; }).length);
        $("#dsWeek2Mapped").text(grid.filter(function (r) { return !!r.week2; }).length);
        $("#dsWeek3Mapped").text(grid.filter(function (r) { return !!r.week3; }).length);
        $("#dsWeek4Mapped").text(grid.filter(function (r) { return !!r.week4; }).length);
        $("#dsRoutesAvailable").text(currentRoutes.length);
    }

    function bindRouteVisitSave() {
        $("#selVisitIsrSi").on("change", function () {
            const isrSiId = $(this).val();
            state.selectedVisitIsrSiId = isrSiId || null;
            state.visitPlanLoaded = false;
            if (isrSiId) {
                loadRoutesByIsrSi(isrSiId).then(function (routes) {
                    return loadRouteVisitPlan(isrSiId).then(function () {
                        renderVisitPlanTable(routes || []);
                        updateVisitStats(routes || []);
                    });
                });
            } else {
                renderVisitPlanTable([]);
                updateVisitStats([]);
            }
        });

        $("#btnSaveRouteVisitPlan").on("click", function () {
            if (state.visitPlanLoading) {
                toastWarn("Visit plan loading", "Please wait for the saved visit plan to finish loading.");
                return;
            }

            const isrSiId = Number($("#selVisitIsrSi").val() || state.selectedVisitIsrSiId || state.IsrSiDraftId || 0);
            if (!isrSiId) {
                toastWarn("ISR/SI required", "Please select an ISR/SI from the dropdown before saving.");
                return;
            }

            const available = state.currentAvailableRoutes || [];
            const availableCodes = available.map(function (r) {
                return String(r.ROUTE_CODE || r.code || "").toUpperCase().trim();
            }).filter(Boolean);

            if (!availableCodes.length) {
                toastWarn("No routes available", "No routes found for the selected ISR/SI. Please add routes in Step 3 first.");
                return;
            }

            const taggedCodes = new Set();
            (state.visitPlanGrid || []).forEach(function (row) {
                for (let w = 1; w <= 4; w++) {
                    const code = String(row["week" + w] || "").toUpperCase().trim();
                    if (code) {
                        taggedCodes.add(code);
                    }
                }
            });

            const untaggedCodes = availableCodes.filter(function (code) {
                return !taggedCodes.has(code);
            });

            if (untaggedCodes.length > 0) {
                const untaggedLabels = untaggedCodes.map(function (code) {
                    const match = available.find(function (r) {
                        return String(r.ROUTE_CODE || r.code || "").toUpperCase().trim() === code;
                    });
                    return match && match.ROUTE_NAME && match.ROUTE_NAME !== code
                        ? code + " (" + match.ROUTE_NAME + ")"
                        : code;
                });

                toastWarn(
                    "All routes must be tagged",
                    "All routes assigned to this ISR/SI must be tagged in the visit plan. Untagged route(s): " + untaggedLabels.join(", ")
                );
                return;
            }

            const dowShortNames = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
            const rdsCode = Number(state.visitIsrSiRdsCode || $("#selVisitIsrSi").data("rds-code") || state.selection.rds || (state.selectedSuperRdsIds && state.selectedSuperRdsIds[0]) || 0);

            const payload = {
                RDS_CODE: rdsCode,
                ISR_SI_ID: isrSiId,
                DESIG_CODE: state.tafIsrSi || "ISR",
                Routes: [0, 1, 2, 3, 4, 5, 6].map(function (index) {
                    const row = (state.visitPlanGrid && state.visitPlanGrid[index]) || {};
                    return {
                        ROUTE_CODE_W1: String(row.week1 || "").trim(),
                        ROUTE_CODE_W2: String(row.week2 || "").trim(),
                        ROUTE_CODE_W3: String(row.week3 || "").trim(),
                        ROUTE_CODE_W4: String(row.week4 || "").trim(),
                        DOWInt: index + 1,
                        DOW: dowShortNames[index]
                    };
                })
            };

            const $button = $(this).prop("disabled", true);
            secureApiCall("ISRSIOnboarding/save-isr-si-route-visit-plan", "POST", JSON.stringify(payload))
                .then(function (response) {
                    const res = Array.isArray(response) ? response[0] : response;
                    const message = extractApiMessage(res, "");

                    if (isApiResponseError(res)) {
                        state.visitPlanSaved = false;
                        Swal.fire({
                            icon: "error",
                            title: "Error",
                            text: message || "The API could not save the visit plan.",
                            customClass: { popup: "ds-swal" }
                        });
                        return;
                    }

                    state.visitPlanSaved = true;
                    Swal.fire({
                        icon: "success",
                        title: "Success",
                        text: message || "Route visit schedule for Week 1 to Week 4 has been saved successfully.",
                        customClass: { popup: "ds-swal" }
                    });
                })
                .catch(function (err) {
                    state.visitPlanSaved = false;
                    const errRes = err && err.responseJSON ? (Array.isArray(err.responseJSON) ? err.responseJSON[0] : err.responseJSON) : err;
                    const errMsg = (errRes && (errRes.Message || errRes.message || errRes.MSG || errRes.msg)) || (typeof err === "string" ? err : "Failed to save visit plan.");
                    Swal.fire({
                        icon: "error",
                        title: "Error",
                        text: errMsg,
                        customClass: { popup: "ds-swal" }
                    });
                })
                .then(function () { $button.prop("disabled", false); });
        });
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
       ROUTE DETAILS — ASM route status report, downloaded as CSV
       (same SheetJS approach as exportInExcelAndCsV in Report/ReportPanel.js)
    ---------------------------------------------------------------------- */

    const ROUTE_DETAILS_API = "ISRSIOnboarding/get-asm-route-status-report";
    const ROUTE_DETAILS_COLUMNS = [
        { title: "Tag", key: "TAG" },
        { title: "ASM ID", key: "ASM_ID" },
        { title: "ASM Name", key: "ASM_NAME" },
        { title: "SO ID", key: "SO_ID" },
        { title: "SO Name", key: "SO_NAME" },
        { title: "RDS ID", key: "RDS_ID" },
        { title: "RDS Name", key: "RDS_NAME" },
        { title: "Sub ID", key: "SUB_ID" },
        { title: "Sub Name", key: "SUB_NAME" },
        { title: "ISR/SI ID", key: "ISR_SI_ID" },
        { title: "ISR/SI Name", key: "ISR_SI_NAME" },
        { title: "Route ID", key: "ROUTE_ID" },
        { title: "Route Code", key: "ROUTE_CODE" },
        { title: "Route Name", key: "ROUTE_NAME" },
        { title: "Route Type", key: "ROUTE_TYPE" }
    ];

    function downloadRouteDetails() {
        const asmId = Number(state.selection.asm || $("#selASM").val() || 0);
        if (!asmId) {
            toastWarn("ASM required", "Please select an ASM to download route details.");
            return;
        }
        if (typeof XLSX === "undefined") {
            toastError("Download failed", "Excel library not loaded.");
            return;
        }

        // Default to the Previous Approvals ISR/SI filter, else the current tag
        const current = String($("#approvalDesignationFilter").val() || state.tafIsrSi || "ISR").toUpperCase() === "SI" ? "SI" : "ISR";

        Swal.fire({
            title: "Route Details",
            html: '<label for="swalRouteIsrSi" class="form-label d-block text-start">ISR / SI</label>' +
                '<select id="swalRouteIsrSi" class="swal2-select" style="margin:0;width:100%;display:block">' +
                '<option value="ISR"' + (current === "ISR" ? " selected" : "") + ">ISR</option>" +
                '<option value="SI"' + (current === "SI" ? " selected" : "") + ">SI</option>" +
                "</select>",
            showCloseButton: true,
            confirmButtonText: '<i class="fa-solid fa-file-csv"></i> Download CSV',
            confirmButtonColor: "#2563eb",
            preConfirm: function () { return $("#swalRouteIsrSi").val(); }
        }).then(function (result) {
            if (!result.isConfirmed) return;

            const isrSi = result.value;
            const url = ROUTE_DETAILS_API + "?ASM_ID=" + encodeURIComponent(asmId) +
                "&IS_ISR_SI=" + encodeURIComponent(isrSi);

            secureApiCall(url, "GET")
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

                    XLSX.writeFile(wb, isrSi + " Route Details - ASM " + asmId + ".csv", { bookType: "csv" });
                })
                .catch(function () { /* secureApiCall displays the API error */ });
        });
    }

    function loadApprovalList() {

        const asmID = Number(state.selection.asm || $("#selASM").val() || ASM_ID || 10092);

        if (!asmID) {
            renderApprovalTable([]);
            return;
        }

        const $body = $("#approvalTableBody");

        $body.html(
            '<tr><td colspan="9" class="text-center py-3">' +
            '<i class="fa-solid fa-spinner fa-spin me-2"></i>Loading…</td></tr>'
        );

        secureApiCall(
            "ISRSIOnboarding/get-isr-si-onboard-list?ASM_ID=" +
            encodeURIComponent(asmID),
            "GET"
        )
            .then(function (response) {

                const raw =
                    Array.isArray(response) ? response :
                        Array.isArray(response.data) ? response.data :
                            Array.isArray(response.result) ? response.result :
                                Array.isArray(response.lastCallData) ? response.lastCallData :
                                    [];

                const mapped = raw.map(function (item, index) {
                    return {
                        slNo: item.Sl_NO ?? item.slNo ?? item.SLNO ?? (index + 1),
                        isrSiId: item.ISR_SI_ID ?? item.isrSiId ?? item.DS_ID ?? item.dsId ?? "",
                        name: item.ISR_SI_NAME ?? item.isrSiName ?? item.DS_NAME ?? item.dsName ?? "",
                        desigCode: String(item.DESIG_CODE ?? item.desigCode ?? item.IS_ISR_SI ?? item.isIsrSi ?? "ISR").toUpperCase(),
                        type: String(item.EMP_TYPE ?? item.empType ?? item.DS_TYPE ?? item.dsType ?? "").toUpperCase(),
                        onboarding: mapStatus(item.ON_BOARD_STATUS),
                        routeTag: mapStatus(item.RT_STATUS),
                        routeVisit: mapStatus(item.VISIT_STATUS),
                        entryDate: String(item.ENTRY_DATETIME ?? item.entryDatetime ?? "").slice(0, 10),
                        raw: item
                    };
                });

                // Render table
                renderApprovalTable(mapped);

            })
            .catch(function () {

                $body.html(
                    '<tr><td colspan="9">' +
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

        // Approval filters
        $("#approvalStatusFilter, #approvalTypeFilter, #approvalDesignationFilter")
            .on("change", function () {

                const cached =
                    $("#approvalOffcanvas").data("cachedList") || [];

                renderApprovalTable(cached);
            });

        // Entry date range — From can't be after To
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

        $("#btnRefreshApprovals").on("click", function () {
            loadApprovalList();
        });

        $("#btnRouteDetails").on("click", downloadRouteDetails);

        // Draft filters
        $("#draftTypeFilter, #draftDesignationFilter").on("change", function () {

            const cached =
                $("#draftListOffcanvas").data("cachedDrafts") || [];

            renderDraftTable(cached);
        });

        $("#btnRefreshDrafts").on("click", function () {
            loadDraftList();
        });

        $(document).on("click", ".isr-si-view-approval-history", function () {
            const isrSiId = $(this).data("isr-si-id") || $(this).data("ds-id");
            const isrSiName = $(this).data("isr-si-name") || $(this).data("ds-name");
            const desigCode = String($(this).data("desig-code") || state.tafIsrSi || "ISR").toUpperCase() === "SI" ? "SI" : "ISR";
            const asmId = Number(state.selection.asm || $("#selASM").val() || ASM_ID || 10092);
            loadApprovalHistory(
                asmId,
                desigCode,
                isrSiId,
                isrSiName
            );
        });

        bindOffcanvas();
    }

    function iconClassFor(type) {
        const t = String(type || "").toUpperCase();
        if (t === "ISR" || t === "SI" || t === "DS") return "type-ds";
        if (t === "ROUTE") return "type-route";
        if (t === "VISIT") return "type-visit";
        return "type-ds";
    }

    function iconLetterFor(type) {
        const t = String(type || "").toUpperCase();
        if (t === "ISR") return "I";
        if (t === "SI") return "S";
        if (t === "DS") return "D";
        if (t === "ROUTE") return "R";
        if (t === "VISIT") return "V";
        return "?";
    }

    function statusClassFor(status) {
        const normalized = String(status || "").toUpperCase();
        if (normalized === "APPROVED" || normalized === "APPROVE") return "status-approved";
        if (normalized === "REJECTED" || normalized === "REJECT") return "status-rejected";
        return "status-pending";
    }

    function renderApprovalHistorySummary(data) {
        const counts = (data || []).reduce(function (result, item) {
            const type = String(item.APPROVAL_TYPE || "").toUpperCase();
            if (type) {
                result[type] = (result[type] || 0) + 1;
            }
            return result;
        }, {});

        $("#summaryRow").html(Object.keys(counts).map(function (type) {

            const actualCount = counts[type];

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
        const t = String(type || "").toUpperCase();
        if (t === "ISR") return "ISR ONBOARDING";
        if (t === "SI") return "SI ONBOARDING";
        if (t === "DS") return "DS ONBOARDING";
        if (t === "ROUTE") return "ROUTE";
        if (t === "VISIT") return "ROUTE VISIT";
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

    function renderApprovalHistory(data, desigCode) {
        const $timeline = $("#timelineList");
        const $empty = $("#emptyState");

        if (!data || !data.length) {
            $timeline.empty();
            $empty.show();
            return;
        }

        $empty.hide();
        const primaryType = (desigCode === "SI" ? "SI" : "ISR");
        const groupOrder = [primaryType, "ISR", "SI", "DS", "ROUTE", "VISIT"];
        const seen = {};
        const groupsHtml = [];

        groupOrder.forEach(function (type) {
            if (seen[type]) return;
            const items = data.filter(function (item) {
                return String(item.APPROVAL_TYPE || "").toUpperCase() === type;
            });
            if (items.length) {
                seen[type] = true;
                groupsHtml.push(renderApprovalHistoryGroup(type, items));
            }
        });

        data.forEach(function (item) {
            const type = String(item.APPROVAL_TYPE || "").toUpperCase();
            if (type && !seen[type]) {
                seen[type] = true;
                const items = data.filter(function (x) {
                    return String(x.APPROVAL_TYPE || "").toUpperCase() === type;
                });
                groupsHtml.push(renderApprovalHistoryGroup(type, items));
            }
        });

        $timeline.html(groupsHtml.join(""));
    }

    function loadApprovalHistory(asmId, desigCode, isrSiId, isrSiName) {

        const $popup = $("#approvalPopup");

        $("#rdsIdLabel").text(
            desigCode || "ISR"
        );

        $("#dsIdLabel").text(
            (isrSiName || "-") + " (" + (isrSiId || "-") + ")"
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

        const url = "ISRSIOnboarding/get-isr-si-previous-approval-history" +
            "?ASM_ID=" + encodeURIComponent(asmId) +
            "&DESIG_CODE=" + encodeURIComponent(desigCode) +
            "&ISR_SI_ID=" + encodeURIComponent(isrSiId);

        secureApiCall(url, "GET")
            .then(function (response) {

                const data =
                    Array.isArray(response) ? response :
                        Array.isArray(response.data) ? response.data :
                            Array.isArray(response.result) ? response.result :
                                Array.isArray(response.lastCallData) ? response.lastCallData :
                                    [];

                approvalHistoryData = data;

                renderApprovalHistorySummary(data);

                renderApprovalHistory(data, desigCode);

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
    function bindOffcanvas() {
        const $backdrop = $("#dsOffcanvasBackdrop");

        function openOffcanvas($panel) {
            $panel.addClass("show").attr("aria-hidden", "false");
            $backdrop.addClass("show");
            $("body").css("overflow", "hidden");

            // Reset filters and fetch fresh data every time the panel opens
            if ($panel.attr("id") === "approvalOffcanvas") {
                $("#approvalStatusFilter, #approvalTypeFilter, #approvalDesignationFilter, #approvalFromDate, #approvalToDate").val("");
                $("#approvalFromDate, #approvalToDate").removeAttr("min max");
                loadApprovalList();
            }

            if ($panel.attr("id") === "draftListOffcanvas") {
                $("#draftTypeFilter, #draftDesignationFilter").val("");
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

        const designationFilter = ($("#approvalDesignationFilter").val() || "").toUpperCase();
        const statusFilter = $("#approvalStatusFilter").val();
        const typeFilter = ($("#approvalTypeFilter").val() || "").toUpperCase();
        const fromDate = $("#approvalFromDate").val() || "";
        const toDate = $("#approvalToDate").val() || "";

        const $body = $("#approvalTableBody").empty();

        // Cache complete list
        $("#approvalOffcanvas").data("cachedList", list);

        const filtered = list.filter(function (a) {

            const matchDesignation =
                !designationFilter ||
                (a.desigCode || "").toUpperCase() === designationFilter;

            const matchStatus =
                !statusFilter ||
                a.onboarding === statusFilter ||
                a.routeTag === statusFilter ||
                a.routeVisit === statusFilter;

            const matchType =
                !typeFilter ||
                (a.type || "").toUpperCase() === typeFilter;

            // entryDate and the date inputs are both yyyy-mm-dd, so string compare works
            const matchDate =
                (!fromDate || (a.entryDate && a.entryDate >= fromDate)) &&
                (!toDate || (a.entryDate && a.entryDate <= toDate));

            return matchDesignation &&
                matchStatus &&
                matchType &&
                matchDate;
        });

        if (filtered.length === 0) {

            $body.append(
                '<tr>' +
                '<td colspan="9">' +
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
                TYPE_LABELS[typeKey] || (a.type ? a.type + " ISR/SI" : "-");

            const desigBadge = a.desigCode === "SI"
                ? '<span class="badge" style="background:#0ea5e9;color:#fff;font-weight:600;font-size:11px;padding:3px 8px;border-radius:6px;">SI</span>'
                : '<span class="badge" style="background:#0d9488;color:#fff;font-weight:600;font-size:11px;padding:3px 8px;border-radius:6px;">ISR</span>';

            $body.append(
                "<tr>" +

                "<td style=\"text-align:center;font-weight:600;color:#64748b;\">" +
                esc(a.slNo) +
                "</td>" +

                "<td>" +
                "<span class='ds-mono-input' style='font-size:12px;font-weight:600;'>" +
                esc(a.isrSiId) +
                "</span>" +
                "</td>" +

                "<td>" +
                "<strong>" + esc(a.name) + "</strong>" +
                "</td>" +

                "<td style=\"text-align:center;\">" +
                desigBadge +
                "</td>" +

                "<td>" +
                esc(typeLabel) +
                "</td>" +

                "<td style=\"text-align:center;\">" +
                statusPill(a.onboarding) +
                "</td>" +

                "<td style=\"text-align:center;\">" +
                statusPill(a.routeTag) +
                "</td>" +

                "<td style=\"text-align:center;\">" +
                statusPill(a.routeVisit) +
                "</td>" +

                "<td class=\"text-center col-action\">" +
                "<button type=\"button\" class=\"isr-si-view-approval-history\"" +
                " data-isr-si-id=\"" + esc(a.isrSiId) + "\"" +
                " data-isr-si-name=\"" + esc(a.name) + "\"" +
                " data-desig-code=\"" + esc(a.desigCode) + "\"" +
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

        const asmId = state.selection.asm || ASM_ID;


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
                                Array.isArray(response.lastCallData) ? response.lastCallData :
                                    [];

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

        const designationFilter =
            ($("#draftDesignationFilter").val() || "").toUpperCase();

        const $body = $("#draftTableBody").empty();

        // Cache complete API response
        $("#draftListOffcanvas").data("cachedDrafts", list);

        const filtered = list.filter(function (d) {

            const dsType =
                (d.ISR_SI_TYPE || "").toLowerCase();


            const designation =
                String(d.IS_ISR_SI || d.isIsrSi || d.desigCode || "").toUpperCase();

            const matchType =
                !typeFilter ||
                dsType === typeFilter;

            const matchDesignation =
                !designationFilter ||
                designation === designationFilter;

            return matchType && matchDesignation;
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
                    : 'Try a different ISR/SI or type filter.') +
                '</p>' +
                '</div>' +
                '</td></tr>'
            );

            return;
        }

        filtered.forEach(function (d, idx) {

            const dsName =
                esc(d.NAME || d.DS_NAME || d.dsName || "—");

            const dsType =
                d.ISR_SI_TYPE || d.DS_TYPE || d.dsType || "";

            const dsId =
                d.DS_ID ||
                d.dS_ID ||
                d.dsId ||
                d.ISR_SI_ID ||
                d.DRAFT_ID ||
                d.draftId ||
                d.id;

            const rdsName =
                d.RDS_NAME ||
                d.rdsName ||
                "—";

            const informationStatus =
                Number(
                    d.InformationStatus ||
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
                    d.Information,
                    informationStatus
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



                "data-isr-si-id='" +
                esc(d.ISR_SI_ID || d.ID || "") +
                "' " +
                "data-is-isr-si='" +
                esc(d.IS_ISR_SI || "") +
                "'>" +

                "<i class='fa-solid fa-pen-to-square'></i> Resume" +

                "</button>" +

                "</td>" +

                "</tr>"
            );
        });

        // Resume draft click
        $body.find(".ds-btn-resume-draft").on("click", function () {
            const $button = $(this);
            const isrSiId = $button.attr("data-isr-si-id");
            const isIsrSi = $button.attr("data-is-isr-si");
            const drafts = $("#draftListOffcanvas").data("cachedDrafts") || [];
            const draft = drafts.find(function (item) {
                return String(item.ISR_SI_ID || item.ID || "") === String(isrSiId);
            });

            if (!isrSiId || !isIsrSi) {
                toastWarn("Draft unavailable", "The selected draft does not contain ISR/SI details.");
                return;
            }

            $("#draftListOffcanvas").removeClass("show").attr("aria-hidden", "true");
            $("#dsOffcanvasBackdrop").removeClass("show");
            $("body").css("overflow", "");

            state.IsrSiDraftId = isrSiId;
            state.tafIsrSi = isIsrSi.toUpperCase();
            applyIsrSiLabels();
            state.selection.type = "New";
            state.dsMode = "new";
            const informationStatus = Number(draft && draft.InformationStatus || 0);
            const routeMasterStatus = Number(draft && draft.RouteMasterStatus || 0);
            const routeVisitStatus = Number(draft && draft.RouteVisitStatus || 0);
            const targetStep = informationStatus < 2
                ? 2
                : routeMasterStatus < 2
                    ? 3
                    : routeVisitStatus < 2
                        ? 4
                        : 1;

            state.dsSaved = informationStatus >= 2;
            state.maxStepReached = targetStep;
            resetRouteData();
            state.routesSaved = routeMasterStatus >= 2;
            state.visitPlanSaved = routeVisitStatus >= 2;
            debugger;
            loadIsrSiInformation(isrSiId, state.selection.asm || ASM_ID, state.tafIsrSi)
                .then(function (information) {
                    state.savedDsInfo = information;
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
    //         state.IsrSiDraftId = dsId;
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
