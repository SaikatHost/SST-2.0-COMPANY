$(document).ready(function () {
    $("#exportCsv").click(function () {
        exportTable("#mappingTable", "UserDepartmentRoleList", "csv");
    });
    $(document).on('input change', '#userDropdown, #departmentDropdown, #roleDropdown, #UspUserId', function () {
        var $el = $(this);
        var errorDiv = $('#' + $el.attr('id') + '-error');
        if ($el.val() && $el.val().trim() !== '') {
            $el.removeClass('is-invalid');
            errorDiv.text('').hide();
        }
    });
    $(document).on('click', '.edit-btn', function () {
     
        getRole();
        getUser();
        
        let mappingId = $(this).data("id");
        GetMappingById(mappingId);
        $("#hdnMappingId").val(mappingId);
        $("#mappingsaveBtn").text("Update");
    })
    $(document).on('click', '#CreateMapping', function () {
     /*   getDepartment();*/
        getRole();
        getUser();
        $('#currentEdit').text("Add Mapping");
        $("#roleDropdown").val('');
        $("#departmentDropdown").empty();
        $("#userDropdown").val('');
        $("#dp_status").val('1');
        $("#mappingsaveBtn").text("Add");
        $('#edit_mapping').addClass('show')
    })
    $(document).on('click', '#mappingsaveBtn', function () {
        SaveMapping();
       /* $('#edit_mapping').removeClass('show')*/
    })
    $(document).on('click', '.delete-btn', function () {
        let mappingId = $(this).data("id");
        DeleteMapping(mappingId);
        $('#edit_mapping').removeClass('show')
    })
    $(document).on('click', '.btn-modal-close, .btn-cancel', function () {
        $('.dp_create_modal_bg').removeClass('show');
    })
    $("#userDropdown").on("change", function () {
        var selected = $(this).val();
        if (selected != "") {
            getDepartment();
        }
   
    });
    getMappingList();

    $("#mappingSearch").on("keyup", function () {
        var value = $(this).val().toLowerCase();
        $("#mappingTable tbody tr").filter(function () {
            $(this).toggle($(this).text().toLowerCase().indexOf(value) > -1)
        });
    });

    $("#exportExcel").click(function () {
        var exportData = [];
        $("#mappingTable tr").each(function () {
            var rowData = [];
            $(this).find("th, td").each(function (index, cell) {
                if (index !== $(this).parent().children().length - 1) {
                    rowData.push($(cell).text().trim());
                }
            });
            exportData.push(rowData);
        });
        var ws = XLSX.utils.aoa_to_sheet(exportData);
        var wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "MappingList");
        XLSX.writeFile(wb, "MappingList.xlsx");
    });
    $("#filter_status").on("change", function () {
        var selected = $(this).val();
        $("#mappingTable tbody tr").each(function () {
            var status = $(this).find("td:eq(4)").text().trim();
            if (selected === "1") {
                $(this).show();
            } else if (status === selected) {
                $(this).show();
            } else {
                $(this).hide();
            }
        });
    });
});
function getUser() {
    buildRequestDataForUserGetAll = {
        FilterData: {

            searchGUID: null,
            searchTextParam1: null,
            searchTextParam2: null,
            searchTextParam3: null,
            searchNumParam1: null,
            searchBoolParam1: null,
            SearchTextParam4: null,
            SearchTextParam5: null,
            SearchNumParam2: null,
            SearchBoolParam2: null

        }
    }
    secureApiCall("Admin/FilterLoginUserData", "POST", JSON.stringify(buildRequestDataForUserGetAll))
        .then(response => {
            if (response.isValid) {
                bindUser(response.lastCallData)
            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
        });
}
function bindUser(Users) {
    let container = $("#userDropdown");
    container.empty();
    container.append('<option value="">--Select user---</option>');
    Users.forEach(item => {
        var fullName = [item.firstName, item.middleName, item.lastName]
            .filter(s => s && s.trim() !== "")
            .join(" ");
        container.append(`<option value="${item.userId}">${fullName}</option>`);
    });
}
function bindRole(roles, selectedRoleId) {
    let container = $("#roleDropdown");
    container.empty();
    container.append('<option value="">--Select Role---</option>');
    roles.forEach(item => {
        container.append(`<option value="${item.roleId}">${item.roleName}</option>`);
    });
    if (selectedRoleId) {
        container.val(selectedRoleId).trigger("change");
    }
}
function getRole(selectedRoleId) {
    let data = {
        searchGUID: null,
        searchTextParam1: "",
        searchTextParam2: "",
        searchTextParam3: "",
        searchNumParam1: null,
        searchBoolParam1: null
    };
    secureApiCall("Admin/GetUserRoles", "POST", JSON.stringify(data))
        .then(response => {
            if (response.isValid) {
                bindRole(response.lastCallData, selectedRoleId)
            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
        });
}
function bindDepartment(departments, selectedDeptId) {
    let container = $("#departmentDropdown");
    container.empty();
    container.append('<option value="">--Select Department---</option>');
    departments.forEach(item => {
        container.append(`<option value="${item.deptId}">${item.deptName}</option>`);
    });
    if (selectedDeptId) {
        container.val(selectedDeptId).trigger("change");
    }
}
function getDepartment(selectedDeptId) {
    let data = {
        searchGUID: null,
        searchTextParam1: "",
        searchTextParam2: "",
        searchTextParam3: "",
        searchNumParam1: null,
        searchBoolParam1: null
    };
    let userid = $("#userDropdown").val();
    let url = "Admin/GetDepartmentByUserId?UserId=" + parseInt(userid);
    secureApiCall(url, "POST", JSON.stringify(data))
        .then(response => {
            if (response.isValid) {
                if (response.lastCallData != null) {
                    bindDepartment(response.lastCallData, selectedDeptId);
                }
              
            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
        });
}
function bindMappings(data) {
 
        let tbody = $("#mappingTable tbody");
        tbody.empty();
    
        data.forEach(item => {
            let activeBadge = item.isActive
                ? `<span class="badge bg-success">Active</span>`
                : `<span class="badge bg-danger">InActive</span>`;
            let row = `
                <tr>
                    <td>${item.userName}</td>
                    <td>${item.fullName}</td>
                    <td>${item.deptName}</td>
                    <td>${item.roleName}</td>
                    <td>${activeBadge}</td>
                    <td>
                        <button class="action-btn edit-btn btn-outline" data-id="${item.mappingId}">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="action-btn delete-btn" data-id="${item.mappingId}">
                            <i class="fas fa-times"></i> Delete
                        </button>
                    </td>
                </tr>
            `;
            tbody.append(row);
        });
    
}
function getMappingList() {
    let data = {
        searchGUID: null,
        searchTextParam1: "",
        searchTextParam2: "",
        searchTextParam3: "",
        searchNumParam1: null,
        searchBoolParam1: null
    };
    secureApiCall("Admin/GetUserDepartmentRoleList", "POST", JSON.stringify(data))
        .then(response => {
            if (response.isValid) {
                bindMappings(response.lastCallData)
            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
        });
}
function GetMappingById(mappingId) {
    let url = "Admin/GetUserDepartmentRoleById?MappingId=" + mappingId;
    secureApiCall(url, "POST", {})
        .then(response => {
            if (response.isValid) {
                var res = response.lastCallData;
                if (res) {
                    var data = Array.isArray(res) ? res[0] : res;
                    $("#userDropdown").val(data.userId);
                    getDepartment(data.deptId);
                    getRole(data.roleId);
                  /*  $("#departmentDropdown").val(data.deptId).trigger("change");*/
                    $("#dp_status").val(data.isActive ? "1" : "0");
                    $("#hdnMappingId").val(data.mappingId);
                    $('#currentEdit').text("Mapping Edit - " + data.userName);
                    $('#edit_mapping').addClass('show');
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

    // Remove previous error state
    $el.removeClass('is-invalid');
    errorDiv.text('').hide();

    // Select validation
    if (field.type === 'select' && (value === '' || value === null)) {
        hasError = true;
        $el.addClass('is-invalid');
        errorDiv.text(field.errorMessage || 'This field is required.').show();
    }
    // Text/email/password validation
    else if (field.type !== 'select' && (!value || value.trim() === '')) {
        hasError = true;
        $el.addClass('is-invalid');
        errorDiv.text(field.errorMessage || 'This field is required.').show();
    } else {
        $el.removeClass('is-invalid');
        errorDiv.text('').hide();
    }

    // Format validation
    if (!hasError && field.type === 'email' && value) {
        const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
        if (!emailPattern.test(value)) {
            hasError = true;
            $el.addClass('is-invalid');
            errorDiv.text('Please enter a valid email address.').show();
        }
    }
    if (!hasError && field.type === 'text' && field.id.toLowerCase().includes('phone') && value) {
        const phonePattern = /^[0-9]{10}$/;
        if (!phonePattern.test(value)) {
            hasError = true;
            $el.addClass('is-invalid');
            errorDiv.text('Please enter a valid 10-digit phone number.').show();
        }
    }
    if (!hasError && field.type === 'password' && value) {
        if (value.length < 6) {
            hasError = true;
            $el.addClass('is-invalid');
            errorDiv.text('Password must be at least 6 characters long.').show();
        }
    }

    return !hasError;
}

function SaveMapping() {
    // Clear previous errors
    $("#userDropdown, #departmentDropdown, #roleDropdown, #dp_status").removeClass("is-invalid");
    $(".invalid-feedback").text("").hide();

    // Define required fields for validation
    const requiredFields = [
        { id: 'userDropdown', type: 'select', errorMessage: 'User is required.' },
        { id: 'departmentDropdown', type: 'select', errorMessage: 'Department is required.' },
        { id: 'roleDropdown', type: 'select', errorMessage: 'Role is required.' },
        { id: 'dp_status', type: 'select', errorMessage: 'Status is required.' }
    ];
    let isValid = true;
    requiredFields.forEach(field => {
        if (!validateField(field)) isValid = false;
    });
    if (!isValid) return;

    let mappingRequest = {
        MappingId: $("#hdnMappingId").val() || 0,
        UserId: $("#userDropdown").val(),
        DeptId: $("#departmentDropdown").val(),
        RoleId: $("#roleDropdown").val(),
        IsActive: $("#dp_status").val() == 1 ? true : false,
        IsDeleted: false,
        ModifiedBy: parseInt(localStorage.getItem('UspUserid'))
    };

    secureApiCall("Admin/SaveUserDepartmentRole", "POST", JSON.stringify(mappingRequest))
        .then(response => {
            if (response.isValid) {
                $('#edit_mapping').removeClass('show');

                let alertmsg = 'Mapping added successfully!';
                if ($("#hdnMappingId").val() != "") {
                    alertmsg = 'Mapping updated successfully!';
                }
                iziToast.success({
                    title: 'Success',
                    message: alertmsg,
                    position: 'bottomRight',
                    timeout: 4000,
                    close: true,
                    onClosed: function () {
                        getMappingList();
                    }
                });
            }
            else if (!response.isValid && response.lastCallSecondData == 0)
            {
                iziToast.warning({
                    title: 'Notice',
                    message: 'Already mapped with user and role',
                   
                });
            }
            else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
        });
}
function DeleteMapping(mappingId) {
        Swal.fire({
            title: 'Are you sure you want to delete this?',
            showCancelButton: true,
            confirmButtonText: 'Yes, Delete',
            cancelButtonText: 'Cancel'
        }).then((result) => {
            if (result.isConfirmed) {
                let url = "Admin/DeleteUserDepartmentRole?MappingId=" + mappingId;
                secureApiCall(url, "PATCH", {})
                    .then(response => {
                        if (response.isValid) {
                            Swal.fire({
                                title: "deleted successfully !",
                                showCancelButton: false,
                                confirmButtonText: `OK`
                            }).then((result) => {
                                if (result.isConfirmed) {
                                    getMappingList();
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
        });
  
  
}