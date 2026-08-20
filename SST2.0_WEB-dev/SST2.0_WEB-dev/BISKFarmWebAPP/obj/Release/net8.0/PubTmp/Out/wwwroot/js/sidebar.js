// Sidebar Collapse
$(document).on('click', '.sidebar-toggle', function () {
    $('.app-container.new-look').toggleClass('sidebar-collapsed');
    $(this).toggleClass('active');
});
$(document).ready(function () {
    
    $('.sidebar-nav a').on('click', function () {
        $('.sidebar-nav a').removeClass('active');
        $(this).addClass('active');
    });
    let data = {
        userId: parseInt(getUserIdfromUserProfileDetails()),
        deptId: parseInt(localStorage.getItem('loginselectedDepartmentId'))
    };
    
    let dataMenuListPerUser = localStorage.getItem('MenuListPerUser');
    if (!dataMenuListPerUser || dataMenuListPerUser.trim() === "" || dataMenuListPerUser == null) {
        secureApiCall("Admin/getAppUserPageAccess", "POST", JSON.stringify(data))
            .then(response => {
                
                if (response.isValid && response.lastCallData?.length) {
                    localStorage[MenuListPerUser] = JSON.stringify(response.lastCallData);
                    buildSidebar(response.lastCallData);
                } else {
                    GetCurrentPageValid();
                }
            })
            .catch(error => {
                console.error("API Error:", error);
            });

    } else {
       GetCurrentPageValid();
    }
});

function GetCurrentPageValid() {
    if (isCurrentPageValid()) {
        buildSidebar(JSON.parse(localStorage.getItem('MenuListPerUser')));
        console.log(" Current page is valid for this user");
    } else {
        console.log(" Current page is NOT valid for this user");
        // optional: redirect to error/unauthorized page
        /*  window.location.href = "/Home/Unauthorized";*/  
        /* window.location.href = '/Home/Index';*/
        let deptId = parseInt(localStorage.getItem('loginselectedDepartmentId')) || 0;
        document.body.innerHTML = "";
        if (deptId === 0) {
            Swal.fire({
                title: "Access Restricted",
                text: "You must select a department to proceed. Without a department, this page cannot be accessed.",
                icon: "warning",
                showCancelButton: false,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText: "Ok!",
                allowOutsideClick: false,
                allowEscapeKey: false
            }).then((result) => {
                if (result.isConfirmed) {
                    window.removeEventListener("beforeunload", function () { });
                    window.location.href = '/DepartmentCardManagement/Index';
                }
            });
        } else {
            Swal.fire({
                title: "Unauthorized Access",
                text: "You don’t have permission to access this page. Please contact your administrator for assistance.",
                icon: "warning",
                showCancelButton: false,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText: "Ok!",
                allowOutsideClick: false,
                allowEscapeKey: false
            }).then((result) => {
                if (result.isConfirmed) {
                    window.removeEventListener("beforeunload", function () { });
                    window.location.href = '/DepartmentCardManagement/Index';
                }
            });
        }
    }
}
function generateMenu(data, options = {}) {
    const {
        toUpperCase = true,
        sortBy = "displayName"
    } = options;

    const grouped = data.reduce((acc, item) => {
        let menuName = item.module || "Others";

        if (toUpperCase) {
            menuName = menuName.toUpperCase();
        }

        if (!acc[menuName]) {
            acc[menuName] = [];
        }

        acc[menuName].push(item);

        return acc;
    }, {});

    return Object.entries(grouped).map(([menu, items]) => ({
        menu,
        subMenu: items.sort((a, b) => {
            const valA = (a[sortBy] || "").toString().toLowerCase();
            const valB = (b[sortBy] || "").toString().toLowerCase();
            return valA.localeCompare(valB);
        })
    }));
}

function buildSidebar(menuItems) {
    //alert(JSON.stringify(menuItems));
   
    const groupedMenus = generateMenu(menuItems, {
        toUpperCase: true,
        sortBy: "displayName"
    });

    const $sidebar = $("#sidebar-nav");
    $sidebar.empty();

    var currentPath = window.location.pathname.toLowerCase();
    var currentFirstSegment = currentPath.split("/")[1] || "";
    let currentfullPath = window.location.pathname + window.location.search;

    groupedMenus.sort((a, b) => a.menu.localeCompare(b.menu)).forEach(group => {

        
        const sectionId = group.menu.toLowerCase() + "Section";

        const $section = $(`
            <div class="sidebar-section" id="${sectionId}">
             <details class="dropdown">
             <summary>
                    <span>${group.menu}</span>
                    <span class="arrow">▼</span>
                </summary>
             
                <ul class="reportMenu"></ul>
                </details>
            </div>
        `);

        const $ul = $section.find("ul");
        let isSectionActive = false;
        group.subMenu.forEach(item => {
            if (!item.permissionParentKey) {

                var href = item.pageUrl ? ("/" + item.pageUrl) : "#";
                var iconPath = item.iconsPath ? (API_BASE_URLUploadedFiles + item.iconsPath) : "";

                let queryString = href.split('?')[1];
                let params = new URLSearchParams(queryString);
                let reportTitle = params.get("ReportTitle");

                var $li = $("<li>");
                var $a = $("<a>")
                    .attr("href", href)
                    .append(iconPath ? $("<img>").attr("src", iconPath) : "")
                    .append($("<span>").addClass("sidebar_text").text(item.displayName));

                var parentFirstSegment = (item.pageUrl || "").split("/")[0]?.toLowerCase();

                if (parentFirstSegment && parentFirstSegment === currentFirstSegment) {
                    if (currentFirstSegment === "report") {
                        console.log(reportTitle);
                        if (currentfullPath.includes("ReportTitle=" + encodeURIComponent(reportTitle))) {
                            $a.addClass("active");
                            isSectionActive = true;
                        }
                    } else {
                        $a.addClass("active");
                        isSectionActive = true;
                    }
                }

                $li.append($a);
                $ul.append($li);
            }
        });
        if (isSectionActive) {
            $section.find("details").attr("open", true); 
        }
        if ($ul.children().length > 0) {
            $sidebar.append($section);
        }
    });
}
function buildSidebar1(menuItems) {

    var $mainMenu = $("#mainMenu");
    var $reportMenu = $("#reportMenu");
    var $targetMenu = $("#targetMenu");
    var hasReports = false;
    var hasMainMenu = false;
    var hasTarget = false;

    $mainMenu.empty();
    $reportMenu.empty();
  
    var currentPath = window.location.pathname.toLowerCase(); // e.g. /Onboarding/OnboardingCreate
    var currentFirstSegment = currentPath.split("/")[1] || ""; // get first path part after "/"
    let currentfullPath = window.location.pathname + window.location.search;
    menuItems.sort((a, b) => a.displayName.localeCompare(b.displayName)).forEach(function (item) {
        var href = item.pageUrl && item.pageUrl !== "" ? ("/" + item.pageUrl) : "#";
        var iconPath = item.iconsPath ? (API_BASE_URLUploadedFiles + item.iconsPath) : "";
        let queryString = href.split('?')[1]; 
        let params = new URLSearchParams(queryString);
        let reportTitle = params.get("ReportTitle");
        if (!item.permissionParentKey) {
            // Parent menu item
            console.log(item.module);
            var $li = $("<li>");
            var $a = $("<a>")
                .attr("href", href)
                .append(iconPath ? $("<img>").attr("src", iconPath).attr("alt", item.displayName) : "")
                .append($("<span>").addClass("sidebar_text").text(item.displayName));
            //console.log(item);
            // check if current url matches parent directly
            //if ((href.split("?")[0] || "").toLowerCase() === currentPath) {
            //    $a.addClass("active");
            //}

            // check if first url segment matches parent pageUrl’s first segment
            var parentFirstSegment = (item.pageUrl || "").split("/")[0]?.toLowerCase();
            if (parentFirstSegment && parentFirstSegment === currentFirstSegment) {
                if (currentFirstSegment == "report") {
                    if (currentfullPath.includes("ReportTitle=" + encodeURIComponent(reportTitle))) {
                        $a.addClass("active");
                    }

                } else if (currentFirstSegment=='target') {
                    $a.addClass("active");
                } else {
                    $a.addClass("active");
                }
                
            }

            $li.append($a);

            if (item.permissionKey && item.permissionKey.startsWith("REPORT")) {
                $reportMenu.append($li);
                hasReports = true;
            } else if (item.permissionKey && item.permissionKey.startsWith("TARGET")) {
                $targetMenu.append($li);
                hasTarget = true;
            } else {
                $mainMenu.append($li);
                hasMainMenu = true;
            }
        } else {
            // Child menu item  don’t add, only highlight parent
            var parentFirstSegment = (item.pageUrl || "").split("/")[0]?.toLowerCase();
           
            if (parentFirstSegment && parentFirstSegment === currentFirstSegment) {
               
                // Find parent <a> and add active
                $("#mainMenu a, #reportMenu a").each(function () {
                    var hrefValue = $(this).attr("href").toLowerCase();
                    if (hrefValue.indexOf("/" + parentFirstSegment) === 0) {
                        $(this).addClass("active");
                    }
                });
            }
        }
    });

    if (hasReports) {
        $("#reportSection").show();
    }
    if (hasMainMenu) {
        $("#mainSection").show();
    }
    if (hasTarget) {
        $("#targetSection").show();
    }
}

function isCurrentPageValid() {
    let menuData = localStorage.getItem("MenuListPerUser");
    if (!menuData) {
        return false; // No menu data found
    }

    try {
        let menuList = JSON.parse(menuData);

        // Get current page URL (remove domain, query params, hash)
        var currentPage = window.location.pathname.replace(/^\/+/, "");
        // e.g. "Onboarding/RDSBusinessProposal" or "Home"

        // Split current page
        var currentParts = currentPage.split("/");
        var currentFirst = currentParts[0]?.toLowerCase() || "";
        var currentSecond = currentParts[1]?.toLowerCase() || "index"; // default index

        //  Special case: if Home without second part  allow
        if (currentFirst === "home" && (!currentSecond || currentSecond === "index")) {
            return true;
        }
        if (currentFirst === "score" && (!currentSecond || currentSecond === "edit" || currentSecond ==="viewscorecard")) {
            return true;
        }
        if (currentFirst === "subsidy" && (!currentSecond || currentSecond === "preview")) {
            return true;
        }

        // Direct check without looping through all
        for (let i = 0; i < menuList.length; i++) {
            let item = menuList[i];
            if (!item.pageUrl) continue;

            var itemParts = item.pageUrl.replace(/^\/+/, "").split("/");
            var itemFirst = itemParts[0]?.toLowerCase() || "";
            var itemSecond = (itemParts[1]?.split("?")[0] || "").toLowerCase();

            if (itemFirst === currentFirst && itemSecond === currentSecond) {
                return true; 
            }
        }

       
    } catch (e) {
        console.error("Invalid menu data in localStorage:", e);
        return false;
    }
}
