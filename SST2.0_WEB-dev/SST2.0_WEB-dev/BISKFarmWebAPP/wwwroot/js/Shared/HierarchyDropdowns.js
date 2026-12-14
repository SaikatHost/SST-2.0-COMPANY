// Shared [RSM ->] BM -> State -> ASM -> SO dropdowns for Views/Shared/_HierarchyDropdowns.cshtml
// Same Select2 + Master/GetHierarchy logic as RDS Order Entry.
// RSM is only used when the partial renders #ddlRSM (ViewData "HierarchyShowRSM" = true).
//
// Usage (after this file is loaded):
//   HierarchyDropdowns.init({
//       onRSMChange:   function (rsmId) { },
//       onBMChange:    function (bmId) { },
//       onStateChange: function (stateName, bmId) { },
//       onASMChange:   function (asmId) { },
//       onSOChange:    function (soId, $option) { }   // $option.data("hq") = HQ town, if the API sends it
//   });
//   HierarchyDropdowns.get()  -> { rsm, bm, state, asm, so }

var HierarchyDropdowns = (function () {
    const HIERARCHY_API = "Master/GetHierarchy";
    const IDS = { rsm: "#ddlRSM", bm: "#ddlBM", state: "#ddlState", asm: "#ddlASM", so: "#ddlSO" };

    function esc(str) {
        return String(str == null ? "" : str)
            .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }

    function fetchHierarchy(action, parentId, stateName) {
        const payload = {
            action: action,
            USP_USER_IDN: localStorage.getItem("USP_USER_IDN"),
            USP_USER_GROUP_CODE: localStorage.getItem("USP_GROUP_CODE")
        };
        if (parentId != null) payload.parentId = parentId;
        if (stateName != null) payload.state = stateName;

        return secureApiCall(HIERARCHY_API, "POST", JSON.stringify(payload))
            .then(function (response) {
                if (Array.isArray(response)) return response;
                if (response && Array.isArray(response.data)) return response.data;
                if (response && Array.isArray(response.result)) return response.result;
                return [];
            });
    }

    // Loads one level. If only one row comes back it is auto-selected and locked,
    // and the change event cascades to the next level.
    function loadSelect(sel, action, parentId, stateName) {
        const $sel = $(sel).empty().append('<option value="">Loading…</option>').prop("disabled", true);
        $sel.trigger("change.select2");

        // Resolves with the number of rows loaded (0 on failure)
        return fetchHierarchy(action, parentId, stateName)
            .then(function (list) {
                $sel.empty().append('<option value=""></option>');
                list.forEach(function (item) {
                    const hq = item.HqTown || item.HQTown || item.hqTown || "";
                    $sel.append('<option value="' + esc(item.Id) + '"' +
                        (hq ? ' data-hq="' + esc(hq) + '"' : '') + '>' + esc(item.Name) + '</option>');
                });

                if (list.length === 1) {
                    $sel.val($sel.find("option").eq(1).val()).prop("disabled", true).trigger("change");
                } else {
                    $sel.prop("disabled", false).trigger("change.select2");
                }
                return list.length;
            })
            .catch(function () {
                $sel.empty().append('<option value="">Failed to load</option>').prop("disabled", true);
                $sel.trigger("change.select2");
                return 0;
            });
    }

    function resetSelect(sel) {
        $(sel).empty().append('<option value=""></option>').prop("disabled", true).val(null).trigger("change");
    }

    function hasRSM() { return $(IDS.rsm).length > 0; }

    function get() {
        return {
            rsm: $(IDS.rsm).val() || null,
            bm: $(IDS.bm).val() || null,
            state: $(IDS.state).val() || null,
            asm: $(IDS.asm).val() || null,
            so: $(IDS.so).val() || null
        };
    }

    function init(callbacks) {
        const cb = callbacks || {};
        const call = function (fn) {
            if (typeof fn === "function") fn.apply(null, Array.prototype.slice.call(arguments, 1));
        };

        $(".hierarchy-select2").select2({ width: "100%", placeholder: "Select an option" });

        // RSM (only when the partial rendered it): picking an RSM loads that RSM's BMs
        $(IDS.rsm).on("change", function () {
            const rsmId = $(this).val();
            resetSelect(IDS.bm);
            call(cb.onRSMChange, rsmId || null);
            if (!rsmId) return;
            loadSelect(IDS.bm, "BM", parseInt(rsmId, 10), null);
        });

        $(IDS.bm).on("change", function () {
            const bmId = $(this).val();
            resetSelect(IDS.state);
            resetSelect(IDS.asm);
            resetSelect(IDS.so);
            call(cb.onBMChange, bmId || null);
            if (!bmId) return;
            loadSelect(IDS.state, "STATE", parseInt(bmId, 10), null);
        });

        $(IDS.state).on("change", function () {
            const stateVal = $(this).val();
            const bmId = $(IDS.bm).val();
            resetSelect(IDS.asm);
            resetSelect(IDS.so);
            call(cb.onStateChange, stateVal || null, bmId || null);
            if (!stateVal || !bmId) return;
            loadSelect(IDS.asm, "ASM", parseInt(bmId, 10), stateVal);
        });

        $(IDS.asm).on("change", function () {
            const asmId = $(this).val();
            resetSelect(IDS.so);
            call(cb.onASMChange, asmId || null);
            if (!asmId) return;
            loadSelect(IDS.so, "SO", parseInt(asmId, 10), null);
        });

        $(IDS.so).on("change", function () {
            const soId = $(this).val();
            call(cb.onSOChange, soId || null, $(this).find("option:selected"));
        });

        if (!hasRSM()) {
            loadSelect(IDS.bm, "BM", null, null);
            return;
        }
        // Start at RSM. No RSM rows for this user (e.g. BM / ASM login) -> hide RSM and start at BM.
        loadSelect(IDS.rsm, "RSM", null, null).then(function (count) {
            if (count > 0) return;
            $("#colRSM").hide();
            loadSelect(IDS.bm, "BM", null, null);
        });
    }

    return { init: init, get: get, load: loadSelect, reset: resetSelect };
})();
