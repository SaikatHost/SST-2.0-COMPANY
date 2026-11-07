let iconsBase64 = "";
let userId = '';
let availableSegments = [];
function resetformvalue() {

    $("#hdnAttributeId").val('');
    $("#Name").val('');
    $("#Module").val('');
    $("#Description").val('');
    $("#IsActive").val('1');
    $(" #attributeSegmentDropdown, #Name, #Description, #IsActive").removeClass("is-invalid");
    $(".invalid-feedback").text("").hide();
}
$(document).ready(function () {
    userId = localStorage.getItem('UserId');
    
    $(document).on('click', '.edit-btn', function () {
        let attributeId = $(this).data("id");
        resetformvalue();
        GetAttributeById(attributeId);
        $("#hdnAttributeId").val(attributeId);

        $('#edit_attribute').addClass('show')
    })
    $(document).on('click', '#CreateAttribute', function () {
        // Clear validation errors when opening the modal
        $("#attributesaveBtn").text("Add");
        $('#currentEdit').text("Create New Attribute");
        resetformvalue();
        populateDropdown(availableSegments, '#attributeSegmentDropdown', 'Select Segment', '');
        $('#edit_attribute').addClass('show');
    })
    $(document).on('click', '#attributesaveBtn', function () {
        SaveAttribute();
        /*$('#edit_attribute').removeClass('show')*/

    })
    $(document).on('click', '.delete-btn', function () {
        let attributeId = $(this).data("id");
        Swal.fire({
            title: 'Are you sure you want to delete this?',
            showCancelButton: true,
            confirmButtonText: 'Yes, Delete',
            cancelButtonText: 'Cancel'
        }).then((result) => {
            if (result.isConfirmed) {
                DeleteAttribute(attributeId);
            }
        })

        $('#edit_attribute').removeClass('show')

    })
    $(document).on('click', '.btn-modal-close, .btn-cancel', function () {
        $('#edit_attribute').removeClass('show');
    })
   
    getScoreSegments();
    getAttributeList();
    


    $("#AttributeSearch").on("keyup", function () {
        var value = $(this).val().toLowerCase();
        $("#attributeTable tbody tr").filter(function () {
            $(this).toggle($(this).text().toLowerCase().indexOf(value) > -1)
        });
    });
    $("#exportExcel").click(function () {
        exportTable("#attributeTable", "AttributeList", "excel");
    });

    $("#exportCsv").click(function () {
        exportTable("#attributeTable", "AttributeList", "csv");
    });

    $("#filter_status").on("change", function () {
        var selected = $(this).val();

        $("#attributeTable tbody tr").each(function () {
            var status = $(this).find("td:eq(6)").text().trim();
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
    $(document).on('input change', '#attributeSegmentDropdown, #Name, #Description, #IsActive', function () {
        var $el = $(this);
        var errorDiv = $('#' + $el.attr('id') + '-error');
        if ($el.val() && $el.val().trim() !== '') {
            $el.removeClass('is-invalid');
            errorDiv.text('').hide();
        }
    });





   
});



function bindAttributePages(data) {
    let tbody = $("#attributeTable tbody");
    tbody.empty(); // clear old rows

    data.forEach(item => {
        let activeBadge = item.flag
            ? `<span class="badge bg-success">Active</span>`
            : `<span class="badge bg-danger">InActive</span>`;

        let row = `
            <tr>
             
                <td>${item.id}</td>
                <td>${item.segment}</td>
                <td>${item.name}</td>
                <td>${item.description}</td>\
                <td>${item.createD_DATE ? item.createD_DATE.split('T')[0] : 'N/A'}</td>
                <td>${item.updateD_DATE ? item.updateD_DATE.split('T')[0] : 'N/A'}</td>
                <td>${activeBadge}</td>
                <td>
                    <button class="action-btn edit-btn btn-outline" data-id="${item.id}">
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
function populateDropdown(data, id, firstoption, selectedValue = '') {
    const $dropdown = $(id);
    $dropdown.empty();
    $dropdown.append('<option value="">' + firstoption + '</option>');

    data.forEach(item => {
        const value = item.name;
        const text = item.name;
        const selected = (selectedValue && selectedValue.toString() === value.toString()) ? 'selected' : '';
        $dropdown.append(`<option value="${value}" ${selected}>${text}</option>`);
    });
}

 function getScoreSegments() {

     secureApiCall(`Score/getSegmentsByFlag?userId=${userId}&flag=1` , "GET")
        .then(response => {
            if (response.isValid) {
                availableSegments = response.lastCallData;
                console.log(availableSegments);
            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
        });


}
let ddldataAttributePermissions;

function getAttributeList() {

    let data = {
        searchGUID: null,
        searchTextParam1: "",
        searchTextParam2: "",
        searchTextParam3: "",
        searchNumParam1: null,
        searchBoolParam1: null
    };
    secureApiCall("Score/getAttributes?userId="+userId, "GET")
        .then(response => {
            console.log(response);
            if (response.isValid) {
                bindAttributePages(response.lastCallData)
                //ddldataAttributePermissions = response.lastCallData;
            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
        });


}
function GetAttributeById(attributeId) {
    let url = "Score/getAttributeById?Id=" + attributeId;
    secureApiCall(url, "GET")
        .then(response => {
            if (response.isValid) {
                var res = response.lastCallData;
                if (res) {
                    // Fill basic form fields
                    
                    $("#Name").val(res.name);
                    $("#Description").val(res.description);
                    $("#IsActive").val(res.flag ? 1 : 0);
                    $("#hdnAttributeId").val(res.id);

                    populateDropdown(availableSegments, '#attributeSegmentDropdown', 'Select Segment', res.segment);
                    
                    $('#currentEdit').text("Attribute Edit - " + res.name);

                    $("#attributesaveBtn").text("Update");
                    $('#edit_attribute').addClass('show')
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
function SaveAttribute() {
    // Clear previous errors
    $(" #attributeSegmentDropdown, #Name, #Description, #IsActive").removeClass("is-invalid");
    $(".invalid-feedback").text("").hide();
    // Define required fields for validation
    const requiredFields = [
        { id: 'attributeSegmentDropdown', type: 'text', errorMessage: 'Segment is required.' },
        { id: 'Name', type: 'text', errorMessage: 'Name is required.' },
        { id: 'Description', type: 'text', errorMessage: 'Description is required.' },
        { id: 'IsActive', type: 'select', errorMessage: 'Status is required.' }
    ];
    let isValid = true;
    requiredFields.forEach(field => {
        if (!validateField(field)) isValid = false;
    });
    if (!isValid) return;


    let attributeRequest = {
        Id: $("#hdnAttributeId").val() || 0,
        Segment: $("#attributeSegmentDropdown").val(),
        Name: $("#Name").val(),
        Description: $("#Description").val(),
        Flag: $("#IsActive").val() == 1 ? 1 : 0,
        User_Id: parseInt(localStorage.getItem('UserId'))
    };
    let url = (attributeRequest.Id) ? 'updateAttribute' : 'saveAttribute';
    secureApiCall(`Score/${url}`, "POST", JSON.stringify(attributeRequest))
        .then(response => {
            if (response.isValid) {
                $('#edit_attribute').removeClass('show');
                let alertmsg = 'The record has been saved successfully.';
                if (attributeRequest.Id > 0) {
                    alertmsg = 'The record has been updated successfully.';
                }
                //Swal.fire({
                //    title: alertmsg,
                //    showCancelButton: false,
                //    confirmButtonText: `OK`
                //}).then((result) => {
                //    if (result.isConfirmed) {
                //        getAttributeList();
                //    }
                //})
                iziToast.success({
                    title: 'Success',
                    message: alertmsg,
                    position: 'bottomRight',
                    timeout: 4000,
                    close: true,
                    onClosed: function () {
                        getAttributeList();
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
function DeleteAttribute(permissionId) {
    let url = "Admin/DeleteAttributePermission?permissionId=" + permissionId;
    secureApiCall(url, "PATCH", {})
        .then(response => {
            if (response.isValid) {

                Swal.fire({
                    title: "Deleted successfully!",
                    showCancelButton: false,
                    confirmButtonText: `OK`

                }).then((result) => {
                    if (result.isConfirmed) {
                        getAttributeList();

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