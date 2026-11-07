

function getDepartment() {
    let data = {
        searchGUID: null,
        searchTextParam1: "",
        searchTextParam2: "",
        searchTextParam3: "",
        searchNumParam1: null,
        searchBoolParam1: null
    };
   
    const userId = getUserIdfromUserProfileDetails();
   let url = "Admin/GetDepartmentByUserIdForCard?UserId=" + parseInt(userId);
  
    secureApiCall(url, "POST", JSON.stringify(data))
        .then(response => {
            let cardsHtml = "";
            console.log(response);
            if (response.isValid && response.lastCallData?.length) {
                $.each(response.lastCallData, function (i, dept) {
                    let features = (dept.featuresByDepartment || []);

                    cardsHtml += `
                    <div class="col-lg-3 col-md-6">
                        <div class="dp_card">
                            <div class="dp_card_header">
                                <div class="dp_head_module">
                                    <div class="dp_card_title_div">
                                        <h5 class="dp_card_title text-truncate" title="${dept.deptName}">
                                            ${dept.deptName}
                                        </h5>
                                        <span>${dept.noOfUsersByDepartment} Users</span>
                                    </div>
                                </div>
                                <p>${dept.description ?? ""}</p>
                            </div>
                            <div class="dp_card_body">
                                <div class="dp_cb_bottom">
                                    <p>Modules:</p>
                                    ${features.slice(0, 10).map(m => `<div class="dp_cp_text">${m}</div>`).join('')}
                                    ${features.length > 10
                            ? `<div class="dp_cp_text">+${features.length - 10}</div>`
                            : ''}
                                </div>
                            </div>
                            <div class="dp_card_footer">
                                <button class="btn btn-primary w-full" onclick="functionFetchData(${dept.deptId})">Access Department</button>
                                
                            </div>
                        </div>
                    </div>
                    `;
                });

                $('#departmentCards').html(cardsHtml);
            } else {
                $('#departmentCards').html(`
                    <div class="col-12">
                        <p class="text-danger">Failed to load departments.</p>
                    </div>
                `);
            }
        })
        .catch(error => {
            console.error("API Error:", error);
        });
}

$(document).ready(function () {
    getDepartment();
});

function functionFetchData(departmentid) {
    debugger;
    const userId = getUserIdfromUserProfileDetails();

    secureApiCall(`Admin/get-user-role-hierarchy-index?userId=${userId}&deptId=${departmentid}`, "GET")
        .then(response => {
            const roleHierarchyIndex = Array.isArray(response) && response.length
                ? response[0].RoleHierarchyIndex
                : null;
            localStorage['RoleHierarchyIndex'] = roleHierarchyIndex ?? '';
        })
        .catch(error => {
            console.error("API Error:", error);
        })
        .finally(() => {
            localStorage[loginselectedDepartmentId] = departmentid;
            localStorage.removeItem('MenuListPerUser');
            localStorage.removeItem('sidebarSearchTerm');
            $('#menuSearch').val('');
            // Page the user asked for before login (set by login-auth.js / sidebar.js)
            const pendingReturnUrl = sessionStorage.getItem('pendingReturnUrl');
            sessionStorage.removeItem('pendingReturnUrl');
            window.location.href = pendingReturnUrl || '/Home/Index';
        });
}