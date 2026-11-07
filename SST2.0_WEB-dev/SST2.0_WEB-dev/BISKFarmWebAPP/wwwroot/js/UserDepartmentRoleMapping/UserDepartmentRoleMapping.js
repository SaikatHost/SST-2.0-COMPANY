    let mappingDataTable = null;

    // Select2 Dropdown Counter Handler
    function updateSelectionCount($select, singular, plural) {
        let rawVals = $select.val() || [];
    let vals = Array.isArray(rawVals) ? rawVals.filter(x => x && x !== "") : (rawVals ? [rawVals] : []);
    let count = vals.length;
    let $container = $select.next('.select2-container');
    let $rendered = $container.find('.select2-selection__rendered');

    $rendered.find('.select2-custom-counter').remove();

    if (count > 0) {
        $rendered.find('.select2-selection__choice').hide();
    let label = count === 1 ? `1 ${singular} Selected` : `${count} ${plural} Selected`;
    $rendered.prepend(`
    <li class="select2-custom-counter" style="list-style: none; display: inline-flex; align-items: center; margin: 3px 4px;">
        <span style="background: #e7f1ff; color: #0d6efd; border: 1px solid #b6d4fe; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: 600;">
            <i class="fas fa-check-circle me-1"></i> ${label}
        </span>
    </li>
    `);
    }
}

    function initSelect2Dropdowns() {
    if ($.fn.select2) {
        $('#userDropdown').select2({
            placeholder: "--Select User(s)---",
            allowClear: true,
            closeOnSelect: false, // Dropdown band nahi hoga select karne par
            dropdownParent: $('#edit_mapping'),
            width: '100%'
        });

    $('#departmentDropdown').select2({
        placeholder: "--Select Department(s)---",
    allowClear: true,
    closeOnSelect: false, // Dropdown band nahi hoga select karne par
    dropdownParent: $('#edit_mapping'),
    width: '100%'
        });
    }
}

    $(document).ready(function () {

        initMappingDataTable();
    initSelect2Dropdowns();

    // Select2 Change Events with Counter
    $('#userDropdown').on('change select2:select select2:unselect', function () {
        let val = $(this).val();
        if (val && (Array.isArray(val) ? val.length > 0 : val.trim() !== '')) {
        $(this).removeClass('is-invalid');$(this).next('.select2-container').removeClass('is-invalid');
    $('#' + $(this).attr('id') + '-error').text('').hide();
        }
    updateSelectionCount($(this), 'User', 'Users');
    });

    $('#departmentDropdown').on('change select2:select select2:unselect', function () {
        let val = $(this).val();
        if (val && (Array.isArray(val) ? val.length > 0 : val.trim() !== '')) {
        $(this).removeClass('is-invalid');$(this).next('.select2-container').removeClass('is-invalid');
    $('#' + $(this).attr('id') + '-error').text('').hide();
        }
    updateSelectionCount($(this), 'Department', 'Departments');
    });

    $("#exportCsv").click(function () {
        exportTable("#mappingTable", "UserDepartmentRoleList", "csv");
    });

    $(document).on('input change', '#roleDropdown, #UspUserId', function () {
        var $el =$(this);
    var errorDiv = $('#' + $el.attr('id') + '-error');
    if ($el.val() && $el.val().trim() !== '') {$el.removeClass('is-invalid');
    errorDiv.text('').hide();
        }
    });

    $(document).on('click', '.edit-btn', function () {
        let mappingId = $(this).data("id");
    $("#hdnMappingId").val(mappingId);
    $("#mappingsaveBtn").text("Update");
    GetMappingById(mappingId);
    });

    $(document).on('click', '#CreateMapping', function () {
        getRole();
    getUser();
    $('#currentEdit').text("Add Mapping");
    $("#roleDropdown").val('');

    $("#departmentDropdown").empty().append('<option disabled>Loading departments...</option>').trigger('change');
    $("#userDropdown").val(null).trigger('change');
    $('.select2-custom-counter').remove();

    $("#dp_status").val('1');
    $("#hdnMappingId").val('');
    $("#mappingsaveBtn").text("Add");

    $('.is-invalid').removeClass('is-invalid');
    $('.select2-container').removeClass('is-invalid');$('.invalid-feedback').text('').hide();

    $('#edit_mapping').addClass('show');

    setTimeout(function () {
        initSelect2Dropdowns();
        }, 150);
    });

    $(document).on('click', '#mappingsaveBtn', function () {
        SaveMapping();
    });

    $(document).on('click', '.delete-btn', function () {
        let mappingId = $(this).data("id");
    DeleteMapping(mappingId);
    $('#edit_mapping').removeClass('show');
    });

    $(document).on('click', '.btn-modal-close, .btn-cancel', function () {$('.dp_create_modal_bg').removeClass('show');
    });

    // Pehle selected user ke departments load karein
    $("#userDropdown").on("change", function () {
        var selected = $(this).val();
        if (selected && selected.length > 0) {
        let firstSelectedUser = Array.isArray(selected) ? selected[0] : selected;
    getDepartment(firstSelectedUser);
        } else {
        $("#departmentDropdown").empty().trigger('change');
        }
    });

    let searchTimeout = null;
    $("#mappingSearch").on("keyup", function () {
        clearTimeout(searchTimeout);
    searchTimeout = setTimeout(function () {
            if (mappingDataTable) {
        mappingDataTable.page(0).draw(false);
            }
        }, 400);
    });

    $("#filter_status").on("change", function () {
        if (mappingDataTable) {
        mappingDataTable.page(0).draw(false);
        }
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
});

    function initMappingDataTable() {
        mappingDataTable = $('#mappingTable').DataTable({
            processing: true,
            serverSide: true,
            responsive: true,
            autoWidth: false,
            pageLength: 10,
            dom: 'tip',
            language: {
                processing: '<i class="fas fa-spinner fa-spin fa-2x" style="color:#0d6efd;"></i> Loading...',
                info: "Showing _START_ to _END_ of _TOTAL_ entries",
                infoFiltered: "",
                emptyTable: "No data available in table"
            },
            ajax: function (data, callback, settings) {
                let statusVal = $("#filter_status").val();
                let isActive = null;
                if (statusVal === "Active") isActive = true;
                else if (statusVal === "InActive") isActive = false;

                let requestData = {
                    Draw: data.draw,
                    Start: data.start,
                    Length: data.length,
                    SearchValue: $.trim($("#mappingSearch").val()),
                    IsActive: isActive
                };

                secureApiCall("Admin/GetUserDepartmentRoleList", "POST", JSON.stringify(requestData))
                    .then(response => {
                        if (response.isValid && response.lastCallData) {
                            let res = response.lastCallData;
                            callback({
                                draw: res.draw,
                                recordsTotal: res.recordsTotal,
                                recordsFiltered: res.recordsFiltered,
                                data: res.data || []
                            });
                        } else {
                            callback({
                                draw: data.draw,
                                recordsTotal: 0,
                                recordsFiltered: 0,
                                data: []
                            });
                        }
                    })
                    .catch(error => {
                        console.error("API Error:", error);
                        callback({
                            draw: data.draw,
                            recordsTotal: 0,
                            recordsFiltered: 0,
                            data: []
                        });
                    });
            },
            columns: [
                { data: 'userName' },
                { data: 'fullName' },
                { data: 'deptName' },
                { data: 'roleName' },
                {
                    data: 'isActive',
                    render: function (data) {
                        return data
                            ? `<span class="badge bg-success">Active</span>`
                            : `<span class="badge bg-danger">InActive</span>`;
                    }
                },
                {
                    data: 'mappingId',
                    orderable: false,
                    render: function (data) {
                        return `
                        <button class="action-btn edit-btn btn-outline" data-id="${data}">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="action-btn delete-btn" data-id="${data}">
                            <i class="fas fa-times"></i> Delete
                        </button>
                    `;
                    }
                }
            ]
        });
}

    function getMappingList() {
    if (mappingDataTable) {
        mappingDataTable.ajax.reload(null, false);
    }
}

    function getUser(selectedUserId) {
        // API call se pehle loading show karein taaki 'No results found' na dikhe
        $("#userDropdown").empty().append('<option disabled>Loading users...</option>').trigger('change');

    let buildRequestDataForUserGetAll = {
        Start: 0,
    Length: 100000,
    PageSize: 100000,
    PageNumber: 1,
    FilterData: {
        searchGUID: null,
    searchTextParam1: "",
    searchTextParam2: "",
    searchTextParam3: "",
    searchNumParam1: 100000,
    searchBoolParam1: true,
    SearchTextParam4: null,
    SearchTextParam5: null,
    SearchNumParam2: 0,
    SearchBoolParam2: null
        }
    };

    secureApiCall("Admin/FilterLoginUserData", "POST", JSON.stringify(buildRequestDataForUserGetAll))
        .then(response => {
            if (response.isValid && response.lastCallData) {
        let rawData = response.lastCallData;
    let userList = [];

    if (Array.isArray(rawData)) {
        userList = rawData;
                } else if (rawData.data && Array.isArray(rawData.data)) {
        userList = rawData.data;
                } else if (rawData.users && Array.isArray(rawData.users)) {
        userList = rawData.users;
                }

    bindUser(userList, selectedUserId);
            } else {
        alert(response.errorMsg || 'Failed to fetch users');
            }
        })
        .catch(error => {
        console.error("API Error in getUser:", error);
        });
}

function bindUser(Users, selectedUserId) {
    let container = $("#userDropdown");

    // 1. Check karein ki kya user ne dropdown pehle se khol rakha hai
    let wasOpen = container.data('select2') && container.data('select2').isOpen();

    container.empty();

    if (Array.isArray(Users)) {
        Users.forEach(item => {
            let uName = item.userName || item.username || "";
            let fullName = [item.firstName, item.middleName, item.lastName]
                .filter(s => s && s.trim() !== "")
                .join(" ");

            let label = "";
            if (uName && fullName) {
                label = `${uName} (${fullName})`;
            } else {
                label = uName || fullName || `User #${item.userId}`;
            }

            container.append(`<option value="${item.userId}">${label}</option>`);
        });
    }

    if (selectedUserId) {
        let valArr = Array.isArray(selectedUserId) ? selectedUserId : [selectedUserId];
        container.val(valArr).trigger("change");
    } else {
        container.val(null).trigger("change");
    }
    updateSelectionCount(container, 'User', 'Users');

    if (wasOpen) {
        container.select2('close');
        container.select2('open');
    }
}

    function bindRole(roles, selectedRoleId) {
        let container = $("#roleDropdown");
    container.empty();
    container.append('<option value="">--Select Role---</option>');
    if (Array.isArray(roles)) {
        roles.forEach(item => {
            container.append(`<option value="${item.roleId}">${item.roleName}</option>`);
        });
    }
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
            if (response.isValid && response.lastCallData) {
        bindRole(response.lastCallData, selectedRoleId);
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

    let wasOpen = container.data('select2') && container.data('select2').isOpen();

    container.empty();
    if (Array.isArray(departments)) {
        departments.forEach(item => {
            container.append(`<option value="${item.deptId}">${item.deptName}</option>`);
        });
    }
    if (selectedDeptId) {
        let valArr = Array.isArray(selectedDeptId) ? selectedDeptId : [selectedDeptId];
        container.val(valArr).trigger("change");
    } else {
        container.val(null).trigger("change");
    }
    updateSelectionCount(container, 'Department', 'Departments');

    if (wasOpen) {
        container.select2('close');
        container.select2('open');
    }
}
    function getDepartment(userId, selectedDeptId) {
        let targetUserId = userId || $("#userDropdown").val();
    if (Array.isArray(targetUserId)) {
        targetUserId = targetUserId[0];
    }
    let parsedUserId = parseInt(targetUserId);

    if (isNaN(parsedUserId) || parsedUserId <= 0) {
        $("#departmentDropdown").empty().trigger('change');
    return;
    }

    $("#departmentDropdown").empty().append('<option disabled>Loading departments...</option>').trigger('change');

    let data = {
    searchGUID: null,
    searchTextParam1: "",
    searchTextParam2: "",
    searchTextParam3: "",
    searchNumParam1: null,
    searchBoolParam1: null
    };
    let url = "Admin/GetDepartmentByUserId?UserId=" + parsedUserId;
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

    function GetMappingById(mappingId) {
        let url = "Admin/GetUserDepartmentRoleById?MappingId=" + mappingId;
    secureApiCall(url, "POST", { })
        .then(response => {
            if (response.isValid && response.lastCallData) {
                var res = response.lastCallData;
    var data = Array.isArray(res) ? res[0] : res;
    if (data) {
        getUser([data.userId]);
    getDepartment(data.userId, [data.deptId]);
    getRole(data.roleId);
    $("#dp_status").val(data.isActive ? "1" : "0");
    $("#hdnMappingId").val(data.mappingId);
    $('#currentEdit').text("Mapping Edit - " + (data.userName || ''));
    $('#edit_mapping').addClass('show');

    setTimeout(function () {
        initSelect2Dropdowns();
    updateSelectionCount($('#userDropdown'), 'User', 'Users');
    updateSelectionCount($('#departmentDropdown'), 'Department', 'Departments');
                    }, 150);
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
    const $el =$('#' + field.id);
    let errorDiv = $('#' + field.id + '-error');
    let value = $el.val();
    let hasError = false;

    $el.removeClass('is-invalid');$el.next('.select2-container').removeClass('is-invalid');
    errorDiv.text('').hide();

    if (field.type === 'select') {
        if (value === '' || value === null || (Array.isArray(value) && value.length === 0)) {
        hasError = true;
    $el.addClass('is-invalid');$el.next('.select2-container').addClass('is-invalid');
    errorDiv.text(field.errorMessage || 'This field is required.').show();
        }
    } else if (!value || value.trim() === '') {
        hasError = true;
    $el.addClass('is-invalid');
    errorDiv.text(field.errorMessage || 'This field is required.').show();
    } else {
        $el.removeClass('is-invalid');$el.next('.select2-container').removeClass('is-invalid');
    errorDiv.text('').hide();
    }

    return !hasError;
}

    function SaveMapping() {
        $("#userDropdown, #departmentDropdown, #roleDropdown, #dp_status").removeClass("is-invalid");
    $(".select2-container").removeClass("is-invalid");
    $(".invalid-feedback").text("").hide();

    const requiredFields = [
    {id: 'userDropdown', type: 'select', errorMessage: 'User is required.' },
    {id: 'departmentDropdown', type: 'select', errorMessage: 'Department is required.' },
    {id: 'roleDropdown', type: 'select', errorMessage: 'Role is required.' },
    {id: 'dp_status', type: 'select', errorMessage: 'Status is required.' }
    ];
    let isValid = true;
    requiredFields.forEach(field => {
        if (!validateField(field)) isValid = false;
    });
    if (!isValid) return;

    let userRaw = $("#userDropdown").val();
    let deptRaw = $("#departmentDropdown").val();

    let userIds = (Array.isArray(userRaw) ? userRaw : (userRaw ? [userRaw] : [])).map(x => parseInt(x)).filter(x => !isNaN(x) && x > 0);
    let deptIds = (Array.isArray(deptRaw) ? deptRaw : (deptRaw ? [deptRaw] : [])).map(x => parseInt(x)).filter(x => !isNaN(x) && x > 0);

    let mappingRequest = {
        MappingId: parseInt($("#hdnMappingId").val()) || 0,
        UserId: userIds.length > 0 ? userIds[0] : 0,
        DeptId: deptIds.length > 0 ? deptIds[0] : 0,
    UserIds: userIds,
    DeptIds: deptIds,
    RoleId: parseInt($("#roleDropdown").val()),
    IsActive: $("#dp_status").val() == 1 ? true : false,
    IsDeleted: false,
    ModifiedBy: parseInt(localStorage.getItem('UspUserid')) || 0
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
            } else if (!response.isValid && response.lastCallSecondData == 0) {
        iziToast.warning({
            title: 'Notice',
            message: 'Already mapped with user and role'
        });
            } else {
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
}