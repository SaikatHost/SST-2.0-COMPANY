// ==================================================
// USER CRUD IMPLEMENTATION
// ==================================================

const userConfig = {
    entityName: 'User',
    idField: 'userId',
    idParam: 'UserId',
    titleField: 'emailAddress',
    mainEntityKey: 'userRequest',
    hiddenIdField: '#hdnUserId',

    endpoints: {
        list: 'Admin/FilterLoginUserData',
        getById: 'Admin/GetUserData',
        save: 'Admin/SaveLoginUser',
        delete: 'Admin/DeleteLoginUser',
        features: 'Admin/GetDepartments'
    },

    selectors: {
        table: '#userTable',
        tableBody: '#userTable tbody',
        modal: '#edit_user',
        form: '#userForm',
        createBtn: '#CreateUser',
        saveBtn: '#usersaveBtn',
        searchInput: '#usermanagementSearch',
        filterSelect: '#filter_status',
        exportBtn: '#exportExcel'
    },

    fields: [
        { id: 'FirstName', field: 'firstName', type: 'text', required: true, errorMessage: 'First Name is required.' },
        { id: 'MiddleName', field: 'middleName', type: 'text', required: false },
        { id: 'LastName', field: 'lastName', type: 'text', required: false},
      /*  { id: 'UserName', field: 'userName', type: 'text', required: true, errorMessage: 'Username is required.' },*/
        { id: 'EmailAddress', field: 'emailAddress', type: 'email', required: true },
        { id: 'PhoneNumber', field: 'phoneNumber', type: 'text', required: false },
        { id: 'LoginPassword', field: 'loginPassword', type: 'password', required: true, errorMessage: 'Password is required.' },
        { id: 'UspUserId', field: 'uspUserId', type: 'text', required: true, errorMessage: 'Employee ID is required.' },
        { id: 'isAdminYes', field: 'isAdmin', name: 'IsAdmin', type: 'radio', required: false, isBooleanRadio: true },
        { id: 'dp_status', field: 'isActive', type: 'select', isBooleanSelect: true, defaultValue: '1', required: false }
    ],

    columns: [
        { field: 'firstName', type: 'text' },
        //{ field: 'middleName', type: 'text' },
        //{ field: 'lastName', type: 'text' },
        //{ field: 'userName', type: 'text' },
        { field: 'emailAddress', type: 'text' },
        { field: 'phoneNumber', type: 'text' },
  /*      { field: 'uspUserId', type: 'text' },*/
        { field: 'isAdmin', type: 'yesno' },
        { field: 'isActive', type: 'badge' }
    ],

    features: {
        hasPermissions: true,
        hasStatus: true,
        hasAvatar: false,
        hasExport: true,
        hasSearch: true,
        hasFilter: true
    },

    filterConfig: {
        columnIndex: 4 // Status column index
    },

    exportFileName: 'UserList.xlsx',
    exportSheetName: 'UserList',

    messages: {
        addSuccess: 'User added successfully!',
        updateSuccess: 'User updated successfully!',
        deleteSuccess: 'User deleted successfully!',
        deleteConfirm: 'Are you sure you want to delete this user?'
    },

    callbacks: {
        beforeSave: function (formData) {
            console.log('About to save user data:', formData);
            return formData;
        }
    },
      FEATURE_KEYS: {
          id: "deptId",               // property name in features object for ID
          label: "deptName"    // property name in features object for Label
    }
};

$(document).ready(function () {
    const userCRUD = new CRUDManager(userConfig);

    // Hide error message on input/change for all required fields
    $(document).on('input change', '#FirstName, #LastName, #LoginPassword, #UspUserId', function () {
        var $el = $(this);
        var errorDiv = $('#' + $el.attr('id') + '-error');
        if ($el.val() && $el.val().trim() !== '') {
            $el.removeClass('is-invalid');
            errorDiv.text('').hide();
        }
    });
    $("#exportCsv").click(function () {
        exportTable("#userTable", "UserList", "csv");
    });
    // Show/hide password field and required attribute in edit mode
    $("#chkChangePassword").on("change", function () {
        if ($(this).is(":checked")) {
            $("#LoginPassword").prop("required", true).prop("disabled", false).val("");
            $("#LoginPassword").prop("disabled", false);
        } else {
            $("#LoginPassword").prop("required", false).val("");
            $("#LoginPassword").prop("disabled", true);
        }
    });
    // Hide password field by default in edit mode
    if ($('#editPasswordToggle').is(':visible')) {
        $("#LoginPassword").closest('.form-group').hide();
    }
    $("#usermanagemfffentSearch").attr("autocomplete", "off");

    $("#usermanagementSearch").attr("autocomplete", "new-password");

    $('input[name="IsAdmin"]').on('change', function () {
        let isAdminValue = $('input[name="IsAdmin"]:checked').val();
        if (isAdminValue == '') {
            isAdminValue = true;
        }
        console.log("Selected IsAdmin:", isAdminValue); // "true" or "false"

        // If you want to set this value in a hidden input or somewhere else:
        $("#hiddenIsAdmin").val(isAdminValue);
    });
});

