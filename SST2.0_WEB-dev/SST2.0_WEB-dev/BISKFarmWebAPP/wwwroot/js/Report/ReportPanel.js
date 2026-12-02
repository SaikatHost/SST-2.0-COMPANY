// --- API Endpoints as Constants (Still useful for dropdown data) ---
const API_DROPDOWN_DATA_ENDPOINT = 'ReportGeneration/getAllReportFilterDropdownData';
const API_REPORT_DATA_ENDPOINT =  'ReportGeneration/getAllReportGenerationData';

// localStorage keeps IS_CRA as a string ("true"/"false"/"null"); the API's IS_CRA is bool?,
// and sending a string makes model binding fail with 400.
function getIsCra() {
    const v = String(localStorage.getItem("IS_CRA") || "").trim().toLowerCase();
    if (v === "true" || v === "1") return true;
    if (v === "false" || v === "0") return false;
    return null;
}

// Placeholder for DataTables instance
let reportDataTable = null; // Initialize as null
// Show the long-wait loader after 10 seconds
let LongwaitTimeOutInMiliSecond = 10000;
// Object to store the previously selected values for each dropdown
let previousSelections = {};

$(function () {
    RangeDatepicker();
populateExportColumns();

    $("#btnExport").prop("disabled", true);
    $('#outlet-period').change(function () {
        toggleCustomDates();
    });
    $('#sku_period').change(function () {
        toggleSkuPeriodCustomDates();
    });
    function toggleCustomDates() {
        var period = $('#outlet-period').val();
        if (period === '9') {
            $('.custom-dates-selection').show();
        } else {
            $('.custom-dates-selection').hide();
            $('#outlet-from-date').val('');
            $('#outlet-to-date').val('');
        }
    }
    function toggleSkuPeriodCustomDates() {
        var period = $('#sku_period').val();
        if (12 >= period) {
            $('.sku-year').show();
        } else {
            $('.sku-year').hide();
        }
        if (period === '109') {
            $('.sku-period-dates-selection').show();
        } else {
            $('.sku-period-dates-selection').hide();
            $('#sku-from-date').val('');
            $('#sku-to-date').val('');
        }
    }
    // Initialize all multiple select dropdowns with their respective onClose handlers for cascading
    //initializeMultipleSelect('rsm', triggerRegionsCascade);
    initializeMultipleSelect('regions', triggerStatesCascade);
    //initializeMultipleSelect('states', triggerBMCascade);
    initializeMultipleSelect('states', triggerASMCascade);
    //initializeMultipleSelect('business-manager', triggerASMCascade);
    initializeMultipleSelect('asm', triggerSOCascade);
    initializeMultipleSelect('sales-officer', triggerRDSCascade);
    initializeMultipleSelect('rds', null);
    initializeMultipleSelect('channel_type', null);
    initializeMultipleSelect('sale_type', null);
    initializeMultipleSelect('item_brand', null);
    //initializeMultipleSelect('brand_type', null);

    // Initial population of the top-level dropdown: RSM
    dropdownRSM();

    // No manual pagination button listeners needed here, DataTables handles it.

   
});

// Event listener for the "Apply Filters" button
$(document).on('click', '#clearAll', function () {
    // Clear all multiple select dropdowns
    $('.custom-multiple-select').each(function () {
        $(this).val([]); // Clear selections
        $(this).multipleSelect('refresh'); // Refresh UI (for multiple-select plugin)
    });
    previousSelections = {};
    //'business-manager',
    const dropdownOrder = ['regions', 'states',  'asm', 'sales-officer', 'rds'];
    for (let i = 0; i < dropdownOrder.length; i++) {
        const dropdownIdToClear = dropdownOrder[i];
        const $dropdownToClear = $('#' + dropdownIdToClear);
        $dropdownToClear.empty();
        $dropdownToClear.multipleSelect('refresh');
        $dropdownToClear.multipleSelect('enable');
        $dropdownToClear.multipleSelect('setSelects', []);
    }
    // Reload top-level dropdown so single-row (locked) dropdowns are auto-selected and locked again
    dropdownRSM();
    dropdownItemBrand($('#brand_type').val() || 'ALL');
    // Clear single select dropdowns
    $('#outlet-period').val('');
    $('#sourcedata').val('');

    // Clear date inputs
    $('#outlet-from-date').val('');
    $('#outlet-to-date').val('');

    // Clear the DataTable
    if (reportDataTable) { // Check if DataTable is initialized
        reportDataTable.clear().draw();
    }
    /* $('#noOfRecords').text('Report Data (0 records)');*/
    $("#btnExport").prop("disabled", true);
});


$(document).on('click', '#applyfilters', function (e) {
    let isValid = true;
    let errorMessages = [];
    let report_type = $("#ReportType").val();

    if (report_type == 'SFA') {
        let dataType = $("#data_type").val();
        allColumns = {};
        allColumns = excelColumns.find(p => p.report_type == reportType);
        allColumns = allColumns?.columns.find(p => p.data_type == dataType);
        allColumns = allColumns.child_columns;
        populateExportColumns();
    }
    

    function isMultiSelectEmpty(selector, label) {
        const selected = $(selector).val();
        if (!selected || selected.length === 0 || selected == '') {
            errorMessages.push(`${label} is required`);
            isValid = false;
        }
    }

    //isMultiSelectEmpty('#rsm', 'RSM');

    //isMultiSelectEmpty('#business-manager', 'Business Manager');
    if (reportType!='SKU') {
        isMultiSelectEmpty('#asm', 'ASM');
        isMultiSelectEmpty('#regions', 'Region');
        isMultiSelectEmpty('#states', 'State');
        isMultiSelectEmpty('#sales-officer', 'Sales Officer');
    }
 
    if (reportType != 'RDSO' && reportType != 'SKU') {
        isMultiSelectEmpty('#rds', 'RDS');
    }

     //isMultiSelectEmpty('#business-manager', 'Business Manager');
    if (reportType!='SKUM') {
        isMultiSelectEmpty('#asm', 'ASM');
        isMultiSelectEmpty('#regions', 'Region');
        isMultiSelectEmpty('#states', 'State');
        isMultiSelectEmpty('#sales-officer', 'Sales Officer');
    }
 
    if (reportType != 'RDSO' && reportType != 'SKUM') {
        isMultiSelectEmpty('#rds', 'RDS');
    }

    isMultiSelectEmpty('#ColumnSelectForExport', 'Select Column For Export');

    
    if (report_type == 'SFA') {

        

        const period = $('#outlet-period').val();
        if (!period) {
            errorMessages.push('Period is required');
            isValid = false;
        }

        if (period === '9') {
            const fromDate = $('#outlet-from-date').val();
            const toDate = $('#outlet-to-date').val();

            if (!fromDate) {
                errorMessages.push('From Date is required for custom period');
                isValid = false;
            }
            if (!toDate) {
                errorMessages.push('To Date is required for custom period');
                isValid = false;
            }
        }
    }
    
    if (report_type == 'UFSO') {
        isMultiSelectEmpty('#filter', 'Filter');
        const sourceData = $('#sourcedata').val();
        if (!sourceData) {
            errorMessages.push('Source Data is required');
            isValid = false;
        }
        
    }
    

    if (!isValid) {
        e.preventDefault();

        iziToast.error({
            title: 'Validation Error!',
            message: "Please fill all required fields:<br><br>" + errorMessages.join("<br>"),
        });

        return false;
    }
    fetchReportData();
});




/**
 * Populates a <select> element with options and refreshes the multipleSelect UI.
 * It also clears any existing selections in the dropdown.
 * @param {string} selectorId The ID of the <select> element (e.g., 'regions').
 * @param {Array<Object>} items An array of objects, each representing an option.
 * @param {string} valueKey The key in each item object for the option's value.
 * @param {string} textKey The key in each item object for the option's display text.
 */

function populateDropdown(selectorId, items, valueKey, textKey) {
    const $dropdown = $('#' + selectorId);
    $dropdown.empty(); // Clear existing options

    if (items && items.length > 0) {
        if (selectorId == "regions" || selectorId == "states") {
            items.forEach(item => {
                $dropdown.append($('<option>', {
                    value: item[textKey],
                    text: item[textKey]
                }));
            });
        }
        else {
            items.forEach(item => {
                $dropdown.append($('<option>', {
                    value: item[valueKey],
                    text: item[textKey]
                }));
            });
        }
    } else {
       /* $dropdown.append($('<option value="">No data available</option>'));*/
    }

    // Refresh multipleSelect UI and clear current selections for cascading behavior
    $dropdown.multipleSelect('refresh');
    $dropdown.multipleSelect('enable');
    $dropdown.multipleSelect('setSelects', []); // Clear selections when new options are loaded
    previousSelections[selectorId] = ''; // Clear previous selection for the current dropdown

    // Only one row returned: auto-select it and lock the dropdown so the user cannot change/uncheck it
    if (items && items.length === 1) {
        const singleValue = $dropdown.find('option:first').val();
        $dropdown.multipleSelect('setSelects', [singleValue]);
        $dropdown.multipleSelect('disable');
        previousSelections[selectorId] = singleValue;

        // onClose never fires on a disabled dropdown, so trigger the next cascade step here
        const nextCascadeFunction = cascadeTriggers[selectorId];
        if (typeof nextCascadeFunction === 'function') {
            nextCascadeFunction();
        }
    }
}

// Next cascade step for each dropdown (must match initializeMultipleSelect calls)
const cascadeTriggers = {
    'regions': () => triggerStatesCascade(),
    'states': () => triggerASMCascade(),
    'asm': () => triggerSOCascade(),
    'sales-officer': () => triggerRDSCascade()
};

/**
 * Initializes a multipleSelect dropdown with common options and a custom onClose handler.
 * @param {string} selectorId The ID of the <select> element to initialize.
 * @param {Function|null} nextCascadeFunction A function to call for the next step in the cascade.
 */
function initializeMultipleSelect(selectorId, nextCascadeFunction) {

    $('#' + selectorId).multipleSelect({
        placeholder: `<i class="fa fa-search"></i> Search options...`,
        filter: true,
        selectAll: true,
        onClose: function () {
            const currentValues = $('#' + selectorId).multipleSelect('getSelects').join(',');
            const prevValues = previousSelections[selectorId];

            // Only trigger cascade if the selection has changed
            if (currentValues !== prevValues) {
                previousSelections[selectorId] = currentValues; // Update stored selection

                // If the current dropdown's selection becomes empty, clear all downstream dropdowns
                if (currentValues === "") {
                    clearDownstreamDropdowns(selectorId);
                }

                // Call the next cascade function if defined and the current dropdown is not empty
                // Or if it just became empty, call it to propagate the clearing.
                if (nextCascadeFunction && typeof nextCascadeFunction === 'function') {
                    nextCascadeFunction();
                }
            } else {
                console.log(`Selection for #${selectorId} is unchanged. Skipping API call.`);
            }
        }
    });
}

/**
 * Clears all dropdowns that are dependent on the given source dropdown.
 * @param {string} sourceId The ID of the dropdown that just had its selection cleared.
 */
function clearDownstreamDropdowns(sourceId) {
    //'business-manager',
    const dropdownOrder = ['rsm', 'regions', 'states',  'asm', 'sales-officer', 'rds'];
    const startIndex = dropdownOrder.indexOf(sourceId);

    if (startIndex !== -1) {
        for (let i = startIndex + 1; i < dropdownOrder.length; i++) {
            const dropdownIdToClear = dropdownOrder[i];
            const $dropdownToClear = $('#' + dropdownIdToClear);
            $dropdownToClear.empty();
            $dropdownToClear.multipleSelect('refresh');
            $dropdownToClear.multipleSelect('enable');
            $dropdownToClear.multipleSelect('setSelects', []);
            previousSelections[dropdownIdToClear] = ''; // Clear stored selection
            console.log(`Cleared dropdown: #${dropdownIdToClear}`);
        }
    }
}

// --- Cascading Dropdown Logic ---

/**
 * Fetches data for a target dropdown based on a source dropdown's selection,
 * then populates/refreshes the target, and triggers the next cascade step.
 * @param {string} targetSelectId The ID of the <select> element to populate.
 * @param {string} sourceSelectId The ID of the <select> element whose selection drives the current fetch.
 * Use an empty string for the very first dropdown in the cascade.
 * @param {number} searchNumParam The searchNumParam1 value to send to the API.
 * @param {Function|null} nextCascadeFunction The function to call for the next step in the cascade, or null if this is the last step.
 */
function fetchAndPopulateCascadingDropdown(targetSelectId, sourceSelectId, searchNumParam, nextCascadeFunction) {
    let SearchTextParam1 = "";
    
    const sourceSelectedValues = $('#' + sourceSelectId).multipleSelect('getSelects');
    console.log(sourceSelectedValues);

    // If the source dropdown has no selection, clear the target and subsequent dropdowns
    // and stop the cascade down this path.
    if (sourceSelectedValues.length === 0 && sourceSelectId !== '') { // sourceSelectId empty for RSM init
        populateDropdown(targetSelectId, [], '', ''); // Clear the target dropdown
        clearDownstreamDropdowns(targetSelectId); // Clear any further downstream dropdowns
        return; // Stop here, don't make API call or trigger next cascade
    }

    if (sourceSelectId) { // If there's a source dropdown
        SearchTextParam1 = sourceSelectedValues.map(extractIdFromOption).join(',');
    }


    //console.log({ searchNumParam1: searchNumParam, SearchTextParam1: SearchTextParam1 });
   const USP_USER_IDN =localStorage.getItem("USP_USER_IDN")
   const USP_GROUP_CODE =localStorage.getItem("USP_GROUP_CODE")
   const IS_CRA = getIsCra()

    secureApiCall(API_DROPDOWN_DATA_ENDPOINT, "POST", JSON.stringify({ searchNumParam1: searchNumParam, SearchTextParam1: SearchTextParam1, USP_USER_IDN: USP_USER_IDN, USP_USER_GROUP_CODE: USP_GROUP_CODE, iS_CRA: IS_CRA }))
        .then(response => {
            if (response.isValid && response.lastCallData) {
                populateDropdown(targetSelectId, response.lastCallData, 'ddReturnValue', 'ddReturnText');
            } else {
                populateDropdown(targetSelectId, [], '', ''); // clear if no data
                showError(`No data for #${targetSelectId} dropdown.`);
            }
            hideLoader();
        })
        .catch(error => {
            showError(`API Error fetching data for #${targetSelectId} dropdown: ${error}`);
            populateDropdown(targetSelectId, [], '', ''); // clear on error
            hideLoader();
        });
}

// --- Specific Cascade Trigger Functions (called by onClose of upstream dropdowns) ---

// Initial trigger for the top-level dropdown: RSM (called once on page load)
function dropdownRSM() {
    const USP_USER_IDN =localStorage.getItem("USP_USER_IDN")
   const USP_GROUP_CODE =localStorage.getItem("USP_GROUP_CODE")
    const IS_CRA = getIsCra()

    secureApiCall(API_DROPDOWN_DATA_ENDPOINT, "POST", JSON.stringify({ searchNumParam1: 8, USP_USER_IDN: USP_USER_IDN, USP_USER_GROUP_CODE: USP_GROUP_CODE, iS_CRA: IS_CRA }))
        .then(response => {
            if (response.isValid && response.lastCallData) {
                //populateDropdown('rsm', response.lastCallData, 'ddReturnValue', 'ddReturnText');
                populateDropdown('regions', response.lastCallData, 'ddReturnValue', 'ddReturnText');
            } else {
                //$('#rsm').empty().append('<option value="">No data available</option>');
                $('#regions').empty().append('<option value="">No data available</option>');
            }
            hideLoader();
        })
        .catch(error => {
            alert("Failed to fetch RSM: " + error);
            hideLoader();
        });
}

// Triggered when RSM dropdown closes
function triggerRegionsCascade() {
    fetchAndPopulateCascadingDropdown('regions', 'rsm', 2, null);
}

// Triggered when Regions dropdown closes
function triggerStatesCascade() {
    fetchAndPopulateCascadingDropdown('states', 'regions', 3, null);
}

// Triggered when States dropdown closes
function triggerBMCascade() {
    fetchAndPopulateCascadingDropdown('business-manager', 'states', 4, null);
}

// Triggered when Business Manager dropdown closes
function triggerASMCascade() {
    //fetchAndPopulateCascadingDropdown('asm', 'business-manager', 5, null);
    fetchAndPopulateCascadingDropdown('asm', 'states', 9, null);
}

// Triggered when ASM dropdown closes
function triggerSOCascade() {
    fetchAndPopulateCascadingDropdown('sales-officer', 'asm', 6, null);
}

// Triggered when Sales Officer dropdown closes
function triggerRDSCascade() {
    let report_type = $("#ReportType").val();
    if (report_type !='RDSO')
    fetchAndPopulateCascadingDropdown('rds', 'sales-officer', 7, null);
}

$(document).ready(function () {
    $("#brand_type").on('change', function () {
        dropdownItemBrand($(this).val());
    })
    dropdownItemBrand('ALL');
})

function dropdownItemBrand(brand_type) {
   
    const USP_USER_IDN =localStorage.getItem("USP_USER_IDN")
    const USP_GROUP_CODE = localStorage.getItem("USP_GROUP_CODE")
    const IS_CRA = getIsCra()


    secureApiCall(API_DROPDOWN_DATA_ENDPOINT, "POST", JSON.stringify({ SearchTextParam1: "ITEM_BRAND", SearchTextParam2: brand_type, USP_USER_IDN: USP_USER_IDN, USP_USER_GROUP_CODE: USP_GROUP_CODE, iS_CRA: IS_CRA }))
        .then(response => {
            if (response.isValid && response.lastCallData) {
                //populateDropdown('rsm', response.lastCallData, 'ddReturnValue', 'ddReturnText');
                populateDropdown('item_brand', response.lastCallData, 'ddReturnText', 'ddReturnText');
            } else {
                //$('#rsm').empty().append('<option value="">No data available</option>');
                $('#item_brand').empty().append('<option value="">No data available</option>');
            }
            hideLoader();
        })
        .catch(error => {
            alert("Failed to fetch Item Brand: " + error);
            hideLoader();
        });
}
// Icon definitions (keep these as they are)
const greenCheckIcon = `
<svg enable-background="new 0 0 24 24" height="14" width="14" viewBox="0 0 24 24" xml:space="preserve">
  <path fill="#2DC214" clip-rule="evenodd" d="M21.652,3.211c-0.293-0.295-0.77-0.295-1.061,0L9.41,14.34c-0.293,0.297-0.771,0.297-1.062,0L3.449,9.351C3.304,9.203,3.114,9.13,2.923,9.129C2.73,9.128,2.534,9.201,2.387,9.351l-2.165,1.946C0.078,11.445,0,11.63,0,11.823c0,0.194,0.078,0.397,0.223,0.544l4.94,5.184c0.292,0.296,0.771,0.776,1.062,1.07l2.124,2.141c0.292,0.293,0.769,0.293,1.062,0l14.366-14.34c0.293-0.294,0.293-0.777,0-1.071L21.652,3.211z" fill-rule="evenodd"></path>
</svg>`;

const redCrossIcon = `
<svg enable-background="new 0 0 24 24" height="14" width="14" viewBox="0 0 24 24" xml:space="preserve">
  <path fill="#CE1515" d="M22.245,4.015c0.313,0.313,0.313,0.826,0,1.139l-6.276,6.27c-0.313,0.312-0.313,0.826,0,1.14l6.273,6.272c0.313,0.313,0.313,0.826,0,1.14l-2.285,2.277c-0.314,0.312-0.828,0.312-1.142,0l-6.271-6.271c-0.313-0.313-0.828-0.313-1.141,0l-6.276,6.267c-0.313,0.313-0.828,0.313-1.141,0l-2.282-2.28c-0.313-0.313-0.313-0.826,0-1.14l6.278-6.269c0.313-0.312,0.313-0.826,0-1.14L1.709,5.147c-0.314-0.313-0.314-0.827,0-1.14l2.284-2.278C4.308,1.417,4.821,1.417,5.135,1.73L11.405,8c0.314,0.314,0.828,0.314,1.141,0.001l6.276-6.267c0.312-0.312,0.826-0.312,1.141,0L22.245,4.015z"></path>
</svg>`;


/**
 * Initializes or re-draws the DataTables table with the provided data.
 * @param {Array<Object>} data The data to populate the table with.
 */
function formatSvgIconForExport(data) {
    if (typeof data === 'string' && data.indexOf('<svg') !== -1) {
        // Detect red cross icon by fill color
        if (data.indexOf('fill="#CE1515"') !== -1) {
            return 'No';
        }
        // Detect green check icon by different fill color, e.g. fill="#2DC214"
        if (data.indexOf('fill="#2DC214"') !== -1) {
            return 'Yes';
        }
        // Default fallback if SVG but no match
        return '';
    }
    return data; // Return data as is if not SVG
}
function populateDataTable(data) {
    originalDataForExport = data; // save it for export
    let ReportTitle = $("#ReportTitle").val();
    if (reportDataTable) {
        // If DataTable already exists, clear and add new data
        reportDataTable.clear().rows.add(data).draw();
    } else {
        // Initialize DataTable for the first time
        reportDataTable = $('#reportDataTable').DataTable({
            data: data,
            "pagingType": "simple_numbers",
            destroy: true, // Allow re-initialization if needed
            ordering: true, // Enable sorting
            paging: true, // Enable pagination
            searching: false, // Disable the global search input
            info: true, // Enable table information (e.g., "Showing X to Y of Z entries")
            // Configure the DOM to control element positioning
            // 'l' - Length changing input control
            // 'f' - Filtering input (search)
            // 't' - The table
            // 'i' - Table information summary
            // 'p' - Pagination control
            // 'r' - Processing display element
            /* "dom": '<"top"f>rt<"bottom"ilp><"clear">'*/
            dom: 'lrtip', // 'l' for length menu, 'i' for info, 'p' for pagination at bottom, 'r' for processing display. 'f' (filter/search) is intentionally removed.

            buttons: [
                {
                    extend: 'excelHtml5',
                    title: ReportTitle,
                    exportOptions: {
                        columns: ':visible',
                        format: {
                            body: formatSvgIconForExport
                        }
                    }
                },

                {
                    extend: 'pdfHtml5',
                    title: ReportTitle,
                    orientation: 'landscape',
                    pageSize: 'A4',
                    exportOptions: {
                        /* columns: ':visible',*/
                        columns: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], // only first 10 columns
                        format: {
                            body: formatSvgIconForExport
                        }
                    }
                },
                {
                    extend: 'csvHtml5',
                    title: ReportTitle,
                    exportOptions: {
                        columns: ':visible',
                        format: {
                            body: formatSvgIconForExport
                        }
                    }
                },
                {
                    extend: 'copyHtml5',
                    exportOptions: {
                        columns: ':visible',
                        format: {
                            body: formatSvgIconForExport
                        }
                    }
                },
                {
                    extend: 'print',
                    title: ReportTitle,
                    exportOptions: {
                        /* columns: ':visible',*/
                        columns: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], // only first 10 columns
                        format: {
                            body: formatSvgIconForExport
                        }
                    }
                }
            ],
            columns: [
                { data: 'froM_DATE' },
                { data: 'tO_DATE' },
                { data: 'datA_SOURCE' },
                { data: 'region' },
                { data: 'zonE_STATE' },
                { data: 'rsM_NAME' },
                { data: 'rsM_ID' },
                { data: 'bM_NAME' },
                { data: 'bM_ID' },
                { data: 'asM_NAME' },
                { data: 'asM_ID' },
                { data: 'sO_NAME' },
                { data: 'sO_ID' },
                { data: 'rdS_ID' },
                { data: 'rdS_NAME' },
                { data: 'routE_CODE' },
                { data: 'routE_NAME' },
                { data: 'retaiL_CODE' },
                { data: 'retaiL_NAME' },
                {
                    data: 'retaiL_STAT',
                    render: function (data, type, row) {
                        return data == 1 ? greenCheckIcon : redCrossIcon;
                    }
                },
                {
                    data: 'iS_KEY_OUTLET',
                    render: function (data, type, row) {
                        return data == 1 ? greenCheckIcon : redCrossIcon;
                    }
                },
                { data: 'cI_NET_AMT' },
                { data: 'rdS_TYPE' },
                { data: 'channeL_TYPE' },
                { data: 'retaiL_TYPE' },
                {
                    data: 'billinG_TYPE',
                    render: function (data, type, row) {
                        return data == 1 ? greenCheckIcon : redCrossIcon;
                    }
                }
            ],
            initComplete: function () {
                $('#reportDataTable_length').appendTo('#external-length');
                $('#reportDataTable_filter').appendTo('#external-search');
                $('#reportDataTable_paginate').appendTo('#external-pagination');
                $('#reportDataTable_info').appendTo('#external-info');
                var api = this.api();

                new $.fn.dataTable.Buttons(api, api.settings()[0].oInit.buttons);
                api.buttons().container().hide();
            },
        });
    }
    // Update the record count display
    /*  $('#noOfRecords').text(`Report Data (${data.length} record(s))`);*/
    $("#btnExport").prop("disabled", data.length === 0);
}

function extractIdFromOption(optionValue) {
    //const parts = optionValue.split(' - ');
    //return parts[0];
    return optionValue;
}

let originalDataForExport = []; // store full data
const reportType = $("#ReportType").val();
let allColumns = {};

if (reportType == 'SFA') {
    allColumns = excelColumns.find(p => p.report_type == reportType);
    allColumns = allColumns?.columns[0];
    allColumns.columns = allColumns.child_columns;

    
} else {
    allColumns = excelColumns.find(p => p.report_type == reportType);
}
if (allColumns) {
    allColumns = allColumns.columns;
} else {
    allColumns = {
        "FROM DATE": "froM_DATE",
        "TO DATE": "tO_DATE",
        "DATA SOURCE": "datA_SOURCE",
        "REGION": "region",
        "ZONE STATE": "zonE_STATE",
        "RSM NAME": "rsM_NAME",
        "RSM ID": "rsM_ID",
        "BM NAME": "bM_NAME",
        "BM ID": "bM_ID",
        "ASM NAME": "asM_NAME",
        "ASM ID": "asM_ID",
        "SO NAME": "sO_NAME",
        "SO ID": "sO_ID",
        "RDS ID": "rdS_ID",
        "RDS NAME": "rdS_NAME",
        "ROUTE CODE": "routE_CODE",
        "ROUTE NAME": "routE_NAME",
        "RETAIL CODE": "retaiL_CODE",
        "RETAIL NAME": "retaiL_NAME",
        "RETAIL STATUS": "retaiL_STAT",
        "KEY OUTLET": "iS_KEY_OUTLET",
        "NET AMOUNT": "cI_NET_AMT",
        "SUPER(Y/N)": "rdS_TYPE",
        "CHANNEL TYPE": "channeL_TYPE",
        "RETAIL TYPE": "retaiL_TYPE",
        "UNBILLED OUTLET(Y/N)": "billinG_TYPE"
    };
}


//console.log(allColumns);
function populateExportColumns() {
   
   
    
    let select = $("#ColumnSelectForExport");
    //let thead = $("#masterReportTable thead");
    if (select.data('multipleSelect')) {
        select.multipleSelect('destroy');
    }
    select.empty(); // clear old options if any
    //thead.empty();
    //let row = `<tr>`;
    Object.keys(allColumns).forEach(col => {
        select.append(`<option value="${allColumns[col]}" selected>${col}</option>`);
        
        // row += `
        //    <th>${col}</th>
        //`;
    
        
    });
    //row += `</tr>`;
    //thead.append(row);
    select.multipleSelect({
        placeholder: `<i class="fa fa-search"></i> Search options...`,
        filter: true,
        selectAll: true,
    });
    

}
function getSelectedColumns() {
    let selected = $("#ColumnSelectForExport").val(); // gives array of values (keys from allColumns)
    let cols = {};

    // Reverse lookup: find the display name for each selected value
    Object.entries(allColumns).forEach(([display, key]) => {
        if (selected.includes(key)) {
            cols[display] = key;
        }
    });

    return cols; // e.g. { "FROM DATE": "froM_DATE", "TO DATE": "tO_DATE" }
}
function exportInExcelAndCsV(type) {
    if (originalDataForExport.length === 0) {
        iziToast.error({
            title: 'No Data Available',
            message: 'There is no data',
        });
        return;
    }

    //let selectedCols = getSelectedColumns();

    //const exportData = originalDataForExport.map(row => {
    //    let obj = {};
    //    //row.ordeR_VALUE = (row.ordeR_VALUE) ? row.ordeR_VALUE : row.neT_ORDER_VALUE;
    //    Object.entries(selectedCols).forEach(([colName, key]) => {
    //        obj[colName] = row[key];
    //    });
        
    //    return obj;
    //});
    const exportData = originalDataForExport.map(
        ({ CNT, ...rest }) => rest
    );
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");

    let filename = $("#ReportTitle").val() + ".xlsx";
    if (type === "csv") {
        XLSX.writeFile(wb, filename.replace('.xlsx', '.csv'), { bookType: 'csv' });
    } else {
        XLSX.writeFile(wb, filename);
    }
}


$(document).on('click', '#btnExport', function () {
   
    //exportInExcelAndCsV();
});
//function exportInExcelAndCsV(type) {
//    if (originalDataForExport.length === 0) {
//        // Swal.fire({
//        //     icon: "error",
//        //     title: "No Data Available",
//        //     text: "There is no data  "
//        // });
//        iziToast.error({
//            title: 'No Data Available',
//            message: 'There is no data',
//        });

//    }

//    const exportData = originalDataForExport.map(row => ({
//        "FROM DATE": row.froM_DATE,
//        "TO DATE": row.tO_DATE,
//        "DATA SOURCE": row.datA_SOURCE,
//        "REGION": row.region,
//        "ZONE STATE": row.zonE_STATE,
//        "RSM NAME": row.rsM_NAME,
//        "RSM ID": row.rsM_ID,
//        "BM NAME": row.bM_NAME,
//        "BM ID": row.bM_ID,
//        "ASM NAME": row.asM_NAME,
//        "ASM ID": row.asM_ID,
//        "SO NAME": row.sO_NAME,
//        "SO ID": row.sO_ID,
//        "RDS ID": row.rdS_ID,
//        "RDS NAME": row.rdS_NAME,
//        "ROUTE CODE": row.routE_CODE,
//        "ROUTE NAME": row.routE_NAME,
//        "RETAIL CODE": row.retaiL_CODE,
//        "RETAIL NAME": row.retaiL_NAME,
//        "RETAIL STATUS": row.retaiL_STAT,
//        "KEY OUTLET": row.iS_KEY_OUTLET,
//        "NET AMOUNT": row.cI_NET_AMT,
//        "SUPER(Y/N)": row.rdS_TYPE,
//        "CHANNEL TYPE": row.channeL_TYPE,
//        "RETAIL TYPE": row.retaiL_TYPE,
//        "UNBILLED OUTLET(Y/N)": row.billinG_TYPE
//    }));

//    const ws = XLSX.utils.json_to_sheet(exportData);
//    const wb = XLSX.utils.book_new();
//    XLSX.utils.book_append_sheet(wb, ws, "Report");
//    let filename = $("#ReportTitle").val() + ".xlsx";
//    if (type == "csv") {
//        XLSX.writeFile(wb, filename.replace('.xlsx', '.csv'), { bookType: 'csv' });
//    }
//    else {
//        XLSX.writeFile(wb, filename);
//    }

//}

function fetchReportData() {
    showLoader();
    
    // Get selected values from filters
    //const rsm = $('#rsm').multipleSelect('getSelects').join('~');
    const region = $('#regions').multipleSelect('getSelects').join('~');
    const zoneState = $('#states').multipleSelect('getSelects').join('~');
    //const bm = $('#business-manager').multipleSelect('getSelects').join('~');
    const asm = $('#asm').multipleSelect('getSelects').join('~');
    const so = $('#sales-officer').multipleSelect('getSelects').join('~');
    const rds = ($('#rds').val())?$('#rds').multipleSelect('getSelects').join('~'):'';
    const filterType = ($('#filter').val()) ? $('#filter').multipleSelect('getSelects').join('~') : '';
    const channelType = ($('#channel_type').val()) ? $('#channel_type').multipleSelect('getSelects').join('~') : '';
    const itemBrand = ($('#item_brand').val()) ? $('#item_brand').multipleSelect('getSelects').join('~') : '';
    const sourceType = $('#sourcedata').val();
    const period = $('#outlet-period').val();
    const fromDate = $('#outlet-from-date').val();
    const toDate = $('#outlet-to-date').val();
    const viewName = $("#ReportType").val();
    const month = $("#Month").val();
    const week = $("#Week").val();
    const year = $("#Year").val();
    const dataSource = $("#data_source").val();
    const dataType = $("#data_type").val();
    const brandType = $("#brand_type").val();
    const skuPeriod = $("#sku_period").val();
    const keyOutlet = $("#key_outlet").val();
    const saleType = $("#sale_type").val();
    console.log("sale-type:-",saleType);
    // Construct the API parameters dynamically
    const requestParams = {
        "View_Name": viewName, // This seems to be fixed as per your CHTML for 'UOL' or 'Outlet Wise'
        "Region": region,
        "Zone_State": zoneState,
        "RSM_ID": '',
        "BM_ID": '',
        "ASM_ID": asm,
        "SO_ID": so,
        "RDS_ID": rds,
        "From_Date": fromDate,
        "TO_Date": toDate,
        "Filter_Type": filterType,
        "Date_Type": period || skuPeriod ,
        "IS_ONLY_SUB": (viewName == "UOL") ? true : false,
        "Data_Source": dataSource ||sourceType,
        "Month": month || 0,
        "Week": week || 0,
        "Year": year || 0,  
        "Data_Type": dataType || filterType,
        "Brand_Type": brandType,
        "Channel_Type": channelType,
        "Key_Outlet": keyOutlet,
        "Item_Brand": itemBrand,
        "IS_SKU_WISE": (saleType?.includes('SKU_WISE')) ?true:false,
        "IS_OUTLET_WISE": (saleType?.includes('OUTLET_WISE')) ? true : false
    };
    RetrieveReportData(requestParams);
    //$.ajax({
    //    url: API_REPORT_DATA_ENDPOINT,
    //    type: 'POST',
    //    contentType: 'application/json',
    //    data: JSON.stringify(requestParams),
    //    beforeSend: function () {
    //        showLoader();
    //    },
    //    success: function (response) {
    //        if (response.isValid && response.lastCallData && response.lastCallData.length > 0) {
    //            // Populate the DataTable with the fetched data
    //            populateDataTable(response.lastCallData);
    //        } else {
    //            // Clear the DataTable if no data is found
    //            populateDataTable([]);
    //            showInfo("No report data found for the selected filters.");
    //        }
    //        hideLoader();
    //    },
    //    error: function (xhr, status, error) {
    //        showError(`AJAX Error fetching report data: ${error}`);
    //        populateDataTable([]); // Clear table on error
    //        hideLoader();
    //    }
    //});

    //$.ajax({
    //    url: API_REPORT_DATA_ENDPOINT,
    //    type: 'POST',
    //    contentType: 'application/json',
    //    data: JSON.stringify(requestParams),
    //    beforeSend: function () {
    //        showLoader(); // main spinner

    //        // Show the long-wait loader after 30 seconds
    //        const timeoutId = setTimeout(function () {
    //            hideLoader();
    //            showlongWaitLoader();
    //        }, LongwaitTimeOutInMiliSecond);

    //        $('#longWaitLoader').data('timeout-id', timeoutId);
    //    },
    //    success: function (response) {
    //        clearTimeout($('#longWaitLoader').data('timeout-id'));
    //        hidelongWaitLoader();

    //        if (response.isValid && response.lastCallData?.length) {
    //            //populateDataTable(response.lastCallData);
    //            originalDataForExport = response.lastCallData;
    //            exportInExcelAndCsV("csv");
    //        } else {
    //            // populateDataTable([]);
    //            originalDataForExport = [];
    //            showInfo("No report data found for the selected filters.");
    //        }
    //        hideLoader();
    //    },
    //    error: function (xhr, status, error) {
    //        clearTimeout($('#longWaitLoader').data('timeout-id'));
    //        hidelongWaitLoader();

    //        showError(`AJAX Error fetching report data: ${error}`);
    //        // populateDataTable([]);
    //        originalDataForExport = [];
    //        hideLoader();
    //    }
    //});



}

// Wrapper around report API call
function RetrieveReportData(requestParams) {
    // Show loader immediately
    showLoader();

    // Setup long wait loader timeout
    const timeoutId = setTimeout(function () {
        hideLoader();
        showlongWaitLoader();
    }, LongwaitTimeOutInMiliSecond);

    $('#longWaitLoader').data('timeout-id', timeoutId);

    console.log(requestParams);

    // Use generic API call
    secureApiCall(API_REPORT_DATA_ENDPOINT, "POST", JSON.stringify(requestParams))
        .then(response => {

            clearTimeout($('#longWaitLoader').data('timeout-id'));
            hidelongWaitLoader();

            if (response.isValid && response.lastCallData?.length) {
                //console.log(response.lastCallData);
                // populateDataTable(response.lastCallData);
                originalDataForExport = response.lastCallData;
                exportInExcelAndCsV("csv");
                bindReportPages(response.lastCallData);
            } else {
                // populateDataTable([]);
                originalDataForExport = [];
                showInfo("No report data found for the selected filters.");
            }

            hideLoader();
        })
        .catch(error => {
            console.log(error);
            clearTimeout($('#longWaitLoader').data('timeout-id'));
            hidelongWaitLoader();

            showError(`API Error fetching report data- too much data change filter :  ${error}`);
            // populateDataTable([]);
            originalDataForExport = [];
            hideLoader();
        });
}
function bindReportPages(data) {
    //data = data.slice(0, 100);
    //let tbody = $("#masterReportTable tbody");
    //tbody.empty();
    //let selectedCols = getSelectedColumns();

    //const exportData = data.map(row => {
    //    let obj = {};
    //    Object.entries(selectedCols).forEach(([colName, key]) => {
    //        obj[colName] = row[key];
    //    });
    //    return obj;
    //});
    
    //exportData.forEach(item => {

    //    let row = `<tr>
    //        ${Object.keys(item).map(key => {
    //        return `<td>${item[key] ?? "NA"}</td>`;
    //    }).join("")}
    //    </tr>`;

    //    tbody.append(row);
    //});
}

function showError(message) {
      iziToast.error({
        title: 'Oops...',
        message: message,
    });
}

function showInfo(message) {
    // Swal.fire(message);
    iziToast.info({
        // title: 'No Data Available',
        message: message,
    });
}

function RangeDatepicker() {
    var sharedRange = { startDate: null, endDate: null };

    $('#outlet-from-date, #outlet-to-date').daterangepicker({
        autoUpdateInput: false,
        locale: { cancelLabel: 'Clear', format: 'DD-MM-YYYY' },
        minDate: moment().subtract(ReportMaxRangeDays, 'days'),
        maxDate: moment()
    });

    // When a date range is applied
    $('#outlet-from-date, #outlet-to-date').on('apply.daterangepicker', function (ev, picker) {
        sharedRange.startDate = picker.startDate;
        sharedRange.endDate = picker.endDate;
        $('#outlet-from-date').val(picker.startDate.format('DD-MM-YYYY'));
        $('#outlet-to-date').val(picker.endDate.format('DD-MM-YYYY'));
    });

    // Sync shared range on show, using setTimeout to ensure calendar is ready
    $('#outlet-from-date, #outlet-to-date').on('show.daterangepicker', function (ev, picker) {
        if (sharedRange.startDate && sharedRange.endDate) {
            setTimeout(function () {
                picker.setStartDate(sharedRange.startDate);
                picker.setEndDate(sharedRange.endDate);
                picker.updateCalendars();
            }, 10);
        }
    });

    // Clear inputs and sharedRange
    $('#outlet-from-date, #outlet-to-date').on('cancel.daterangepicker', function () {
        $('#outlet-from-date').val('');
        $('#outlet-to-date').val('');
        sharedRange.startDate = null;
        sharedRange.endDate = null;
    });
}