// ===================== API URL CONSTANTS =====================
const API_GET_COMPANY_ANNOUNCEMENTS = "Admin/GetCompanyAnnouncementList";
const API_GET_COMPANY_ANNOUNCEMENT_BY_ID = "Admin/GetCompanyAnnouncementById";
const API_SAVE_COMPANY_ANNOUNCEMENT =  "Admin/SaveCompanyAnnouncement";
const API_DELETE_COMPANY_ANNOUNCEMENT = "Admin/DeleteCompanyAnnouncement";
const API_DELETE_COMPANY_ANNOUNCEMENT_IMAGE = "Admin/DeleteCompanyAnnouncementImage";
let currentIndex = 0;
let imageList = []; 

$(document).ready(function ()   
    // Export handlers
    $("#exportCsv").click(function () {
        exportTable("#CompanyAnnouncementTbl", "CompanyAnnouncementList", "csv");
    });
    $("#exportExcel").click(function () {
        var exportData = [];
        $("#CompanyAnnouncementTbl tr").each(function () {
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
        XLSX.utils.book_append_sheet(wb, ws, "CompanyAnnouncementList");
        XLSX.writeFile(wb, "CompanyAnnouncementList.xlsx");
    });

    //// Search
    //$("#CompanyAnnouncementSearch").on("keyup", function () {
    //    var value = $(this).val().toLowerCase();
    //    $("#CompanyAnnouncementTbl tbody tr").filter(function () {
    //        $(this).toggle($(this).text().toLowerCase().indexOf(value) > -1)
    //    });
    //});

    //// Status filter
    //$("#filter_status").on("change", function () {
    //    var selected = $(this).val();
    //    $("#CompanyAnnouncementTbl tbody tr").each(function () {
    //        var status = $(this).find("td:eq(3)").text().trim();
    //        if (selected === "1") {
    //            $(this).show();
    //        } else if (status === selected) {
    //            $(this).show();
    //        } else {
    //            $(this).hide();
    //        }
    //    });
    //});

    // Create button
    $(document).on('click', '#CreateCompanyAnnouncement', function () {
        clearCompanyAnnouncementForm();
        $("#dp_status").val("1");
        $('#currentEdit').text("Add Company Announcement");
        $("#SaveCompanyAnnouncement").text("Add");
        $('#edit_mapping').addClass('show');
        $("#viewImages").hide();
    });

    // Edit button
    $(document).on('click', '.edit-btn', function () {
        let announcementId = $(this).data("id");
        getCompanyAnnouncementById(announcementId);
        $("#hdnCompanyAnnouncementId").val(announcementId);
        $("#SaveCompanyAnnouncement").text("Update");
        $("#viewImages").show();
    });

    // Save button
    $(document).on('click', '#SaveCompanyAnnouncement', function () {
        saveCompanyAnnouncement();
    });

    // Delete button
    $(document).on('click', '.delete-btn', function () {
        let announcementId = $(this).data("id");
        deleteCompanyAnnouncement(announcementId);
        //$('#edit_mapping').removeClass('show')
    });

    // Modal close/cancel
    $(document).on('click', '.btn-modal-close, .btn-cancel', function () {
        $('.dp_create_modal_bg').removeClass('show');
    });

    // Image preview
    $(document).on('change', '#images', function () {
        previewImages(this);
    });
    $(document).on('click', '#btnsearch', function () {
        getCompanyAnnouncementList();
    });
    // Image preview in Popup
    $(document).on('click', '#viewImages', function () {
        currentIndex = 0;
        showImage(currentIndex);
        $("#imagePreviewModal").addClass("show");
    });
    // Add input/change event for new fields to clear errors
    $(document).on('input change', '#Title, #Description, #PublishedDateTime, #dp_status', function () {
        var $el = $(this);
        var errorDiv = $('#' + $el.attr('id') + '-error');
        if ($el.val() && $el.val().trim() !== '') {
            $el.removeClass('is-invalid');
            errorDiv.text('').hide();
        }
    });
    imagePreviewButtonEventPopup();
    // Initial load
    getCompanyAnnouncementList();
});

function clearCompanyAnnouncementForm() {
    $("#Title").val("");
    $("#Description").val("");
    $("#PublishedDateTime").val("");
    $("#dp_status").val("");
    $("#images").val("");
    $("#hdnCompanyAnnouncementId").val("");
    $(".invalid-feedback").text("").hide();
    $(".is-invalid").removeClass("is-invalid");
    $("#preview").empty();

}

function getCompanyAnnouncementList() {
    let statusVal = $("#filter_status_").val();

    let data =
    {
        searchGUID: null,
        searchTextParam1: $("#CompanyAnnouncementSearch_").val(),
        searchTextParam2: $("#fromdate").val(),
        searchTextParam3: $("#todate").val(),
        searchNumParam1: null,
        searchBoolParam1: statusVal === "1" ? true : statusVal ? false : null
    };
    secureApiCall(API_GET_COMPANY_ANNOUNCEMENTS, "POST", JSON.stringify(data))
        .then(response => {
       
            //if (response.isValid) {

            //} else {
            //    alert(response.errorMsg || 'Something went wrong');
            //}
            bindCompanyAnnouncements(response.lastCallData);
        })
        .catch(error => {
            console.error("API Error:", error);
        });
}

function bindCompanyAnnouncements(data) {
    let table = $("#CompanyAnnouncementTbl");

    // Destroy existing DataTable (if already initialized)
    if ($.fn.DataTable.isDataTable(table)) {
        table.DataTable().clear().destroy();
    }

    // Clear table body
    //let tbody = table.find("tbody");
    //tbody.empty();

    let tbody = $("#CompanyAnnouncementTbl tbody");
    tbody.empty();
    data.forEach(item => {
        let activeBadge = item.isActive
            ? `<span class=\"badge bg-success\">Active</span>`
            : `<span class=\"badge bg-danger\">InActive</span>`;
        let row = `
            <tr>
                <td>${item.title}</td>
                <td>${item.description}</td>
                <td>${formatDateTimeForInput(item.publishedDateTime)}</td>
                <td>${activeBadge}</td>
                <td>
                    <button class=\"action-btn edit-btn btn-outline\" data-id=\"${item.companyAnnouncementId}\"><i class=\"fas fa-edit\"></i> Edit</button>
                    <button class=\"action-btn delete-btn\" data-id=\"${item.companyAnnouncementId}\"><i class=\"fas fa-times\"></i> Delete</button>
                </td>
            </tr>
        `;
        tbody.append(row);
    });
    // Initialize DataTable with sorting, paging, and search
    table.DataTable({
        paging: true,
        searching: false,
        ordering: true,
        info: true,
        lengthChange: false, // hides the "Show entries" dropdown
        pageLength: 10, // default 5 rows per page
        lengthMenu: [10, 25, 50, 100],
        order: [[0, 'asc']], // default sorting by first column
        language: {
            search: "Search:",
            lengthMenu: "Show _MENU_ entries per page",
            info: "Showing _START_ to _END_ of _TOTAL_ announcements",
            infoEmpty: "No announcements available",
            paginate: {
                previous: "Prev",
                next: "Next"
            }
        }
    });
}

function getCompanyAnnouncementById(id) {

    secureApiCall(API_GET_COMPANY_ANNOUNCEMENT_BY_ID + '?id=' + id, "POST", {})
        .then(response => {
            if (response.isValid && response.lastCallData) {
                let data = Array.isArray(response.lastCallData) ? response.lastCallData[0] : response.lastCallData;
                clearCompanyAnnouncementForm();
                $("#Title").val(data.title);
                $("#Description").val(data.description);
                $("#PublishedDateTime").val(data.publishedDateTime);
                $("#dp_status").val(data.isActive ? "1" : "0");
                $("#hdnCompanyAnnouncementId").val(data.companyAnnouncementId);
                // Optionally handle images
                $('#currentEdit').text("Edit Company Announcement - " + data.title);
                $('#edit_mapping').addClass('show');
                if (response.lastCallData.images.length > 0) {
                    imageList = response.lastCallData.images;
                    $("#viewImages").show();
                } else {
                    $("#viewImages").hide();
                }
               
            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
        });

}

function validateCompanyAnnouncementField(field) {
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

function saveCompanyAnnouncement() {
    // Clear previous errors
    $("#Title, #Description, #PublishedDateTime, #dp_status").removeClass("is-invalid");
    $(".invalid-feedback").text("").hide();
    const requiredFields = [
        { id: 'Title', type: 'text', errorMessage: 'Title is required.' },
        { id: 'Description', type: 'text', errorMessage: 'Description is required.' },
        { id: 'PublishedDateTime', type: 'text', errorMessage: 'Published DateTime is required.' },
        { id: 'dp_status', type: 'select', errorMessage: 'Status is required.' }
    ];
    let isValid = true;
    requiredFields.forEach(field => {
        if (!validateCompanyAnnouncementField(field)) isValid = false;
    });
    if (!isValid) return;
    let formData = new FormData();
    formData.append("CompanyAnnouncementId", $("#hdnCompanyAnnouncementId").val() || 0);
    formData.append("Title", $("#Title").val());
    formData.append("Description", $("#Description").val());
    formData.append("PublishedDateTime", $("#PublishedDateTime").val());
    formData.append("IsActive", $("#dp_status").val() == 1 ? true : false);
    // Images
    let files = $("#images")[0].files;
    for (let i = 0; i < files.length; i++) {
        formData.append("Images", files[i]);
    }

    callApiWithFiles(API_SAVE_COMPANY_ANNOUNCEMENT, "POST", formData)
        .then(response => {
            if (response.isValid) {
                $('#edit_mapping').removeClass('show');
                let alertmsg = 'Announcement added successfully!';
                if ($("#hdnCompanyAnnouncementId").val() != "") {
                    alertmsg = 'Announcement updated successfully!';
                }
                iziToast.success({
                    title: 'Success',
                    message: alertmsg,
                    position: 'bottomRight',
                    timeout: 4000,
                    close: true,
                    onClosed: function () {
                        clearCompanyAnnouncementForm();
                        getCompanyAnnouncementList();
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

function deleteCompanyAnnouncement(id) {
    Swal.fire({
        title: 'Are you sure you want to delete this?',
        showCancelButton: true,
        confirmButtonText: 'Yes, Delete',
        cancelButtonText: 'Cancel'
    }).then((result) => {
        if (result.isConfirmed) {


            secureApiCall(API_DELETE_COMPANY_ANNOUNCEMENT + '?id=' + id, "PATCH", {})
                .then(response => {
                    if (response.isValid) {

                        if (response.isValid) {
                            Swal.fire({
                                title: "Deleted successfully!",
                                showCancelButton: false,
                                confirmButtonText: `OK`
                            }).then((result) => {
                                if (result.isConfirmed) {
                                    clearCompanyAnnouncementForm();
                                    getCompanyAnnouncementList();
                                }
                            })
                        } else {
                            alert(response.errorMsg || 'Something went wrong');
                        }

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

function previewImages(input) {
    if (input.files) {
        let preview = $('#preview');
        preview.empty();
        Array.from(input.files).forEach(file => {
            let reader = new FileReader();
            reader.onload = function (e) {
                preview.append(`<img src='${e.target.result}' class='img-thumbnail' style='max-width:100px; margin:5px;' />`);
            }
            reader.readAsDataURL(file);
        });
    }
}
//Images



//  Function to show image
function showImage(index) {
    if (index < 0 || index >= imageList.length) return;

    const img = imageList[index];
    const imgPath = API_BASE_URLUploadedFiles + img.imageFilePath;

    $("#currentImage").attr("src", imgPath);
    $("#imageCaption").text(`Image ${index + 1} of ${imageList.length}`);
}

function imagePreviewButtonEventPopup() {
    //  Navigation
    $("#nextImage").on("click", function () {
        if (currentIndex < imageList.length - 1) {
            currentIndex++;
            showImage(currentIndex);
        }
    });

    $("#prevImage").on("click", function () {
        if (currentIndex > 0) {
            currentIndex--;
            showImage(currentIndex);
        }
    });

    //  Delete image
    $("#deleteImage").on("click", function () {
        const img = imageList[currentIndex];

        if (img.announcementImageId === undefined) {
            return true;
        }
        var CompanyAnnouncementId = $("#hdnCompanyAnnouncementId").val() || 0
        var url = API_DELETE_COMPANY_ANNOUNCEMENT_IMAGE + "?AnnouncementId=" + CompanyAnnouncementId + "&AnnouncementImageId=" + img.announcementImageId;
        Swal.fire({
            title: 'Are you sure you want to delete this Image?',
            showCancelButton: true,
            confirmButtonText: 'Yes, Delete',
            cancelButtonText: 'Cancel',

        }).then((result) => {
            if (result.isConfirmed) {
                secureApiCall(url, "PATCH", {})
                    .then(response => {
                        if (response.isValid) {
                            iziToast.success({ title: 'Deleted', message: 'Image deleted successfully!', position: 'bottomRight' });
                            imageList.splice(currentIndex, 1);
                            if (imageList.length === 0) {
                                $("#imagePreviewModal").removeClass('show');
                                $("#currentImage").attr("src", "");
                                $("#viewImages").hide();
                            } else {
                                $("#viewImages").show();
                                if (currentIndex >= imageList.length) currentIndex--;
                                showImage(currentIndex);
                            }
                        } else {
                            alert(response.errorMsg || 'Something went wrong');
                        }
                    })
                    .catch(error => {
                        console.error("API Error:", error);
                    });

            }
        })
    });
    //  Close popup
    $("#closeImagePreview").on("click", function () {
        $('#edit_mapping').addClass('show');
        $("#imagePreviewModal").removeClass('show');
    
    });
}


