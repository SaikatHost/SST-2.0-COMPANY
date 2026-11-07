function resetformvalue() {
    $("#IconsPath").val('');
    $("#IconsPreview").val('');
    $(".invalid-feedback").text("").hide();
}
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
let userId = "";

$(document).ready(function () {
    $(document).on('click', '#UploadProduct', function () {
        $type = $(this).data('type');
        // Clear validation errors when opening the modal
        $btnName = ($type == 'target') ? 'Upload' : 'Upload';
        $title = ($type == 'target') ? 'Upload Target' : 'Upload Product';
        if ($type == 'target') {
            $("#productUploadBtn").hide();
            $("#product_format").hide();
            $("#targetUploadBtn").show();
            $("#target_format").show();

        } else {
            $("#productUploadBtn").show();
            $("#product_format").show();
            $("#targetUploadBtn").hide();
            $("#target_format").hide();
        }
        $("#targetUploadBtn").text($btnName);
        $('#currentEdit').text($title);
        resetformvalue();
        $("#IconsPreview").attr("src", "").hide();
        $('#upload_product_target').addClass('show')
    })
    $(document).on('click', '.btn-modal-close, .btn-cancel', function () {
        $('#upload_product_target').removeClass('show');
    })
    $(document).on('click', '#targetUploadBtn', function () {
        UploadProductTarget();

    })
    $(document).on('click', '#productUploadBtn', function () {
        //UploadProductTarget();

    })
    loginUserId = localStorage.getItem('UspUserid');
    loginUserCode = localStorage.getItem('UspUseridUserCode');
    userId = localStorage.getItem('UserId');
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
                { data: 'iteM_ID', defaultContent: 'N/A' },
                { data: 'iteM_CODE', defaultContent: 'N/A' },
                {
                    data: 'iteM_DESC', defaultContent: 'N/A',
                },
                { data: 'iteM_CAT', defaultContent: 'N/A' },
                { data: 'iteM_BRAND', defaultContent: 'N/A' },
                { data: 'iteM_SUB_CAT', defaultContent: 'N/A' },
                { data: 'iteM_SUB_CAT_NAME', defaultContent: 'N/A' },
                { data: 'iteM_SUB_CAT_DESC', defaultContent: 'N/A' }
                
            ],
            pageLength: 10,
            lengthChange: false
        });

        //,
        //{
        //    data: 'approvalStatus',
        //        defaultContent: '',
        //            render: function (data, type, row) {
        //                return formatStatus(data, row.approvalStatus_Business);
        //            }
        //},
        //{
        //    data: null,
        //        orderable: false,
        //            render: function (data, type, row) {
        //                return getActionButtons(row);
        //            }
        //}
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

        getProductData();
    });


    getProductData();
    function getProductData() {
        var statusFilter = $("#ddlstatusFilter").val();
        let data = { USERTYPE: loginUserCode, USER_CODE: loginUserId, STATUS: statusFilter };

        secureApiCall("Product/getAllProducts?userId=" + userId)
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
    function validateField(field) {
        const $el = $('#' + field.id);
        let errorDiv = $('#' + field.id + '-error');
        let value = $el.val();
        let hasError = false;
        $el.removeClass('is-invalid');
        errorDiv.text('').hide();
        if (field.type === 'select' && (value === '' || value === null)) {
            hasError = true;
            $el.addClass('is-invalid');
            errorDiv.text(field.errorMessage || 'This field is required.').show();
        } else if (field.type !== 'select' && (!value || value.trim() === '')) {
            hasError = true;
            $el.addClass('is-invalid');
            errorDiv.text(field.errorMessage || 'This field is required.').show();
        } else {
            $el.removeClass('is-invalid');
            errorDiv.text('').hide();
        }
        return !hasError;
    }
    function UploadProductTarget() {
        // Clear previous errors
        $("#IconsPath").removeClass("is-invalid");
        $(".invalid-feedback").text("").hide();
        // Define required fields for validation
        const requiredFields = [
            { id: 'IconsPath', type: 'text', errorMessage: 'File is required.' },
        ];
        let isValid = true;
        requiredFields.forEach(field => {
            if (!validateField(field)) isValid = false;
        });
        if (!isValid) return;
        var formData = new FormData();
        formData.append('SOURCE_ID', userId);

        const targetFile = document.getElementById("IconsPath").files[0];
        if (targetFile) {
            formData.append("EXCEL_FILE", targetFile);
        } else {
            formData.append("EXCEL_FILE", null);
        }

       
        callApiWithFiles("Target/uploadTarget", "POST", formData)
            .then(response => {
                console.log(response);
                if (response.isValid) {
                    $('#upload_product_target').removeClass('show');
                    let alertmsg = 'The target has been saved successfully.';
                    //if (featureRequest.Id > 0) {
                    //    alertmsg = 'The target has been updated successfully.';
                    //}
                    iziToast.success({
                        title: 'Success',
                        message: alertmsg,
                        position: 'bottomRight',
                        timeout: 4000,
                        close: true,
                        onClosed: function () {
                            getProductData();
                        }
                    });
                } else {
                    alert(response.errorMsg || 'Something went wrong');
                }
            })
            .catch(error => {
                console.error("API Error:", error);
            });
    }
});

