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
                features: null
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
                id: null,
                label: null
            }
        };

        // Merge user config with defaults
        this.config = $.extend(true, this.config, config);

        this.currentEditId = 0;
        this.permissions = [];
        this.dataTable = null;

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
        this.config.fields.forEach(field => {
            if (field.type === 'radio') {
                $(`input[name='${field.id}']`).on('change blur', () => this.validateField(field));
            } else if (field.type === 'checkbox' || field.type === 'select') {
                $('#' + field.id).on('change blur', () => this.validateField(field));
            } else {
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
            $(".invalid-feedback").text("").hide();
            self.showCreateModal();
        });

        // Save button
        $(document).on('click', this.config.selectors.saveBtn, function () {
            self.save();
        });

        // Edit button
        $(document).on('click', `${this.config.selectors.table} .edit-btn`, function () {
            $(".invalid-feedback").text("").hide();
            const id = $(this).data('id');
            if (!id || id === 'undefined') {
                alert('Error: Unable to edit - no valid ID found');
                return;
            }
            self.edit(id);
        });

        // Delete button
        $(document).on('click', `${this.config.selectors.table} .delete-btn`, function () {
            const id = $(this).data('id');
            if (!id || id === 'undefined') {
                alert('Error: Unable to delete - no valid ID found');
                return;
            }
            self.confirmDelete(id);
        });

        // Modal close buttons
        $(document).on('click', '.btn-modal-close, .btn-cancel', function () {
            self.hideModal();
        });

        // Search functionality with debounce
        if (this.config.features.hasSearch) {
            let searchTimeout = null;
            $(this.config.selectors.searchInput).on('keyup', function () {
                clearTimeout(searchTimeout);
                const val = $(this).val();
                searchTimeout = setTimeout(function () {
                    self.performSearch(val);
                }, 400);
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
    }

    loadList() {
        // 1. User Entity -> Server-Side DataTable Logic
        if (this.config.entityName === "User") {
            if (this.dataTable) {
                this.dataTable.ajax.reload(null, false);
            } else {
                this.initServerSideTable();
            }
            return;
        }

        // 2. Client-Side Generic Loading for Other Modules
        $(this.config.selectors.tableBody).html(`
            <tr>
                <td colspan="6" style="text-align: center; padding: 45px 20px; background-color: #f8f9fa;">
                    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px;">
                        <i class="fas fa-spinner fa-spin" style="font-size: 36px; color: #0d6efd;"></i>
                        <span style="font-size: 15px; font-weight: 600; color: #212529;">Loading data, please wait...</span>
                    </div>
                </td>
            </tr>
        `);

        let requestData = this.buildRequestData();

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

    initServerSideTable() {
        const self = this;
        const table = $(this.config.selectors.table);

        if ($.fn.DataTable && $.fn.dataTable.isDataTable(table)) {
            table.DataTable().clear().destroy();
        }

        this.dataTable = table.DataTable({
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
                emptyTable: "No users found"
            },
            ajax: function (data, callback, settings) {
                let statusVal = $(self.config.selectors.filterSelect).val();
                let isActive = null;
                if (statusVal === "Active") isActive = true;
                else if (statusVal === "InActive") isActive = false;

                let requestData = {
                    Draw: data.draw,
                    Start: data.start,
                    Length: data.length,
                    SearchValue: $.trim($(self.config.selectors.searchInput).val()),
                    IsActive: isActive
                };

                secureApiCall(self.config.endpoints.list, "POST", JSON.stringify(requestData))
                    .then(response => {
                        if (response.isValid && response.lastCallData) {
                            let res = response.lastCallData;
                            let dataList = [];
                            let recordsTotalVal = 0;
                            let recordsFilteredVal = 0;
                            let drawVal = data.draw;

                            if (Array.isArray(res)) {
                                dataList = res;
                                recordsTotalVal = res.length;
                                recordsFilteredVal = res.length;
                            }
                            else {
                                dataList = res.data || res.Data || [];
                                recordsTotalVal = res.recordsTotal || res.RecordsTotal || 0;
                                recordsFilteredVal = res.recordsFiltered || res.RecordsFiltered || 0;
                                drawVal = res.draw || res.Draw || data.draw;
                            }

                            callback({
                                draw: drawVal,
                                recordsTotal: recordsTotalVal,
                                recordsFiltered: recordsFilteredVal,
                                data: dataList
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
                        console.error("DataTable API Error:", error);
                        callback({ draw: data.draw, recordsTotal: 0, recordsFiltered: 0, data: [] });
                    });
            },
            columns: [
                {
                    data: null,
                    render: function (data, type, row) {
                        let fName = row.firstName || row.FirstName || '';
                        let mName = row.middleName || row.MiddleName || '';
                        let lName = row.lastName || row.LastName || '';
                        return [fName, mName, lName].filter(s => s && s.trim() !== '').join(' ');
                    }
                },
                {
                    data: null,
                    render: function (data, type, row) {
                        return row.emailAddress || row.EmailAddress || '';
                    }
                },
                {
                    data: null,
                    render: function (data, type, row) {
                        return row.phoneNumber || row.PhoneNumber || '';
                    }
                },
                {
                    data: null,
                    render: function (data, type, row) {
                        let isAdmin = row.isAdmin ?? row.IsAdmin;
                        return isAdmin ? "Yes" : "No";
                    }
                },
                {
                    data: null,
                    render: function (data, type, row) {
                        let isActive = row.isActive ?? row.IsActive;
                        return isActive
                            ? '<span class="badge bg-success">Active</span>'
                            : '<span class="badge bg-danger">InActive</span>';
                    }
                },
                {
                    data: null,
                    orderable: false,
                    render: function (data, type, row) {
                        let userId = row.userId || row.UserId || 0;
                        return `
                        <button class="action-btn edit-btn btn-outline" data-id="${userId}">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="action-btn delete-btn" data-id="${userId}">
                            <i class="fas fa-times"></i> Delete
                        </button>
                    `;
                    }
                }
            ]
        });
    }

    edit(id) {
        this.currentEditId = id;

        if (this.config.features.hasPermissions) {
            this.loadPermissions();
        }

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
                            title: "Role already exists",
                            showCancelButton: false,
                            confirmButtonText: 'OK'
                        });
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
        } else if (field.type === 'checkbox') {
            if (!$el.is(':checked')) {
                hasError = true;
                $el.addClass('is-invalid');
                errorDiv.text(field.errorMessage || 'This field is required.').show();
            } else {
                $el.removeClass('is-invalid');
                errorDiv.text('').hide();
            }
        } else if (field.type === 'select' && field.required && (value === '' || value === null)) {
            hasError = true;
            $el.addClass('is-invalid');
            errorDiv.text(field.errorMessage || 'This field is required.').show();
        } else if (field.type !== 'select' && field.required && (!value || value.trim() === '')) {
            hasError = true;
            $el.addClass('is-invalid');
            errorDiv.text(field.errorMessage || 'This field is required.').show();
        } else {
            $el.removeClass('is-invalid');
            errorDiv.text('').hide();
        }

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

        return !hasError;
    }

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
        if (this.config.callbacks.beforeDelete) {
            this.config.callbacks.beforeDelete(id);
        }

        const idParam = this.config.idParam || 'id';
        const url = `${this.config.endpoints.delete}?${idParam}=${id}`;

        secureApiCall(url, "PATCH", {})
            .then(response => {
                if (response.isValid) {
                    this.showSuccess(this.config.messages.deleteSuccess, () => {
                        this.loadList();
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

    renderTable(data) {
        const tbody = $(this.config.selectors.tableBody);
        tbody.empty();

        if (!data || !Array.isArray(data)) return;

        data.forEach(item => {
            let row = '<tr>';
            this.config.columns.forEach(column => {
                let cellValue = this.getCellValue(item, column);
                row += `<td${column.class ? ` class="${column.class}"` : ''}>${cellValue}</td>`;
            });
            row += this.renderActionColumn(item);
            row += '</tr>';
            tbody.append(row);
        });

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

    renderActionColumn(item) {
        const idField = this.config.idField || 'id';
        let id = item[idField] || item.id || item.Id || item.DeptId || item.deptId;

        return `
            <td>
                <button class="action-btn edit-btn btn-outline" data-id="${id}" title="Edit">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="action-btn delete-btn" data-id="${id}" title="Delete">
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
        $(this.config.selectors.saveBtn).text('Add');

        if (this.config.entityName == "User") {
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
        const title = `Edit ${entityName} - ${data[titleField] || ''}`;
        this.updateModalTitle(title);
        $(this.config.selectors.saveBtn).text('Update');

        if (this.config.entityName == "User") {
            $("input[name='IsAdmin'][value='" + data.isAdmin + "']").prop("checked", true);
            $("#hiddenIsAdmin").val(data.isAdmin);
            $('#LoginPassword').prop('required', false).prop('disabled', true).val("");
            $('#LoginPasswordLabel').hide();
            $('#editPasswordToggle').show();
        }
        this.showModal();
    }

    showModal() {
        $(this.config.selectors.modal).addClass('show');
    }

    hideModal() {
        $(this.config.selectors.modal).removeClass('show');
    }

    updateModalTitle(title) {
        $(this.config.selectors.modal).find('#currentEdit').text(title);
    }

    clearForm() {
        this.config.fields.forEach(field => {
            const element = $(`#${field.id}`);
            if (element.length === 0) return;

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

        if (this.config.features.hasPermissions) {
            $("#featureList input[type='checkbox']").prop("checked", false);
        }

        const hiddenIdField = this.config.hiddenIdField;
        if (hiddenIdField) {
            $(hiddenIdField).val('');
        }
    }

    populateForm(data) {
        this.config.fields.forEach(field => {
            const value = this.getNestedProperty(data, field.field);
            const element = $(`#${field.id}`);
            if (element.length === 0) return;

            switch (field.type) {
                case 'checkbox':
                    element.prop('checked', !!value);
                    break;
                case 'select':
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

        if (this.config.features.hasPermissions) {
            $("#featureList input[type='checkbox']").prop("checked", false);
            let ids = data.deptIds || data.permissionIds || [];
            ids.forEach(id => {
                $(`#featureList input[type='checkbox'][value='${id}']`).prop("checked", true);
            });
        }

        const hiddenIdField = this.config.hiddenIdField;
        if (hiddenIdField) {
            $(hiddenIdField).val(this.currentEditId);
        }
    }

    collectFormData() {
        let formData = {};
        const idField = this.config.idField || 'id';
        formData[idField] = this.currentEditId;

        this.config.fields.forEach(field => {
            const element = $(`#${field.id}`);
            if (element.length === 0) return;

            let value;
            switch (field.type) {
                case 'checkbox':
                    value = element.prop('checked');
                    break;
                case 'radio':
                    if (this.config.entityName === "User") {
                        value = $("#hiddenIsAdmin").val() === "true";
                    } else {
                        value = $(`input[name='${field.id}']:checked`).val();
                        if (field.isBooleanRadio) value = value === "true";
                    }
                    break;
                case 'number':
                    value = parseInt(element.val()) || 0;
                    break;
                case 'select':
                    value = (field.field === 'isActive' || field.isBooleanSelect) ? element.val() == "1" : element.val();
                    break;
                default:
                    value = element.val();
            }

            if (field.processValue && !field.isBooleanSelect) {
                value = field.processValue(value);
            }

            this.setNestedProperty(formData, field.field, value);
        });

        if (localStorage.getItem('UspUserid')) {
            formData.ModifiedBy = parseInt(localStorage.getItem('UspUserid'));
        }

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

        return formData;
    }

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

    performSearch(searchValue) {
        if (this.config.entityName === "User" && this.dataTable) {
            this.dataTable.page(0).draw(false);
        } else {
            const value = searchValue.toLowerCase();
            $(`${this.config.selectors.table} tbody tr`).filter(function () {
                $(this).toggle($(this).text().toLowerCase().indexOf(value) > -1);
            });
        }
    }

    performFilter(filterValue) {
        if (this.config.entityName === "User" && this.dataTable) {
            this.dataTable.page(0).draw(false);
        } else {
            const filterConfig = this.config.filterConfig;
            if (!filterConfig) return;
            $(`${this.config.selectors.table} tbody tr`).each(function () {
                const cellValue = $(this).find(`td:eq(${filterConfig.columnIndex})`).text().trim();
                if (filterValue === "1" || filterValue === "" || cellValue === filterValue) {
                    $(this).show();
                } else {
                    $(this).hide();
                }
            });
        }
    }

    exportToExcel() {
        const exportData = [];
        const fileName = this.config.exportFileName || 'export.xlsx';
        const sheetName = this.config.exportSheetName || 'Data';

        $(`${this.config.selectors.table} tr`).each(function () {
            const rowData = [];
            $(this).find("th, td").each(function (index, cell) {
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
                .catch(error => console.error("API Error:", error));
        }
    }

    renderPermissions(features, keys) {
        const container = $("#featureList");
        container.empty();
        let $row = $('<div class="row g-1"></div>');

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

    showSuccess(alertmsg, callback) {
        iziToast.success({
            title: 'Success',
            message: alertmsg,
            position: 'bottomRight',
            timeout: 4000,
            close: true,
            onClosed: function () {
                if (callback) callback();
            }
        });
    }

    showError(message) {
        alert(message || 'Something went wrong');
    }
}