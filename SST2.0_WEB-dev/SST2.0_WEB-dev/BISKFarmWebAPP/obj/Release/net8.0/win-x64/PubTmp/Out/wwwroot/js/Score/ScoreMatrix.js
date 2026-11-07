let iconsBase64 = "";
let userId = '';
function resetformvalue() {
    $("#scoreCardSegmentDropdown").val('');
    $("#Name").val('');
    $("#Module").val('');
    $("#Description").val('');
    $("#IsActive").val('1');
    $(" #scoreCardSegmentDropdown, #Name, #Description, #IsActive").removeClass("is-invalid");
    $(".invalid-feedback").text("").hide();
}
$(document).ready(function () {
    userId = localStorage.getItem('UserId');
 
    $(document).on('click', '.edit-btn1', function () {
        let scoreCardId = $(this).data("id");
        resetformvalue();
        GetScoreCardById(scoreCardId);
        $("#hdnScoreCardId").val(scoreCardId);
        //bindScoreCardDropdown(ddldataScoreCardPermissions);

        $('#edit_scoreCard').addClass('show')
    })
    $(document).on('click', '#CreateScoreCard', function () {
        // Clear validation errors when opening the modal
        $("#scoreCardsaveBtn").text("Add");
        $('#currentEdit').text("Create New ScoreCard");
        resetformvalue();
        //bindScoreCardDropdown(ddldataScoreCardPermissions);
        $('#edit_scoreCard').addClass('show')
    })
    $(document).on('click', '#scoreCardsaveBtn', function () {
        SaveScoreCard();
        /*$('#edit_scoreCard').removeClass('show')*/

    })
    $(document).on('click', '.delete-btn', function () {
        let scoreCardId = $(this).data("id");
        Swal.fire({
            title: 'Are you sure you want to delete this?',
            showCancelButton: true,
            confirmButtonText: 'Yes, Delete',
            cancelButtonText: 'Cancel'
        }).then((result) => {
            if (result.isConfirmed) {
                DeleteScoreCard(scoreCardId);
            }
        })

        $('#edit_scoreCard').removeClass('show')

    })
    $(document).on('click', '.btn-modal-close, .btn-cancel', function () {
        $('#edit_scoreCard').removeClass('show');
    })

    getScoreCardList();


    $("#ScoreCardSearch").on("keyup", function () {
        var value = $(this).val().toLowerCase();
        $("#scoreCardTable tbody tr").filter(function () {
            $(this).toggle($(this).text().toLowerCase().indexOf(value) > -1)
        });
    });
    $("#exportExcel").click(function () {
        exportTable("#scoreCardTable", "ScoreCardList", "excel");
    });

    $("#exportCsv").click(function () {
        exportTable("#scoreCardTable", "ScoreCardList", "csv");
    });

    $("#filter_status").on("change", function () {
        var selected = $(this).val();

        $("#scoreCardTable tbody tr").each(function () {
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
    $(document).on('input change', '#scoreCardSegmentDropdown, #Name, #Description, #IsActive', function () {
        var $el = $(this);
        var errorDiv = $('#' + $el.attr('id') + '-error');
        if ($el.val() && $el.val().trim() !== '') {
            $el.removeClass('is-invalid');
            errorDiv.text('').hide();
        }
    });





   
});



function bindScoreCardPages(data) {
    let tbody = $("#scoreCardTable tbody");
    tbody.empty(); // clear old rows

    data.forEach(item => {
        let activeBadge = item.flag
            ? `<span class="badge bg-success">Active</span>`
            : `<span class="badge bg-danger">InActive</span>`;
	
        let row = `
            <tr>
             
                <td>${item.id}</td>
                <td>${item.financiaL_YEAR}</td>
                <td>${item.positioN_CODE}</td>
                <td>${item.region}</td>
                <td>${activeBadge}</td>
                <td>${(item.createD_DATE) ? item.createD_DATE.split('T')[0] : 'N/A'}</td>
                <td>${(item.updateD_DATE) ? item.updateD_DATE.split('T')[0] : 'N/A'}</td>
                <td>
                   
                     <a href="/Score/Edit?matrixId=${item.id}"    class="action-btn btn-outline" >
                            <i class="fas fa-edit"></i> Edit
                     </a>
                </td>
            </tr>
        `;
        
        tbody.append(row);
    });
}

function bindScoreCardDropdown(data) {
    let dropdown = $("#scoreCardSegmentDropdown");
    dropdown.empty(); // clear old options

    // Optional default option
    dropdown.append(`<option value="">-- Select ScoreCard --</option>`);

    data.forEach(item => {
        if (item.permissionKey && item.permissionKey.trim() !== "") {
            let option = `<option value="${item.permissionKey}">${item.Name}</option>`;
            dropdown.append(option);
        }
    });
}
let ddldataScoreCardPermissions;

function getScoreCardList() {

    let data = {
        searchGUID: null,
        searchTextParam1: "",
        searchTextParam2: "",
        searchTextParam3: "",
        searchNumParam1: null,
        searchBoolParam1: null
    };
    secureApiCall("Score/getScoreMatrixs?userId="+userId, "GET")
        .then(response => {
            if (response.isValid) {
                bindScoreCardPages(response.lastCallData)
                //ddldataScoreCardPermissions = response.lastCallData;
            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
        });


}
function GetScoreCardById(scoreCardId) {
    let url = "Score/getScoreCardById?Id=" + scoreCardId;
    secureApiCall(url, "GET")
        .then(response => {
            if (response.isValid) {
                var res = response.lastCallData;
                if (res) {
                    // Fill basic form fields
                    $("#scoreCardSegmentDropdown").val(res.segment);
                    $("#Name").val(res.name);
                    $("#Description").val(res.description);
                    $("#IsActive").val(res.flag ? 1 : 0);
                    $("#hdnScoreCardId").val(res.id);
                    
                    $('#currentEdit').text("ScoreCard Edit - " + res.name);

                    $("#scoreCardsaveBtn").text("Update");
                    $('#edit_scoreCard').addClass('show')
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
function SaveScoreCard() {
    // Clear previous errors
    $(" #scoreCardSegmentDropdown, #Name, #Description, #IsActive").removeClass("is-invalid");
    $(".invalid-feedback").text("").hide();
    // Define required fields for validation
    const requiredFields = [
        { id: 'scoreCardSegmentDropdown', type: 'text', errorMessage: 'Segment is required.' },
        { id: 'Name', type: 'text', errorMessage: 'Name is required.' },
        { id: 'Description', type: 'text', errorMessage: 'Description is required.' },
        { id: 'IsActive', type: 'select', errorMessage: 'Status is required.' }
    ];
    let isValid = true;
    requiredFields.forEach(field => {
        if (!validateField(field)) isValid = false;
    });
    if (!isValid) return;


    let scoreCardRequest = {
        Id: $("#hdnScoreCardId").val() || 0,
        Segment: $("#scoreCardSegmentDropdown").val(),
        Name: $("#Name").val(),
        Description: $("#Description").val(),
        Flag: $("#IsActive").val() == 1 ? 1 : 0,
        User_Id: parseInt(localStorage.getItem('UserId'))
    };
 
    let url = (scoreCardRequest.Id) ? 'updateScoreCard' : 'saveScoreCard';
    secureApiCall(`Score/${url}`, "POST", JSON.stringify(scoreCardRequest))
        .then(response => {
            if (response.isValid) {
                $('#edit_scoreCard').removeClass('show');
                let alertmsg = 'The record has been saved successfully.';
                if (scoreCardRequest.Id > 0) {
                    alertmsg = 'The record has been updated successfully.';
                }
                //Swal.fire({
                //    title: alertmsg,
                //    showCancelButton: false,
                //    confirmButtonText: `OK`
                //}).then((result) => {
                //    if (result.isConfirmed) {
                //        getScoreCardList();
                //    }
                //})
                iziToast.success({
                    title: 'Success',
                    message: alertmsg,
                    position: 'bottomRight',
                    timeout: 4000,
                    close: true,
                    onClosed: function () {
                        getScoreCardList();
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
function DeleteScoreCard(permissionId) {
    let url = "Admin/DeleteScoreCardPermission?permissionId=" + permissionId;
    secureApiCall(url, "PATCH", {})
        .then(response => {
            if (response.isValid) {

                Swal.fire({
                    title: "Deleted successfully!",
                    showCancelButton: false,
                    confirmButtonText: `OK`

                }).then((result) => {
                    if (result.isConfirmed) {
                        getScoreCardList();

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