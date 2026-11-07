const statusColors = {
    "WAITING FOR BM`S APPROVAL": "#f1c40f", // yellow
    "BM REJECTED": "#e74c3c",              // red
    "WAITING FOR HOS APPROVAL": "#3498db", // blue
    "HOS REJECTED": "#c0392b",              // dark red
    "HOS ACCEPTED": "#27ae60",              // green
    "NOT COMPLETED": "#7f8c8d"              // grey
};
const reasonForAppointments = {
    1: "Replacement",
    2: "New Town - Route Planning",
    3: "GST Change",
    4: "Firm Name Change",
    5: "Area Realignment (No Exit Form)"
};
let loginUserCode = "";
let loginUserId = "";

$(document).ready(function () {
    loginUserId = localStorage.getItem('UspUserid');
    loginUserCode = localStorage.getItem('UspUseridUserCode');
     console.log(loginUserCode);
    if (loginUserCode == "VP" || loginUserCode == "BM") {
        $(".create-onboarding-div").hide();
    }
    ///
    if (loginUserCode == "VP") {
        loginUserCode = "SYSADMIN";
        loginUserId = "1999999999";
    }
    function shouldShowTagRds(record) {
        const channelType = parseInt(record.channel_Type);
        const approvalStatus = record.approvalStatus;
        const approvalStatusBusiness = record.approvalStatus_Business;

        if (channelType === 1 || channelType === 3) {
            return approvalStatus === "HOS ACCEPTED";
        }
        if (channelType === 2) {
            return approvalStatus === "HOS ACCEPTED" && approvalStatusBusiness === "HOS ACCEPTED";
        }
        return false;
    }

    function getActionButtons(record) {
    

        const id = record.rdsSuperProfileId;

        const url = `/Onboarding/OnboardingCreate?rdsSuperProfileId=${id}`;
        const urlroi = `/Onboarding/RDSBusinessProposal?rdsSuperProfileId=${id}`;

        const roiButton = parseInt(record.channel_Type) === 2 ? `
          <button onclick="window.location.href='${urlroi}'" title="Business/ ROI Profile" class="action-btn edit-btn" style="
                margin-top: 5px;
                text-align: left;
          ">
            <i class="fas fa-edit"></i> <span>Business / ROI</span>
        </button>` : '';

        // NOTE: ACT_RDS_ID is not in SST2GetDataViewRdsSuperProfileListResponseModel yet
        // (checked: not present as of this change). Reading it here as record.aCT_RDS_ID
        // following this app's existing camelCase convention (BM_NAME -> bM_NAME, etc.) -
        // it will come through as undefined until that field is added on the API side.
        const safeRdsSuperName = (record.rdsSuperName || '').replace(/'/g, "\\'");
        
        const actRdsId = record.acT_RDS_ID ?? '';
        const tagRdsButton = shouldShowTagRds(record) && parseInt(localStorage.getItem('RoleHierarchyIndex')) === 0 ? `
          <button title="Tag RDS ID" class="action-btn edit-btn" style="
                margin-top: 5px;
                text-align: left;
          " onclick="getDetailsFromtbl(${id}, ${record.soId ?? 'null'}, '${actRdsId}', '${safeRdsSuperName}')">
            <i class="fas fa-edit"></i> <span>Tag RDS</span>
        </button>` : '';

        return `

        <button onclick="window.location.href='${url}'" title="RDS / Super Profile" class="action-btn edit-btn" style="text-align:left;">
            <i class="fas fa-edit"></i> <span>Profile</span>
        </button>
        ${roiButton}
        ${tagRdsButton}
    `;
    }


    // Function to get color for a given status
    function getStatusColor(statusText) {
        return statusColors[statusText] || "#95a5a6"; // default grey if unknown
    }

    function getreasonForAppointment(value) {
        return reasonForAppointments[value] || "Unknown";
    }

    function getChannelTypeProfile(value) {
        switch (parseInt(value)) {
            case 1: return "Super Stockist";
            case 2: return "RDS";
            case 3: return "MT";
            default: return "--NA--";
        }
    }
    function formatStatus(status, approvalStatus_Business, channel_Type) {
        if (typeof status === 'string') {
            const profilecolor = getStatusColor(status);
            const businessColor = getStatusColor(approvalStatus_Business);

            const businessProfileStatus = parseInt(channel_Type) === 2 ?
                `<div class="nested_row_tbl">
                <!--<div class="nested_col_left">RDS Business proposal:</div>-->
                <div class="nested_col_left">Proposal:</div>
                <div class="nested_col_right"><small style="color:${businessColor};">${approvalStatus_Business}</small></div>
            </div>`:'';

            return ` 
            <div class="nested_row_tbl">
                <div class="nested_col_left">Profile:</div>
                <div class="nested_col_right" style="color:${profilecolor};"><small>${status}</small></div>
            </div>
            ${businessProfileStatus}
            
            `;
        }

    }

    let dtrdsTable;
    function initializeRdsTable(recordData) {
        dtrdsTable = $('#rdsTable').DataTable({
            data: recordData,
            destroy: true,
            columns: [
                { data: 'bM_NAME', defaultContent: 'N/A' },
                { data: 'sO_NAME', defaultContent: 'N/A' },
                {
                    data: 'rdsSuperName', defaultContent: 'N/A',
                    render: function (data, type, row) {
                        var usertype = "";
                        if (row.userCode == "SO") {
                            usertype = "RDS";
                        }
                        else if (row.userCode == "BM") {
                            usertype = "BM";
                        }
                        else if (row.userCode == "ASM") {
                            usertype = "ASM";
                        }
                        var htmlrdsSuperName = `
                            <div class="nested_row_tbl">
                                <div class="nested_col_left">Name:</div>
                                <div class="nested_col_right"><small>${data}</small></div>
                            </div>
                            <!--<div class="nested_row_tbl">
                                <div class="nested_col_left">User type:</div>
                                <div class="nested_col_right"><small style="color:red">${usertype}</small></div>
                            </div>-->
                            <div class="nested_row_tbl">
                                <div class="nested_col_left">Profile:</div>
                                <div class="nested_col_right"><small style="color:red">${getChannelTypeProfile(row.channel_Type)}</small></div>
                            </div>
                            <div class="nested_row_tbl">
                                <div class="nested_col_left">Reason:</div>
                                <div class="nested_col_right">
                                    <small style="color:green">${getreasonForAppointment(row.reasonForAppointment)} </small>
                                </div>
                            </div>
                            
                           `

                        return htmlrdsSuperName;
                    }
                },
                {
                    data: 'dateOfEntry',
                    defaultContent: '',
                    render: function (data) {
                        return data ? data.split('T')[0] : 'N/A';
                    }
                },
                {
                    data: 'approvalStatus',
                    defaultContent: '',
                    render: function (data, type, row) {
                        return formatStatus(data, row.approvalStatus_Business, row.channel_Type);
                    }
                },
                {
                    data: null,
                    orderable: false,
                    render: function (data, type, row) {
                        return getActionButtons(row);
                    }
                }
            ],
            pageLength: 10,
            lengthChange: false
        });


    }



    //  Custom search
    $('.search-input').on('keyup', function () {
        dtrdsTable.search(this.value).draw();
    });

    //  Page length selector
    $('#showEntries').on('change', function () {
        dtrdsTable.page.len(parseInt($(this).val())).draw();
    });

    //  Status filter
    $.fn.dataTable.ext.search.push(function (settings, data, dataIndex) {
        var filterVal = $('#statusFilter').val();
        if (!filterVal) return true; // All Status

        // Strip HTML and get plain text from the status column (index 4)
        var statusText = $('<div>').html(data[4]).text().toUpperCase();

        // Check if either of the two statuses in the cell matches filter
        return statusText.includes(filterVal.toUpperCase());
    });
    $("#ddlstatusFilter").on("change", function () {
        let selectedValue = $(this).val();
        let controlId = $(this).attr("id");

        console.log("Dropdown ID:", controlId);
        console.log("Selected Value:", selectedValue);

        getOnboardingData();
    });


    //  Tag RDS modal
    $('#selectRDSTag').select2({
        dropdownParent: $('#modalRDS'),
        width: '100%',
        placeholder: 'Select RDS name'
    });

    function populateRdsTagDropdown(soId, selectedRdsId) {
        const $select = $('#selectRDSTag');
        $select.empty().append('<option value=""></option>');

        secureApiCall(`RDSOnboarding/get-rds-list-by-soId?soID=${soId}`, "GET")
            .then(response => {
                const rdsList = Array.isArray(response) ? response : [];
                rdsList.forEach(item => {
                    $select.append(`<option value="${item.RDS_ID}">${item.RDS_NAME}</option>`);
                });
                $select.val(selectedRdsId || '').trigger('change');
            })
            .catch(error => {
                console.error("API Error:", error);
            });
    }

    function openTagRdsModal(rdsSuperProfileId, soId, actRdsId, rdsSuperName) {
        $('#profile_rds_name').text((rdsSuperName + `(${rdsSuperProfileId})`)|| '');
        $('#profile_rds_id').text(rdsSuperProfileId || '');
        $('#act_rds_id').text(actRdsId || '');
        $('#modalRDS').data('rdsSuperProfileId', rdsSuperProfileId);

        populateRdsTagDropdown(soId, actRdsId);

        $('#modalRDS').addClass('show').css('display', 'block');
    }

    function closeTagRdsModal() {
        $('#modalRDS').removeClass('show').css('display', 'none');
    }

    // Called from the "Tag RDS" button rendered in getActionButtons()
    window.getDetailsFromtbl = function (rdsSuperProfileId, soId, actRdsId, rdsSuperName) {
        openTagRdsModal(rdsSuperProfileId, soId, actRdsId, rdsSuperName);
    };

    $(document).on('click', '#modalRDS [data-dismiss="modal"]', function () {
        closeTagRdsModal();
    });

    $('#btnRDSTagging').on('click', function () {
        const selectedRdsId = $('#selectRDSTag').val();
        if (!selectedRdsId) {
            alert('Please select an RDS name.');
            return;
        }
        const rdsSuperProfileId = $('#modalRDS').data('rdsSuperProfileId');
        const $saveButton = $(this).prop('disabled', true);

        secureApiCall(`RDSOnboarding/tagged-erp-rds-transfer-replacement?profile_rds_id=${rdsSuperProfileId}&tagged_RDS_ID=${selectedRdsId}`, "POST", {}, true)
            .then(response => {
                // result.Success ? Ok(result) : BadRequest(result) on the API side means
                // a "true" success always lands here, but keep the check for safety.
                debugger;
                if (response && response.success) {
                    Swal.fire({
                        icon: 'success',
                        title: 'RDS tagged',
                        text: response.message || 'RDS tagged successfully.'
                    });
                    closeTagRdsModal();
                    getOnboardingData();
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Tagging failed',
                        text: (response && response.message) || 'Something went wrong.'
                    });
                }
            })
            .catch(error => {
                debugger;
                console.error("API Error:", error);
                // Business failures (e.g. "Already an ID is taken...") come back as
                // BadRequest(result) from the API, so jQuery treats them as an ajax
                // error, not a success - the SaveDSResponse body is still in here.
                const body = error && error.responseJSON
                    ? error.responseJSON
                    : (function () {
                        try { return JSON.parse(error.responseText); } catch (e) { return null; }
                    })();

                Swal.fire({
                    icon: 'error',
                    title: 'Tagging failed',
                    text: (body && body.message) || 'Something went wrong.'
                });
            })
            .finally(() => {
                $saveButton.prop('disabled', false);
            });
    });

    getOnboardingData();
    function getOnboardingData() {
       
        var statusFilter = $("#ddlstatusFilter").val();
        let data = { USERTYPE: loginUserCode , USER_CODE: loginUserId, STATUS: statusFilter };
     
        
        secureApiCall("RDSOnboarding/getAllRDSSuperProfileList", "POST", JSON.stringify(data))
            .then(response => {
                console.log("API Success:", response);
                if (response.isValid) {

                    initializeRdsTable(response.lastCallData);
                    if ($(".search-input").val()) {
                        dtrdsTable.search($(".search-input").val()).draw();
                    }
                } else {
                    alert(response.errorMsg || 'Something went wrong');
                }
            })
            .catch(error => {
                console.error("API Error:", error);
                // You already alerted inside the function
            });
    }
});

