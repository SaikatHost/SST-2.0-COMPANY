// ==================================================
// DEPARTMENT CRUD IMPLEMENTATION 
// ==================================================

// role-specific configuration
const roleConfig = {
    entityName: 'Role',
    idField: 'roleId',
    idParam: 'RoleId', // Parameter name for API calls
    titleField: 'roleName',
    mainEntityKey: 'roleRequest',
    hiddenIdField: '#hdnRoleId', // Hidden field for storing edit ID

    endpoints: {
        list: 'Admin/GetUserRoles',
        getById: 'Admin/GetUserRoleById',
        save: 'Admin/SaveUserRole',
        delete: 'Admin/DeleteUserRoles',
        features: 'Admin/GetFeaturePermissions'
    },

    selectors: {
        table: '#roleTable',
        tableBody: '#roleTable tbody',
        modal: '#edit_role',
        form: '#departmentForm',
        createBtn: '#Createrole',
        saveBtn: '#rolesaveBtn',
        searchInput: '#roleSearch',
        filterSelect: '#filter_status',
        exportBtn: '#exportExcel'
    },

    fields: [
        { id: 'roleName', field: 'roleName', type: 'text', required: true, errorMessage: 'Role Name is required.' },
        /*{ id: 'title', field: 'title', type: 'text' },*/
        { id: 'description', field: 'description', type: 'text' },
        {
            id: 'dp_status',
            field: 'isActive',
            type: 'select',
            isBooleanSelect: true, // Flag for boolean select handling
            defaultValue: '1'
        }
    ],

    columns: [
        { field: 'roleName', type: 'avatar', class: 'has_avatar' },
      /*{ field: 'title', type: 'text' },*/
        { field: 'description', type: 'text' },
        { field: 'isActive', type: 'badge' }
    ],

    features: {
        hasPermissions: true,
        hasStatus: true,
        hasAvatar: true,
        hasExport: true,
        hasSearch: true,
        hasFilter: true
    },

    filterConfig: {
        columnIndex: 2 // Status column index
    },

    exportFileName: 'RoleList.xlsx',
    exportSheetName: 'RoleList',

    messages: {
        addSuccess: 'Role added successfully!',
        updateSuccess: 'Role updated successfully!',
        deleteSuccess: 'Role deleted successfully!',
        deleteConfirm: 'Are you sure you want to delete this role?'
    },

    // Debug callback to see what's being sent
    callbacks: {
        beforeSave: function (formData) {
            console.log('About to save role data:', formData);
            return formData;
        }
    },
    FEATURE_KEYS: {
        id: "id",               // property name in features object for ID
        label: "displayName"    // property name in features object for Label
    }
};

// Initialize Department CRUD when document is ready
$(document).ready(function () {
    const roleCRUD = new CRUDManager(roleConfig);
    $(document).on('input change', '#roleName, #title, #description, #dp_status', function () {
        var $el = $(this);
        var errorDiv = $('#' + $el.attr('id') + '-error');
        if ($el.val() && $el.val().trim() !== '') {
            $el.removeClass('is-invalid');
            errorDiv.text('').hide();
        }
    });
    $("#exportCsv").click(function () {
        exportTable("#roleTable", "RoleList", "csv");
    });
});


