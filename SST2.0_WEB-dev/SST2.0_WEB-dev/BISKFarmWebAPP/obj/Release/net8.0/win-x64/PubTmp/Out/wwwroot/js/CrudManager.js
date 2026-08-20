// ==================================================
// REUSABLE CRUD FRAMEWORK FOR JQUERY
// ==================================================

/**
 * Base CRUD Manager Class
 * This provides a reusable foundation for all CRUD operations
 */

class CRUDManager {
    constructor(config) {
        this.config = {
            // API endpoints
            endpoints: {
                list: '',
                getById: '',
                save: '',
                delete: '',
                features: null // optional for dropdowns/permissions
            },

            // DOM selectors
            selectors: {
                table: '',
                tableBody: '',
                modal: '',
                form: '',
                createBtn: '',
                saveBtn: '',
                searchInput: '',
                filterSelect: '',
                exportBtn: ''
            },

            // Form fields configuration
            fields: [],

            // Table columns configuration
            columns: [],

            // Additional features
            features: {
                hasPermissions: false,
                hasStatus: false,
                hasAvatar: false,
                hasExport: false,
                hasSearch: false,
                hasFilter: false
            },

            // Messages
            messages: {
                addSuccess: 'Record added successfully!',
                updateSuccess: 'Record updated successfully!',
                deleteSuccess: 'Record deleted successfully!',
                deleteConfirm: 'Are you sure you want to delete this record?'
            },

            // Custom callbacks
            callbacks: {
                beforeSave: null,
                afterSave: null,
                beforeDelete: null,
                afterDelete: null,
                onRowRender: null
            },
              FEATURE_KEYS: {
                id: null,               // property name in features object for ID
                label: null   // property name in features object for Label
            }
        };
       
        // Merge user config with defaults
        this.config = $.extend(true, this.config, config);

        this.currentEditId = 0;
        this.permissions = [];

        this.init();
    }

    init() {
        this.bindEvents();
        this.loadList();
        this.bindFieldValidation();
        if (this.config.features.hasPermissions) {
             this.loadPermissions();
        }
    }
    bindFieldValidation() {
    // Use userConfig.fields instead of this.config.fields
        this.config.fields.forEach(field => {
        if (field.type === 'radio') {
            // Bind on all radio buttons of same name
            $(`input[name='${field.id}']`).on('change blur', () => this.validateField(field));
        }
        else if (field.type === 'checkbox') {
            $('#' + field.id).on('change blur', () => this.validateField(field));
        }
        else if (field.type === 'select') {
            $('#' + field.id).on('change blur', () => this.validateField(field));
        }
        else {
            // text, email, password, etc.
            if (field.type === 'email' || field.id.toLowerCase().includes('phonenumber')) {
                $(document).on('keyup blur change', `#${field.id}`, () => this.validateField(field));
            }
            $('#' + field.id).on('blur change', () => this.validateField(field));
        }
    });
}
    bindEvents() {
        const self = this;

        // Create button
        $(document).on('click', this.config.selectors.createBtn, function () {
            console.log('Create button clicked');
            $(".invalid-feedback").text("").hide();
            self.showCreateModal();
        });

        // Save button
        $(document).on('click', this.config.selectors.saveBtn, function () {
            console.log('Save button clicked');
            self.save();
        });

        // Edit button (dynamically created) - Use more specific selector
        $(document).on('click', `${this.config.selectors.table} .edit-btn`, function () {
            $(".invalid-feedback").text("").hide();
            const id = $(this).data('id');
            console.log('Edit button clicked, ID:', id, 'Button element:', this);

            if (!id || id === 'undefined') {
                console.error('Edit button clicked but no valid ID found. Button data:', $(this).data());
                alert('Error: Unable to edit - no valid ID found');
                return;
            }

            self.edit(id);
        });

        // Delete button (dynamically created) - Use more specific selector
        $(document).on('click', `${this.config.selectors.table} .delete-btn`, function () {
            const id = $(this).data('id');
            console.log('Delete button clicked, ID:', id, 'Button element:', this);

            if (!id || id === 'undefined') {
                console.error('Delete button clicked but no valid ID found. Button data:', $(this).data());
                alert('Error: Unable to delete - no valid ID found');
                return;
            }

            self.confirmDelete(id);
        });

        // Modal close buttons
        $(document).on('click', '.btn-modal-close, .btn-cancel', function () {
            console.log('Modal close button clicked');
            self.hideModal();
        });

        // Search functionality
        if (this.config.features.hasSearch) {
            $(this.config.selectors.searchInput).on('keyup', function () {
                self.performSearch($(this).val());
            });
        }

        // Filter functionality
        if (this.config.features.hasFilter) {
            $(this.config.selectors.filterSelect).on('change', function () {
                self.performFilter($(this).val());
            });
        }

        // Export functionality
        if (this.config.features.hasExport) {
            $(this.config.selectors.exportBtn).on('click', function () {
                self.exportToExcel();
            });
        }

        console.log('Events bound for CRUD Manager:', this.config.entityName);
    }

    // CRUD Operations
    loadList() {
        let requestData;
        if (this.config.entityName =="User") {
             requestData = this.buildRequestDataForUserGetAll
        } else {
             requestData = this.buildRequestData();
        }
        

        secureApiCall(this.config.endpoints.list, "POST", JSON.stringify(requestData))
            .then(response => {
                if (response.isValid) {
                    this.renderTable(response.lastCallData);
                } else {
                    this.showError(response.errorMsg);
                }
            })
            .catch(error => {
                console.error("API Error:", error);
                this.showError("Failed to load data");
            });
    }

    edit(id) {
        this.currentEditId = id;

        if (this.config.features.hasPermissions) {
            this.loadPermissions();
        }

        // Use the configured ID parameter name
        const idParam = this.config.idParam || 'id';
        const url = `${this.config.endpoints.getById}?${idParam}=${id}`;

        secureApiCall(url, "POST", {})
            .then(response => {
                if (response.isValid) {
                    this.populateForm(response.lastCallData);
                    this.showEditModal(response.lastCallData);
                } else {
                    this.showError(response.errorMsg);
                }
            })
            .catch(error => {
                console.error("API Error:", error);
                this.showError("Failed to load record");
            });
    }
    save() {
        let hasError = false;
        // Only apply custom password validation for User entity
        if (this.config.entityName === "User") {
            let isAddMode = (!this.currentEditId || this.currentEditId === 0);
            let isEditMode = this.currentEditId > 0;
            let passwordRequired = false;
            let passwordValue = $("#LoginPassword").val();
            if (isAddMode) {
                passwordRequired = true;
                $('#LoginPassword').prop('required', true);
            } else if (isEditMode) {
                passwordRequired = $("#chkChangePassword").prop("checked");
                $('#LoginPassword').prop('required', passwordRequired);
            }
            let errorDiv = $('#LoginPassword-error');
            if (passwordRequired) {
                if (!passwordValue || passwordValue.trim() === "") {
                    $('#LoginPassword').addClass('is-invalid');
                    errorDiv.text('Password is required.').show();
                    hasError = true;
                } else if (passwordValue.length < 6) {
                    $('#LoginPassword').addClass('is-invalid');
                    errorDiv.text('Password must be at least 6 characters long.').show();
                    hasError = true;
                } else {
                    $('#LoginPassword').removeClass('is-invalid');
                    errorDiv.text('').hide();
                    }
                } else {
                    $('#LoginPassword').removeClass('is-invalid');
                    errorDiv.text('').hide();
                }
            }
        // Validate other required fields except password for User
        this.config.fields.forEach(field => {
            if (field.required && !(this.config.entityName === "User" && field.id === "LoginPassword")) {
                const valid = this.validateField(field);
                if (!valid) hasError = true;
            }
        });
        if (hasError) return;
        let formData = this.collectFormData();
        if (this.config.callbacks.beforeSave) {
            formData = this.config.callbacks.beforeSave(formData) || formData;
        }
        secureApiCall(this.config.endpoints.save, "POST", JSON.stringify(formData))
            .then(response => {
                if (response.isValid) {
                    const isUpdate = this.currentEditId > 0;
                    const message = isUpdate ? this.config.messages.updateSuccess : this.config.messages.addSuccess;
                    this.hideModal();
                    this.showSuccess(message, () => {
                        this.loadList();
                        if (this.config.callbacks.afterSave) {
                            this.config.callbacks.afterSave(response.lastCallData, isUpdate);
                        }
                    });
                } else {
                    if (response.lastCallSecondData == true) {
                        Swal.fire({
                            title: "Role is already exist ",
                            showCancelButton: false,
                            confirmButtonText: 'OK'
                        })
                    } else {
                        this.showError(response.errorMsg);
                    }
                }
            })
            .catch(error => {
                console.error("API Error:", error);
                this.showError("Failed to save record");
            });
    }

    validateField(field) {
        const $el = $('#' + field.id);
        let errorDiv = $('#' + field.id + '-error');
        let value = $el.val();
        let hasError = false;

        // Radio button validation
        if (field.type === 'radio') {
            value = $(`input[name='${field.id}']:checked`).val();
            if (!value) {
                hasError = true;
                $(`input[name='${field.id}']`).addClass('is-invalid');
                errorDiv.text(field.errorMessage || 'This field is required.').show();
            } else {
                $(`input[name='${field.id}']`).removeClass('is-invalid');
                errorDiv.text('').hide();
            }
        }
        // Checkbox validation
        else if (field.type === 'checkbox') {
            if (!$el.is(':checked')) {
                hasError = true;
                $el.addClass('is-invalid');
                errorDiv.text(field.errorMessage || 'This field is required.').show();
            } else {
                $el.removeClass('is-invalid');
                errorDiv.text('').hide();
            }
        }
        // Select validation
        else if (field.type === 'select' && field.required && (value === '' || value === null)) {
            hasError = true;
            $el.addClass('is-invalid');
            errorDiv.text(field.errorMessage || 'This field is required.').show();
        }
        // Text/email/password validation
        else if (field.type !== 'select' && field.required && (!value || value.trim() === '')) {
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
        if (!hasError && field.type === 'text' && field.id.toLowerCase().includes('phonenumber') && value) {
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

    //save() {
    //    let formData = this.collectFormData();

    //    // Run before save callback if provided
    //    if (this.config.callbacks.beforeSave) {
    //        formData = this.config.callbacks.beforeSave(formData) || formData;
    //    }

    //    secureApiCall(this.config.endpoints.save, "POST", JSON.stringify(formData))
    //        .then(response => {
    //            if (response.isValid) {
    //                const isUpdate = this.currentEditId > 0;
    //                const message = isUpdate ? this.config.messages.updateSuccess : this.config.messages.addSuccess;
    //                this.hideModal();
    //                this.showSuccess(message, () => {
    //                    this.loadList();
    //                    if (this.config.callbacks.afterSave) {
    //                        this.config.callbacks.afterSave(response.lastCallData, isUpdate);
    //                    }
    //                });
    //            }
    //            else {
                    
    //                if (response.lastCallSecondData == true) {
    //                    Swal.fire({
    //                        title: "Role is already exist ",
    //                        showCancelButton: false,
    //                        confirmButtonText: 'OK'
    //                    })
    //                } else {
    //                    this.showError(response.errorMsg);
    //                }
                   
    //            }
    //        })
    //        .catch(error => {
    //            console.error("API Error:", error);
    //            this.showError("Failed to save record");
    //        });
    //}

    confirmDelete(id) {
        Swal.fire({
            title: this.config.messages.deleteConfirm,
            showCancelButton: true,
            confirmButtonText: 'Yes, Delete',
            cancelButtonText: 'Cancel'
        }).then((result) => {
            if (result.isConfirmed) {
                this.delete(id);
            }
        });
    }

    delete(id) {
        // Run before delete callback if provided
        if (this.config.callbacks.beforeDelete) {
            this.config.callbacks.beforeDelete(id);
        }

        // Use the configured ID parameter name
        const idParam = this.config.idParam || 'id';
        const url = `${this.config.endpoints.delete}?${idParam}=${id}`;

        secureApiCall(url, "PATCH", {})
            .then(response => {
                if (response.isValid) {
                    this.showSuccess(this.config.messages.deleteSuccess, () => {
                        this.loadList();

                        // Run after delete callback if provided
                        if (this.config.callbacks.afterDelete) {
                            this.config.callbacks.afterDelete(id);
                        }
                    });
                } else {
                    this.showError(response.errorMsg);
                }
            })
            .catch(error => {
                console.error("API Error:", error);
                this.showError("Failed to delete record");
            });
    }

    // UI Operations
    renderTable(data) {
        const table = $(this.config.selectors.table);
        const tbody = $(this.config.selectors.tableBody);

        // Destroy DataTable if already initialized
        if (this.config.entityName === "User" && $.fn.DataTable && $.fn.dataTable.isDataTable(table)) {
            table.DataTable().clear().destroy();
        }

        tbody.empty(); // clear rows

        console.log('Rendering table with data:', data);

        if (!data || !Array.isArray(data)) {
            console.error('Invalid data provided to renderTable:', data);
            return;
        }

        data.forEach((item, index) => {
            let row = '<tr>';
            if (this.config.entityName == "User") {
                this.config.columns.forEach(column => {
                    if (column.field == "firstName") {
                        var fullName = [item.firstName, item.middleName, item.lastName]
                            .filter(s => s && s.trim() !== "")
                            .join(" ");
                        let cellValue = fullName;
                        row += `<td${column.class ? ` class="${column.class}"` : ''}>${cellValue}</td>`;
                    } else {
                        let cellValue = this.getCellValue(item, column);
                        row += `<td${column.class ? ` class="${column.class}"` : ''}>${cellValue}</td>`;
                    }
                });
            } else {
                this.config.columns.forEach(column => {
                    let cellValue = this.getCellValue(item, column);
                    row += `<td${column.class ? ` class="${column.class}"` : ''}>${cellValue}</td>`;
                });
            }
            row += this.renderActionColumn(item);
            row += '</tr>';
            tbody.append(row);
        });

        // Re-init DataTable only after rows are appended
        if (this.config.entityName === "User" && $.fn.DataTable) {
            table.DataTable({
                destroy: true,
                responsive: true,
                autoWidth: false,
                paging: false,
                info: true,
                lengthChange: false,
                dom: 'tip',
                pageLength: 10,
                language: {
                    info: "Showing _START_ to _END_ of _TOTAL_ entries",
                    infoFiltered: ""
                },
                columnDefs: [
                    { orderable: false, targets: [5] }
                ]

            });
        }

        if (this.config.callbacks.onRowRender) {
            this.config.callbacks.onRowRender(data);
        }
    }


    getCellValue(item, column) {
        let value = this.getNestedProperty(item, column.field);

        switch (column.type) {
            case 'avatar':
                return `<span class="avatar">${value.charAt(0)}</span> ${value}`;
            case 'badge':
                const badgeClass = column.badgeClass || (value ? 'bg-success' : 'bg-danger');
                const badgeText = column.badgeText || (value ? 'Active' : 'InActive');
                return `<span class="badge ${badgeClass}">${badgeText}</span>`;
            case 'yesno':
                return value ? "Yes" : "No";  
            case 'custom':
                return column.render ? column.render(value, item) : value;
            default:
                return value || '';
        }
    }

    renderActionColumn(item, isHeader) {
        const idField = this.config.idField || 'id';
        let id = item[idField];

        // Fallbacks for common patterns if id is undefined/null/empty
        if (typeof id === 'undefined' || id === null || id === '') {
            if (item.id) id = item.id;
            else if (item.Id) id = item.Id;
            else if (item.DeptId) id = item.DeptId;
            else if (item.deptId) id = item.deptId;
        }

        // Debug log to check if ID is being retrieved correctly
        console.log(`Rendering action column for item:`, item, `ID Field: ${idField}`, `ID Value: ${id}`);

        // Warn if still undefined
        if (typeof id === 'undefined' || id === null || id === '') {
            console.warn('Action button ID is undefined for item:', item);
        }

        if (isHeader) {
            return `<th>Actions</th>`;
        }

        return `
            <td>
                <button class="action-btn edit-btn btn-outline" data-id="${id}" title="Edit ${item[this.config.titleField] || 'Record'}">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="action-btn delete-btn" data-id="${id}" title="Delete ${item[this.config.titleField] || 'Record'}">
                    <i class="fas fa-times"></i> Delete
                </button>
            </td>
        `;
    }

    showCreateModal() {
        this.currentEditId = 0;
        this.clearForm();

        if (this.config.features.hasPermissions) {
            this.loadPermissions();
        }

        this.updateModalTitle('Add ' + (this.config.entityName || 'Record'));
        // Set button text to "Add"
        $(this.config.selectors.saveBtn).text('Add');
        if (this.config.entityName == "User") {
            // Always require and enable password field in Add mode
            $('#LoginPassword').prop('required', true).prop('disabled', false).val("");
            $('#LoginPasswordLabel').show();
            $('#editPasswordToggle').hide();
            $("#LoginPassword").closest('.form-group').show();
        }
        this.showModal();
    }

    showEditModal(data) {
        const entityName = this.config.entityName || 'Record';
        const titleField = this.config.titleField || 'name';
        const title = `Edit ${entityName} - ${data[titleField]}`;
        this.updateModalTitle(title);
        // Set button text to "Update" if hiddenIdField > 0
        const hiddenIdField = this.config.hiddenIdField;
        if (hiddenIdField && $(hiddenIdField).val() > 0) {
            $(this.config.selectors.saveBtn).text('Update');
        } else {
            $(this.config.selectors.saveBtn).text('Add');
        }
        if (this.config.entityName == "User") {
            // In Edit mode, password is not required unless checkbox is checked
            $("input[name='IsAdmin'][value='" + data.isAdmin + "']").prop("checked", true);
            $("#hiddenIsAdmin").val(data.isAdmin);
           /* $("#LoginPassword").closest('.form-group').hide();*/
            $('#LoginPassword').prop('required', false).prop('disabled', true).val("");
            $("#LoginPassword").prop("disabled", true);
            $('#LoginPasswordLabel').hide();
            $('#editPasswordToggle').show();
        }

        this.showModal();
    }

    showModal() {
        $(this.config.selectors.modal).addClass('show');
    }

    hideModal() {
        const modalSelector = this.config.selectors.modal;
        // Remove .show and also hide via jQuery for robustness
        $(modalSelector).removeClass('show');
    }

    updateModalTitle(title) {
        $(this.config.selectors.modal).find('#currentEdit').text(title);
    }

    // Form Operations
    clearForm() {
        this.config.fields.forEach(field => {
            const element = $(`#${field.id}`);

            if (element.length === 0) {
                console.warn(`Form field element not found: #${field.id}`);
                return;
            }

            switch (field.type) {
                case 'checkbox':
                    element.prop('checked', false);
                    break;
                case 'select':
                    element.val(field.defaultValue || '');
                    break;
                default:
                    element.val('');
            }
        });

        // Clear permissions if applicable
        if (this.config.features.hasPermissions) {
            $("#featureList input[type='checkbox']").prop("checked", false);
        }

        // Clear hidden ID field if it exists
        const hiddenIdField = this.config.hiddenIdField;
        if (hiddenIdField) {
            $(hiddenIdField).val('');
        }
    }

    populateForm(data) {
        this.config.fields.forEach(field => {
            const value = this.getNestedProperty(data, field.field);
            const element = $(`#${field.id}`);

            if (element.length === 0) {
                console.warn(`Form field element not found: #${field.id}`);
                return;
            }

            switch (field.type) {
                case 'checkbox':
                    element.prop('checked', !!value);
                    break;
                case 'select':
                    // For boolean values in select (like isActive)
                    if (field.field === 'isActive' || field.isBooleanSelect) {
                        element.val(value ? "1" : "0");
                    } else {
                        element.val(field.processValue ? field.processValue(value) : value);
                    }
                    break;
                default:
                    element.val(value || '');
            }
        });

        // Handle permissions if applicable
        if (this.config.entityName == "User") {
            if (this.config.features.hasPermissions && data.deptIds) {
                $("#featureList input[type='checkbox']").prop("checked", false);
                data.deptIds.forEach(id => {
                    $(`#featureList input[type='checkbox'][value='${id}']`).prop("checked", true);
                });
            }
        } else {
            if (this.config.features.hasPermissions && data.permissionIds) {
                $("#featureList input[type='checkbox']").prop("checked", false);
                data.permissionIds.forEach(id => {
                    $(`#featureList input[type='checkbox'][value='${id}']`).prop("checked", true);
                });
            }
        }

        // Set hidden ID field if it exists
        const hiddenIdField = this.config.hiddenIdField;
        if (hiddenIdField) {
            $(hiddenIdField).val(this.currentEditId);
        }
    }

    collectFormData() {
        let formData = {};

        // Set ID field
        const idField = this.config.idField || 'id';
        formData[idField] = this.currentEditId;

        // Collect form fields
        this.config.fields.forEach(field => {

            const element = $(`#${field.id}`);

            if (element.length === 0) {
                console.warn(`Form field element not found: #${field.id}`);
                return;
            }

            let value;

            switch (field.type) {
                case 'checkbox':
                    value = element.prop('checked');
                    break;
                case 'radio':
                    if (this.config.entityName === "User") {
                        // Get checked radio from group
                     
                        value = $("#hiddenIsAdmin").val();
                        // Handle boolean radio values if needed
                        if (field.isBooleanRadio) {
                            value = value === "true";
                        }
                    } else {
                        // Get checked radio from group
                        value = $(`input[name='${field.id}']:checked`).val();
                        // Handle boolean radio values if needed
                        if (field.isBooleanRadio) {
                            value = value === "true";
                        }
                    }
                   
                    break;
                case 'number':
                    value = parseInt(element.val()) || 0;
                    break;
                case 'select':
                    // For boolean fields in select dropdowns
                    if (field.field === 'isActive' || field.isBooleanSelect) {
                        value = element.val() == "1";
                    } else {
                        value = element.val();
                    }
                    break;
                default:
                    value = element.val();
            }

            // Process value if processor provided
            if (field.processValue && !field.isBooleanSelect) {
                value = field.processValue(value);
            }

            this.setNestedProperty(formData, field.field, value);
        });

        // Add user info
        if (localStorage.getItem('UspUserid')) {
            formData.ModifiedBy = parseInt(localStorage.getItem('UspUserid'));
        }

        // Handle permissions if applicable
        if (this.config.features.hasPermissions) {
            let permissionIds = [];
            $(".feature-checkbox:checked").each(function () {
                permissionIds.push(parseInt($(this).val()));
            });

            if (this.config.entityName == "User") {
                formData = {
                    [this.config.mainEntityKey || 'mainEntity']: formData,
                    DeptIds: permissionIds,
                    IsDeptModified: permissionIds.length > 0
                };
            } else {
                formData = {
                    [this.config.mainEntityKey || 'mainEntity']: formData,
                    FeatureIds: permissionIds,
                    IsFeatureModified: permissionIds.length > 0
                };
            }
        }

        console.log('Collected Form Data:', formData); // Debug log
        return formData;
    }

    // Utility Functions
    buildRequestData() {
        return {
            searchGUID: null,
            searchTextParam1: "",
            searchTextParam2: "",
            searchTextParam3: "",
            searchNumParam1: null,
            searchBoolParam1: null
        };
    }
    buildRequestDataForUserGetAll = {
        FilterData : {
            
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
    getNestedProperty(obj, path) {
        return path.split('.').reduce((current, key) => current && current[key], obj);
    }

    setNestedProperty(obj, path, value) {
        const keys = path.split('.');
        const lastKey = keys.pop();
        const target = keys.reduce((current, key) => {
            if (!current[key]) current[key] = {};
            return current[key];
        }, obj);
        target[lastKey] = value;
    }

    // Search and Filter
    performSearch(searchValue) {
        const value = searchValue.toLowerCase();
        $(`${this.config.selectors.table} tbody tr`).filter(function () {
            $(this).toggle($(this).text().toLowerCase().indexOf(value) > -1);
        });
    }

    performFilter(filterValue) {
        const filterConfig = this.config.filterConfig;
        if (!filterConfig) return;
        let mastertype = this.config.entityName;
        let table = this.config.selectors.table;
        $(`${this.config.selectors.table} tbody tr`).each(function () {

            const cellValue = $(this).find(`td:eq(${filterConfig.columnIndex})`).text().trim();
            if (mastertype == "User") {
                if (filterValue === "1" || filterValue === "") {
                    // Show all
                    if ($.fn.DataTable && $.fn.dataTable.isDataTable($(table))) {
                        $(table).DataTable().column(filterConfig.columnIndex).search("").draw();
                    }
                } else {
                    // Match exact status
                   

                    // With this fix:
                    if ($.fn.DataTable && $.fn.dataTable.isDataTable($(table))) {
                        $(table).DataTable().column(filterConfig.columnIndex).search("^" + filterValue + "$", true, false).draw();
                    }
                }
            }
            else {
                if (filterValue === "1" || filterValue === "") {
                    $(this).show();
                } else if (cellValue === filterValue) {
                    $(this).show();
                } else {
                    $(this).hide();
                }
            }
            
        });
    }

    // Export functionality
    exportToExcel() {
        const exportData = [];
        const fileName = this.config.exportFileName || 'export.xlsx';
        const sheetName = this.config.exportSheetName || 'Data';

        $(`${this.config.selectors.table} tr`).each(function () {
            const rowData = [];
            $(this).find("th, td").each(function (index, cell) {
                // Skip the last column (Action column)
                if (index !== $(this).parent().children().length - 1) {
                    rowData.push($(cell).text().trim());
                }
            });
            exportData.push(rowData);
        });

        const ws = XLSX.utils.aoa_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, sheetName);
        XLSX.writeFile(wb, fileName);
    }

    // Permission handling
    loadPermissions() {
        if (!this.config.endpoints.features) return;
        if (this.permissions.length > 0) {
            this.renderPermissions(this.permissions, this.config.FEATURE_KEYS);
        } else {
            const requestData = this.buildRequestData();

            secureApiCall(this.config.endpoints.features, "POST", JSON.stringify(requestData))
                .then(response => {
                    if (response.isValid) {
                        this.renderPermissions(response.lastCallData, this.config.FEATURE_KEYS);
                        this.permissions = response.lastCallData;
                    } else {
                        this.showError(response.errorMsg);
                    }
                })
                .catch(error => {
                    console.error("API Error:", error);
                });
        }
        
    }

    //renderPermissions(features, keys) {
    //    const container = $("#featureList");
    //    container.empty();

    //    features.forEach(item => {
    //        const itemId = item[keys.id];       // dynamically pick ID
    //        const itemLabel = item[keys.label]; // dynamically pick Label
    //        const checkboxHtml = `
    //            <div class="col-auto">
    //                <div class="form-check">
    //                    <input class="form-check-input feature-checkbox" type="checkbox" value="${itemId}" id="feature-${itemId}">
    //                    <label class="form-check-label" for="feature-${itemId}">${itemLabel}</label>
    //                </div>
    //            </div>
    //        `;
    //        container.append(checkboxHtml);
    //    });
    //}
    
    renderPermissions(features, keys) {
        const container = $("#featureList");
        container.empty();

        // Create a row with smaller gutters
        let $row = $('<div class="row g-1"></div>'); // g-1 = minimal gap

        features.forEach(item => {
            const itemId = item[keys.id];
            const itemLabel = item[keys.label];

            const checkboxHtml = `
            <div class="col-md-4 col-sm-6 col-12">
                <div class="form-check m-0 p-1">
                    <input class="form-check-input feature-checkbox" type="checkbox" value="${itemId}" id="feature-${itemId}">
                    <label class="form-check-label" for="feature-${itemId}">${itemLabel}</label>
                </div>
            </div>
        `;

            $row.append(checkboxHtml);
        });

        container.append($row);
    }

    // Message handling
    //showSuccess(message, callback) {
    //    Swal.fire({
    //        title: message,
    //        showCancelButton: false,
    //        confirmButtonText: 'OK'
    //    }).then((result) => {
    //        if (result.isConfirmed && callback) {
    //            callback();
    //        }
    //    });
    //}
   showSuccess(alertmsg, callback) {
    iziToast.success({
        title: 'Success',
        message: alertmsg,
        position: 'bottomRight',
        timeout: 4000,   // auto close after 4 sec
        close: true,     // allow manual close
        onClosed: function () {
            if (callback) {
                callback();
            }
        }
    });
}
    showError(message) {
        alert(message || 'Something went wrong');
    }
}
