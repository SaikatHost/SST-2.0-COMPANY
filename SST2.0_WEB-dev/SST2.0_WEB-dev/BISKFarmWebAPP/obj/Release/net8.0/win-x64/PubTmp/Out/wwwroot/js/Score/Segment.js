let iconsBase64 = "";
let userId = '';
function resetformvalue() {
    $("#hdnSegmentId").val('');
    $("#Name").val('');
    $("#Description").val('');
    $("#IsActive").val('1');
    $(" #Name, #Description, #IsActive").removeClass("is-invalid");
    $(".invalid-feedback").text("").hide();
}
$(document).ready(function () {
    userId = localStorage.getItem('UserId');

    $(document).on('click', '.edit-btn', function () {
        let segmentId = $(this).data("id");
        resetformvalue();
        GetSegmentById(segmentId);
        $("#hdnSegmentId").val(segmentId);
      

        $('#edit_segment').addClass('show')
    })
    $(document).on('click', '#CreateSegment', function () {
        // Clear validation errors when opening the modal
        $("#segmentsaveBtn").text("Add");
        $('#currentEdit').text("Create New Segment");
        resetformvalue();
        $('#edit_segment').addClass('show')
    })
    $(document).on('click', '#segmentsaveBtn', function () {
        SaveSegment();
        /*$('#edit_segment').removeClass('show')*/

    })
    $(document).on('click', '.delete-btn', function () {
        let segmentId = $(this).data("id");
        Swal.fire({
            title: 'Are you sure you want to delete this?',
            showCancelButton: true,
            confirmButtonText: 'Yes, Delete',
            cancelButtonText: 'Cancel'
        }).then((result) => {
            if (result.isConfirmed) {
                DeleteSegment(segmentId);
            }
        })

        $('#edit_segment').removeClass('show')

    })
    $(document).on('click', '.btn-modal-close, .btn-cancel', function () {
        $('#edit_segment').removeClass('show');
    })

    getSegmentList();


    $("#SegmentSearch").on("keyup", function () {
        var value = $(this).val().toLowerCase();
        $("#segmentTable tbody tr").filter(function () {
            $(this).toggle($(this).text().toLowerCase().indexOf(value) > -1)
        });
    });
    $("#exportExcel").click(function () {
        exportTable("#segmentTable", "SegmentList", "excel");
    });

    $("#exportCsv").click(function () {
        exportTable("#segmentTable", "SegmentList", "csv");
    });

    $("#filter_status").on("change", function () {
        var selected = $(this).val();

        $("#segmentTable tbody tr").each(function () {
            var status = $(this).find("td:eq(5)").text().trim();
            // 👆 change eq(2) to the actual column index of "Status"

            if (selected === "1") {
                // Show all when --Select-- is chosen
                $(this).show();
            } else if (status === selected) {
                $(this).show();
            } else {
                $(this).hide();
            }
        });
    });
    // Add input/change event for new fields to clear errors
    $(document).on('input change', ' #Name, #Description, #IsActive', function () {
        var $el = $(this);
        var errorDiv = $('#' + $el.attr('id') + '-error');
        if ($el.val() && $el.val().trim() !== '') {
            $el.removeClass('is-invalid');
            errorDiv.text('').hide();
        }
    });






});



function bindSegmentPages(data) {
    let tbody = $("#segmentTable tbody");
    tbody.empty(); // clear old rows

    data.forEach(item => {
        let activeBadge = item.flag
            ? `<span class="badge bg-success">Active</span>`
            : `<span class="badge bg-danger">InActive</span>`;

        let row = `
            <tr>
             
                <td>${item.segmenT_ID}</td>
                <td>${item.name}</td>
                <td>${item.description}</td>\
                <td>${item.createD_DATE ? item.createD_DATE.split('T')[0] : 'N/A'}</td>
                <td>${item.updateD_DATE ? item.updateD_DATE.split('T')[0] : 'N/A'}</td>
                <td>${activeBadge}</td>
                <td>
                    <button class="action-btn edit-btn btn-outline" data-id="${item.segmenT_ID}">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    
                </td>
            </tr>
        `;
        //<button class="action-btn delete-btn" data-id="${item.id}">
        //    <i class="fas fa-times"></i> Delete
        //</button>
        tbody.append(row);
    });
}


let ddldataSegmentPermissions;

function getSegmentList() {

    let data = {
        searchGUID: null,
        searchTextParam1: "",
        searchTextParam2: "",
        searchTextParam3: "",
        searchNumParam1: null,
        searchBoolParam1: null
    };
    secureApiCall("Score/getSegments?userId=" + userId, "GET")
        .then(response => {
            if (response.isValid) {
                bindSegmentPages(response.lastCallData)
                //ddldataSegmentPermissions = response.lastCallData;
            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
        });


}
function GetSegmentById(segmentId) {
    let url = "Score/getSegmentById?Id=" + segmentId;
    secureApiCall(url, "GET")
        .then(response => {
            if (response.isValid) {
                var res = response.lastCallData;
                if (res) {
                    // Fill basic form fields
                    $("#Name").val(res.name);
                    $("#Description").val(res.description);
                    $("#IsActive").val(res.flag ? 1 : 0);
                    $("#hdnSegmentId").val(res.segmenT_ID);

                    $('#currentEdit').text("Segment Edit - " + res.name);

                    $("#segmentsaveBtn").text("Update");
                    $('#edit_segment').addClass('show')
                }

            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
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
function SaveSegment() {
    // Clear previous errors
    $(" #Name, #Description, #IsActive").removeClass("is-invalid");
    $(".invalid-feedback").text("").hide();
    // Define required fields for validation
    const requiredFields = [
        { id: 'Name', type: 'text', errorMessage: 'Name is required.' },
        { id: 'Description', type: 'text', errorMessage: 'Description is required.' },
        { id: 'IsActive', type: 'select', errorMessage: 'Status is required.' }
    ];
    let isValid = true;
    requiredFields.forEach(field => {
        if (!validateField(field)) isValid = false;
    });
    if (!isValid) return;


    let segmentRequest = {
        Id: $("#hdnSegmentId").val() || 0,
        Name: $("#Name").val(),
        Description: $("#Description").val(),
        Flag: $("#IsActive").val() == 1 ? 1 : 0,
        User_Id: parseInt(localStorage.getItem('UserId'))
    };
    let url = (segmentRequest.Id) ? 'updateSegment' : 'saveSegment';
    secureApiCall(`Score/${url}`, "POST", JSON.stringify(segmentRequest))
        .then(response => {
            if (response.isValid) {
                $('#edit_segment').removeClass('show');
                let alertmsg = 'The record has been saved successfully.';
                if (segmentRequest.Id > 0) {
                    alertmsg = 'The record has been updated successfully.';
                }
               
                iziToast.success({
                    title: 'Success',
                    message: alertmsg,
                    position: 'bottomRight',
                    timeout: 2000,
                    close: true,
                    onClosed: function () {
                        getSegmentList();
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
function DeleteSegment(permissionId) {
    let url = "Admin/DeleteSegmentPermission?permissionId=" + permissionId;
    secureApiCall(url, "PATCH", {})
        .then(response => {
            if (response.isValid) {

                Swal.fire({
                    title: "Deleted successfully!",
                    showCancelButton: false,
                    confirmButtonText: `OK`

                }).then((result) => {
                    if (result.isConfirmed) {
                        getSegmentList();

                    }
                })

            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
        });


}