/* ==========================================================================
   DS ROUTE EXCHANGE — JAVASCRIPT CONTROLLER
   Sales & Distribution Management System (SST 2.0)
   Guaranteed Route Visit Information Continuity Engine
   ========================================================================== */

(function ($) {
    "use strict";

    /* ----------------------------------------------------------------------
       CONSTANTS & API ENDPOINTS
    ---------------------------------------------------------------------- */
    const HIERARCHY_API = "Master/GetHierarchy";
    const GET_EXISTING_DS_LIST_API = "DSOnboarding/get-existing-dS-List";
    const TAGGED_ROUTE_LIST_API = "DSOnboarding/get-tagged-route-list";
    const GET_ROUTE_VISIT_PLAN_API = "DSOnboarding/get-ds-route-visit-plan-unapprove";
    const SAVE_ROUTE_VISIT_PLAN_API = "DSOnboarding/save-ds-route-visit-plan";
    const EXCHANGE_ROUTES_API = "DSOnboarding/exchange-ds-routes";

    const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

    /* ----------------------------------------------------------------------
       APPLICATION STATE
    ---------------------------------------------------------------------- */
    const state = {
        hierarchy: {
            bm: null,
            state: null,
            asm: null,
            so: null,
            rds: null,
            rdsName: null,
            rdsCode: null,
            town: null
        },
        dsList: [],
        dsA: {
            id: null,
            info: null,
            originalRoutes: [],
            workingRoutes: [],
            originalVisitPlan: [],
            visitPlan: [],
            selectedRouteIds: new Set()
        },
        dsB: {
            id: null,
            info: null,
            originalRoutes: [],
            workingRoutes: [],
            originalVisitPlan: [],
            visitPlan: [],
            selectedRouteIds: new Set()
        },
        history: []
    };

    /* ----------------------------------------------------------------------
       DOCUMENT READY & INITIALIZATION
    ---------------------------------------------------------------------- */
    $(document).ready(function () {
        initSelect2Elements();
        bindHierarchyEvents();
        bindSalesmenSelectionEvents();
        bindWorkbenchActionEvents();
        bindSearchAndSelectionEvents();
        bindVisitMatrixEvents();
        bindExecutionEvents();

        // Load root hierarchy (BM)
        loadBMDropdown();
    });

    function initSelect2Elements() {
        $(".rex-select2").select2({
            theme: "default",
            width: "100%",
            placeholder: "Select an option",
            allowClear: true
        });
    }

    function esc(str) {
        if (str == null) return "";
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    /* ----------------------------------------------------------------------
       HIERARCHY CASCADE ENGINE
    ---------------------------------------------------------------------- */
    function fetchHierarchy(action, parentId, stateName) {
        const payload = { action: action };
        if (parentId != null) payload.parentId = parentId;
        if (stateName != null) payload.state = stateName;

        return secureApiCall(HIERARCHY_API, "POST", JSON.stringify(payload))
            .then(function (response) {
                if (Array.isArray(response)) return response;
                if (response && Array.isArray(response.data)) return response.data;
                if (response && Array.isArray(response.result)) return response.result;
                return [];
            })
            .catch(function (err) {
                console.error("Hierarchy API error:", err);
                return [];
            });
    }

    function populateSelect($select, items, placeholder, valKey, textKey) {
        $select.empty().append('<option value="">' + placeholder + "</option>");
        items.forEach(function (item) {
            const val = item[valKey || "Id"] || item.id || item.ID || item.CODE || item.Code;
            const text = item[textKey || "Name"] || item.name || item.NAME || item.TEXT || item.Text;
            $select.append('<option value="' + esc(val) + '">' + esc(text) + "</option>");
        });
        $select.prop("disabled", false).trigger("change.select2");
    }

    function loadBMDropdown() {
        fetchHierarchy("BM", null, null).then(function (list) {
            populateSelect($("#selBM"), list, "Select Business Manager", "Id", "Name");
            if (list.length === 1) {
                $("#selBM").val(list[0].Id || list[0].id).trigger("change");
            }
        });
    }

    function bindHierarchyEvents() {
        // BM Change
        $("#selBM").on("change", function () {
            const bmId = $(this).val();
            state.hierarchy.bm = bmId;
            resetHierarchyFrom("state");

            if (!bmId) return;
            fetchHierarchy("STATE", bmId, null).then(function (list) {
                populateSelect($("#selState"), list, "Select State", "Id", "Name");
                if (list.length === 1) {
                    $("#selState").val(list[0].Id || list[0].id).trigger("change");
                }
            });
        });

        // State Change
        $("#selState").on("change", function () {
            const stateVal = $(this).val();
            state.hierarchy.state = stateVal;
            resetHierarchyFrom("asm");

            if (!stateVal) return;
            fetchHierarchy("ASM", state.hierarchy.bm, stateVal).then(function (list) {
                populateSelect($("#selASM"), list, "Select ASM", "Id", "Name");
                if (list.length === 1) {
                    $("#selASM").val(list[0].Id || list[0].id).trigger("change");
                }
            });
        });

        // ASM Change
        $("#selASM").on("change", function () {
            const asmId = $(this).val();
            state.hierarchy.asm = asmId;
            resetHierarchyFrom("so");

            if (!asmId) return;
            fetchHierarchy("SO", asmId, state.hierarchy.state).then(function (list) {
                populateSelect($("#selSO"), list, "Select SO", "Id", "Name");
                if (list.length === 1) {
                    $("#selSO").val(list[0].Id || list[0].id).trigger("change");
                }
            });
        });

        // SO Change
        $("#selSO").on("change", function () {
            const soId = $(this).val();
            state.hierarchy.so = soId;
            resetHierarchyFrom("rds");

            if (!soId) return;
            fetchHierarchy("RDS", soId, state.hierarchy.state).then(function (list) {
                populateSelect($("#selRDS"), list, "Select RDS / Distributor", "Id", "Name");
                if (list.length === 1) {
                    $("#selRDS").val(list[0].Id || list[0].id).trigger("change");
                }
            });
        });

        // RDS Change
        $("#selRDS").on("change", function () {
            const rdsId = $(this).val();
            state.hierarchy.rds = rdsId;
            state.hierarchy.rdsName = $(this).find("option:selected").text();

            if (!rdsId) {
                $("#rdsContextBanner, #salesmenSection, #workbenchSection, #visitMatrixSection, #stickyBar").hide();
                return;
            }

            loadSalesmenUnderRds(rdsId);
        });

        // Page Reset Button
        $("#btnPageReset").on("click", function () {
            Swal.fire({
                title: "Reset Page?",
                text: "This will clear all selections and restore the initial state.",
                icon: "question",
                showCancelButton: true,
                confirmButtonText: "Yes, Reset",
                confirmButtonColor: "#2563eb"
            }).then(function (result) {
                if (result.isConfirmed) {
                    location.reload();
                }
            });
        });
    }

    function resetHierarchyFrom(level) {
        if (level === "state") {
            $("#selState, #selASM, #selSO, #selRDS").empty().append('<option value="">Select</option>').prop("disabled", true).trigger("change.select2");
        } else if (level === "asm") {
            $("#selASM, #selSO, #selRDS").empty().append('<option value="">Select</option>').prop("disabled", true).trigger("change.select2");
        } else if (level === "so") {
            $("#selSO, #selRDS").empty().append('<option value="">Select</option>').prop("disabled", true).trigger("change.select2");
        } else if (level === "rds") {
            $("#selRDS").empty().append('<option value="">Select</option>').prop("disabled", true).trigger("change.select2");
        }

        $("#rdsContextBanner, #salesmenSection, #workbenchSection, #visitMatrixSection, #stickyBar").hide();
        resetSalesmanData("dsA");
        resetSalesmanData("dsB");
    }

    /* ----------------------------------------------------------------------
       LOAD SALESMEN UNDER RDS
    ---------------------------------------------------------------------- */
    function loadSalesmenUnderRds(rdsId) {
        const url = GET_EXISTING_DS_LIST_API + "?DS_ID=" + encodeURIComponent(rdsId);

        secureApiCall(url, "GET")
            .then(function (response) {
                const list = Array.isArray(response) ? response :
                    (response && (response.data || response.result)) || [];

                state.dsList = list;

                // Update context banner
                $("#ctxRdsName").text(state.hierarchy.rdsName || "RDS " + rdsId);
                $("#ctxRdsCode").text(rdsId);
                const town = list[0]?.TOWN_NAME || list[0]?.Town || "-";
                $("#ctxRdsTown").text(town);
                state.hierarchy.town = town;
                $("#ctxDsCount").text(list.length);
                $("#rdsContextBanner, #salesmenSection").slideDown();

                // Populate Salesman Dropdowns
                populateDsDropdowns(list);
            })
            .catch(function (err) {
                console.error("Error loading salesmen:", err);
                toastError("Failed to load salesmen for this RDS.");
            });
    }

    function populateDsDropdowns(list) {
        const $selA = $("#selDsA").empty().append('<option value="">-- Choose Salesman A --</option>');
        const $selB = $("#selDsB").empty().append('<option value="">-- Choose Salesman B --</option>');

        list.forEach(function (ds) {
            const dsId = ds.DS_ID || ds.dsId || ds.ID || ds.Id;
            const dsName = ds.DS_NAME || ds.dsName || ds.EMP_NAME || ds.Name || "DS #" + dsId;
            const mobile = ds.MOBILE_NO || ds.MobileNo || "";
            const optionText = dsName + " (ID: " + dsId + (mobile ? " · " + mobile : "") + ")";

            $selA.append('<option value="' + esc(dsId) + '">' + esc(optionText) + "</option>");
            $selB.append('<option value="' + esc(dsId) + '">' + esc(optionText) + "</option>");
        });

        $selA.trigger("change.select2");
        $selB.trigger("change.select2");
    }

    /* ----------------------------------------------------------------------
       SALESMAN SELECTION & ROUTE/VISIT FETCHING
    ---------------------------------------------------------------------- */
    function bindSalesmenSelectionEvents() {
        $("#selDsA").on("change", function () {
            const dsId = $(this).val();
            state.dsA.id = dsId;

            // Sync other dropdown to disable this DS
            syncDropdownOptionStates();

            if (!dsId) {
                resetSalesmanData("dsA");
                checkSectionsVisibility();
                return;
            }

            const dsInfo = state.dsList.find(d => String(d.DS_ID || d.dsId || d.ID || d.Id) === String(dsId));
            state.dsA.info = dsInfo;
            renderSalesmanProfile("dsA", dsInfo);

            loadSalesmanRoutesAndVisits("dsA", dsId);
        });

        $("#selDsB").on("change", function () {
            const dsId = $(this).val();
            state.dsB.id = dsId;

            // Sync other dropdown to disable this DS
            syncDropdownOptionStates();

            if (!dsId) {
                resetSalesmanData("dsB");
                checkSectionsVisibility();
                return;
            }

            const dsInfo = state.dsList.find(d => String(d.DS_ID || d.dsId || d.ID || d.Id) === String(dsId));
            state.dsB.info = dsInfo;
            renderSalesmanProfile("dsB", dsInfo);

            loadSalesmanRoutesAndVisits("dsB", dsId);
        });
    }

    function syncDropdownOptionStates() {
        const idA = state.dsA.id;
        const idB = state.dsB.id;

        $("#selDsA option").each(function () {
            const val = $(this).val();
            $(this).prop("disabled", !!(val && val === idB));
        });

        $("#selDsB option").each(function () {
            const val = $(this).val();
            $(this).prop("disabled", !!(val && val === idA));
        });

        $("#selDsA").trigger("change.select2");
        $("#selDsB").trigger("change.select2");
    }

    function renderSalesmanProfile(partyKey, dsInfo) {
        if (!dsInfo) return;
        const isA = partyKey === "dsA";
        const prefix = isA ? "DsA" : "DsB";
        const name = dsInfo.DS_NAME || dsInfo.dsName || dsInfo.EMP_NAME || "Salesman";
        const id = dsInfo.DS_ID || dsInfo.dsId || "-";
        const phone = dsInfo.MOBILE_NO || dsInfo.MobileNo || "-";
        const town = dsInfo.TOWN_NAME || dsInfo.Town || state.hierarchy.town || "-";

        $("#avatar" + prefix).text(name.charAt(0).toUpperCase());
        $("#name" + prefix).text(name);
        $("#id" + prefix).text(id);
        $("#phone" + prefix).text(phone);
        $("#town" + prefix).text(town);

        $("#profile" + prefix + ", #stats" + prefix).fadeIn();
        $("#panelTitle" + prefix).text(name + " Routes");
        $("#matrix" + prefix + "Name").text(name);
    }

    function resetSalesmanData(partyKey) {
        const isA = partyKey === "dsA";
        const prefix = isA ? "DsA" : "DsB";

        state[partyKey].id = null;
        state[partyKey].info = null;
        state[partyKey].originalRoutes = [];
        state[partyKey].workingRoutes = [];
        state[partyKey].originalVisitPlan = [];
        state[partyKey].visitPlan = [];
        state[partyKey].selectedRouteIds.clear();

        $("#profile" + prefix + ", #stats" + prefix).hide();
        $("#ds" + (isA ? "A" : "B") + "BadgeRoutes").text("0 Routes");
        $("#statRoutes" + prefix).text("0");
        $("#statVisits" + prefix).text("0");
        $("#panelBadge" + prefix).text("0 Assigned");

        renderRouteList(partyKey);
        renderPreservedVisitMatrix();
        updateStickyBar();
    }

    function loadSalesmanRoutesAndVisits(partyKey, dsId) {
        const rdsId = state.hierarchy.rds;
        const routesUrl = TAGGED_ROUTE_LIST_API + "?RDS_ID=" + encodeURIComponent(rdsId) + "&dsId=" + encodeURIComponent(dsId);
        const visitUrl = GET_ROUTE_VISIT_PLAN_API + "?rdsId=" + encodeURIComponent(rdsId) + "&dsId=" + encodeURIComponent(dsId);

        const $list = $("#" + (partyKey === "dsA" ? "listDsA" : "listDsB"));
        $list.html('<div class="rex-empty-state"><i class="fa-solid fa-spinner fa-spin text-primary"></i><h6>Loading routes &amp; visit schedules...</h6></div>');

        Promise.all([
            secureApiCall(routesUrl, "GET").catch(() => []),
            secureApiCall(visitUrl, "GET").catch(() => [])
        ]).then(function ([routesRes, visitRes]) {
            const rawRoutes = Array.isArray(routesRes) ? routesRes : (routesRes?.data || routesRes?.result || []);
            const rawVisits = Array.isArray(visitRes) ? visitRes : (visitRes?.data || visitRes?.result || []);

            // Normalize and map visit schedules to routes
            const visitPlan = DAYS_OF_WEEK.map((dayName, idx) => {
                const dowInt = idx + 1;
                const match = rawVisits.find(v => Number(v.DOWInt) === dowInt);
                return {
                    dowInt: dowInt,
                    dayName: dayName,
                    routeCode: match?.RouteCode || "",
                    orderRouteCode: match?.OrderRouteCode || ""
                };
            });

            // Map each route with its attached visit days
            const routes = rawRoutes.map((r, idx) => {
                const routeCode = String(r.ROUTE_CODE || r.RouteCode || "").trim().toUpperCase();
                const routeName = String(r.ROUTE_NAME || r.RouteName || routeCode || "Route " + (idx + 1)).trim();
                const routeId = String(r.ROUTE_ID || r.RouteId || routeCode || idx + 1);
                const pin = String(r.PIN_NO || r.PinNo || "-").trim();

                // Find visit days where this route is visited
                const deliveryDays = visitPlan.filter(v => v.routeCode === routeCode).map(v => v.dayName);
                const orderDays = visitPlan.filter(v => v.orderRouteCode === routeCode).map(v => v.dayName);

                return {
                    routeId: routeId,
                    routeCode: routeCode,
                    routeName: routeName,
                    pinNo: pin,
                    originalOwnerDsId: dsId,
                    currentOwnerParty: partyKey,
                    deliveryDays: deliveryDays,
                    orderDays: orderDays,
                    isTransferred: false
                };
            });

            state[partyKey].originalRoutes = JSON.parse(JSON.stringify(routes));
            state[partyKey].workingRoutes = JSON.parse(JSON.stringify(routes));
            state[partyKey].originalVisitPlan = JSON.parse(JSON.stringify(visitPlan));
            state[partyKey].visitPlan = JSON.parse(JSON.stringify(visitPlan));
            state[partyKey].selectedRouteIds.clear();

            // Update stats
            const isA = partyKey === "dsA";
            const prefix = isA ? "DsA" : "DsB";
            $("#statRoutes" + prefix).text(routes.length);
            $("#ds" + (isA ? "A" : "B") + "BadgeRoutes").text(routes.length + " Routes");

            const activeVisitsCount = visitPlan.filter(v => v.routeCode || v.orderRouteCode).length;
            $("#statVisits" + prefix).text(activeVisitsCount);

            renderRouteList(partyKey);
            checkSectionsVisibility();
        }).catch(function (err) {
            console.error("Error loading route data:", err);
            toastError("Could not retrieve route list or visit plan for this salesman.");
        });
    }

    function checkSectionsVisibility() {
        if (state.dsA.id && state.dsB.id) {
            $("#workbenchSection, #visitMatrixSection, #stickyBar").slideDown();
            renderPreservedVisitMatrix();
            updateStickyBar();
            updateActionButtonsState();
        } else {
            $("#workbenchSection, #visitMatrixSection, #stickyBar").slideUp();
        }
    }

    /* ----------------------------------------------------------------------
       RENDER ROUTE LISTS (WORKBENCH)
    ---------------------------------------------------------------------- */
    function renderRouteList(partyKey) {
        const isA = partyKey === "dsA";
        const prefix = isA ? "DsA" : "DsB";
        const $list = $("#" + (isA ? "listDsA" : "listDsB"));
        const routes = state[partyKey].workingRoutes;
        const selectedSet = state[partyKey].selectedRouteIds;
        const searchTerm = String($("#search" + prefix).val() || "").trim().toLowerCase();

        $list.empty();
        $("#panelBadge" + prefix).text(routes.length + " Assigned");

        if (routes.length === 0) {
            $list.append(
                '<div class="rex-empty-state">' +
                '<i class="fa-solid fa-route"></i>' +
                '<h6>No routes currently assigned</h6>' +
                '<p>Routes transferred to this salesman will appear here.</p>' +
                '</div>'
            );
            return;
        }

        const filtered = routes.filter(r => {
            if (!searchTerm) return true;
            return r.routeCode.toLowerCase().includes(searchTerm) ||
                r.routeName.toLowerCase().includes(searchTerm) ||
                r.pinNo.toLowerCase().includes(searchTerm);
        });

        if (filtered.length === 0) {
            $list.append(
                '<div class="rex-empty-state">' +
                '<i class="fa-solid fa-magnifying-glass"></i>' +
                '<h6>No matching routes</h6>' +
                '<p>Try a different search term.</p>' +
                '</div>'
            );
            return;
        }

        filtered.forEach(route => {
            const routeIdStr = String(route.routeId);
            const isSelected = selectedSet.has(routeIdStr);
            const isTransferred = route.isTransferred;
            const transferredFromOther = isTransferred && route.currentOwnerParty === partyKey;

            // Format visit schedule pills
            let visitPillsHtml = "";
            if (route.deliveryDays.length > 0) {
                visitPillsHtml += '<span class="rex-tag-visit" title="Delivery Schedule: ' + route.deliveryDays.join(", ") + '">' +
                    '<i class="fa-solid fa-truck-fast me-1"></i>Del: ' + route.deliveryDays.map(d => d.substring(0, 3)).join(", ") + '</span>';
            }
            if (route.orderDays.length > 0) {
                visitPillsHtml += '<span class="rex-tag-visit" style="background:#fef3c7;color:#92400e;" title="Order Schedule: ' + route.orderDays.join(", ") + '">' +
                    '<i class="fa-solid fa-clipboard-list me-1"></i>Ord: ' + route.orderDays.map(d => d.substring(0, 3)).join(", ") + '</span>';
            }
            if (!visitPillsHtml) {
                visitPillsHtml = '<span class="rex-tag-pin"><i class="fa-regular fa-calendar-xmark me-1"></i>No visit day</span>';
            }

            let transferBadgeHtml = "";
            if (isTransferred) {
                transferBadgeHtml = '<span class="rex-tag-status rex-tag-incoming"><i class="fa-solid fa-arrows-turn-to-dots me-1"></i>Incoming from ' + (isA ? "DS B" : "DS A") + '</span>';
            }

            const itemHtml = $(
                '<div class="rex-route-item ' + (isSelected ? "is-selected" : "") + (isTransferred ? " is-transferred" : "") + '" data-route-id="' + esc(routeIdStr) + '">' +
                '<input type="checkbox" class="rex-route-check" ' + (isSelected ? "checked" : "") + '>' +
                '<div class="rex-route-content">' +
                '<div class="rex-route-title-row">' +
                '<span class="rex-route-name">' + esc(route.routeName) + '</span>' +
                '<span class="rex-route-code-pill">' + esc(route.routeCode) + '</span>' +
                '</div>' +
                '<div class="rex-route-tags">' +
                '<span class="rex-tag-pin"><i class="fa-solid fa-map-pin me-1"></i>Pin: ' + esc(route.pinNo) + '</span>' +
                visitPillsHtml +
                transferBadgeHtml +
                '</div>' +
                '</div>' +
                '</div>'
            );

            $list.append(itemHtml);
        });

        // Update select-all checkbox state
        const allChecked = filtered.length > 0 && filtered.every(r => selectedSet.has(String(r.routeId)));
        $("#chkSelectAll" + (isA ? "A" : "B")).prop("checked", allChecked);
    }

    /* ----------------------------------------------------------------------
       SEARCH & SELECTION HANDLERS
    ---------------------------------------------------------------------- */
    function bindSearchAndSelectionEvents() {
        // Search DS A
        $("#searchDsA").on("input", function () {
            renderRouteList("dsA");
        });

        // Search DS B
        $("#searchDsB").on("input", function () {
            renderRouteList("dsB");
        });

        // Item Click DS A
        $("#listDsA").on("click", ".rex-route-item", function (e) {
            if ($(e.target).is("input[type='checkbox']")) return;
            const routeId = String($(this).attr("data-route-id") || $(this).data("route-id") || "");
            if (routeId) toggleRouteSelection("dsA", routeId);
        });
        $("#listDsA").on("change", ".rex-route-check", function () {
            const routeId = String($(this).closest(".rex-route-item").attr("data-route-id") || $(this).closest(".rex-route-item").data("route-id") || "");
            if (routeId) toggleRouteSelection("dsA", routeId);
        });

        // Item Click DS B
        $("#listDsB").on("click", ".rex-route-item", function (e) {
            if ($(e.target).is("input[type='checkbox']")) return;
            const routeId = String($(this).attr("data-route-id") || $(this).data("route-id") || "");
            if (routeId) toggleRouteSelection("dsB", routeId);
        });
        $("#listDsB").on("change", ".rex-route-check", function () {
            const routeId = String($(this).closest(".rex-route-item").attr("data-route-id") || $(this).closest(".rex-route-item").data("route-id") || "");
            if (routeId) toggleRouteSelection("dsB", routeId);
        });

        // Select All DS A
        $("#chkSelectAllA").on("change", function () {
            const isChecked = $(this).is(":checked");
            const routes = state.dsA.workingRoutes;
            state.dsA.selectedRouteIds.clear();
            if (isChecked) {
                routes.forEach(r => state.dsA.selectedRouteIds.add(String(r.routeId)));
            }
            renderRouteList("dsA");
            updateActionButtonsState();
        });

        // Select All DS B
        $("#chkSelectAllB").on("change", function () {
            const isChecked = $(this).is(":checked");
            const routes = state.dsB.workingRoutes;
            state.dsB.selectedRouteIds.clear();
            if (isChecked) {
                routes.forEach(r => state.dsB.selectedRouteIds.add(String(r.routeId)));
            }
            renderRouteList("dsB");
            updateActionButtonsState();
        });
    }

    function toggleRouteSelection(partyKey, routeId) {
        const id = String(routeId);
        const selectedSet = state[partyKey].selectedRouteIds;
        if (selectedSet.has(id)) {
            selectedSet.delete(id);
        } else {
            selectedSet.add(id);
        }
        renderRouteList(partyKey);
        updateActionButtonsState();
    }

    /* ----------------------------------------------------------------------
       WORKBENCH TRANSFER / SWAP ACTIONS
    ---------------------------------------------------------------------- */
    function bindWorkbenchActionEvents() {
        // Move Selected Right (A -> B)
        $("#btnMoveRight").on("click", function () {
            moveSelectedRoutes("dsA", "dsB");
        });

        // Move Selected Left (B -> A)
        $("#btnMoveLeft").on("click", function () {
            moveSelectedRoutes("dsB", "dsA");
        });

        // Swap Selected Routes (A <-> B)
        $("#btnSwapSelected").on("click", function () {
            swapSelectedRoutes();
        });

        // Swap All Routes
        $("#btnSwapAll").on("click", function () {
            swapAllRoutes();
        });

        // Reset Workbench
        $("#btnResetWorkbench").on("click", function () {
            resetWorkbenchToOriginal();
        });
    }

    function moveSelectedRoutes(fromParty, toParty) {
        const fromRoutes = state[fromParty].workingRoutes;
        const toRoutes = state[toParty].workingRoutes;
        const selectedIds = state[fromParty].selectedRouteIds;

        if (selectedIds.size === 0) return;

        const moving = fromRoutes.filter(r => selectedIds.has(String(r.routeId)));
        const remaining = fromRoutes.filter(r => !selectedIds.has(String(r.routeId)));

        // Mark transferred status
        moving.forEach(r => {
            r.currentOwnerParty = toParty;
            r.isTransferred = (r.originalOwnerDsId !== state[toParty].id);
        });

        state[fromParty].workingRoutes = remaining;
        state[toParty].workingRoutes = toRoutes.concat(moving);
        state[fromParty].selectedRouteIds.clear();

        onWorkbenchStateChanged();
    }

    function swapSelectedRoutes() {
        const selA = state.dsA.selectedRouteIds;
        const selB = state.dsB.selectedRouteIds;

        if (selA.size === 0 && selB.size === 0) return;

        const movingA = state.dsA.workingRoutes.filter(r => selA.has(String(r.routeId)));
        const remainingA = state.dsA.workingRoutes.filter(r => !selA.has(String(r.routeId)));

        const movingB = state.dsB.workingRoutes.filter(r => selB.has(String(r.routeId)));
        const remainingB = state.dsB.workingRoutes.filter(r => !selB.has(String(r.routeId)));

        movingA.forEach(r => {
            r.currentOwnerParty = "dsB";
            r.isTransferred = (r.originalOwnerDsId !== state.dsB.id);
        });

        movingB.forEach(r => {
            r.currentOwnerParty = "dsA";
            r.isTransferred = (r.originalOwnerDsId !== state.dsA.id);
        });

        state.dsA.workingRoutes = remainingA.concat(movingB);
        state.dsB.workingRoutes = remainingB.concat(movingA);

        state.dsA.selectedRouteIds.clear();
        state.dsB.selectedRouteIds.clear();

        onWorkbenchStateChanged();
    }

    function swapAllRoutes() {
        const allA = state.dsA.workingRoutes;
        const allB = state.dsB.workingRoutes;

        allA.forEach(r => {
            r.currentOwnerParty = "dsB";
            r.isTransferred = (r.originalOwnerDsId !== state.dsB.id);
        });

        allB.forEach(r => {
            r.currentOwnerParty = "dsA";
            r.isTransferred = (r.originalOwnerDsId !== state.dsA.id);
        });

        state.dsA.workingRoutes = allB;
        state.dsB.workingRoutes = allA;

        state.dsA.selectedRouteIds.clear();
        state.dsB.selectedRouteIds.clear();

        onWorkbenchStateChanged();
    }

    function resetWorkbenchToOriginal() {
        state.dsA.workingRoutes = JSON.parse(JSON.stringify(state.dsA.originalRoutes));
        state.dsB.workingRoutes = JSON.parse(JSON.stringify(state.dsB.originalRoutes));
        state.dsA.visitPlan = JSON.parse(JSON.stringify(state.dsA.originalVisitPlan));
        state.dsB.visitPlan = JSON.parse(JSON.stringify(state.dsB.originalVisitPlan));
        state.dsA.selectedRouteIds.clear();
        state.dsB.selectedRouteIds.clear();

        onWorkbenchStateChanged();
        toastInfo("Workbench reset to initial assignments.");
    }

    function onWorkbenchStateChanged() {
        syncVisitPlansWithWorkingRoutes("dsA");
        syncVisitPlansWithWorkingRoutes("dsB");
        renderRouteList("dsA");
        renderRouteList("dsB");
        renderPreservedVisitMatrix();
        updateStickyBar();
        updateActionButtonsState();
    }

    function syncVisitPlansWithWorkingRoutes(partyKey) {
        const routes = state[partyKey].workingRoutes || [];
        const validRouteCodes = new Set(routes.map(r => r.routeCode));
        let plan = state[partyKey].visitPlan;

        if (!plan || plan.length !== 7) {
            plan = DAYS_OF_WEEK.map((dayName, idx) => ({
                dowInt: idx + 1,
                dayName: dayName,
                routeCode: "",
                orderRouteCode: ""
            }));
            state[partyKey].visitPlan = plan;
        }

        // 1. Clear any routes from the visit plan that no longer belong to this salesman
        plan.forEach(item => {
            if (item.routeCode && !validRouteCodes.has(item.routeCode)) {
                item.routeCode = "";
            }
            if (item.orderRouteCode && !validRouteCodes.has(item.orderRouteCode)) {
                item.orderRouteCode = "";
            }
        });

        // 2. For each route currently owned, if it has preserved delivery/order days, fill empty slots
        routes.forEach(r => {
            (r.deliveryDays || []).forEach(day => {
                const dayObj = plan.find(p => p.dayName === day);
                if (dayObj && !dayObj.routeCode) {
                    dayObj.routeCode = r.routeCode;
                }
            });
            (r.orderDays || []).forEach(day => {
                const dayObj = plan.find(p => p.dayName === day);
                if (dayObj && !dayObj.orderRouteCode) {
                    dayObj.orderRouteCode = r.routeCode;
                }
            });
        });

        // 3. Re-calculate deliveryDays and orderDays arrays on working routes to stay 100% in sync
        recalcRouteDaysFromVisitPlan(partyKey);
    }

    function recalcRouteDaysFromVisitPlan(partyKey) {
        const plan = state[partyKey].visitPlan || [];
        (state[partyKey].workingRoutes || []).forEach(r => {
            r.deliveryDays = plan.filter(v => v.routeCode === r.routeCode).map(v => v.dayName);
            r.orderDays = plan.filter(v => v.orderRouteCode === r.routeCode).map(v => v.dayName);
        });
    }

    function updateActionButtonsState() {
        const countA = state.dsA.selectedRouteIds.size;
        const countB = state.dsB.selectedRouteIds.size;
        const isDirty = hasPendingChanges();

        $("#btnMoveRight").prop("disabled", countA === 0);
        $("#btnMoveLeft").prop("disabled", countB === 0);
        $("#btnSwapSelected").prop("disabled", countA === 0 && countB === 0);
        $("#btnSwapAll").prop("disabled", state.dsA.workingRoutes.length === 0 && state.dsB.workingRoutes.length === 0);
        $("#btnResetWorkbench").prop("disabled", !isDirty);
        $("#btnExecuteExchange").prop("disabled", !isDirty);
    }

    function hasPendingChanges() {
        const origA = state.dsA.originalRoutes.map(r => r.routeId).sort().join(",");
        const currA = state.dsA.workingRoutes.map(r => r.routeId).sort().join(",");
        const origB = state.dsB.originalRoutes.map(r => r.routeId).sort().join(",");
        const currB = state.dsB.workingRoutes.map(r => r.routeId).sort().join(",");
        const routesChanged = (origA !== currA || origB !== currB);

        const origPlanA = JSON.stringify((state.dsA.originalVisitPlan || []).map(p => ({ dowInt: p.dowInt, routeCode: p.routeCode, orderRouteCode: p.orderRouteCode })));
        const currPlanA = JSON.stringify((state.dsA.visitPlan || []).map(p => ({ dowInt: p.dowInt, routeCode: p.routeCode, orderRouteCode: p.orderRouteCode })));
        const origPlanB = JSON.stringify((state.dsB.originalVisitPlan || []).map(p => ({ dowInt: p.dowInt, routeCode: p.routeCode, orderRouteCode: p.orderRouteCode })));
        const currPlanB = JSON.stringify((state.dsB.visitPlan || []).map(p => ({ dowInt: p.dowInt, routeCode: p.routeCode, orderRouteCode: p.orderRouteCode })));
        const plansChanged = (origPlanA !== currPlanA || origPlanB !== currPlanB);

        return routesChanged || plansChanged;
    }

    /* ----------------------------------------------------------------------
       INTERACTIVE ROUTE VISIT ENTRY MATRIX ENGINE
    ---------------------------------------------------------------------- */
    function renderPreservedVisitMatrix() {
        const $tbody = $("#matrixTableBody").empty();
        const planA = state.dsA.visitPlan || [];
        const planB = state.dsB.visitPlan || [];
        const routesA = state.dsA.workingRoutes || [];
        const routesB = state.dsB.workingRoutes || [];

        let countA = 0;
        let countB = 0;

        DAYS_OF_WEEK.forEach((dayName, idx) => {
            const dowInt = idx + 1;
            const itemA = planA.find(p => p.dowInt === dowInt) || { dowInt: dowInt, dayName: dayName, routeCode: "", orderRouteCode: "" };
            const itemB = planB.find(p => p.dowInt === dowInt) || { dowInt: dowInt, dayName: dayName, routeCode: "", orderRouteCode: "" };

            if (itemA.routeCode || itemA.orderRouteCode) countA++;
            if (itemB.routeCode || itemB.orderRouteCode) countB++;

            const cellAHtml = renderMatrixSelectCell("dsA", itemA, routesA);
            const cellBHtml = renderMatrixSelectCell("dsB", itemB, routesB);

            const rowHtml = $(
                '<tr>' +
                '<td class="rex-matrix-day">' +
                '<span class="rex-day-pill">' + dayName.substring(0, 3).toUpperCase() + '</span>' +
                '<span>' + esc(dayName) + '</span>' +
                '</td>' +
                '<td>' + cellAHtml + '</td>' +
                '<td>' + cellBHtml + '</td>' +
                '<td style="text-align:center;">' +
                '<button type="button" class="rex-btn-clear-day" data-dow="' + dowInt + '" title="Clear ' + esc(dayName) + ' visits for both salesmen">' +
                '<i class="fa-solid fa-xmark"></i>' +
                '</button>' +
                '</td>' +
                '</tr>'
            );

            $tbody.append(rowHtml);
        });

        // Update header badges & counter stats
        updateVisitPlanCounts(countA, countB);
    }

    function renderMatrixSelectCell(partyKey, planItem, routes) {
        const isDelFilled = !!planItem.routeCode;
        const isOrdFilled = !!planItem.orderRouteCode;

        let html = '<div class="rex-visit-entry-cell">';

        // Delivery Route Row
        html += '<div class="rex-visit-input-row">';
        html += '<label class="rex-visit-label del-label"><i class="fa-solid fa-truck-fast"></i> Del Route:</label>';
        html += '<select class="rex-matrix-select ' + (isDelFilled ? 'is-filled-del' : '') + '" data-party="' + partyKey + '" data-type="delivery" data-dow="' + planItem.dowInt + '">';
        html += '<option value="">-- No Delivery Route --</option>';
        routes.forEach(r => {
            const isSelected = (planItem.routeCode === r.routeCode);
            const tagSuffix = r.isTransferred ? ' [Incoming]' : '';
            html += '<option value="' + esc(r.routeCode) + '" ' + (isSelected ? 'selected' : '') + '>' + esc(r.routeCode) + ' - ' + esc(r.routeName) + esc(tagSuffix) + '</option>';
        });
        html += '</select>';
        html += '</div>';

        // Order Route Row
        html += '<div class="rex-visit-input-row">';
        html += '<label class="rex-visit-label ord-label"><i class="fa-solid fa-clipboard-list"></i> Ord Route:</label>';
        html += '<select class="rex-matrix-select ' + (isOrdFilled ? 'is-filled-ord' : '') + '" data-party="' + partyKey + '" data-type="order" data-dow="' + planItem.dowInt + '">';
        html += '<option value="">-- No Order Route --</option>';
        routes.forEach(r => {
            const isSelected = (planItem.orderRouteCode === r.routeCode);
            const tagSuffix = r.isTransferred ? ' [Incoming]' : '';
            html += '<option value="' + esc(r.routeCode) + '" ' + (isSelected ? 'selected' : '') + '>' + esc(r.routeCode) + ' - ' + esc(r.routeName) + esc(tagSuffix) + '</option>';
        });
        html += '</select>';
        html += '</div>';

        html += '</div>';
        return html;
    }

    /* ----------------------------------------------------------------------
       VISIT MATRIX EVENT BINDINGS
    ---------------------------------------------------------------------- */
    function bindVisitMatrixEvents() {
        // Change on Delivery or Order Route Select
        $("#matrixTableBody").on("change", ".rex-matrix-select", function () {
            const party = $(this).data("party");
            const type = $(this).data("type");
            const dow = Number($(this).data("dow"));
            const val = $(this).val();

            const planItem = state[party].visitPlan.find(p => p.dowInt === dow);
            if (planItem) {
                if (type === "delivery") {
                    planItem.routeCode = val;
                    $(this).toggleClass("is-filled-del", !!val);
                } else {
                    planItem.orderRouteCode = val;
                    $(this).toggleClass("is-filled-ord", !!val);
                }
            }

            // Sync tags back to workbench routes
            recalcRouteDaysFromVisitPlan(party);
            renderRouteList(party);

            // Refresh counts and dirty state
            updateVisitPlanCounts();
            updateStickyBar();
            updateActionButtonsState();
        });

        // Clear Single Day
        $("#matrixTableBody").on("click", ".rex-btn-clear-day", function () {
            const dow = Number($(this).data("dow"));
            const itemA = state.dsA.visitPlan.find(p => p.dowInt === dow);
            const itemB = state.dsB.visitPlan.find(p => p.dowInt === dow);

            if (itemA) {
                itemA.routeCode = "";
                itemA.orderRouteCode = "";
            }
            if (itemB) {
                itemB.routeCode = "";
                itemB.orderRouteCode = "";
            }

            recalcRouteDaysFromVisitPlan("dsA");
            recalcRouteDaysFromVisitPlan("dsB");
            renderRouteList("dsA");
            renderRouteList("dsB");
            renderPreservedVisitMatrix();
            updateStickyBar();
            updateActionButtonsState();
        });

        // Auto-Populate from Assigned Routes
        $("#btnAutoMapVisits").on("click", function () {
            autoPopulateVisitPlansFromRoutes();
        });

        // Clear All Visits
        $("#btnClearVisits").on("click", function () {
            Swal.fire({
                title: "Clear All Route Visits?",
                text: "This will clear delivery and order visit assignments for Monday through Sunday for both salesmen.",
                icon: "warning",
                showCancelButton: true,
                confirmButtonText: "Yes, Clear All",
                confirmButtonColor: "#dc2626"
            }).then(function (result) {
                if (result.isConfirmed) {
                    clearAllVisits();
                }
            });
        });
    }

    function updateVisitPlanCounts(explicitCountA, explicitCountB) {
        const countA = (explicitCountA !== undefined) ? explicitCountA :
            (state.dsA.visitPlan || []).filter(p => p.routeCode || p.orderRouteCode).length;
        const countB = (explicitCountB !== undefined) ? explicitCountB :
            (state.dsB.visitPlan || []).filter(p => p.routeCode || p.orderRouteCode).length;

        $("#matrixCountDsA").text(countA + "/7 Set");
        $("#matrixCountDsB").text(countB + "/7 Set");
        $("#statVisitsDsA").text(countA);
        $("#statVisitsDsB").text(countB);
    }

    function autoPopulateVisitPlansFromRoutes() {
        syncVisitPlansWithWorkingRoutes("dsA");
        syncVisitPlansWithWorkingRoutes("dsB");
        renderRouteList("dsA");
        renderRouteList("dsB");
        renderPreservedVisitMatrix();
        updateStickyBar();
        updateActionButtonsState();
        toastInfo("Visit schedules populated from assigned routes.");
    }

    function clearAllVisits() {
        (state.dsA.visitPlan || []).forEach(p => { p.routeCode = ""; p.orderRouteCode = ""; });
        (state.dsB.visitPlan || []).forEach(p => { p.routeCode = ""; p.orderRouteCode = ""; });

        recalcRouteDaysFromVisitPlan("dsA");
        recalcRouteDaysFromVisitPlan("dsB");
        renderRouteList("dsA");
        renderRouteList("dsB");
        renderPreservedVisitMatrix();
        updateStickyBar();
        updateActionButtonsState();
        toastInfo("All visit schedule selections cleared.");
    }

    /* ----------------------------------------------------------------------
       STICKY SUMMARY BAR & COUNTERS
    ---------------------------------------------------------------------- */
    function updateStickyBar() {
        const origCountA = state.dsA.originalRoutes.length;
        const currCountA = state.dsA.workingRoutes.length;
        const origCountB = state.dsB.originalRoutes.length;
        const currCountB = state.dsB.workingRoutes.length;

        const deltaA = currCountA - origCountA;
        const deltaB = currCountB - origCountB;

        const deltaTextA = deltaA >= 0 ? "+" + deltaA : String(deltaA);
        const deltaTextB = deltaB >= 0 ? "+" + deltaB : String(deltaB);

        const nameA = state.dsA.info?.DS_NAME || "DS A";
        const nameB = state.dsB.info?.DS_NAME || "DS B";

        $("#chipNetDsA").html('<i class="fa-solid fa-user me-1 text-primary"></i> ' + esc(nameA) + ': <strong>' + currCountA + ' Routes (' + deltaTextA + ')</strong>');
        $("#chipNetDsB").html('<i class="fa-solid fa-user-check me-1 text-teal" style="color:#0d9488;"></i> ' + esc(nameB) + ': <strong>' + currCountB + ' Routes (' + deltaTextB + ')</strong>');

        // Total transferred routes count
        const movingToA = state.dsA.workingRoutes.filter(r => r.isTransferred).length;
        const movingToB = state.dsB.workingRoutes.filter(r => r.isTransferred).length;
        const totalTransferred = movingToA + movingToB;

        $("#chipTransferredCount").html('<i class="fa-solid fa-arrows-turn-to-dots me-1 text-warning"></i> Transferred: <strong>' + totalTransferred + ' Routes</strong>');
    }

    /* ----------------------------------------------------------------------
       EXECUTION, CONFIRMATION & API SUBMISSION
    ---------------------------------------------------------------------- */
    function bindExecutionEvents() {
        // Execute Confirmation Click
        $("#btnExecuteExchange").on("click", function () {
            executeRouteExchange();
        });
    }

    function executeRouteExchange() {
        if (!hasPendingChanges()) {
            toastWarn("No route or visit plan changes have been made yet.");
            return;
        }

        const nameA = state.dsA.info?.DS_NAME || "DS A";
        const nameB = state.dsB.info?.DS_NAME || "DS B";

        Swal.fire({
            title: "Confirm Route Exchange & Visit Plan?",
            html: "<p>Are you sure you want to execute this route exchange between <strong>" + esc(nameA) + "</strong> and <strong>" + esc(nameB) + "</strong>?</p>" +
                "<p class='small text-muted mb-0'>Assigned routes and weekly visit schedules (Monday–Sunday) will be updated and saved for both salesmen.</p>",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "<i class='fa-solid fa-check'></i> Yes, Execute &amp; Save",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#1e40af",
            cancelButtonColor: "#64748b"
        }).then(function (result) {
            if (result.isConfirmed) {
                performSaveExchange();
            }
        });
    }

    function performSaveExchange() {
        const rdsId = Number(state.hierarchy.rds);
        const dsAId = Number(state.dsA.id);
        const dsBId = Number(state.dsB.id);
        const today = new Date().toISOString().split("T")[0];

        const visitPlanA = state.dsA.visitPlan || [];
        const visitPlanB = state.dsB.visitPlan || [];

        const payload = {
            rdsId: rdsId,
            effectiveDate: today,
            reason: "Route Exchange",
            remarks: "",
            sourceDsId: dsAId,
            targetDsId: dsBId,
            dsARoutes: state.dsA.workingRoutes.map(r => ({ routeId: r.routeId, routeCode: r.routeCode, routeName: r.routeName })),
            dsBRoutes: state.dsB.workingRoutes.map(r => ({ routeId: r.routeId, routeCode: r.routeCode, routeName: r.routeName })),
            dsAVisitPlan: visitPlanA,
            dsBVisitPlan: visitPlanB
        };

        const $btn = $("#btnExecuteExchange").prop("disabled", true);
        $btn.html('<i class="fa-solid fa-spinner fa-spin"></i> Saving...');

        // Save updated 7-day Route Visit Plans for both Salesman A and Salesman B
        const savePlanA = secureApiCall(SAVE_ROUTE_VISIT_PLAN_API, "POST", JSON.stringify({ rdsId: rdsId, dsId: dsAId, visitPlan: visitPlanA }));
        const savePlanB = secureApiCall(SAVE_ROUTE_VISIT_PLAN_API, "POST", JSON.stringify({ rdsId: rdsId, dsId: dsBId, visitPlan: visitPlanB }));

        Promise.all([savePlanA, savePlanB])
            .then(function (results) {
                // Post exchange payload as well
                secureApiCall(EXCHANGE_ROUTES_API, "POST", JSON.stringify(payload)).catch(() => ({}));
                handleSaveSuccess(payload, results);
            })
            .catch(function (err) {
                const errMsg = err?.message || err?.Message || "Failed to save route visit plans for both salesmen.";
                toastError("Exchange could not be saved: " + errMsg);
            })
            .finally(function () {
                $btn.prop("disabled", false).html('<i class="fa-solid fa-check-double"></i> Confirm &amp; Execute Route Exchange');
            });
    }

    function handleSaveSuccess(payload, res) {
        // Update original to match new working state
        state.dsA.originalRoutes = JSON.parse(JSON.stringify(state.dsA.workingRoutes));
        state.dsB.originalRoutes = JSON.parse(JSON.stringify(state.dsB.workingRoutes));
        state.dsA.originalRoutes.forEach(r => r.isTransferred = false);
        state.dsB.originalRoutes.forEach(r => r.isTransferred = false);

        state.dsA.workingRoutes = JSON.parse(JSON.stringify(state.dsA.originalRoutes));
        state.dsB.workingRoutes = JSON.parse(JSON.stringify(state.dsB.originalRoutes));

        state.dsA.originalVisitPlan = JSON.parse(JSON.stringify(state.dsA.visitPlan));
        state.dsB.originalVisitPlan = JSON.parse(JSON.stringify(state.dsB.visitPlan));

        onWorkbenchStateChanged();

        Swal.fire({
            title: "Route Exchange Executed Successfully!",
            html: "<p>The routes and weekly visit plans (Monday–Sunday) have been updated and saved successfully.</p>",
            icon: "success",
            confirmButtonText: "Done",
            confirmButtonColor: "#059669"
        });
    }

    /* ----------------------------------------------------------------------
       NOTIFICATION UTILITIES
    ---------------------------------------------------------------------- */
    function toastWarn(msg) {
        if (typeof iziToast !== "undefined") {
            iziToast.warning({ title: "Notice", message: msg, position: "topRight" });
        } else {
            Swal.fire({ icon: "warning", title: "Notice", text: msg, timer: 2500 });
        }
    }

    function toastError(msg) {
        if (typeof iziToast !== "undefined") {
            iziToast.error({ title: "Error", message: msg, position: "topRight" });
        } else {
            Swal.fire({ icon: "error", title: "Error", text: msg });
        }
    }

    function toastInfo(msg) {
        if (typeof iziToast !== "undefined") {
            iziToast.info({ title: "Info", message: msg, position: "topRight" });
        }
    }

})(jQuery);
