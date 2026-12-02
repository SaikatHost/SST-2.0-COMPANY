// RDS Order Entry page script
// Hierarchy dropdowns (BM -> State -> ASM -> SO -> RDS), same logic as DS Onboarding.

const HIERARCHY_API = "Master/GetHierarchy";
const USP_USER_IDN = localStorage.getItem("USP_USER_IDN");
const USP_GROUP_CODE = localStorage.getItem("USP_GROUP_CODE");

const selection = { bm: null, state: null, asm: null, so: null, rds: null, rdsName: null };

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
const WEEK_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const START_YEAR = 2021;

$(document).ready(function () {
    $('.hierarchy-select2').select2({ width: '100%', placeholder: 'Select an option' });
    loadHierarchySelect('#selBM', 'BM', null, null);
    bindHierarchyCascade();
    loadOrderPeriodDropdowns();
});

// Year: 2021 to current year + 1 (default current year)
// Order Month: 01-12 (default current month)
// PDP Day: Monday-Sunday (default today)
function loadOrderPeriodDropdowns() {
    const today = new Date();
    const currentYear = today.getFullYear();

    const $year = $('#selYear').empty();
    for (let y = START_YEAR; y <= currentYear + 1; y++) {
        $year.append('<option value="' + y + '">' + y + '</option>');
    }
    $year.val(String(currentYear));

    const $month = $('#selOrderMonth').empty();
    MONTH_NAMES.forEach(function (name, i) {
        const mm = String(i + 1).padStart(2, '0');
        $month.append('<option value="' + mm + '">' + mm + ' - ' + name + '</option>');
    });
    $month.val(String(today.getMonth() + 1).padStart(2, '0'));

    // Monday first, Sunday last
    const $day = $('#selPdpDay').empty();
    WEEK_DAYS.slice(1).concat(WEEK_DAYS[0]).forEach(function (d) {
        $day.append('<option value="' + d + '">' + d + '</option>');
    });
    $day.val(WEEK_DAYS[today.getDay()]);

    $('.basic-select2').select2({ width: '100%', placeholder: 'Select an option', minimumResultsForSearch: Infinity });

    // Order No depends on Month + Year + RDS, so reload it when any of them changes
    $('#selOrderMonth, #selYear').on('change', loadOrderNoList);
}

// ---------- Order No lists ----------
// GET RDSOrderEntry/get-rds-order-no?MonthNo=11&YearNo=2026&rdsID=4602&IsUpload=true|false
// Returns: [ { "RDS_ORDER_NO": "7/11/2026/4602/06-12:24" }, ... ]
//   IsUpload=true  -> "Uploaded Orders" tab (#selOrderNo)
//   IsUpload=false -> "New Order" tab, saved list (#selSavedOrderNo)

const ORDER_NO_API = "RDSOrderEntry/get-rds-order-no";

// Reloads both order lists (called when Month, Year or RDS changes)
function loadOrderNoList() {
    clearOrderView();
    fillOrderNoSelect('#selOrderNo', true);
    fillOrderNoSelect('#selSavedOrderNo', false);
    updateResendButton();   // list was cleared, nothing picked
}

// Returns a promise so a caller can pick an order once the list is loaded
function fillOrderNoSelect(sel, isUpload) {
    const $sel = $(sel);
    const monthNo = parseInt($('#selOrderMonth').val(), 10);
    const yearNo = parseInt($('#selYear').val(), 10);
    const rdsId = selection.rds;

    $sel.empty().append('<option value=""></option>').val(null).trigger('change.select2');
    if (!monthNo || !yearNo || !rdsId) return Promise.resolve();

    const url = ORDER_NO_API
        + "?MonthNo=" + encodeURIComponent(monthNo)
        + "&YearNo=" + encodeURIComponent(yearNo)
        + "&rdsID=" + encodeURIComponent(rdsId)
        + "&IsUpload=" + (isUpload ? "true" : "false");

    return secureApiCall(url, "GET")
        .then(function (response) {
            let list = [];
            if (Array.isArray(response)) list = response;
            else if (response && Array.isArray(response.data)) list = response.data;
            else if (response && Array.isArray(response.result)) list = response.result;
            else if (response && Array.isArray(response.lastCallData)) list = response.lastCallData;

            list.forEach(function (item) {
                const orderNo = item.RDS_ORDER_NO || item.rdS_ORDER_NO || item.rds_order_no;
                if (orderNo) $sel.append('<option value="' + esc(orderNo) + '">' + esc(orderNo) + '</option>');
            });
            $sel.trigger('change.select2');
        })
        .catch(function (error) {
            console.error("Order No API error:", error);
        });
}

// ---------- Order view (header + items) ----------
// GET RDSOrderEntry/get-rds-order-view?orderNo=...&rdsID=...
// Returns: { items: [ {...}, ... ], header: { ... } }

const ORDER_VIEW_API = "RDSOrderEntry/get-rds-order-view";

const HEADER_FIELDS = [
    { key: "Submitted", label: "Status", type: "submitted" },
    { key: "SuggestedOrderValue", label: "Suggested Order Value", type: "money" },
    { key: "ActualOrderValue", label: "Actual Order Value", type: "money" },
    { key: "OrderDate", label: "Order Date" },
    { key: "NormDays", label: "Norm Days" },
    { key: "VehicleType", label: "Vehicle Type" },
    { key: "RemittanceAmt", label: "Remittance Amount", type: "money" },
    { key: "CreditNote_Amt", label: "Credit Note Amount", type: "money" },
    { key: "UpiNo", label: "UTR No" },
    { key: "UpiDate", label: "UTR Date", type: "date" },
    { key: "TotalOrderValue", label: "Total Order Value", type: "money" },
    { key: "TotalOrderAsPerNorms", label: "Total Order As Per Norms (CBB)", type: "cbb" },
    { key: "TotalVolumeCBM", label: "Total Volume (CBM)", type: "cbm" },
    { key: "TotalActualOrderCBB", altKey: "TotalActualOrderCBM", label: "Total Actual Order (CBB)", type: "cbb" },
    { key: "Remarks", label: "Remarks" }
];

// Live totals for a generated order (same formulas as the old SST1 order sheet):
//   rate = cost_price, volume = item_vol
const SUMMARY_FIELDS = [
    { key: "SuggestedOrderValue", label: "Suggested Order Value", type: "money" },
    { key: "ActualOrderValue", label: "Actual Order Value", type: "money" },
    { key: "TotalOrderValue", label: "Total Order Value", type: "money" },
    { key: "TotalOrderAsPerNorms", label: "Total Order As Per Norms (CBB)", type: "cbb" },
    { key: "TotalVolumeCBM", label: "Total Volume (CBM)", type: "cbm" },
    { key: "TotalActualOrderCBB", label: "Total Actual Order (CBB)", type: "cbb" }
];

const ITEM_COLUMNS = [
    
    { key: "Item_Sub_Cat", label: "Item Category" },
    { key: "erp_code", label: "Item Code" },
    { key: "item_desc", label: "Item Description" },
     { key: "item_cat", label: "Category" },
    { key: "so_conv_factor", label: "Packing", num: true },
    { key: "so_mrp", label: "MRP", num: true },
    { key: "cost_price", label: "Baisc Rate", num: true, decimals: 2 },
    { key: "item_vol", label: "Volume (In Cb Mtr.)", num: true, decimals: 2 },
    { key: "lm_sale", label: "LM Primary Sale", num: true },
    { key: "cm_sale", label: "CM Primary Sale Till Date", num: true },
    { key: "norms_sales", label: "Norms Quantity on L3M Avg. Sale", num: true },
    { key: "st_daunit", label: "Closing Stock as on", num: true },
    { key: "Requirement", label: "Suggested Order (Stock Coverage)", num: true },
    { key: "order_qty", label: "Order Qty", num: true },
    { key: "bm_plan", label: "CM Sales Plan", num: true },
    { key: "balance_cm", label: "Balance To Match CM Sales Plan", num: true },
    { key: "balance_lm", label: "Balance LM", num: true },
    { key: "norm_days", label: "Norm Days", num: true }
];

// Extra columns shown only for a generated (editable) order, right after Order Qty.
// Every row gets the Adjust checkbox; Remarks opens when it is ticked.
const ORDER_VALUE_COLUMN = { key: "_order_value", label: "Order Value", num: true, decimals: 2, orderValue: true };
const ADJUST_COLUMN = { key: "adjusted", label: "Adjust", bool: true, adjust: true };
const REMARKS_COLUMN = { key: "Remarks", label: "Remarks", remarks: true };

function columnsFor(editable) {
    if (!editable) return ITEM_COLUMNS;
    const cols = [];
    ITEM_COLUMNS.forEach(function (c) {
        cols.push(c);
        if (c.key === "order_qty") cols.push(ORDER_VALUE_COLUMN, ADJUST_COLUMN, REMARKS_COLUMN);
    });
    return cols;
}

function itemOrderQty(item) {
    return parseInt(pick(item, "order_qty"), 10) || 0;
}

// Row value = cost_price x Order Qty
function itemOrderValue(item) {
    const qty = itemOrderQty(item);
    return qty > 0 ? (Number(pick(item, "cost_price")) || 0) * qty : 0;
}

function computeOrderTotals(items) {
    let totVolume = 0, totQty = 0, totValue = 0, totSuggestedValue = 0, totNorms = 0;

    items.forEach(function (item) {
        const qty = itemOrderQty(item);
        const rate = Number(pick(item, "cost_price")) || 0;
        const vol = Number(pick(item, "item_vol")) || 0;
        const req = Number(pick(item, "Requirement")) || 0;

        if (qty > 0) {
            totVolume += vol * qty;
            totQty += qty;
            totValue += rate * qty;
        }
        totSuggestedValue += req * rate;
        totNorms += req;
    });

    return {
        SuggestedOrderValue: totSuggestedValue,
        ActualOrderValue: totValue,
        TotalOrderValue: totValue,
        TotalOrderAsPerNorms: Math.trunc(totNorms),
        TotalVolumeCBM: totVolume,
        TotalActualOrderCBB: totQty
    };
}

// Saved (not submitted) order being edited: its header details + live totals
const SAVED_EDIT_FIELDS = [
    { key: "Submitted", label: "Status", type: "submitted" },
    { key: "OrderDate", label: "Order Date" },
    { key: "NormDays", label: "Norm Days" },
    { key: "VehicleType", label: "Vehicle Type" }
].concat(SUMMARY_FIELDS);

function renderOrderSummary() {
    const totals = computeOrderTotals(currentOrderItems);
    if (editOrder && editOrder.header) {
        renderOrderHeader(Object.assign({}, editOrder.header, totals), SAVED_EDIT_FIELDS);
    } else {
        renderOrderHeader(totals, SUMMARY_FIELDS);
    }
}

let currentOrderItems = [];
let currentOrderNo = null;
let currentEditable = false;

// Generate New Order
// GET RDSOrderEntry/get-rds-order-entry?RDS_ID=3556243&NormDays=21
// Returns: [ { erp_code, item_desc, ..., order_qty, Requirement, ... }, ... ]
const GENERATE_ORDER_API = "RDSOrderEntry/get-rds-order-entry";

let activeTab = "uploaded";

// Last generated (unsaved) order, kept so switching tabs does not lose typed quantities
let generatedOrder = null;   // { rdsId, normDays, items }

// Order currently open for editing: a generated draft or a saved, not-submitted order
let editOrder = null;        // { rdsId, normDays, items, isNew, orderNo, header }

$(document).ready(function () {
    $('#selOrderNo, #selSavedOrderNo').on('change', function () {
        loadOrderView($(this).val());
    });
    $('#btnDownloadCsv').on('click', downloadOrderCsv);
    $('#btnGenerateOrder').on('click', generateNewOrder);
    $('#btnSaveOrder').on('click', saveOrder);
    $('#btnSubmitOrder').on('click', submitOrder);
    $('#btnResendMail').on('click', resendOrderMail);

    // Re-Send is enabled only when an uploaded order is picked
    $('#selOrderNo').on('change', updateResendButton);
    $('#txtUpiNo').on('input', function () {
        if (String($(this).val()).trim()) $(this).removeClass('is-invalid');
    });

    $('#chkCreditNote').on('change', function () {
        const on = $(this).is(':checked');
        $('#txtCreditNoteAmt').toggle(on);
        if (!on) $('#txtCreditNoteAmt').val('');
    });

    // Amount boxes: digits and one decimal point only
    $('#txtRemittanceAmt, #txtCreditNoteAmt').on('input', function () {
        $('#txtRemittanceAmt').removeClass('is-invalid');
        let v = String($(this).val()).replace(/[^0-9.]/g, '');
        const dot = v.indexOf('.');
        if (dot !== -1) v = v.slice(0, dot + 1) + v.slice(dot + 1).replace(/\./g, '');
        if ($(this).val() !== v) $(this).val(v);
    });

    // Order Qty input (generated order only)
    $(document).on('input', '.order-qty-input', function () {
        const idx = parseInt($(this).data('index'), 10);
        const item = currentOrderItems[idx];
        if (!item) return;

        // Whole numbers only, never negative
        let val = String($(this).val()).replace(/[^0-9]/g, '');
        if ($(this).val() !== val) $(this).val(val);
        setField(item, "order_qty", val === '' ? 0 : parseInt(val, 10));
        updateRowValue($(this).closest('tr'), item);
        renderOrderSummary();
    });

    // Adjust checkbox (every row, as in the old page): shows Remarks.
    // On a negative-Requirement row it also unlocks / locks Order Qty.
    $(document).on('change', '.adjust-chk', function () {
        const idx = parseInt($(this).data('index'), 10);
        const item = currentOrderItems[idx];
        if (!item) return;

        const checked = $(this).is(':checked');
        const negative = isNegativeRequirement(item);
        const $row = $(this).closest('tr');
        const $qty = $row.find('.order-qty-input');
        const $remarks = $row.find('.remarks-input');

        setField(item, "adjusted", checked ? 1 : 0);
        updateAdjustCount();

        if (checked) {
            $remarks.show();
            if (negative) {
                $row.removeClass('rds-row-blocked');
                $qty.prop('disabled', false).removeAttr('title').trigger('focus');
            } else {
                $remarks.trigger('focus');
            }
        } else {
            $remarks.val('').removeClass('is-invalid').hide();
            setField(item, "Remarks", "");
            if (negative) {
                // Same as the old page: un-ticking puts the qty back to 0 and locks it
                $row.addClass('rds-row-blocked');
                $qty.val(0).prop('disabled', true).attr('title', BLOCKED_TITLE);
                setField(item, "order_qty", 0);
                updateRowValue($row, item);
                renderOrderSummary();
            }
        }
    });

    $(document).on('input', '.remarks-input', function () {
        const item = currentOrderItems[parseInt($(this).data('index'), 10)];
        if (item) setField(item, "Remarks", $(this).val());
        if (String($(this).val()).trim()) $(this).removeClass('is-invalid');
    });

    $('.rds-tab').on('click', function () {
        switchTab($(this).data('tab'));
        setCollapsed($('.rds-collapse-btn[data-target="#tabsBody"]'), false);  // open the tab if collapsed
    });

    $('.rds-collapse-btn').on('click', function () {
        setCollapsed($(this), !$(this).hasClass('collapsed'));
    });
});

// ---------- Collapse / expand cards ----------

function setCollapsed($btn, collapse) {
    const $body = $($btn.data('target'));
    if ($btn.hasClass('collapsed') === collapse) return;

    $btn.toggleClass('collapsed', collapse)
        .attr('aria-expanded', collapse ? 'false' : 'true')
        .attr('title', collapse ? 'Expand' : 'Collapse');
    if (collapse) $body.stop(true, true).slideUp(200);
    else $body.stop(true, true).slideDown(200);
}

// ---------- Tabs ----------

function activeOrderSelect() {
    return activeTab === "new" ? '#selSavedOrderNo' : '#selOrderNo';
}

function switchTab(tab) {
    if (tab === activeTab) return;
    activeTab = tab;

    $('.rds-tab').each(function () {
        const on = $(this).data('tab') === tab;
        $(this).toggleClass('active', on).attr('aria-selected', on ? 'true' : 'false');
    });
    $('.rds-tab-pane').each(function () {
        $(this).toggleClass('active', $(this).data('pane') === tab);
    });

    // New Order tab with no saved order picked: bring back the generated order, if any
    const pickedOrder = $(activeOrderSelect()).val();
    if (tab === "new" && !pickedOrder && generatedOrder && generatedOrder.rdsId === selection.rds) {
        showGeneratedOrder();
        return;
    }

    // Show the order picked in this tab (or nothing)
    loadOrderView(pickedOrder);
}

// ---------- Generate New Order ----------

function generateNewOrder() {
    const rdsId = selection.rds;
    const normDays = $('input[name="NormDays"]:checked').val();

    if (!rdsId) {
        Swal.fire({ icon: "warning", title: "Please select RDS" });
        return;
    }
    if (!normDays) {
        Swal.fire({ icon: "warning", title: "Please select Norm Days" });
        return;
    }

    // A new order is not a saved one, so clear the saved-order pick
    $('#selSavedOrderNo').val(null).trigger('change.select2');
    clearOrderView();
    generatedOrder = null;

    const url = GENERATE_ORDER_API
        + "?RDS_ID=" + encodeURIComponent(rdsId)
        + "&NormDays=" + encodeURIComponent(normDays);

    const $btn = $('#btnGenerateOrder').prop('disabled', true);
    secureApiCall(url, "GET")
        .then(function (response) {
            let items = [];
            if (Array.isArray(response)) items = response;
            else if (response) items = pick(response, "items") || response.data || response.result || response.lastCallData || [];
            if (!Array.isArray(items)) items = [];

            // Items with a negative Requirement cannot be ordered unless adjusted
            items.forEach(function (item) {
                if (isOrderBlocked(item)) setField(item, "order_qty", 0);
            });

            generatedOrder = { rdsId: rdsId, normDays: normDays, items: items };
            resetSaveForm();
            showGeneratedOrder();
        })
        .catch(function (error) {
            console.error("Generate order API error:", error);
        })
        .then(function () { $btn.prop('disabled', false); });
}

function showGeneratedOrder() {
    currentOrderNo = "NEW_" + generatedOrder.rdsId + "_" + generatedOrder.normDays;
    currentOrderItems = generatedOrder.items;
    editOrder = {
        rdsId: generatedOrder.rdsId, normDays: generatedOrder.normDays, items: generatedOrder.items,
        isNew: true, orderNo: "", header: null
    };
    renderOrderItems(currentOrderItems, true);

    // Not saved yet: the header card shows live totals instead
    $('#orderHeaderTitle').text('Order Summary');
    renderOrderSummary();
    $('#orderHeaderCard').show();
    $('#orderSaveCard').show();
    $('#orderViewSection').show();
}

// ---------- Save order ----------
// POST RDSOrderEntry/save-rds-order
const SAVE_ORDER_API = "RDSOrderEntry/save-rds-order";

function resetSaveForm() {
    $('#txtRemittanceAmt, #txtUpiNo, #txtUpiDate, #txtCreditNoteAmt, #txtHeaderRemarks').val('');
    $('#chkCreditNote').prop('checked', false);
    $('#txtCreditNoteAmt').hide();
}

// yyyy-MM-dd for <input type="date">
function toInputDate(val) {
    if (!val) return "";
    const d = new Date(val);
    if (isNaN(d)) return "";
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, '0') + "-" + String(d.getDate()).padStart(2, '0');
}

// Prefill the remittance form from a saved order's header
// Credit note amount from the header: get-rds-order-view sends CreditNote_Amt
// (other spellings such as CreditNoteAmt / creditNoteAmount are accepted too)
function headerCreditNote(header) {
    if (!header) return 0;
    const direct = pick(header, "CreditNote_Amt");
    if (direct !== undefined && direct !== null && direct !== "") {
        const n = Number(String(direct).replace(/,/g, ""));
        return isNaN(n) ? 0 : n;
    }
    for (const k in header) {
        const norm = k.toLowerCase().replace(/[^a-z]/g, "");
        if (norm.indexOf("creditnote") === 0) {
            const n = Number(String(header[k] ?? "").replace(/,/g, ""));
            if (!isNaN(n)) return n;
        }
    }
    return 0;
}

function fillSaveForm(header) {
    resetSaveForm();
    const remit = pick(header, "RemittanceAmt");
    const credit = headerCreditNote(header);

    $('#txtRemittanceAmt').val(remit === null || remit === undefined ? "" : remit);
    $('#txtUpiNo').val(pick(header, "UpiNo") || "");
    $('#txtUpiDate').val(toInputDate(pick(header, "UpiDate")));
    $('#txtHeaderRemarks').val(pick(header, "Remarks") || "");
    if (credit > 0) {
        $('#chkCreditNote').prop('checked', true);
        $('#txtCreditNoteAmt').val(credit).show();
    }
}

// Saved order that is not submitted yet: same editable view as a generated order
function showSavedOrderForEdit(orderNo, header, items) {
    items.forEach(function (item) {
        if (isOrderBlocked(item)) setField(item, "order_qty", 0);
    });

    currentOrderNo = orderNo;
    currentOrderItems = items;
    editOrder = {
        rdsId: selection.rds,
        normDays: pick(header, "NormDays") ?? (items.length ? pick(items[0], "norm_days") : "") ?? "",
        items: items, isNew: false, orderNo: orderNo, header: header
    };

    renderOrderItems(items, true);
    $('#orderHeaderTitle').text('Order Summary - ' + orderNo);
    renderOrderSummary();
    fillSaveForm(header);
    $('#orderHeaderCard').show();
    $('#orderSaveCard').show();
    $('#orderViewSection').show();
}

const UTR_MANDATORY_STATES = ["WB METRO", "WB NORTH", "WB SOUTH", "BIHAR", "ODISHA", "JHARKHAND"];

function isUtrMandatoryState() {
    const norm = function (s) { return String(s || "").trim().toUpperCase(); };
    return UTR_MANDATORY_STATES.indexOf(norm(selectedText('#selState'))) !== -1
        || UTR_MANDATORY_STATES.indexOf(norm($('#selState').val())) !== -1;
}

// Show the red * on UTR No only when it is mandatory
function updateUtrRequiredMark() {
    $('#utrRequiredMark').toggle(isUtrMandatoryState());
    $('#txtUpiNo').removeClass('is-invalid');
}

function selectedText(sel) {
    return $(sel).val() ? $(sel).find('option:selected').text() : "";
}

function numOr0(v) {
    const n = Number(v);
    return isNaN(n) ? 0 : n;
}

// One item in the shape the save API expects (same mapping as the old SST1 page)
function toSaveItem(item) {
    return {
        itemSubCat: String(pick(item, "Item_Sub_Cat") ?? ""),   // Item Category column
        itemCode: String(pick(item, "erp_code") ?? ""),
        itemDesc: String(pick(item, "item_desc") ?? ""),
        pack: String(pick(item, "so_conv_factor") ?? ""),
        mrp: numOr0(pick(item, "so_mrp")),
        rate: numOr0(pick(item, "cost_price")),
        volume: numOr0(pick(item, "item_vol")),
        lmSale: numOr0(pick(item, "lm_sale")),
        cmSale: numOr0(pick(item, "cm_sale")),
        norms: numOr0(pick(item, "norms_sales")),
        closingStock: numOr0(pick(item, "st_daunit")),
        requirement: numOr0(pick(item, "Requirement")),
        actOrder: isOrderBlocked(item) ? 0 : itemOrderQty(item),
        remarks: String(pick(item, "Remarks") ?? ""),
        bmPlan: numOr0(pick(item, "bm_plan")),
        balanceCm: numOr0(pick(item, "balance_cm")),
        balanceLm: numOr0(pick(item, "balance_lm")),
        adjusted: isAdjusted(item)
    };
}

const SUBMIT_ORDER_API = "RDSOrderEntry/submit-rds-order";

// ---------- Re-Send order mail (Uploaded Orders tab) ----------
// POST RDSOrderEntry/resend-rds-order-mail  { rdsId, rdsOrderNo }
const RESEND_MAIL_API = "RDSOrderEntry/resend-rds-order-mail";

function updateResendButton() {
    const has = !!$('#selOrderNo').val() && !!selection.rds;
    $('#btnResendMail').prop('disabled', !has)
        .attr('title', has ? 'Re-send the order mail' : 'Select an Order No first');
}

function resendOrderMail() {
    const rdsOrderNo = $('#selOrderNo').val();
    const rdsId = selection.rds;
    if (!rdsId || !rdsOrderNo) {
        Swal.fire({ icon: "warning", title: "Please select RDS and Order No" });
        return;
    }

    Swal.fire({
        icon: "question",
        title: "Re-send order mail?",
        html: "Order No: <b>" + esc(rdsOrderNo) + "</b>",
        showCancelButton: true,
        confirmButtonText: "Yes, re-send",
        cancelButtonText: "Cancel"
    }).then(function (res) {
        if (!res.isConfirmed) return;

        const $btn = $('#btnResendMail').prop('disabled', true);
        secureApiCall(RESEND_MAIL_API, "POST", JSON.stringify({ rdsId: String(rdsId), rdsOrderNo: rdsOrderNo }))
            .then(function (response) {
                const message = (response && (pick(response, "message") || pick(response, "msg"))) || "Order mail sent successfully.";
                Swal.fire({ icon: "success", title: "Mail sent", text: message });
            })
            .catch(function (error) {
                console.error("Resend mail API error:", error);
                Swal.fire({ icon: "error", title: "Mail not sent", text: "Please try again." });
            })
            .then(updateResendButton);
    });
}

function saveOrder() { processOrder(false); }
function submitOrder() { processOrder(true); }

function formatInr(n) {
    return "&#8377; " + Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Save and Submit share the same checks and request body.
// Submit additionally checks: UTR No (some states), order value <= remittance, minimum 5 Adjust ticks.
function processOrder(isSubmit) {
    if (!editOrder || !currentEditable) return;
    const order = editOrder;

    if (order.rdsId !== selection.rds) {
        Swal.fire({ icon: "warning", title: "RDS changed", text: "Please open the order again for the selected RDS." });
        return;
    }

    if (!order.isNew && !order.orderNo) {
        Swal.fire({ icon: "warning", title: "Order No not found", text: "Please pick this order from Saved Orders and try again." });
        return;
    }

    // Adjust ticked -> Remarks is mandatory for that item
    const missing = [];
    order.items.forEach(function (item, i) {
        if (isAdjusted(item) && !String(pick(item, "Remarks") ?? "").trim()) {
            missing.push(i);
        }
    });
    $('#orderItemsBody .remarks-input').removeClass('is-invalid');
    if (missing.length) {
        missing.forEach(function (i) {
            $('#orderItemsBody .remarks-input[data-index="' + i + '"]').addClass('is-invalid');
        });
        const first = order.items[missing[0]];
        Swal.fire({
            icon: "warning",
            title: "Remarks required",
            html: "Please enter Remarks for every adjusted item (" + missing.length + " missing).<br/>First: <b>"
                + esc(pick(first, "erp_code") || "") + " - " + esc(pick(first, "item_desc") || "") + "</b>"
        }).then(function () {
            const $first = $('#orderItemsBody .remarks-input[data-index="' + missing[0] + '"]');
            $first[0] && $first[0].scrollIntoView({ block: "center", inline: "center" });
            $first.trigger('focus');
        });
        return;
    }

    const totals = computeOrderTotals(order.items);
    if (totals.TotalActualOrderCBB <= 0) {
        Swal.fire({ icon: "warning", title: "Please enter Order Qty for at least one item" });
        return;
    }

    const creditNote = $('#chkCreditNote').is(':checked');
    const creditNoteVal = $('#txtCreditNoteAmt').val().trim();
    if (creditNote && creditNoteVal === "") {
        Swal.fire({ icon: "warning", title: "Please enter Credit Note Amount" });
        $('#txtCreditNoteAmt').trigger('focus');
        return;
    }

    if (isSubmit) {
        // UTR No is mandatory for these states, unless the credit note covers the whole order (old SST1 rule)
        const creditCovers = creditNote && Math.round(numOr0(creditNoteVal)) >= Math.round(totals.TotalOrderValue);
        if (isUtrMandatoryState() && !creditCovers && !$('#txtUpiNo').val().trim()) {
            $('#txtUpiNo').addClass('is-invalid');
            Swal.fire({ icon: "warning", title: "Please enter UTR No", text: "UTR No is mandatory for " + selectedText('#selState') + "." })
                .then(function () { $('#txtUpiNo').trigger('focus'); });
            return;
        }

        // Order value must be <= remittance amount + credit note (old SST1 rule)
        const remittance = numOr0($('#txtRemittanceAmt').val());
        const creditAmt = creditNote ? numOr0(creditNoteVal) : 0;
        if (totals.TotalOrderValue > remittance + creditAmt) {
            $('#txtRemittanceAmt').addClass('is-invalid');
            Swal.fire({
                icon: "warning",
                title: "Order value exceeds remittance",
                html: "Order value must be less than or equal to remittance amount."
                    + "<br/><br/>Order Value: <b>" + formatInr(totals.TotalOrderValue) + "</b>"
                    + "<br/>Remittance Amount: <b>" + formatInr(remittance) + "</b>"
                    + (creditAmt ? "<br/>Credit Note: <b>" + formatInr(creditAmt) + "</b>" : "")
            }).then(function () { $('#txtRemittanceAmt').trigger('focus'); });
            return;
        }

        // At least 5 items must be ticked for adjustment (old SST1 rule)
        const adjustedCount = order.items.filter(isAdjusted).length;
        if (adjustedCount < MIN_ADJUST_TICKS) {
            Swal.fire({
                icon: "warning",
                title: "Adjustment ticks required",
                html: "A minimum of " + MIN_ADJUST_TICKS + " ticks is required for item adjustment at the time of billing at the depot."
                    + "<br/><br/>Ticked now: <b>" + adjustedCount + "</b>"
            });
            return;
        }
    }

    const upiDate = $('#txtUpiDate').val();   // yyyy-MM-dd
    const payload = {
        rdsId: String(selection.rds),
        rdsName: selection.rdsName || "",
        bmId: String(selection.bm || ""),
        bmName: selectedText('#selBM'),
        asmName: selectedText('#selASM'),
        soName: selectedText('#selSO'),
        normDays: String(order.normDays ?? ""),
        isNewOrder: order.isNew,
        rdsOrderNo: order.isNew ? "" : order.orderNo,
        remittanceAmt: numOr0($('#txtRemittanceAmt').val()),
        upiNo: $('#txtUpiNo').val().trim(),
        upiDate: upiDate ? upiDate + "T00:00:00" : null,
        creditNoteAmt: creditNote ? numOr0(creditNoteVal) : 0,
        headerRemarks: $('#txtHeaderRemarks').val().trim(),
        items: order.items.map(toSaveItem)
    };

    Swal.fire({
        icon: isSubmit ? "warning" : "question",
        title: isSubmit ? "Submit this order?" : "Save this order?",
        html: "Order value: <b>" + formatInr(totals.TotalOrderValue) + "</b>"
            + "<br/>Please verify the UTR number and the remittance amount."
            + (isSubmit ? "<br/><br/><b>After submitting, the order can no longer be changed.</b>" : ""),
        showCancelButton: true,
        confirmButtonText: isSubmit ? "Yes, submit" : "Yes, save",
        cancelButtonText: "Cancel"
    }).then(function (res) {
        if (!res.isConfirmed) return;

        const $btns = $('#btnSaveOrder, #btnSubmitOrder').prop('disabled', true);
        // Saved order numbers before this call, to spot the new one if the API does not return it
        const $saved = $('#selSavedOrderNo');
        const before = $saved.find('option').map(function () { return this.value; }).get();

        secureApiCall(isSubmit ? SUBMIT_ORDER_API : SAVE_ORDER_API, "POST", JSON.stringify(payload))
            .then(function (response) {
                const data = (response && (response.data || response.result)) || response || {};
                const returnedNo = (typeof data === "string") ? data
                    : (pick(data, "rdsOrderNo") || pick(data, "RDS_ORDER_NO") || pick(data, "orderNo") || "");
                const message = (response && (pick(response, "message") || pick(response, "msg")))
                    || (isSubmit ? "Order submitted successfully." : "Order saved successfully.");

                // From now on this order exists: the next Save must update it, not create another one
                if (order.isNew) generatedOrder = null;
                order.isNew = false;
                if (returnedNo) order.orderNo = String(returnedNo);
                markOrderSaved(order);

                fillOrderNoSelect('#selSavedOrderNo', false).then(function () {
                    const values = $saved.find('option').map(function () { return this.value; }).get();
                    if (!order.orderNo) {
                        const added = values.filter(function (v) { return v && before.indexOf(v) === -1; });
                        if (added.length === 1) {
                            order.orderNo = added[0];
                            markOrderSaved(order);
                        }
                    }
                    const inList = order.orderNo && values.indexOf(order.orderNo) !== -1;

                    if (isSubmit) {
                        // Submitted: reload it from the server, it now opens read-only
                        if (inList) $saved.val(order.orderNo).trigger('change');
                        else if (editOrder === order) clearOrderView();
                    } else if (inList) {
                        $saved.val(order.orderNo).trigger('change.select2');   // no 'change': keep typed values on screen
                    }

                    Swal.fire({
                        icon: "success",
                        title: isSubmit ? "Submitted" : "Saved",
                        html: esc(message) + (order.orderNo ? "<br/>Order No: <b>" + esc(order.orderNo) + "</b>" : "")
                    });
                });
            })
            .catch(function (error) {
                console.error((isSubmit ? "Submit" : "Save") + " order API error:", error);
                Swal.fire({ icon: "error", title: isSubmit ? "Order not submitted" : "Order not saved", text: "Please try again." });
            })
            .then(function () { $btns.prop('disabled', false); });
    });
}

// After a save the order stays on screen, now as a saved order
function markOrderSaved(order) {
    if (editOrder !== order) return;   // user already moved to another order
    if (order.orderNo) {
        currentOrderNo = order.orderNo;
        $('#orderHeaderTitle').text('Order Summary - ' + order.orderNo);
    }
}

function updateRowValue($row, item) {
    $row.find('.order-value-cell').text(formatNumber(itemOrderValue(item), 2));
}

const BLOCKED_TITLE = "Requirement is negative - tick Adjust to enter order";

function isNegativeRequirement(item) {
    return Number(pick(item, "Requirement")) < 0;
}

function isAdjusted(item) {
    const v = pick(item, "adjusted");
    return v === true || Number(v) === 1;
}

// Negative Requirement and not adjusted: Order Qty is locked at 0
function isOrderBlocked(item) {
    return isNegativeRequirement(item) && !isAdjusted(item);
}

// Case-insensitive property write: updates the key the API used, or adds it
function setField(obj, key, value) {
    const lower = key.toLowerCase();
    for (const k in obj) {
        if (k.toLowerCase() === lower) { obj[k] = value; return; }
    }
    obj[key] = value;
}

// Case-insensitive property read (API may send PascalCase or camelCase)
function pick(obj, key) {
    if (!obj) return undefined;
    if (key in obj) return obj[key];
    const lower = key.toLowerCase();
    for (const k in obj) {
        if (k.toLowerCase() === lower) return obj[k];
    }
    return undefined;
}

function clearOrderView() {
    currentOrderItems = [];
    currentOrderNo = null;
    currentEditable = false;
    editOrder = null;
    $('#orderHeaderGrid').empty();
    $('#orderItemsHead').empty();
    $('#orderItemsBody').empty();
    $('#orderItemsCount').text('');
    $('#orderSaveCard').hide();
    $('#orderViewSection').hide();
}

function loadOrderView(orderNo) {
    const rdsId = selection.rds;
    const sel = activeOrderSelect();

    clearOrderView();
    if (!orderNo || !rdsId) return;

    const url = ORDER_VIEW_API
        + "?orderNo=" + encodeURIComponent(orderNo)
        + "&rdsID=" + encodeURIComponent(rdsId);

    secureApiCall(url, "GET")
        .then(function (response) {
            // Ignore a late response if the user switched tab or picked another order
            if ($(activeOrderSelect()).val() !== orderNo || activeOrderSelect() !== sel) return;

            const data = (response && (pick(response, "items") || pick(response, "header"))) ? response
                : (response && (response.data || response.result)) || {};

            const header = pick(data, "header") || {};
            const items = pick(data, "items") || [];

            // Saved order in the New Order tab that is not submitted yet: open it for editing
            if (sel === '#selSavedOrderNo' && Number(pick(header, "Submitted")) !== 1) {
                showSavedOrderForEdit(orderNo, header, items);
                return;
            }

            currentOrderNo = orderNo;
            currentOrderItems = items;
            $('#orderHeaderTitle').text('Order Header');
            renderOrderHeader(header);
            $('#orderHeaderCard').show();
            renderOrderItems(currentOrderItems);
            $('#orderViewSection').show();
        })
        .catch(function (error) {
            console.error("Order view API error:", error);
        });
}

function formatDate(val) {
    if (!val) return "";
    const d = new Date(val);
    if (isNaN(d)) return String(val);
    return String(d.getDate()).padStart(2, '0') + "/" + String(d.getMonth() + 1).padStart(2, '0') + "/" + d.getFullYear();
}

function formatNumber(val, decimals) {
    if (val === null || val === undefined || val === "") return "";
    const n = Number(val);
    if (isNaN(n)) return String(val);
    return decimals ? n.toFixed(decimals) : String(n);
}

function renderOrderHeader(header, fields) {
    const html = (fields || HEADER_FIELDS).map(function (f) {
        let raw = pick(header, f.key);
        if (raw === undefined && f.altKey) raw = pick(header, f.altKey);
        let value;

        if (f.type === "submitted") {
            value = Number(raw) === 1
                ? '<span class="badge bg-success badge-success">Submitted</span>'
                : '<span class="badge bg-warning badge-warning">Not Submitted</span>';
        } else if (f.type === "date") {
            value = esc(formatDate(raw)) || "-";
        } else if (f.type === "money") {
            value = (raw === null || raw === undefined || raw === "") ? "-"
                : "&#8377; " + Number(raw).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        } else if (f.type === "cbm") {
            value = (raw === null || raw === undefined || raw === "" || isNaN(Number(raw))) ? "-"
                : Number(raw).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 3 }) + " CBM";
        } else if (f.type === "cbb") {
            value = (raw === null || raw === undefined || raw === "" || isNaN(Number(raw))) ? "-"
                : Number(raw).toLocaleString("en-IN", { maximumFractionDigits: 2 }) + " CBB";
        } else {
            value = (raw === null || raw === undefined || String(raw).trim() === "") ? "-" : esc(raw);
        }

        return '<div class="rds-header-item">'
            + '<div class="rds-hd-label">' + esc(f.label) + '</div>'
            + '<div class="rds-hd-value">' + value + '</div>'
            + '</div>';
    }).join("");

    $('#orderHeaderGrid').html(html);
}

function itemCellText(item, col) {
    const raw = pick(item, col.key);
    if (col.orderValue) return formatNumber(itemOrderValue(item), 2);
    if (col.adjust) return isAdjusted(item) ? "Yes" : "No";
    if (col.bool) return raw ? "Yes" : "No";
    if (col.num) return formatNumber(raw, col.decimals);
    return raw === null || raw === undefined ? "" : String(raw);
}

const MIN_ADJUST_TICKS = 5;

function updateAdjustCount() {
    const n = currentOrderItems.filter(isAdjusted).length;
    $('#adjustCount')
        .text(currentEditable ? 'Adjust ticked: ' + n + ' / min ' + MIN_ADJUST_TICKS : '')
        .toggleClass('text-danger', n < MIN_ADJUST_TICKS)
        .toggleClass('text-success', n >= MIN_ADJUST_TICKS);
}

// editable = true for an order being entered:
//   Order Qty becomes an input box and every row gets an Adjust checkbox that
//   shows a Remarks box. On negative-Requirement rows Order Qty stays locked at 0
//   until Adjust is ticked.
function renderOrderItems(items, editable) {
    currentEditable = !!editable;
    const cols = columnsFor(currentEditable);

    const head = '<th>#</th>' + cols.map(function (c) {
        const cls = c.num ? ' class="num"' : (c.adjust ? ' class="text-center"' : '');
        return '<th' + cls + '>' + esc(c.label) + '</th>';
    }).join("");
    $('#orderItemsHead').html(head);

    $('#orderItemsCount').text('(' + items.length + ')');

    if (items.length === 0) {
        $('#orderItemsBody').html('<tr><td colspan="' + (cols.length + 1) + '" class="text-center text-muted">No items found</td></tr>');
        $('#btnDownloadCsv').prop('disabled', true);
        return;
    }
    $('#btnDownloadCsv').prop('disabled', false);

    const rows = items.map(function (item, i) {
        const blocked = editable && isOrderBlocked(item);

        const cells = cols.map(function (c) {
            if (editable && c.key === "order_qty") {
                const qty = Number(pick(item, "order_qty")) || 0;
                return '<td class="num">'
                    + '<input type="text" inputmode="numeric" class="form-control form-control-sm order-qty-input"'
                    + ' data-index="' + i + '" value="' + (blocked ? 0 : qty) + '"'
                    + (blocked ? ' disabled title="' + BLOCKED_TITLE + '"' : '')
                    + ' /></td>';
            }

            if (c.orderValue) {
                return '<td class="num order-value-cell">' + esc(itemCellText(item, c)) + '</td>';
            }

            if (c.adjust) {
                return '<td class="text-center">'
                    + '<input type="checkbox" class="adjust-chk" data-index="' + i + '"'
                    + (isAdjusted(item) ? ' checked' : '')
                    + ' title="Item adjustment at the time of billing at the depot" /></td>';
            }

            if (c.remarks) {
                const remarks = pick(item, "Remarks") || "";
                return '<td>'
                    + '<input type="text" class="form-control form-control-sm remarks-input" data-index="' + i + '"'
                    + ' value="' + esc(remarks) + '" placeholder="Remarks (required)" maxlength="200"'
                    + (isAdjusted(item) ? '' : ' style="display:none;"')
                    + ' /></td>';
            }

            const text = itemCellText(item, c);
            const cls = [];
            if (c.num) cls.push("num");
            if (c.num && Number(pick(item, c.key)) < 0) cls.push("neg");
            return '<td' + (cls.length ? ' class="' + cls.join(" ") + '"' : '') + '>' + esc(text) + '</td>';
        }).join("");
        return '<tr' + (blocked ? ' class="rds-row-blocked"' : '') + '><td class="num">' + (i + 1) + '</td>' + cells + '</tr>';
    }).join("");

    $('#orderItemsBody').html(rows);
    updateAdjustCount();

    // The table is shown right after rendering, so measure on the next tick
    setTimeout(applyStickyColumns, 0);
}

// ---------- Frozen columns: #, Item Category, Item Code, Item Description ----------
const STICKY_COL_COUNT = 4;   // '#' + first 3 item columns

function applyStickyColumns() {
    const $table = $('#orderItemsTable');
    const $rows = $table.find('tr');
    $rows.children().removeClass('sticky-col sticky-last').css('left', '');
    if (!$table.is(':visible')) return;

    // Full description on hover (the cell is cut with "...")
    $('#orderItemsBody tr').each(function () {
        const $desc = $(this).children().eq(STICKY_COL_COUNT - 1);
        $desc.attr('title', $desc.text());
    });

    // Left offset of each frozen column = total width of the columns before it
    const $headCells = $('#orderItemsHead').children();
    let left = 0;
    for (let c = 0; c < STICKY_COL_COUNT && c < $headCells.length; c++) {
        const offset = left;
        $rows.each(function () {
            const $cell = $(this).children().eq(c);
            if ($cell.attr('colspan')) return;   // "No items found" row
            $cell.addClass('sticky-col').css('left', offset + 'px');
            if (c === STICKY_COL_COUNT - 1) $cell.addClass('sticky-last');
        });
        left += $headCells.eq(c).outerWidth();
    }
}

$(window).on('resize', function () {
    clearTimeout(window._rdsStickyTimer);
    window._rdsStickyTimer = setTimeout(applyStickyColumns, 150);
});

// ---------- CSV download ----------

function csvCell(value) {
    const s = value === null || value === undefined ? "" : String(value);
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function downloadOrderCsv() {
    if (!currentOrderItems.length) return;

    const cols = columnsFor(currentEditable);
    const lines = [];
    lines.push(["Sl No"].concat(cols.map(function (c) { return c.label; })).map(csvCell).join(","));
    currentOrderItems.forEach(function (item, i) {
        lines.push([i + 1].concat(cols.map(function (c) { return itemCellText(item, c); })).map(csvCell).join(","));
    });

    // BOM so Excel opens the file as UTF-8
    const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const fileName = "RDS_Order_" + String(currentOrderNo || "").replace(/[^A-Za-z0-9-]+/g, "_") + ".csv";

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
}

function esc(str) {
    return String(str == null ? "" : str)
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function fetchHierarchy(action, parentId, stateName) {
    const payload = { action: action, USP_USER_IDN: USP_USER_IDN, USP_USER_GROUP_CODE: USP_GROUP_CODE };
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
function loadHierarchySelect(sel, action, parentId, stateName) {
    const $sel = $(sel).empty().append('<option value="">Loading…</option>').prop("disabled", true);
    $sel.trigger("change.select2");

    fetchHierarchy(action, parentId, stateName)
        .then(function (list) {
            $sel.empty().append('<option value=""></option>');
            list.forEach(function (item) {
                $sel.append('<option value="' + esc(item.Id) + '">' + esc(item.Name) + '</option>');
            });

            if (list.length === 1) {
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

function resetSelect(sel) {
    $(sel).empty().append('<option value=""></option>').prop("disabled", true).val(null).trigger("change");
}

function bindHierarchyCascade() {
    $('#selBM').on('change', function () {
        const bmId = $(this).val();
        selection.bm = bmId || null;
        resetSelect('#selState');
        resetSelect('#selASM');
        resetSelect('#selSO');
        resetSelect('#selRDS');
        if (!bmId) return;
        loadHierarchySelect('#selState', 'STATE', parseInt(bmId, 10), null);
    });

    $('#selState').on('change', function () {
        const stateVal = $(this).val();
        selection.state = stateVal || null;
        updateUtrRequiredMark();
        resetSelect('#selASM');
        resetSelect('#selSO');
        resetSelect('#selRDS');
        if (!stateVal || !selection.bm) return;
        loadHierarchySelect('#selASM', 'ASM', parseInt(selection.bm, 10), stateVal);
    });

    $('#selASM').on('change', function () {
        const asmId = $(this).val();
        selection.asm = asmId || null;
        resetSelect('#selSO');
        resetSelect('#selRDS');
        if (!asmId) return;
        loadHierarchySelect('#selSO', 'SO', parseInt(asmId, 10), null);
    });

    $('#selSO').on('change', function () {
        const soId = $(this).val();
        selection.so = soId || null;
        resetSelect('#selRDS');
        if (!soId) return;
        loadHierarchySelect('#selRDS', 'RDS', parseInt(soId, 10), null);
    });

    $('#selRDS').on('change', function () {
        const rdsId = $(this).val();
        selection.rds = rdsId || null;
        selection.rdsName = rdsId ? $(this).find('option:selected').text() : null;
        loadOrderNoList();
    });
}
