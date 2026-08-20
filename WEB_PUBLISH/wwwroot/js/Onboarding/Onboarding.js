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
    // console.log(loginUserCode);
    if (loginUserCode == "VP" || loginUserCode == "BM") {
        $(".create-onboarding-div").hide();
    }
    ///
    if (loginUserCode == "VP") {
        loginUserCode = "SYSADMIN";
        loginUserId = "1999999999";
    }
    function getActionButtons(record) {
        const id = record.rdsSuperProfileId;
        const url = `/Onboarding/OnboardingCreate?rdsSuperProfileId=${id}`; 
        const urlroi = `/Onboarding/RDSBusinessProposal?rdsSuperProfileId=${id}`; 

        return `
     
        <button onclick="window.location.href='${url}'" title="RDS / Super Profile" class="action-btn edit-btn" style="text-align:left;">
            <i class="fas fa-edit"></i> <span>Profile</span>
        </button>
          <button onclick="window.location.href='${urlroi}'" title="Business/ ROI Profile" class="action-btn edit-btn" style="
                margin-top: 5px;
                text-align: left;
          ">
            <i class="fas fa-edit"></i> <span>Business / ROI</span>
        </button>
    `;
    }


    // Function to get color for a given status
    function getStatusColor(statusText) {
        return statusColors[statusText] || "#95a5a6"; // default grey if unknown
    }

    function getreasonForAppointment(value) {
        return reasonForAppointments[value] || "Unknown";
    }
    function formatStatus(status, approvalStatus_Business) {
        if (typeof status === 'string') {
            const profilecolor = getStatusColor(status);
            const businessColor = getStatusColor(approvalStatus_Business);
            return ` 
            <div class="nested_row_tbl">
                <div class="nested_col_left">Profile:</div>
                <div class="nested_col_right" style="color:${profilecolor};"><small>${status}</small></div>
            </div>
            <div class="nested_row_tbl">
                <!--<div class="nested_col_left">RDS Business proposal:</div>-->
                <div class="nested_col_left">Proposal:</div>
                <div class="nested_col_right"><small style="color:${businessColor};">${approvalStatus_Business}</small></div>
            </div>
            
            `;
        }

    }

    //  Use native DataTables data option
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
                        return formatStatus(data, row.approvalStatus_Business);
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


    getOnboardingData();
    function getOnboardingData() {
        console.log(loginUserCode);
        console.log(loginUserId);
        var statusFilter = $("#ddlstatusFilter").val();
        let data = { USERTYPE: loginUserCode , USER_CODE: loginUserId, STATUS: statusFilter };
        console.log(data); 
        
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

