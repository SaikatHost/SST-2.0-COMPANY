$(document).on('click', '.sidebar-toggle', function () {
    $('.app-container.new-look').toggleClass('sidebar-collapsed');
    $(this).toggleClass('active');
});



function isBiskfarmSuperUser() {
    var alpha = localStorage.getItem('UspUseridUserCode') || '';
    var num = localStorage.getItem('UspUserid') || '';
    var fullCode = (alpha + num).trim().toUpperCase();
    var altCode = (localStorage.getItem('LoginUspUserId') || localStorage.getItem('UserId') || '').trim().toUpperCase();

    return fullCode === 'BISKFARM' || altCode === 'BISKFARM';
}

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
                    localStorage['MenuListPerUser'] = JSON.stringify(response.lastCallData);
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
    } else {
        let deptId = parseInt(localStorage.getItem('loginselectedDepartmentId')) || 0;
        document.body.innerHTML = "";
        if (deptId === 0) {
            // Come back to this page once a department is selected
            sessionStorage.setItem('pendingReturnUrl', window.location.pathname + window.location.search);
            Swal.fire({
                title: "Access Restricted",
                text: "You must select a department to proceed.",
                icon: "warning",
                confirmButtonColor: "#3085d6",
                confirmButtonText: "Ok!",
                allowOutsideClick: false
            }).then((result) => {
                if (result.isConfirmed) {
                    window.location.href = '/DepartmentCardManagement/Index';
                }
            });
        } else {
            Swal.fire({
                title: "Unauthorized Access",
                text: "You don’t have permission to access this page.",
                icon: "warning",
                confirmButtonColor: "#3085d6",
                confirmButtonText: "Ok!",
                allowOutsideClick: false
            }).then((result) => {
                if (result.isConfirmed) {
                    window.location.href = '/DepartmentCardManagement/Index';
                }
            });
        }
    }
}

function generateMenu(data, options = {}) {
    const { toUpperCase = true } = options;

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

    const menuGroups = Object.entries(grouped).map(([menu, items]) => ({
        menu,
        subMenu: items.sort((a, b) => {
            const orderA = (a.displayOrder !== undefined && a.displayOrder !== null) ? a.displayOrder : (a.DisplayOrder !==
                undefined && a.DisplayOrder !== null ? a.DisplayOrder : a.id);
            const orderB = (b.displayOrder !== undefined && b.displayOrder !== null) ? b.displayOrder : (b.DisplayOrder !==
                undefined && b.DisplayOrder !== null ? b.DisplayOrder : b.id);
            return orderA - orderB;
        })
    }));

    return menuGroups.sort((a, b) => {
        const minA = a.subMenu.length > 0 ? (a.subMenu[0].displayOrder ?? a.subMenu[0].DisplayOrder ?? a.subMenu[0].id ?? 0) :
            99999;
        const minB = b.subMenu.length > 0 ? (b.subMenu[0].displayOrder ?? b.subMenu[0].DisplayOrder ?? b.subMenu[0].id ?? 0) :
            99999;
        return minA - minB;
    });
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

    groupedMenus.forEach(group => {
        const sectionId = group.menu.toLowerCase() + "Section";

        const $section = $(`
<div class="sidebar-section" id="${sectionId}" data-module="${group.menu}">
  <details class="dropdown">
    <summary style="display: flex; align-items: center; justify-content: space-between;">
      <span>${group.menu}</span>
      <div style="display: flex; align-items: center; gap: 8px;">
     
        <span class="arrow">▼</span>
      </div>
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

                var $li = $("<li>").attr("data-id", item.id);

                var $a = $("<a>")
                    .attr("href", href)
                    .append(iconPath ? $("<img>").attr("src", iconPath) : "")
                    .append($("<span>").addClass("sidebar_text").text(item.displayName));


                var parentFirstSegment = (item.pageUrl || "").split("/")[0]?.toLowerCase();

                if (parentFirstSegment && parentFirstSegment === currentFirstSegment) {
                    if (currentFirstSegment === "report") {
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

$(document).on('input keyup', '#menuSearch', function () {
    const searchTerm = $(this).val().toLowerCase().trim();

    $('.sidebar-nav .sidebar-section').each(function () {
        const $section = $(this);
        let hasMatch = false;

        $section.find('ul.reportMenu li').each(function () {
            const menuText = $(this).find('.sidebar_text').text().toLowerCase();

            if (searchTerm === '' || menuText.includes(searchTerm)) {
                $(this).show();
                hasMatch = true;
            } else {
                $(this).hide();
            }
        });

        if (hasMatch) {
            $section.show();
            if (searchTerm !== '') {
                $section.find('details').prop('open', true);
            }
        } else {
            $section.hide();
        }
    });

    if (searchTerm === '') {
        $('.sidebar-nav .sidebar-section').each(function () {
            const $details = $(this).find('details');
            const hasActiveItem = $(this).find('a.active').length > 0;
            $details.prop('open', hasActiveItem);
        });
    }
});

function isCurrentPageValid() {
    let menuData = localStorage.getItem("MenuListPerUser");
    if (!menuData) return false;

    try {
        let menuList = JSON.parse(menuData);
        var currentPage = window.location.pathname.replace(/^\/+/, "");
        var currentParts = currentPage.split("/");
        var currentFirst = currentParts[0]?.toLowerCase() || "";
        var currentSecond = currentParts[1]?.toLowerCase() || "index";

        if (currentFirst === "home" && (!currentSecond || currentSecond === "index")) return true;
        if (currentFirst === "score" && (!currentSecond || currentSecond === "edit" || currentSecond ===
            "viewscorecard")) return true;
        if (currentFirst === "subsidy" && (!currentSecond || currentSecond === "preview")) return true;

        for (let i = 0; i < menuList.length; i++) {
            let item = menuList[i]; if (!item.pageUrl) continue; var
                itemParts = item.pageUrl.replace(/^\/+/, "").split("/"); var itemFirst = itemParts[0]?.toLowerCase() || ""; var
                    itemSecond = (itemParts[1]?.split("?")[0] || "").toLowerCase(); if (itemFirst === currentFirst &&
                        itemSecond === currentSecond) { return true; }
        }
    } catch (e) { return false; }
}
