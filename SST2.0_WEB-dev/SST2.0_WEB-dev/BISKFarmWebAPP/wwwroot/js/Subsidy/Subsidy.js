let iconsBase64 = "";
let userId = '';
let subsidyTable;
function resetformvalue() {
    $("#hdnSubsidyId").val('');
    $("#Name").val('');
    $("#Description").val('');
    $("#IsActive").val('1');
    $(" #Name, #Description, #IsActive").removeClass("is-invalid");
    $(".invalid-feedback").text("").hide();
}
$(document).ready(function () {
    userId = localStorage.getItem('UspUserid');
    loginUserCode = localStorage.getItem('UspUseridUserCode');
   

    if (loginUserCode === 'ASM') {
        $('#asmCreateAlert').show();
    }
    $(document).on('click', '.edit-btn', function () {
        let subsidyId = $(this).data("id");
        resetformvalue();
        GetSubsidyById(subsidyId);
        $("#hdnSubsidyId").val(subsidyId);
      

        $('#edit_subsidy').addClass('show')
    })
    $(document).on('click', '#CreateSubsidy', function () {
        // Clear validation errors when opening the modal
        $("#subsidysaveBtn").text("Add");
        $('#currentEdit').text("Create New Subsidy");
        resetformvalue();
        $('#edit_subsidy').addClass('show')
    })
    $(document).on('click', '#subsidysaveBtn', function () {
        SaveSubsidy();
        /*$('#edit_subsidy').removeClass('show')*/

    })
    $(document).on('click', '.delete-btn', function () {
        let subsidyId = $(this).data("id");
        Swal.fire({
            title: 'Are you sure you want to delete this?',
            showCancelButton: true,
            confirmButtonText: 'Yes, Delete',
            cancelButtonText: 'Cancel'
        }).then((result) => {
            if (result.isConfirmed) {
                DeleteSubsidy(subsidyId);
            }
        })

        $('#edit_subsidy').removeClass('show')

    })
    $(document).on('click', '.btn-modal-close, .btn-cancel', function () {
        $('#edit_subsidy').removeClass('show');
    })

    getSubsidyList();


    $("#SubsidySearch").on("keyup", function () {
        if (subsidyTable) {
            subsidyTable.search(this.value).draw();
        }
    });
    $("#exportExcel").click(function () {
        exportTable("#subsidyTable", "SubsidyList", "excel");
    });

    $("#exportCsv").click(function () {
        exportTable("#subsidyTable", "SubsidyList", "csv");
    });
    $("#filter_status").on("change", function () {
        var selected = $(this).val();

        if (subsidyTable) {
            if (selected === "1" || selected === "" || selected === null) {
                subsidyTable.search("").draw();
            } else {
                subsidyTable.column(4).search(selected).draw();
            }
        }
    });
    $(document).on('input change', ' #Name, #Description, #IsActive', function () {
        var $el = $(this);
        var errorDiv = $('#' + $el.attr('id') + '-error');
        if ($el.val() && $el.val().trim() !== '') {
            $el.removeClass('is-invalid');
            errorDiv.text('').hide();
        }
    });






});


function bindSubsidyPages(data) {
    let tbody = $("#subsidyTable tbody");

    if ($.fn.DataTable.isDataTable('#subsidyTable')) {
        $('#subsidyTable').DataTable().clear().destroy();
    }

    tbody.empty(); 

    data.forEach(item => {
        let row = `
            <tr>
                <td>${item.rds_id}</td>
                <td>${item.bM_NAME}</td>
                <td>${item.asM_NAME}</td>
                <td>
                    ${item.rdS_NAME}
                    <br>
                    <b><small style="color:blue; font-weight:800">dt:- ${item.date_of_Entry ? item.date_of_Entry.split('T')[0] : 'N/A'}</small></b>
                    <br>
                    <b><small style="color:red; font-weight:800">Proposed Subsidy- ${item.rdsSubsidyProposed}</small></b>
                    <br>
                    ${(item?.rdsSubsidyProposed > 0) ? `
                    <b><small style="color:green; font-weight:800">Approved Subsidy- ${item.rdsSubsidyApproved}</small></b>
                    `: `
                    <b><small style="color:orange; font-weight:800">Approved Subsidy- ${item.rdsSubsidyApproved}</small></b>
                    `}
                </td>
                <td>`;

        if (item.approvalStatus == 'REJECT') {
            row += `<strong class="badge badge-danger">${item.approvalStatus}</strong>`;
        } else if (item.approvalStatus == 'WAITING') {
            row += `<strong class="badge badge-warning">${item.approvalStatus}</strong>`;
        } else {
            row += `<strong class="badge badge-success">${item.approvalStatus}</strong>`;
        }

        row += `</td>`;

        if (item.fullY_REJETCED_BM == 1) {
            row += `<td><strong class="badge badge-warning">Fully Rejected BM from Backend</strong></td>`;
        }
        else if (item.fullY_REJETCED_HOS == 1) {
            row += `<td><strong class="badge badge-warning">Fully Rejected HOS from Backend</strong></td>`;
        }
        else {
            row += `
                <td>
                    <a href="/Subsidy/Preview?id=${item.rdsBusinessProposalId}">
                        <button title="Edit/ View" class="btn btnView btn-sm btn-danger">
                            <i class="fas fa-edit"></i>
                        </button>
                    </a>
                </td>`;
        }

        row += `</tr>`;
        tbody.append(row);
    }); 
    subsidyTable = $('#subsidyTable').DataTable({
        destroy: true,
        pageLength: 10,
        lengthChange: false,
        searching: true,
        ordering: false,
        info: true,
        paging: true,
        dom: 'lrtip' 
    });
}

let ddldataSubsidyPermissions;

function getSubsidyList() {

    
    secureApiCall("SubsidyManagement/getSubsidies", "POST", JSON.stringify({ USERTYPE: loginUserCode, USER_CODE: userId }))
        .then(response => {
            if (response.isValid) {
                // console.log(response.lastCallData);
                bindSubsidyPages(response.lastCallData)
                //ddldataSubsidyPermissions = response.lastCallData;
            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
        });


}
function GetSubsidyById(subsidyId) {
    let url = "SubsidyManagement/getSubsidyById?Id=" + subsidyId;
    secureApiCall(url, "GET")
        .then(response => {
            if (response.isValid) {
                var res = response.lastCallData;
                if (res) {
                    // Fill basic form fields
                    $("#Name").val(res.name);
                    $("#Description").val(res.description);
                    $("#IsActive").val(res.flag ? 1 : 0);
                    $("#hdnSubsidyId").val(res.id);

                    $('#currentEdit').text("Subsidy Edit - " + res.name);

                    $("#subsidysaveBtn").text("Update");
                    $('#edit_subsidy').addClass('show')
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
function SaveSubsidy() {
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


    let subsidyRequest = {
        Id: $("#hdnSubsidyId").val() || 0,
        Name: $("#Name").val(),
        Description: $("#Description").val(),
        Flag: $("#IsActive").val() == 1 ? 1 : 0,
        User_Id: parseInt(localStorage.getItem('UserId'))
    };
    let url = (subsidyRequest.Id) ? 'updateSubsidy' : 'saveSubsidy';
    secureApiCall(`SubsidyManagement/${url}`, "POST", JSON.stringify(subsidyRequest))
        .then(response => {
            if (response.isValid) {
                $('#edit_subsidy').removeClass('show');
                let alertmsg = 'The record has been saved successfully.';
                if (subsidyRequest.Id > 0) {
                    alertmsg = 'The record has been updated successfully.';
                }
               
                iziToast.success({
                    title: 'Success',
                    message: alertmsg,
                    position: 'bottomRight',
                    timeout: 2000,
                    close: true,
                    onClosed: function () {
                        getSubsidyList();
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
function DeleteSubsidy(permissionId) {
    let url = "Admin/DeleteSubsidyPermission?permissionId=" + permissionId;
    secureApiCall(url, "PATCH", {})
        .then(response => {
            if (response.isValid) {

                Swal.fire({
                    title: "Deleted successfully!",
                    showCancelButton: false,
                    confirmButtonText: `OK`

                }).then((result) => {
                    if (result.isConfirmed) {
                        getSubsidyList();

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