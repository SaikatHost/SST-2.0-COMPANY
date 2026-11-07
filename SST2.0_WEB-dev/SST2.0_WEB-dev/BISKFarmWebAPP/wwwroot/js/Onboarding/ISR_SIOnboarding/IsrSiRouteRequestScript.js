/* ==========================================================================
   ISR/SI Route Request (IsrSiRouteRequest?IS_ISR_SI=ISR&ASM_ID=10007)
   Requires: jQuery, SweetAlert2, iziToast, site.js (secureApiCall)
   ========================================================================== */

(function ($) {
    "use strict";

    const LIST_API = "ISRSIOnboarding/get-isr-si-route-request";
    // POST, all values in the query string
    const ACTION_API = "ISRSIOnboarding/isr-si-route-request-action";

    // Action per button (data-cmd), sent as ROUTE_REQUEST_STATUS: 1 = Approve, 2 = Reject
    const ACTIONS = {
        Approve: { code: 1, verb: "approve", title: "Approve", color: "#16a34a", remarksRequired: false },
        Reject: { code: 2, verb: "reject", title: "Reject", color: "#dc2626", remarksRequired: true }
    };

    // ROUTE_REQUEST_STATUS: 0 = Pending, 1 = Approved, 2 = Rejected
    const STATUS_CSS = { "0": "pending", "1": "approved", "2": "rejected" };
    const STATUS_TEXT = { "0": "Pending", "1": "Approved", "2": "Rejected" };

    // Query string: ?IS_ISR_SI=ISR&ASM_ID=10007
    const query = new URLSearchParams(window.location.search);
    const IS_ISR_SI = (query.get("IS_ISR_SI") || "").trim().toUpperCase();
    const ASM_ID = parseInt(query.get("ASM_ID"), 10) || null;

    let rows = [];
    let loadSeq = 0;

    /* ----------------------------------------------------------------------
       INIT
    ---------------------------------------------------------------------- */

    $(function () {
        // No layout here, so check the login ourselves; login comes back to this page
        const token = localStorage.getItem("userJWTTokenStorage");
        if (!token || !isTokenValid(token)) {
            redirectToLogin();
            return;
        }

        if (IS_ISR_SI) $("#gridTitle").text(IS_ISR_SI + " Route Requests");
        $("#headerUserName").text(getUserNamefromUserProfileDetails() || getUspUserIdfromUserProfileDetails() || "");
        $("#ddlStatus").on("change", loadData);
        bindLogout();
        bindActions();
        loadData();
    });

    /* ----------------------------------------------------------------------
       LOAD
    ---------------------------------------------------------------------- */

    function loadData() {
        const seq = ++loadSeq;
        const params = { ROUTE_REQUEST_STATUS: parseInt($("#ddlStatus").val(), 10) };
        if (IS_ISR_SI) params.IS_ISR_SI = IS_ISR_SI;
        if (ASM_ID) params.ASM_ID = ASM_ID;

        // GET: jQuery appends the object as a query string
        secureApiCall(LIST_API, "GET", params)
            .then(function (response) {
                if (seq !== loadSeq) return;   // a newer status change is in flight
                if (Array.isArray(response)) rows = response;
                else if (response && Array.isArray(response.data)) rows = response.data;
                else if (response && Array.isArray(response.result)) rows = response.result;
                else rows = [];
                render();
            })
            .catch(function () {
                if (seq !== loadSeq) return;
                rows = [];
                render();
            });
    }

    /* ----------------------------------------------------------------------
       GRID
    ---------------------------------------------------------------------- */

    function render() {
        const statusText = STATUS_TEXT[$("#ddlStatus").val()];
        $("#badgeStatus").text(statusText);
        $("#badgeCount").text(rows.length);

        let body = "";
        if (!rows.length) {
            body = '<tr><td colspan="11"><div class="approve-empty">' +
                '<i class="fa-regular fa-folder-open"></i>No ' + statusText.toLowerCase() + " route requests found.</div></td></tr>";
        } else {
            rows.forEach(function (r, i) {
                const status = String(r.ROUTE_REQUEST_STATUS);
                const isPending = status === "0";

                body += "<tr>" +
                    "<td>" + (i + 1) + "</td>" +
                    "<td>" + cell(r.TAG) + "</td>" +
                    "<td>" + cell(r.ISR_SI_ID) + "</td>" +
                    "<td>" + cell(r.ISR_SI_NAME) + "</td>" +
                    "<td>" + cell(r.ASM_ID) + "</td>" +
                    "<td>" + cell(r.ASM_NAME) + "</td>" +
                    "<td>" + cell(r.ROUTE_REQUEST_NUMBER) + "</td>" +
                    "<td>" + cell(r.ROUTE_APPROVE_NUMBER_HOS) + "</td>" +
                    '<td class="text-center"><button type="button" class="btn-info-remarks js-remarks" data-idx="' + i + '" title="View remarks">' +
                    '<i class="fa-solid fa-circle-info"></i></button></td>' +
                    '<td><span class="status-tag ' + (STATUS_CSS[status] || "") + '">' + cell(r.ROUTE_REQUEST_STATUS_TEXT) + "</span></td>" +
                    '<td><div class="row-actions d-flex">' +
                    '<button type="button" class="btn btn-success js-act" data-cmd="Approve" data-idx="' + i + '"' + (isPending ? "" : " disabled") + '>' +
                    '<i class="fa-solid fa-check"></i> Approve</button>' +
                    '<button type="button" class="btn btn-reject js-act" data-cmd="Reject" data-idx="' + i + '"' + (isPending ? "" : " disabled") + '>' +
                    '<i class="fa-solid fa-xmark"></i> Reject</button>' +
                    "</div></td></tr>";
            });
        }
        $("#tblRouteRequest tbody").html(body);
    }

    function cell(v) {
        if (typeof v === "string") v = v.trim();
        return esc(v == null || v === "" ? "-" : v);
    }

    /* ----------------------------------------------------------------------
       APPROVE / REJECT
    ---------------------------------------------------------------------- */

    function bindActions() {
        // Info button: Remarks + HOS Remarks in a popup
        $("#tblRouteRequest").on("click", ".js-remarks", function () {
            const r = rows[parseInt($(this).data("idx"), 10)];
            if (!r) return;

            Swal.fire({
                title: "Remarks",
                html: '<dl class="remarks-info">' +
                    "<dt>ISR/SI</dt><dd>" + cell(r.ISR_SI_NAME) + " (" + cell(r.ISR_SI_ID) + ")</dd>" +
                    "<dt>Remarks</dt><dd>" + cell(r.ROUTE_REQUEST_REMARKS) + "</dd>" +
                    "<dt>HOS Remarks</dt><dd>" + cell(r.ROUTE_REQUEST_HOS_REMARKS) + "</dd>" +
                    "</dl>",
                confirmButtonText: "Close",
                showCloseButton: true
            });
        });

        $("#tblRouteRequest").on("click", ".js-act", function () {
            const act = ACTIONS[$(this).data("cmd")];
            const r = rows[parseInt($(this).data("idx"), 10)];
            if (!act || !r) return;

            const isApprove = act.code === ACTIONS.Approve.code;

            // Approve: number of routes HOS approves (prefilled with the requested number) + optional remarks
            // Reject: mandatory remarks
            let html = '<p class="mb-3">' + esc(r.ISR_SI_NAME) + " (" + esc(r.ISR_SI_ID) + ") — requested routes: <b>" +
                esc(r.ROUTE_REQUEST_NUMBER) + "</b></p>";
            if (isApprove) {
                html += '<label for="swalRouteNumber" class="form-label d-block text-start">Approved route number *</label>' +
                    '<input id="swalRouteNumber" type="number" min="1" step="1" class="swal2-input" style="margin:0 0 1rem;width:100%" value="' +
                    esc(r.ROUTE_REQUEST_NUMBER) + '" />';
            }
            html += '<label for="swalRemarks" class="form-label d-block text-start">Remarks' + (act.remarksRequired ? " *" : " (optional)") + "</label>" +
                '<textarea id="swalRemarks" class="swal2-textarea" style="margin:0;width:100%" maxlength="500" placeholder="Enter remarks…"></textarea>';

            Swal.fire({
                title: act.title + " route request",
                html: html,
                confirmButtonColor: act.color,
                confirmButtonText: act.title,
                showCloseButton: true,
                focusConfirm: false,
                preConfirm: function () {
                    const remarks = String($("#swalRemarks").val() || "").trim();
                    let routeNumber = 0;

                    if (isApprove) {
                        const raw = String($("#swalRouteNumber").val() || "").trim();
                        routeNumber = Number(raw);
                        if (!/^\d+$/.test(raw) || routeNumber < 1) {
                            Swal.showValidationMessage("Enter a valid approved route number.");
                            return false;
                        }
                    }
                    if (act.remarksRequired && !remarks) {
                        Swal.showValidationMessage("Remarks are required to reject.");
                        return false;
                    }
                    return { routeNumber: routeNumber, remarks: remarks };
                }
            }).then(function (result) {
                if (!result.isConfirmed) return;

                const params = {
                    ISR_SI_ID: r.ISR_SI_ID,
                    IS_ISR_SI: r.TAG,
                    ROUTE_REQUEST_STATUS: act.code,
                    // Only used by the API on approve
                    ROUTE_APPROVE_NUMBER_HOS: result.value.routeNumber
                };
                if (result.value.remarks) params.REMARKS = result.value.remarks;

                // suppressErrorAlert: show the API's own message in a toast instead
                secureApiCall(ACTION_API + "?" + $.param(params), "POST", null, true)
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
       LOG OUT (same as the layout header)
    ---------------------------------------------------------------------- */

    function bindLogout() {
        $("#btnlogout").on("click", function () {
            Swal.fire({
                title: "Are you sure?",
                text: "You are going to log out.",
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText: "Yes, log out!"
            }).then(function (result) {
                if (result.isConfirmed) {
                    logoutClearLocalStorage();
                    window.location.href = "/Login/LogOut";
                }
            });
        });
    }

    function esc(str) {
        return $("<div>").text(str == null ? "" : str).html();
    }

})(jQuery);
