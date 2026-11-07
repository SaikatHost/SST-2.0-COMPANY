// Please see documentation at https://learn.microsoft.com/aspnet/core/client-side/bundling-and-minification
// for details on configuring this project to bundle and minify static web assets.

//GLOBAL CONSTANT VARIABLES 
const userJWTTokenStorage = "userJWTTokenStorage";
const userProfileDetails = "userProfileDetails";
const UserId = "UserId";
const UserPassword = "userPassword";
const IsRememberPassword = "IsRememberPassword";
 const API_BASE_URL = 'http://localhost:5177/api/';
 const API_BASE_URLUploadedFiles = 'http://localhost:5177/UploadedFiles/';

//const API_BASE_URL = 'http://biskfarm-dev-api.indusnettechnologies.com/api/';
//const API_BASE_URLUploadedFiles = 'http://biskfarm-dev-api.indusnettechnologies.com/UploadedFiles/';

// const API_BASE_URL = 'http://103.253.125.133:9002/api/';
// const API_BASE_URLUploadedFiles = 'http://103.253.125.133:9002/UploadedFiles/';

const UspUserid = "UspUserid";
const UspUseridUserCode = "UspUseridUserCode";
const loginselectedDepartmentId = "loginselectedDepartmentId";
const MenuListPerUser = "MenuListPerUser";
const RoleHierarchyIndex = "RoleHierarchyIndex";

/////////////////////////////////////////////////////////////////////
function logoutClearLocalStorage() {
    localStorage.removeItem('userJWTTokenStorage');
    localStorage.removeItem('userProfileDetails');
    localStorage.removeItem('MenuListPerUser');
    localStorage.removeItem('loginselectedDepartmentId');
}
function getUspUserIdfromUserProfileDetails() {
    var datauserId = localStorage.getItem('userProfileDetails');
    if (datauserId) {
        var obj = JSON.parse(datauserId);
        return obj.uspUserId;
    }
    return null; // in case nothing is stored
}
function getUserIdfromUserProfileDetails() {
    var datauserId = localStorage.getItem('userProfileDetails');
    if (datauserId) {
        var obj = JSON.parse(datauserId);
        return obj.userId;
    }
    return null; // in case nothing is stored
}
function getUserNamefromUserProfileDetails() {
    var datauserId = localStorage.getItem('userProfileDetails');
    if (datauserId) {
        var obj = JSON.parse(datauserId);
        return obj.firstName + " " + obj.lastName;
    }
    return null; // in case nothing is stored
}
function isTokenValid(token) {
    try {
        const payloadBase64 = token.split('.')[1];
        const decodedPayload = JSON.parse(atob(payloadBase64));
        const now = Math.floor(Date.now() / 1000); // in seconds
        return decodedPayload.exp && decodedPayload.exp > now;
    } catch (e) {
        console.error("Invalid JWT structure", e);
        return false;
    }
}

// Sends the user to login, remembering the current page so login can bring them back
function redirectToLogin() {
    const current = window.location.pathname + window.location.search;
    const isLoginPage = window.location.pathname.toLowerCase().indexOf('/login') === 0;
    window.location.href = isLoginPage
        ? '/Login/Index'
        : '/Login/Index?returnUrl=' + encodeURIComponent(current);
}

// returnUrl (or Url) from the query string, only when it is a local path (blocks open redirects).
// Everything after "Url=" is the target, so an unencoded link keeps its own params:
// /Login/Index?Url=Onboarding/IsrSiRouteRequest?IS_ISR_SI=ISR&ASM_ID=10007
function getSafeReturnUrl() {
    const match = /[?&](?:returnUrl|Url)=(.*)$/i.exec(window.location.search);
    if (!match || !match[1]) return null;
    let value;
    try {
        value = decodeURIComponent(match[1].replace(/\+/g, ' ')).trim();
    } catch (e) {
        return null;
    }
    if (!value) return null;
    if (value.charAt(0) !== '/') value = '/' + value;
    if (value.charAt(0) !== '/' || value.indexOf('//') === 0 || value.indexOf('/\\') === 0) return null;
    if (value.toLowerCase().indexOf('/login') === 0) return null;
    return value;
}

function secureApiCall(url, method = "GET", data = null, suppressErrorAlert = false) {
    return new Promise((resolve, reject) => {
        const token = localStorage.getItem("userJWTTokenStorage");

        if (!token || token.trim() === "") {
            alert("Unauthorized: Token not found. Please login.");
            reject("Missing token");
            return;
        }

        if (!isTokenValid(token)) {
            alert("Session expired. Please login again.");
            reject("Expired token");
            redirectToLogin();
            return;
        }

        $.ajax({
            url: API_BASE_URL+url,
            type: method,
            contentType: "application/json",
            headers: {
                Authorization: "Bearer " + token
            },
            data: data ,
            beforeSend: function () {
                showLoader();
            },
            success: function (response) {
               /* if (response.errorMsg != "No record found") {*/
                    resolve(response);
                /*}*/
                hideLoader();
            },
            error: function (xhr, status, error) {
                if (xhr.status === 401) {
                    alert("Unauthorized: Invalid or expired token.");
                } else if (!suppressErrorAlert) {
                    alert("API Error: " + error);
                }
                reject(xhr);
                hideLoader();
            }
        });
    });
}
function callApiWithFiles(url, method, data) {
    return new Promise(function (resolve, reject) {

        const token = localStorage.getItem("userJWTTokenStorage");

        if (!token || token.trim() === "") {
            alert("Unauthorized: Token not found. Please login.");
            reject("Missing token");
            return;
        }

        if (!isTokenValid(token)) {
            alert("Session expired. Please login again.");
            reject("Expired token");
            redirectToLogin();
            return;
        }

        $.ajax({
            url: API_BASE_URL + url,
            type: method,
            data: data,
            headers: {
                Authorization: "Bearer " + token
            },
            contentType: false,  // IMPORTANT for file upload
            processData: false,  // IMPORTANT for file upload
            beforeSend: function () {
                showLoader();
            },
            success: function (response) {
                resolve(response);
                hideLoader();
            },
            error: function (xhr, status, error) {
                if (xhr.status === 401) {
                    alert("Unauthorized: Invalid or expired token.");
                } else {
                    alert("API Error: " + error);
                }
                reject(xhr);
                hideLoader();
            }
        });
    });
}

function formatDateForInput(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`; // Format: YYYY-MM-DD
}
function formatDateTimeForInput(dateString) {
    if (!dateString) return '';

    const date = new Date(dateString);

    if (isNaN(date.getTime())) return ''; // handle invalid date

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // 0-based
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    // Format for HTML datetime-local: YYYY-MM-DDTHH:mm
    return `${day}-${month}-${year} ${hours}:${minutes}`;
}
$(document).on('input', 'input[type="text"].numeric-only', function () {
    this.value = this.value.replace(/[^0-9]/g, '');
});

$(document).on('keypress', 'input[type="text"].numeric-only', function (e) {
    const charCode = e.which ? e.which : e.keyCode;
    if (charCode < 48 || charCode > 57) {
        e.preventDefault();
    }
});
function exportTable(tableSelector, fileName, fileType) {
    var exportData = [];

    // Loop through each row
    $(tableSelector + " tr").each(function () {
        var rowData = [];

        // Loop through each cell, skip last (Action column)
        $(this).find("th, td").each(function (index, cell) {
            if (index !== $(this).parent().children().length - 1) {
                rowData.push($(cell).text().trim());
            }
        });

        exportData.push(rowData);
    });

    // Convert array to worksheet
    var ws = XLSX.utils.aoa_to_sheet(exportData);

    // Create new workbook
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "ExportedData");

    // Export based on fileType
    if (fileType.toLowerCase() === "excel" || fileType.toLowerCase() === "xlsx") {
        XLSX.writeFile(wb, fileName + ".xlsx");
    } else if (fileType.toLowerCase() === "csv") {
        XLSX.writeFile(wb, fileName + ".csv");
    } else {
        alert("Unsupported file type: " + fileType);
    }
}
