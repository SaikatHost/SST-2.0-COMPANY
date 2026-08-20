let pageNumber = 1;
const pageSize = 10;
let isLoading = false;
let totalRecords = 0;
let loadedRecords = 0;

const API_GET_COMPANY_ANNOUNCEMENTS_FEED = "Admin/GetCompanyAnnouncementListForDashboard";

function GetCompanyAnnouncementListForDashboard() {
    //if (isLoading) return;
    //isLoading = true;
    //$("#loader").show();
    //hideLoader();
    secureApiCall(API_GET_COMPANY_ANNOUNCEMENTS_FEED + '?pageNumber='+pageNumber+'&pageSize='+pageSize, "POST", {})
        .then(response => {
            if (response.isValid && response.lastCallData) {
                
                const data = response.lastCallData || response.lastCallData || [];
                totalRecords = response.lastCallSecondData || response.lastCallSecondData || 0;
                const feedContainer = $("#notificationsFeed");
             
                if (totalRecords > loadedRecords) {
                    if (data.length === 0) {
                        feedContainer.empty();
                        feedContainer.append('<p class="text-center">No announcements found.</p>');
                        return;
                    }
                    if (data.length > 0) {
                        data.forEach(item => {
                            // Format date
                            const date = new Date(item.publishedDateTime);
                            const formattedDate = date.toLocaleDateString('en-IN', {
                                day: '2-digit', month: 'short', year: 'numeric'
                            });

                            // Multiple images (if any)
                            let imagesHtml = "";
                            if (item.images && item.images.length > 0) {
                                if (item.images.length == 1) {
                                    imagesHtml = `<div class="multi-image-post single-image">`;
                                    item.images.forEach(img => {
                                        imagesHtml += `<img src="${API_BASE_URLUploadedFiles}${img.imageFilePath}" id="${img.announcementImageId}" class='gallery-img' alt="Image" onerror="this.src='/images/noimage.png'">`;
                                    });
                                    imagesHtml += `</div>`;
                                } else {
                                    imagesHtml = `<div class="multi-image-post">`;
                                    item.images.forEach(img => {
                                        imagesHtml += `<img src="${API_BASE_URLUploadedFiles}${img.imageFilePath}" id="${img.announcementImageId}" class='gallery-img' alt="Image" onerror="this.src='/images/noimage.png'">`;
                                    });
                                    imagesHtml += `</div>`;
                                }
                               
                            }


                            // Feed item HTML
                            //<div class="avatar">
                            //    <span class="avatar-icon">${item.title.charAt(0).toUpperCase()}</span>
                            //</div>
                            const feedItem = `
                        <div class="feed_item">
                            <div class="feed_item_header">
                                
                                <div class="feed_item_header_text">
                                    <h4>${item.title}</h4>
                                    <small>${formattedDate}</small>
                                </div>
                            </div>
                            <div class="feed_item_body">
                                <div class="text-post">
                                    <p>${item.description || ''}</p>
                                </div>
                                ${imagesHtml}
                            </div>
                        </div>
                    `;

                            feedContainer.append(feedItem);
                        });

                        loadedRecords += data.length;
                        pageNumber++;
                    }
                }
               

                isLoading = false;
                $("#loader").hide();
            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
        });

}

// Detect scroll end
$(window).on("scroll", function () {
    if ($(window).scrollTop() + $(window).height() >= $(document).height() - 50) {
        if (loadedRecords < totalRecords ) {
            GetCompanyAnnouncementListForDashboard();
        } else {
            if (loadedRecords == totalRecords) {
                const feedContainer = $(document).find("#social_feed_body");

                // Remove old message if exists (just in case)
                $(".lastrecord").remove();

                // Append message at the end
                feedContainer.append(`
                <div id="lastRecordMessage" class="text-center lastrecord mt-3 mb-3">
                    <p class="text-muted"> You’ve reached the last record(${loadedRecords}) — there are no more announcements to show.</p>
                </div>
            `);
            }
        }
    }
});

//Image Zoom and pop up show ---
let currentIndex = 0;
let zoomLevel = 1;

$(document).ready(function () {
    GetCompanyAnnouncementListForDashboard();
    const $images = $(".gallery-img"); // your image thumbnails
    const $popup = $("#popupImage");
    const $modal = $("#imageViewerModal");

    // Open image viewer
    $(document).on('click', '.gallery-img', function () {
        currentIndex = this.id;
        showImage();
        $modal.addClass('show');
       
    });

    // Close modal
    $(document).on('click', "#closeImageViewer, .btn-modal-close, .btn-cancel", function () {

        $modal.removeClass('show')
       
    });

   
    // Zoom controls
    $(document).on('click', "#zoomIn", function () {
        zoomLevel += 0.2;
        applyZoom();
    });

    $(document).on('click', "#zoomOut", function () {
        zoomLevel = Math.max(1, zoomLevel - 0.2);
        applyZoom();
    });

    function showImage() {
        const src = $(".multi-image-post").find("#" + currentIndex).attr("src");
        $popup.attr("src", src);
        zoomLevel = 1;
        applyZoom();
    }

    function applyZoom() {
        $popup.css("transform", `scale(${zoomLevel})`);
    }
});
