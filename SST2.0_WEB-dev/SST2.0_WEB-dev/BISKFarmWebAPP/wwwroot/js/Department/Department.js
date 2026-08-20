// ==================================================
// DEPARTMENT CRUD IMPLEMENTATION 
// ==================================================

// Department-specific configuration
const departmentConfig = {
    entityName: 'Department',
    idField: 'DeptId',
    idParam: 'DeptId', // Parameter name for API calls
    titleField: 'deptName',
    mainEntityKey: 'deptRequest',
    hiddenIdField: '#hdnDepartmentid', // Hidden field for storing edit ID

    endpoints: {
        list: 'Admin/GetDepartments',
        getById: 'Admin/GetDepartmentById',
        save: 'Admin/SaveDepartment',
        delete: 'Admin/DeleteDepartment',
        features: 'Admin/GetFeaturePermissions'
    },

    selectors: {
        table: '#deptTable',
        tableBody: '#deptTable tbody',
        modal: '#edit_deparment',
        form: '#departmentForm',
        createBtn: '#CreateDepartment',
        saveBtn: '#departmentsaveBtn',
        searchInput: '#deptSearch',
        filterSelect: '#filter_status',
        exportBtn: '#exportExcel'
    },

    fields: [
        { id: 'DeptName', field: 'deptName', type: 'text', required: true, errorMessage: 'Department Name is required.' },
       /* { id: 'Title', field: 'title', type: 'text', required: false, errorMessage: 'Title is required.' },*/
        { id: 'Description', field: 'description', type: 'text', required: false, errorMessage: 'Description is required.' },
        {
            id: 'dp_status',
            field: 'isActive',
            type: 'select',
            isBooleanSelect: true,
            defaultValue: '1',
            required: false,
            errorMessage: 'Status is required.'
        }
    ],

    columns: [
        { field: 'deptName', type: 'avatar', class: 'has_avatar' },
     /*   { field: 'title', type: 'text' },*/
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

    exportFileName: 'DepartmentList.xlsx',
    exportSheetName: 'DepartmentList',

    messages: {
        addSuccess: 'Department added successfully!',
        updateSuccess: 'Department updated successfully!',
        deleteSuccess: 'Department deleted successfully!',
        deleteConfirm: 'Are you sure you want to delete this department?'
    },

    // Debug callback to see what's being sent
    callbacks: {
        beforeSave: function (formData) {
            console.log('About to save department data:', formData);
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
    const departmentCRUD = new CRUDManager(departmentConfig);

    $(document).on('input change', '#DeptName, #Title, #Description, #dp_status', function () {
        var $el = $(this);
        var errorDiv = $('#' + $el.attr('id') + '-error');
        if ($el.val() && $el.val().trim() !== '') {
            $el.removeClass('is-invalid');
            errorDiv.text('').hide();
        }
    });
    $("#exportCsv").click(function () {
        exportTable("#deptTable", "DepartmentList", "csv");
    });

});

