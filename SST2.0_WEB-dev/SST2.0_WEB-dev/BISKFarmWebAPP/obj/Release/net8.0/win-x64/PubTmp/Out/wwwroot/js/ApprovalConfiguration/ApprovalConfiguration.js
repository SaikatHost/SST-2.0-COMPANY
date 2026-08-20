// ===================== API URL CONSTANTS =====================
const API_GET_APPROVAL_CONFIGURATIONS = "Admin/GetRDSApprovalConfigurationalData";
const API_GET_APPROVAL_CONFIGURATION_BY_ID = "Admin/GetApprovalConfigurationById";
const API_SAVE_APPROVAL_CONFIGURATION =  "Admin/SaveRDSApprovalConfigurationData";
const API_DELETE_APPROVAL_CONFIGURATION = "Admin/DeleteApprovalConfigurationLevel";
const API_GET_APPROVAL_ROLES = "Admin/GetRolesBasedOnHierarchyIndex";
let CurrentRoleList = null;
let CurrentTableData = null;
$(document).ready(function () {
    // Export handlers
    //$("#exportCsv").click(function () {
    //    exportTable("#ApprovalConfigurationTbl", "ApprovalConfigurationList", "csv");
    //});

  
    $("#ApprovalConfigurationSearch_").on("keyup", function () {
        var value = $(this).val().toLowerCase();
        $("#ApprovalConfigurationTbl tbody tr").filter(function () {
            $(this).toggle($(this).text().toLowerCase().indexOf(value) > -1)
        });
    });

   
    $("#filter_status_").on("change", function () {
        var selected = $(this).val();
        $("#ApprovalConfigurationTbl tbody tr").each(function () {
            var status = $(this).find("td:eq(3)").text().trim();
            if (selected === "1") {
                $(this).show();
            } else if (status === selected) {
                $(this).show();
            } else {
                $(this).hide();
            }
        });
    });
    // Create button
    $(document).on('click', '#CreateApprovalConfiguration', function () {
        clearApprovalConfigurationForm();
        $("#dp_status").val("1");
        $('#currentEdit').text("Add Approval Configuration");
        $("#SaveApprovalConfiguration").text("Add");
        $('#edit_mapping').addClass('show');
        loadApprovalRolesDropdown();
    });

    // Edit button
    $(document).on('click', '.edit-btn', function () {
        let configId = $(this).data("id");
        $("#hdnApprovalConfigurationId").val(configId);
        // Ensure dropdown is loaded before setting value
        loadApprovalRolesDropdown(function() {
            getApprovalConfigurationById(configId);
        });
        
        $("#SaveApprovalConfiguration").text("Update");
    });

    // Save button
    $(document).on('click', '#SaveApprovalConfiguration', function () {
        saveApprovalConfiguration();
    });

    // Delete button
    $(document).on('click', '.delete-btn', function () {
        let configId = $(this).data("id");
        deleteApprovalConfiguration(configId);
    });

    // Modal close/cancel
    $(document).on('click', '.btn-modal-close, .btn-cancel', function () {
        $('.dp_create_modal_bg').removeClass('show');
    });

    // Add input/change event for new fields to clear errors
    $(document).on('input change', '#ApprovalRoleId, #dp_status', function () {
        var $el = $(this);
        var errorDiv = $('#' + $el.attr('id') + '-error');
        if ($el.val() && $el.val().trim() !== '') {
            $el.removeClass('is-invalid');
            errorDiv.text('').hide();
        }
    });
    // Initial load
    getApprovalConfigurationList();
});

function clearApprovalConfigurationForm() {
    $("#ApprovalRoleId").val("");
    $("#hdnApprovalConfigurationId").val("");
    $(".invalid-feedback").text("").hide();
    $(".is-invalid").removeClass("is-invalid");
}
function getAllowedRolesForEdit(currentRoleId, currentRoleList, currentTableData) {
    const currentRole = currentRoleList.find(x => x.roleId === currentRoleId);
    if (!currentRole) return [];

    const currentHierarchy = currentRole.roleHierarchyIndex;

    // Get all roles already used in the table (excluding the current one being edited)
    const usedRoleIds = (currentTableData || [])
        .map(x => x.approvalRoleId || x.ApprovalRoleId)
        .filter(roleId => roleId !== currentRoleId);

    // Get roles with exactly 1 level lower hierarchy index (not in table)
    const lowerRole = currentRoleList
        .filter(role =>
            role.roleHierarchyIndex === currentHierarchy - 1 &&
            !usedRoleIds.includes(role.roleId)
        );

    // Get role with exactly 1 level higher hierarchy index (not in table)
    const higherRole = currentRoleList
        .filter(role =>
            role.roleHierarchyIndex === currentHierarchy + 1 &&
            !usedRoleIds.includes(role.roleId)
        );

    // Combine: lower (1 level only), current, then higher (1 level only)
    const allowedRoles = [...lowerRole, currentRole, ...higherRole];

    return allowedRoles;
}

function getAllowedRolesForEdit(currentRoleId, currentRoleList, currentTableData) {
    const currentRole = currentRoleList.find(x => x.roleId === currentRoleId);
    if (!currentRole) return [];

    // Find the current item in the table to get its approval level
    const currentItem = (currentTableData || []).find(
        x => (x.approvalRoleId || x.ApprovalRoleId) === currentRoleId
    );
    if (!currentItem) return [currentRole];

    const currentApprovalLevel = currentItem.approvalLevelIndex || currentItem.ApprovalLevelIndex;
    let minRequiredHierarchy = -1;
    let maxAllowedHierarchy = Infinity;

    // Get the role at the previous approval level (minimum hierarchy required)
    if (currentApprovalLevel > 1) {
        const previousLevelItem = (currentTableData || []).find(
            x => (x.approvalLevelIndex || x.ApprovalLevelIndex) === currentApprovalLevel - 1
        );
        if (previousLevelItem) {
            const previousRoleId = previousLevelItem.approvalRoleId || previousLevelItem.ApprovalRoleId;
            const previousRole = currentRoleList.find(r => r.roleId === previousRoleId);
            if (previousRole) {
                minRequiredHierarchy = previousRole.roleHierarchyIndex;
            }
        }
    }

    // Get the role at the next approval level (maximum hierarchy allowed)
    const nextLevelItem = (currentTableData || []).find(
        x => (x.approvalLevelIndex || x.ApprovalLevelIndex) === currentApprovalLevel + 1
    );
    if (nextLevelItem) {
        const nextRoleId = nextLevelItem.approvalRoleId || nextLevelItem.ApprovalRoleId;
        const nextRole = currentRoleList.find(r => r.roleId === nextRoleId);
        if (nextRole) {
            maxAllowedHierarchy = nextRole.roleHierarchyIndex;
        }
    }

    // Get all roles with hierarchy between min and max (and not in table, except current)
    const usedRoleIds = (currentTableData || [])
        .map(x => x.approvalRoleId || x.ApprovalRoleId)
        .filter(roleId => roleId !== currentRoleId);

    const allowedRoles = currentRoleList
        .filter(role =>
            role.roleHierarchyIndex > minRequiredHierarchy &&
            role.roleHierarchyIndex < maxAllowedHierarchy &&
            !usedRoleIds.includes(role.roleId)
        )
        .sort((a, b) => a.roleHierarchyIndex - b.roleHierarchyIndex);

    return allowedRoles;
}

function loadApprovalRolesDropdown(callback) {
    let data = {
        SearchNumParam1: 0,
        SearchNumParam2: 1,
    };

    // Get all used ApprovalRoleIds from CurrentTableData
    let usedRoleIds = (CurrentTableData || [])
        .map(x => x.approvalRoleId || x.ApprovalRoleId)
        .filter(Boolean);

    // Determine if we are editing
    let editingId = $("#hdnApprovalConfigurationId").val();
    let editingRoleId = null;

    if (editingId) {
        let editingItem = (CurrentTableData || []).find(
            x => (x.approvalConfigurationDetailsId || x.ApprovalConfigurationDetailsId) == editingId
        );
        editingRoleId = editingItem ? (editingItem.approvalRoleId || editingItem.ApprovalRoleId) : null;
    }

    secureApiCall(API_GET_APPROVAL_ROLES, "POST", JSON.stringify(data))
        .then(response => {
            let dropdown = $("#ApprovalRoleId");
            dropdown.empty();
            dropdown.append('<option value="">--Select Role--</option>');

            if (response.isValid && response.lastCallData) {
                CurrentRoleList = response.lastCallData;
                let filteredRoles;

                if (editingRoleId) {
                    // In edit mode: show roles with higher hierarchy than previous approval level
                    filteredRoles = getAllowedRolesForEdit(editingRoleId, response.lastCallData, CurrentTableData);
                } else {
                    //In create mode: exclude roles already used in table
                    if (CurrentTableData) {
                        let maxRole = CurrentTableData.reduce((a, b) =>
                            a.approvalLevelIndex > b.approvalLevelIndex ? a : b
                        );
                        let dataIndexTo = CurrentRoleList.find(x => x.roleId === maxRole.approvalRoleId);
                        filteredRoles = CurrentRoleList.filter(x => x.roleHierarchyIndex > dataIndexTo.roleHierarchyIndex);
                    } else {
                        filteredRoles = CurrentRoleList;
                    }
                    
                    // Sort by hierarchy index
                    filteredRoles.sort((a, b) => a.roleHierarchyIndex - b.roleHierarchyIndex);
                }

                filteredRoles.forEach(role => {
                    dropdown.append(
                        `<option value="${role.roleId}">${role.roleName}</option>`
                    );
                });

                // If editing, set the value immediately
                if (editingRoleId) {
                    dropdown.val(editingRoleId).trigger('change');
                }
            } else {
                CurrentRoleList = null;
            }

            if (typeof callback === 'function') callback();
        })
        .catch(error => {
            console.error("API Error:", error);
            if (typeof callback === 'function') callback();
        });
}

function getApprovalConfigurationList() {
    let statusVal = $("#filter_status_").val();
    let data = {
        searchTextParam1: $("#ApprovalConfigurationSearch_").val(),
        searchBoolParam1: statusVal === "1" ? true : statusVal === "0" ? false : null
    };
    secureApiCall(API_GET_APPROVAL_CONFIGURATIONS, "POST", JSON.stringify(data))
        .then(response => {
            CurrentTableData = response.lastCallData;
            bindApprovalConfigurations(response.lastCallData);
        })
        .catch(error => {
            CurrentTableData = null;
            console.error("API Error:", error);
        });
}
function getCustomApprovalLevelIndexText(approvalLevelIndex) {
    let CustomApprovalLevelIndexText = '';
    if (approvalLevelIndex === 1) {
        CustomApprovalLevelIndexText = "Form submitter";
    } else {
        CustomApprovalLevelIndexText = "Approval level  -" + approvalLevelIndex;
    }
    return CustomApprovalLevelIndexText;
}
function bindApprovalConfigurations(data) {
    if (!data) return;

    let table = $("#ApprovalConfigurationTbl");
    let tbody = $("#ApprovalConfigurationTbl tbody");
    tbody.empty();

    // Find highest approval level index
    let maxIndex = Math.max(...data.map(x => x.approvalLevelIndex));

    data.forEach(item => {

        // Show delete button only for max index
        let deleteBtnHtml = "";
        if (item.approvalLevelIndex === maxIndex) {
            deleteBtnHtml = `<button class="action-btn delete-btn" data-id="${item.approvalConfigurationDetailsId}">
                                <i class="fas fa-times"></i> Delete
                             </button>`;
        }

        let row = `
            <tr>
                <td>${item.approvalRoleCode}</td>
                <td>${getCustomApprovalLevelIndexText(item.approvalLevelIndex)}</td>
                <td>
                    <button class="action-btn edit-btn btn-outline" data-id="${item.approvalConfigurationDetailsId}">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    ${deleteBtnHtml}
                </td>
            </tr>
        `;
        tbody.append(row);
    });
}


function getApprovalConfigurationById(id) {
    if(CurrentTableData) {
        let filteredData = CurrentTableData.filter(item =>
            item.approvalConfigurationDetailsId == id || item.ApprovalConfigurationDetailsId == id
        );
        if (filteredData.length > 0) {
            let data = filteredData[0];
            clearApprovalConfigurationForm();
            // Set dropdown value after ensuring options are loaded
            setTimeout(function() {
                $("#ApprovalRoleId").val(data.approvalRoleId || data.ApprovalRoleId).trigger('change');
            }, 100);
            $("#dp_status").val(data.isActive ? "1" : "0");
            $("#hdnApprovalConfigurationId").val(data.approvalConfigurationDetailsId || data.ApprovalConfigurationDetailsId);
            $('#currentEdit').text("Edit Approval Configuration");
            $('#edit_mapping').addClass('show');
        } else {
            alert('Configuration not found!');
        }
    } else {
        alert('Something went wrong');
    }
}

function validateApprovalConfigurationField(field) {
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

function saveApprovalConfiguration() {
    $("#ApprovalRoleId").removeClass("is-invalid");
    $(".invalid-feedback").text("").hide();
    const requiredFields = [
        { id: 'ApprovalRoleId', type: 'select', errorMessage: 'Approval Role is required.' }
    ];
    let isValid = true;
    requiredFields.forEach(field => {
        if (!validateApprovalConfigurationField(field)) isValid = false;
    });
    if (!isValid) return;

    // Find ApprovalRoleCode from CurrentRoleList
    let selectedRoleId = $("#ApprovalRoleId").val();
    let approvalRoleCode = '';
    if (CurrentRoleList && selectedRoleId) {
        let found = CurrentRoleList.find(r => r.roleId == selectedRoleId);
        if (found) {
            approvalRoleCode = found.roleUniqueCode || '';
        }
    }
    var ApprovalConfigurationDetailsId = parseInt($("#hdnApprovalConfigurationId").val() || 0);
    let currentCurrentTableDataIndex;
    let approvalLevelIndex = 0;
    if (ApprovalConfigurationDetailsId > 0) {
        currentCurrentTableDataIndex = CurrentTableData.find(x => x.approvalConfigurationDetailsId === ApprovalConfigurationDetailsId);
       approvalLevelIndex= currentCurrentTableDataIndex.approvalLevelIndex || 0
    }
    
    let formData = {
        ApprovalConfigurationDetailsId: ApprovalConfigurationDetailsId ,
        ApprovalLevelIndex: approvalLevelIndex, // Set if you have this value in UI
        ApprovalRoleId: parseInt(selectedRoleId),
        ApprovalRoleCode: approvalRoleCode,
        IsActive: true, // Always true for add/edit
        ModifiedOn: null, // Set if you have this value in UI
        ModifiedBy: null // Set if you have this value in UI
    };
    secureApiCall(API_SAVE_APPROVAL_CONFIGURATION, "POST", JSON.stringify(formData))
        .then(response => {
            if (response.isValid) {
                $('#edit_mapping').removeClass('show');
                let alertmsg = 'Approval Configuration added successfully!';
                if ($("#hdnApprovalConfigurationId").val() != "") {
                    alertmsg = 'Approval Configuration updated successfully!';
                }
                iziToast.success({
                    title: 'Success',
                    message: alertmsg,
                    position: 'bottomRight',
                    timeout: 4000,
                    close: true,
                    onClosed: function () {
                        clearApprovalConfigurationForm();
                        getApprovalConfigurationList();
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

function deleteApprovalConfiguration(id) {
    // Find the item to delete
    if (!CurrentTableData) {
        Swal.fire({
            title: 'No data found!',
            icon: 'error',
            confirmButtonText: 'OK'
        });
        return;
    }
    // Find the item to delete
    let itemToDelete = CurrentTableData.find(item => item.approvalConfigurationDetailsId == id || item.ApprovalConfigurationDetailsId == id);
    if (!itemToDelete) {
        Swal.fire({
            title: 'Configuration not found!',
            icon: 'error',
            confirmButtonText: 'OK'
        });
        return;
    }
    // Find the highest ApprovalLevelIndex in CurrentTableData
    let maxIndex = Math.max(...CurrentTableData.map(x => x.approvalLevelIndex || x.ApprovalLevelIndex || 0));
    let itemIndex = itemToDelete.approvalLevelIndex || itemToDelete.ApprovalLevelIndex || 0;
    if (itemIndex < maxIndex) {
        Swal.fire({
            title: 'Please delete the highest Approval Level Index first (Index: ' + maxIndex + ')',
            icon: 'warning',
            confirmButtonText: 'OK'
        });
        return;
    }
    Swal.fire({
        title: 'Are you sure you want to delete this?',
        showCancelButton: true,
        confirmButtonText: 'Yes, Delete',
        cancelButtonText: 'Cancel'
    }).then((result) => {
        if (result.isConfirmed) {
            secureApiCall(API_DELETE_APPROVAL_CONFIGURATION + '?id=' + id, "PATCH", {})
                .then(response => {
                    if (response.isValid) {
                        Swal.fire({
                            title: "Deleted successfully!",
                            showCancelButton: false,
                            confirmButtonText: `OK`
                        }).then((result) => {
                            if (result.isConfirmed) {
                                clearApprovalConfigurationForm();
                                getApprovalConfigurationList();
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
