let iconsBase64 = "";
function resetformvalue() {
    $("#PermissionKey").val('');
    $("#UniqueAccessCode").val('');
    $("#featurePermissionParentKeyDropdown").val('');
    $("#DisplayName").val('');
    $("#Module").val('');
    $("#PageUrl").val('');
    $("#Description").val('');
    $("#IsActive").val('1');
    $("#IconsPath").val('');
    $("#IconsPreview").val('');
    $("#PermissionKey, #UniqueAccessCode, #featurePermissionParentKeyDropdown, #DisplayName, #Module, #PageUrl, #Description, #IsActive").removeClass("is-invalid");
    $("#hdnFeatureId").val('');
    $(".invalid-feedback").text("").hide();
}
$(document).ready(function () {
    $(document).on('click', '.edit-btn', function () {
        let featureId = $(this).data("id");
        resetformvalue();
        GetFeatureById(featureId);
        $("#hdnFeatureId").val(featureId);
        bindFeatureDropdown(ddldataFeaturePermissions);
        
        $('#edit_feature').addClass('show')
    })
    $(document).on('click', '#CreateFeature', function () {
        // Clear validation errors when opening the modal
        $("#featuresaveBtn").text("Add");
        $('#currentEdit').text("Add Menu");
        resetformvalue();
        $("#IconsPreview").attr("src", "").hide();
        bindFeatureDropdown(ddldataFeaturePermissions);
        $('#edit_feature').addClass('show')
    })
    $(document).on('click', '#featuresaveBtn', function () {
        SaveFeature();
        /*$('#edit_feature').removeClass('show')*/

    })
    $(document).on('click', '.delete-btn', function () {
        let featureId = $(this).data("id");
        Swal.fire({
            title: 'Are you sure you want to delete this?',
            showCancelButton: true,
            confirmButtonText: 'Yes, Delete',
            cancelButtonText: 'Cancel'
        }).then((result) => {
            if (result.isConfirmed) {
                DeleteFeature(featureId);
            }
        })
       
        $('#edit_feature').removeClass('show')

    })
    $(document).on('click', '.btn-modal-close, .btn-cancel', function () {
        $('#edit_feature').removeClass('show');
    })

    getFeatureList();


    $("#FeatureSearch").on("keyup", function () {
        var value = $(this).val().toLowerCase();
        $("#featureTable tbody tr").filter(function () {
            $(this).toggle($(this).text().toLowerCase().indexOf(value) > -1)
        });
    });
    $("#exportExcel").click(function () {
        exportTable("#featureTable", "FeatureList", "excel");
    });

    $("#exportCsv").click(function () {
        exportTable("#featureTable", "FeatureList", "csv");
    });

    $("#filter_status").on("change", function () {
        var selected = $(this).val();

        $("#featureTable tbody tr").each(function () {
            var status = $(this).find("td:eq(3)").text().trim();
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
    $(document).on('input change', '#PermissionKey, #UniqueAccessCode, #featurePermissionParentKeyDropdown, #DisplayName, #Module, #PageUrl, #Description, #IsActive', function () {
        var $el = $(this);
        var errorDiv = $('#' + $el.attr('id') + '-error');
        if ($el.val() && $el.val().trim() !== '') {
            $el.removeClass('is-invalid');
            errorDiv.text('').hide();
        }
    });



 

    $("#IconsPath").on("change", function (e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function (evt) {
                iconsBase64 = evt.target.result.split(',')[1]; // get base64 string only
                $("#IconsPreview").attr("src", evt.target.result).show();
            };
            reader.readAsDataURL(file);
        } else {
            iconsBase64 = "";
            $("#IconsPreview").hide();
        }
    });
});



function bindFeaturePages(data) {
    let tbody = $("#featureTable tbody");
    tbody.empty(); // clear old rows

    data.forEach(item => {
        let activeBadge = item.isActive
            ? `<span class="badge bg-success">Active</span>`
            : `<span class="badge bg-danger">InActive</span>`;

        let row = `
            <tr>
             
                <td>${item.displayName}</td>
                <td>${item.module}</td>
                <td>${item.pageUrl}</td>
                <td>${activeBadge}</td>
                <td>
                    <button class="action-btn edit-btn btn-outline" data-id="${item.id}">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="action-btn delete-btn" data-id="${item.id}">
                        <i class="fas fa-times"></i> Delete
                    </button>
                </td>
            </tr>
        `;
        tbody.append(row);
    });
}

function bindFeatureDropdown(data) {
    let dropdown = $("#featurePermissionParentKeyDropdown");
    dropdown.empty(); // clear old options

    // Optional default option
    dropdown.append(`<option value="">-- Select Feature --</option>`);

    data.forEach(item => {
        if (item.permissionKey && item.permissionKey.trim() !== "") {
            let option = `<option value="${item.permissionKey}">${item.displayName}</option>`;
            dropdown.append(option);
        }
    });
}
let ddldataFeaturePermissions;

function getFeatureList() {

    let data = {
        searchGUID: null,
        searchTextParam1: "",
        searchTextParam2: "",
        searchTextParam3: "",
        searchNumParam1: null,
        searchBoolParam1: null
    };
    secureApiCall("Admin/GetFeaturePermissions", "POST", JSON.stringify(data))
        .then(response => {
            if (response.isValid) {
                bindFeaturePages(response.lastCallData)
                ddldataFeaturePermissions =response.lastCallData;
            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
        });


}
function GetFeatureById(featureId) {
    let url = "Admin/GetFeaturePermissionsById?Id=" + featureId;
    secureApiCall(url, "POST", {})
        .then(response => {
            if (response.isValid) {
                var res = response.lastCallData;
                if (res) {
                    // Fill basic form fields
                    $("#PermissionKey").val(res.permissionKey);
                    $("#UniqueAccessCode").val(res.uniqueAccessCode);
                    $("#featurePermissionParentKeyDropdown").val(res.permissionParentKey);
                    $("#DisplayName").val(res.displayName);
                    $("#Module").val(res.module);
                    $("#PageUrl").val(res.pageUrl);
                    $("#Description").val(res.description);
                    $("#IsActive").val(res.isActive ? "1" : "0");
                    $("#hdnFeatureId").val(res.id);
                    if (res.iconsPath != '') {
                        let url = API_BASE_URLUploadedFiles + res.iconsPath;
                        $("#IconsPreview").attr("src", url).show();
                    } else {
                        $("#IconsPreview").hide();
                    }
                    $('#currentEdit').text("Menu Edit - " + res.displayName);
                
                    $("#featuresaveBtn").text("Update");
                    $('#edit_feature').addClass('show')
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
function SaveFeature() {
    // Clear previous errors
    $("#PermissionKey, #UniqueAccessCode, #featurePermissionParentKeyDropdown, #DisplayName, #Module, #PageUrl, #Description, #IsActive").removeClass("is-invalid");
    $(".invalid-feedback").text("").hide();
    // Define required fields for validation
    const requiredFields = [
        { id: 'PermissionKey', type: 'text', errorMessage: 'Permission Key is required.' },
        //{ id: 'UniqueAccessCode', type: 'text', errorMessage: 'Unique Access Code is required.' },
        //{ id: 'PermissionParentKey', type: 'text', errorMessage: 'Permission Parent Key is required.' },
        { id: 'DisplayName', type: 'text', errorMessage: 'Display Name is required.' },
        { id: 'Module', type: 'text', errorMessage: 'Module is required.' },
        { id: 'PageUrl', type: 'text', errorMessage: 'Page URL is required.' },
        { id: 'Description', type: 'text', errorMessage: 'Description is required.' },
        { id: 'IsActive', type: 'select', errorMessage: 'Status is required.' }
    ];
    let isValid = true;
    requiredFields.forEach(field => {
        if (!validateField(field)) isValid = false;
    });
    if (!isValid) return;


    let featureRequest = {
        Id: $("#hdnFeatureId").val() || 0,
        PermissionKey: $("#PermissionKey").val(),
        UniqueAccessCode: $("#UniqueAccessCode").val(),
        PermissionParentKey: $("#featurePermissionParentKeyDropdown").val(),
        DisplayName: $("#DisplayName").val(),
        Module: $("#Module").val(),
        PageUrl: $("#PageUrl").val(),
        Description: $("#Description").val(),
        IsActive: $("#IsActive").val() == 1 ? true : false,
        IconsPath: iconsBase64, // <-- pass base64 string
        ModifiedBy: parseInt(localStorage.getItem('UspUserid'))
    };
    secureApiCall("Admin/SaveFeaturePermission", "POST", JSON.stringify(featureRequest))
        .then(response => {
            if (response.isValid) {
                $('#edit_feature').removeClass('show');
                let alertmsg = 'The record has been saved successfully.';
                if (featureRequest.Id > 0) {
                    alertmsg = 'The record has been updated successfully.';
                }
                //Swal.fire({
                //    title: alertmsg,
                //    showCancelButton: false,
                //    confirmButtonText: `OK`
                //}).then((result) => {
                //    if (result.isConfirmed) {
                //        getFeatureList();
                //    }
                //})
                iziToast.success({
                    title: 'Success',
                    message: alertmsg,
                    position: 'bottomRight',
                    timeout: 4000,
                    close: true,
                    onClosed: function () {
                        getFeatureList();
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
function DeleteFeature(permissionId) {
    let url = "Admin/DeleteFeaturePermission?permissionId=" + permissionId;
    secureApiCall(url, "PATCH", {})
        .then(response => {
            if (response.isValid) {

                Swal.fire({
                    title: "Deleted successfully!",
                    showCancelButton: false,
                    confirmButtonText: `OK`

                }).then((result) => {
                    if (result.isConfirmed) {
                        getFeatureList();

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