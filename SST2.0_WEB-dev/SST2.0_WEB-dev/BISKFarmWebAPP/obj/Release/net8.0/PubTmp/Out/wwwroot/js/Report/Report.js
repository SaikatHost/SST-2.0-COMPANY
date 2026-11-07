// --- API Endpoints as Constants (Still useful for dropdown data) ---
const API_BASE_URL = 'http://rdsonboardingapplication_fc/api/ReportGeneration/';
const API_DROPDOWN_DATA_ENDPOINT = API_BASE_URL + 'getAllReportFilterDropdownData';
const API_REPORT_DATA_ENDPOINT = API_BASE_URL + 'getAllReportGenerationData';

const API_PARAMS_TEMPLATE = {
    "View_Name": "NPD",
    "Region": "REGION 3",
    "Zone_State": "NEC-I",
    "RSM_ID": "11",
    "BM_ID": "1003",
    "ASM_ID": "10020~10021~10024~10037~10038~10052",
    "SO_ID": "100001129~100001130~100001134~100001138~100001143~100055246~100055248~100055252~100056246~100065271~100065272~100071284~100071289~100077299~100077300~100080323~100081335~100084341~100091368~100096377~100096383~100115380~100121380~100123381~100124381~100140381~100142382~100260394~100265394~100270394",
    "RDS_ID": "1204237",
    "From_Date": "",
    "TO_Date": "",
    "Filter_Type": "B",
    "Date_Type": "1",
    "Data_Source": "D"
};

let reportData = [];
let currentPage = 1;
const itemsPerPage = 10;
var noOfRecord = 0;

// Object to store the previously selected values for each dropdown
let previousSelections = {};

$(function () {
    $("#btnExport").prop("disabled", true);
    $(document).find('#outlet-period').change(function () {
        toggleCustomDates();
    });
    function toggleCustomDates() {
        var period = $(document).find('#outlet-period').val();
     
        if (period === '9') {
            $(document).find('.custom-dates-selection').show();
        } else {
            $(document).find('.custom-dates-selection').hide();
        }
    }
  
    // Initialize all multiple select dropdowns with their respective onClose handlers for cascading
    // IMPORTANT: Pass the *name* of the function, not the execution, or null for the last in cascade.
    initializeMultipleSelect('rsm', triggerRegionsCascade);       // RSM triggers Regions
    initializeMultipleSelect('regions', triggerStatesCascade);    // Regions triggers States
    initializeMultipleSelect('states', triggerBMCascade);         // States triggers BM
    initializeMultipleSelect('business-manager', triggerASMCascade); // BM triggers ASM
    initializeMultipleSelect('asm', triggerSOCascade);            // ASM triggers Sales Officer
    initializeMultipleSelect('sales-officer', triggerRDSCascade); // Sales Officer triggers RDS
    initializeMultipleSelect('rds', null);                        // RDS is the end of this cascade chain

    // Initial population of the top-level dropdown: RSM
    // This starts the entire cascade on page load, but only for RSM.
    // Subsequent cascades will only trigger on user selection.
    dropdownRSM(); // Call this function directly to populate RSM on load.

    // Add event listeners for pagination buttons
    $(document).on('click', '.prev-btn:not(.disabled)', function () {
        if (currentPage > 1) {
            currentPage--;
            populateTable(reportData);
            updatePagination(reportData.length);
        }
    });

    $(document).on('click', '.next-btn:not(.disabled)', function () {
        const totalPages = Math.ceil(reportData.length / itemsPerPage);
        if (currentPage < totalPages) {
            currentPage++;
            populateTable(reportData);
            updatePagination(reportData.length);
        }
    });

    $(document).on('click', '.page-num:not(.active)', function () {
        currentPage = parseInt($(this).text());
        populateTable(reportData);
        updatePagination(reportData.length);
    });
});
// Event listener for the "Apply Filters" button
  $(document).on('click', '#clearAll', function () {
    // Clear all multiple select dropdowns
    $('.custom-multiple-select').each(function () {
        $(this).val([]); // Clear selections
        $(this).multipleSelect('refresh'); // Refresh UI (for multiple-select plugin)
    });

    // Clear single select dropdowns
    $('#outlet-period').val('');
    $('#sourcedata').val('');

    // Clear date inputs
    $('#outlet-from-date').val('');
    $('#outlet-to-date').val('');
});
$(document).on('click', '#applyfilters', function () {
    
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
        $dropdown.append($('<option value="">No data available</option>'));
    }

    // Refresh multipleSelect UI and clear current selections for cascading behavior
    $dropdown.multipleSelect('refresh');
    $dropdown.multipleSelect('setSelects', []); // Clear selections when new options are loaded
    previousSelections[selectorId] = ''; // Clear previous selection for the current dropdown
}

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
    const dropdownOrder = ['rsm', 'regions', 'states', 'business-manager', 'asm', 'sales-officer', 'rds'];
    const startIndex = dropdownOrder.indexOf(sourceId);

    if (startIndex !== -1) {
        for (let i = startIndex + 1; i < dropdownOrder.length; i++) {
            const dropdownIdToClear = dropdownOrder[i];
            const $dropdownToClear = $('#' + dropdownIdToClear);
            $dropdownToClear.empty().append($('<option value="">No data available</option>'));
            $dropdownToClear.multipleSelect('refresh');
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

    //console.log(`Fetching data for #${targetSelectId} (searchNumParam1: ${searchNumParam}, based on #${sourceSelectId} selection: ${SearchTextParam1 || 'N/A'})`);

    $.ajax({
        url: API_DROPDOWN_DATA_ENDPOINT,
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({ searchNumParam1: searchNumParam, SearchTextParam1: SearchTextParam1 }),
        beforeSend: function () {
            // This function is called before the request is sent.
            showLoader();
        },
        success: function (response) {
            if (response.isValid && response.lastCallData) {
                populateDropdown(targetSelectId, response.lastCallData, 'ddReturnValue', 'ddReturnText');
            } else {
                populateDropdown(targetSelectId, [], '', ''); // Clear if no data
                showError(`No data for #${targetSelectId} dropdown.`);
            }
            hideLoader();
        },
        error: function () {
            showError(`AJAX Error fetching data for #${targetSelectId} dropdown.`);
            populateDropdown(targetSelectId, [], '', ''); // Clear on error
            hideLoader();
        }
    });
}

// --- Specific Cascade Trigger Functions (called by onClose of upstream dropdowns) ---

// Initial trigger for the top-level dropdown: RSM (called once on page load)
function dropdownRSM() {
    $.ajax({
        url: API_DROPDOWN_DATA_ENDPOINT,
        type: 'POST',
        contentType: 'application/json',
        beforeSend: function () {
            // This function is called before the request is sent.
            showLoader();
        },
        data: JSON.stringify({ searchNumParam1: 1 }),
        success: function (response) {
            if (response.isValid && response.lastCallData) {
                populateDropdown('rsm', response.lastCallData, 'ddReturnValue', 'ddReturnText');
            } else {
                $('#rsm').empty().append('<option value="">No data available</option>');
            }
            hideLoader();
        },
        error: function () {
            alert("Failed to fetch RSM");
            hideLoader();
        }
    });
}

// Triggered when RSM dropdown closes
function triggerRegionsCascade() {
    fetchAndPopulateCascadingDropdown('regions', 'rsm', 2, null); // No direct next function, relies on onClose of 'regions'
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
    fetchAndPopulateCascadingDropdown('asm', 'business-manager', 5, null);
}

// Triggered when ASM dropdown closes
function triggerSOCascade() {
    fetchAndPopulateCascadingDropdown('sales-officer', 'asm', 6, null);
}

// Triggered when Sales Officer dropdown closes
function triggerRDSCascade() {
    fetchAndPopulateCascadingDropdown('rds', 'sales-officer', 7, null);
}

function updatePagination(totalItems) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const pagination = $('.pagination');
    pagination.empty();

    // Previous button
    pagination.append(`
                <button class="prev-btn ${currentPage === 1 ? 'disabled' : ''}" ${currentPage === 1 ? 'disabled' : ''}>
                    Previous
                </button>
            `);

    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        pagination.append(`
                            <button class="page-num ${i === currentPage ? 'active' : ''}">
                                ${i}
                            </button>
                        `);
    }

    // Next button
    pagination.append(`
                <button class="next-btn ${currentPage === totalPages ? 'disabled' : ''}" ${currentPage === totalPages ? 'disabled' : ''}>
                    Next
                </button>
            `);

    // Update page indicator
    $('.table_badges span:last').text(`Page ${currentPage} of ${totalPages}`);
}
const greenCheckIcon = `
<svg enable-background="new 0 0 24 24" height="14" width="14" viewBox="0 0 24 24" xml:space="preserve">
  <path fill="#2DC214" clip-rule="evenodd" d="M21.652,3.211c-0.293-0.295-0.77-0.295-1.061,0L9.41,14.34c-0.293,0.297-0.771,0.297-1.062,0L3.449,9.351C3.304,9.203,3.114,9.13,2.923,9.129C2.73,9.128,2.534,9.201,2.387,9.351l-2.165,1.946C0.078,11.445,0,11.63,0,11.823c0,0.194,0.078,0.397,0.223,0.544l4.94,5.184c0.292,0.296,0.771,0.776,1.062,1.07l2.124,2.141c0.292,0.293,0.769,0.293,1.062,0l14.366-14.34c0.293-0.294,0.293-0.777,0-1.071L21.652,3.211z" fill-rule="evenodd"></path>
</svg>`;

const redCrossIcon = `
<svg enable-background="new 0 0 24 24" height="14" width="14" viewBox="0 0 24 24" xml:space="preserve">
  <path fill="#CE1515" d="M22.245,4.015c0.313,0.313,0.313,0.826,0,1.139l-6.276,6.27c-0.313,0.312-0.313,0.826,0,1.14l6.273,6.272c0.313,0.313,0.313,0.826,0,1.14l-2.285,2.277c-0.314,0.312-0.828,0.312-1.142,0l-6.271-6.271c-0.313-0.313-0.828-0.313-1.141,0l-6.276,6.267c-0.313,0.313-0.828,0.313-1.141,0l-2.282-2.28c-0.313-0.313-0.313-0.826,0-1.14l6.278-6.269c0.313-0.312,0.313-0.826,0-1.14L1.709,5.147c-0.314-0.313-0.314-0.827,0-1.14l2.284-2.278C4.308,1.417,4.821,1.417,5.135,1.73L11.405,8c0.314,0.314,0.828,0.314,1.141,0.001l6.276-6.267c0.312-0.312,0.826-0.312,1.141,0L22.245,4.015z"></path>
</svg>`;

function populateTable(data) {
    const tableBody = $('.table-report tbody');
    tableBody.empty();

    // Calculate pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedData = data.slice(startIndex, startIndex + itemsPerPage);

    if (paginatedData.length === 0) {
        tableBody.append('<tr><td colspan="12" class="text-center">No data found</td></tr>');
        return;
    }

    paginatedData.forEach(item => {
        const retailStatusIcon = item.retaiL_STAT == 1 ? greenCheckIcon : redCrossIcon;
        const keyOutletIcon = item.iS_KEY_OUTLET == 1 ? greenCheckIcon : redCrossIcon;
        const unbilledOutletIcon = item.billinG_TYPE == 1 ? greenCheckIcon : redCrossIcon;

        const row = `
        <tr>
            <td>${item.froM_DATE || ''}</td>
            <td>${item.tO_DATE || ''}</td>
            <td>${item.datA_SOURCE || ''}</td>
            <td>${item.region || ''}</td>
            <td>${item.zonE_STATE || ''}</td>
            <td>${item.rsM_NAME || ''}</td>
            <td>${item.rsM_ID || ''}</td>
            <td>${item.bM_NAME || ''}</td>
            <td>${item.bM_ID || ''}</td>
            <td>${item.asM_NAME || ''}</td>
            <td>${item.asM_ID || ''}</td>
            <td>${item.sO_NAME || ''}</td>
            <td>${item.sO_ID || ''}</td>
            <td>${item.rdS_ID || ''}</td>
            <td>${item.rdS_NAME || ''}</td>
            <td>${item.routE_CODE || ''}</td>
            <td>${item.routE_NAME || ''}</td>
            <td>${item.retaiL_CODE || ''}</td>
            <td>${item.retaiL_NAME || ''}</td>
            <td>${retailStatusIcon}</td>
            <td>${keyOutletIcon}</td>
            <td>${item.cI_NET_AMT ?? ''}</td>
            <td>${item.rdS_TYPE || ''}</td>
            <td>${item.channeL_TYPE || ''}</td>
            <td>${item.retaiL_TYPE || ''}</td>
            <td>${unbilledOutletIcon}</td>
        </tr>
    `;
        tableBody.append(row);
    });




    // Update footer text
    const totalItems = data.length;
    const startItem = startIndex + 1;
    const endItem = Math.min(startIndex + itemsPerPage, totalItems);
    $('.table-footer-text').text(`Showing ${startItem} to ${endItem} of ${totalItems} results`);
    $('#noOfRecords').text(` Report Data (${totalItems} record(s))`);
}

function extractIdFromOption(optionValue) {
    // This function assumes the option value format is "ID - Text"
    // and extracts the ID part.
    const parts = optionValue.split(' - ');
    return parts[0];
}

function fetchReportData() {
    showLoader();
    // Get selected values from filters
    const rsm = $('#rsm').multipleSelect('getSelects').join('~');
    const region = $('#regions').multipleSelect('getSelects').join('~');
    const zoneState = $('#states').multipleSelect('getSelects').join('~');
    const bm = $('#business-manager').multipleSelect('getSelects').join('~');
    const asm = $('#asm').multipleSelect('getSelects').join('~');
    const so = $('#sales-officer').multipleSelect('getSelects').join('~');
    const rds = $('#rds').multipleSelect('getSelects').join('~');
    const fromDate = $('#outlet-from-date').val();
    const toDate = $('#outlet-to-date').val();
    const period = $('#outlet-period').val();
    const sourcedata = $('#sourcedata').val();
    const filter = $('#filter').multipleSelect('getSelects').join('~');
    const viewName = $("#ReportType").val();
    // Prepare API request data
    const requestData = {
        "View_Name": viewName, // Or whatever view name your API expects
        "Region": region, // Assuming single region selection for Region/Zone_State based on how you handle them. If multi-select, join them.
        "Zone_State": zoneState,
        "RSM_ID": rsm, // Assuming RSM can be multi-select based on your initial data
        "BM_ID": bm,
        "ASM_ID": asm,
        "SO_ID": so,
        "RDS_ID": rds,
        "From_Date": fromDate || "",
        "TO_Date": toDate || "",
        "Filter_Type": filter, // Default filter type
        "Date_Type": period || "1", // Use selected period or default to "1" (Last 7 Days)
        "Data_Source": sourcedata// Default data source
    };
    console.log("Fetching report data with params:", requestData);

    // Make AJAX call
    $.ajax({
        url: API_REPORT_DATA_ENDPOINT,
        type: 'POST',
        contentType: 'application/json',
        dataType: 'json',
        data: JSON.stringify(requestData), // Use the dynamically created requestData
        beforeSend: function () {
            // This function is called before the request is sent.
            showLoader();
        },
        success: function (response) {
            if (response.isValid && response.lastCallData) {
                reportData = response.lastCallData;
                currentPage = 1; // Reset to first page on new data
                populateTable(reportData);
                updatePagination(reportData.length);
                noOfRecord = reportData.length;
                hideLoader();
                $("#btnExport").prop("disabled", false);
            } else {
                showError('Error loading data: ' + (response.errorMsg || 'Unknown error'));
                reportData = []; // Clear data if invalid
                populateTable(reportData);
                updatePagination(0);
                hideLoader();
                
            }
        },
        error: function (xhr, status, error) {
            showError('AJAX Error: ' + error);
            reportData = []; // Clear data on AJAX error
            populateTable(reportData);
            updatePagination(0);
            hideLoader();
        }
    });
}

function showError(message) {
    alert(message);
    $('.table-report tbody').html('<tr><td colspan="12" class="text-center">Error loading data</td></tr>');
}



// Clear all filters button
$('.btn-outline').click(function () {
    $('#outlet-from-date').val('');
    $('#outlet-to-date').val('');
    $('#outlet-period').val('1');
    $('.custom-multiple-select').multipleSelect('uncheckAll');

    // Clear stored previous selections for all dropdowns
    for (const key in previousSelections) {
        if (previousSelections.hasOwnProperty(key)) {
            previousSelections[key] = '';
        }
    }
    // Also re-initialize the RSM dropdown as it's the top level
    dropdownRSM();
    currentPage = 1;
    fetchReportData();
});