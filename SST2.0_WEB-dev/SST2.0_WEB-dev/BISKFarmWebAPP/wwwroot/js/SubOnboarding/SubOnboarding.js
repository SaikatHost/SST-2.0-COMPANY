    let routeSalesTable;

    $(document).ready(function() {
        routeSalesTable = $('#routeSales').DataTable({
            destroy: true,
            pageLength: 10,
            lengthChange: false,
            dom: 'rtip',
            columns: [
                { data: 'bmName' },
                { data: 'soName' },
                { data: 'superName' },
                { data: 'subStockistName' },
                { data: 'status' },
                { data: 'action' }
            ],
            language: {
                search: "Search Here:",
                searchPlaceholder: "Search Here:",
                emptyTable: "Loading data..."
            }
        });

    $('.search-input').on('keyup', function() {
        routeSalesTable.search(this.value).draw();
        });

    $('#showEntries').on('change', function() {
        routeSalesTable.page.len(parseInt($(this).val())).draw();
        });

    loadSubStockistList();
    });


            var userType = localStorage.getItem("UspUseridUserCode") || "";

            if (userType.toUpperCase() === "SO") {

                $("#createSubStockistSection").html(`
                        <b>
                            <span style="color:red">*** </span>
                            <span>For New Sub Stockist onboarding, please Click here:- </span>
                        </b>
                        <button class="btn btn-primary" onclick="location.href='SubOnboarding/Create'">
                            Create
                        </button>
                    `);

            }

function loadSubStockistList() {
    var storedType = localStorage.getItem("UspUseridUserCode");
    var userCode = localStorage.getItem("UspUserid") || "0";

    var userType = localStorage.getItem("USP_GROUP_CODE");


    if (!userType) {
        console.warn("User type not found in localStorage");
        routeSalesTable.clear().draw();
        return;
    }

    var params = new URLSearchParams({ userType: userType, userCode: userCode });
    var apiUrl = "RDSOnboarding/GetSubStockistList?" + params.toString();

    secureApiCall(apiUrl, "GET", {})
        .then(function (response) {
            if (response && response.isValid && response.lastCallData) {
                renderTable(response.lastCallData, userType);
            } else {
                routeSalesTable.clear().draw();
            }
        })
        .catch(function (error) {
            console.error("GetSubStockistList failed:", error);
            routeSalesTable.clear().draw();
            // Optional: show a toast/alert so the user knows it failed
        });
}
    function renderTable(data, currentUserType) {
        var tableData = data.map(function(mdl) {
            return {
            bmName: mdl.bM_NAME || 'N/A',
            soName: mdl.sO_NAME || 'N/A',
            superName: mdl.rds_name || 'N/A',
            subStockistName: buildSubStockistHtml(mdl),
            status: buildStatusHtml(mdl),
            action: buildActionHtml(mdl, currentUserType)
            };
        });

    routeSalesTable.clear().rows.add(tableData).draw();
    }


    function buildSubStockistHtml(mdl) {
        var gstBadge = mdl.woGST == 1 ? '<strong style="color:red">***' + mdl.principalCo + '</strong>' : '<strong>' + mdl.principalCo + '</strong>';
    var reasonBadge = mdl.replacementType == 1 ? '<b><small style="color:green; font-weight:800">Reason:- New Sub</small></b>' : '<b><small style="color:green; font-weight:800">Reason:- Replacement</small></b>';
    var channelBadge = mdl.channel_Type == 1 ? '<b><small style="color:red; font-weight:800">(Sub D)</small></b>' : '<b><small style="color:red; font-weight:800">(Sub C)</small></b>';
    var dateStr = mdl.dateOfEntry ? new Date(mdl.dateOfEntry).toISOString().split('T')[0] : 'N/A';

    return gstBadge + "<br />" + reasonBadge + "<br />" + channelBadge + "<br /><b><small style='color:blue; font-weight:800'>dt:- " + dateStr + "</small></b>";
    }

    function buildStatusHtml(mdl) {
        var approvalStatus = mdl.approvalStatus || "";
    var statusHtml = '';

        if (approvalStatus.indexOf("REJECT") > -1) {
        statusHtml = '<strong class="badge badge-danger">Profile -> ' + approvalStatus + '</strong>';
        } else if (approvalStatus.indexOf("WAITING") > -1) {
        statusHtml = '<strong class="badge badge-warning">Profile -> ' + approvalStatus + '</strong>';
        } else if (approvalStatus.indexOf("NOT COMPLETED") > -1) {
        statusHtml = '<strong class="badge badge-secondary">Profile -> ' + approvalStatus + '</strong>';
        } else {
        statusHtml = '<strong class="badge badge-success">Profile -> ' + (approvalStatus || "APPROVED") + '</strong>';

    if (mdl.mdM_ACCEPTED === 1) {
        statusHtml += '<br><strong class="badge badge-success mt-1">MDM Team Accepted</strong>';
            } else if (mdl.mdM_ACCEPTED === 0) {
        statusHtml += '<br><strong class="badge badge-danger mt-1">MDM Team Rejected</strong>';
            } else if (mdl.mdM_ACCEPTED === null || mdl.mdM_ACCEPTED === undefined) {
        statusHtml += '<br><strong class="badge badge-warning mt-1">Pending from MDM Team</strong>';
            }
        }
    return statusHtml;
}

function buildActionHtml(mdl, currentUserType) {
    var approvalStatus = mdl.approvalStatus || "";

    var actionButtons = '<button title="Edit/ View" class="btn btn-sm btn-danger" onclick="window.location.href=\'/SubOnboarding/Update?id=' + mdl.subProfileId + '\'"><i class="fas fa-edit"></i></button>';

    if (currentUserType.toUpperCase() === "SYSADMIN" && approvalStatus === "RSM ACCEPTED" && mdl.mdM_ACCEPTED === null) {

        var escapedSuperName = (mdl.principalCo || '').replace(/'/g, "\\'");
        var escapedRdsName = (mdl.rds_name || '').replace(/'/g, "\\'");

        actionButtons += ' <button title="Tag Sub D" class="btn btn-sm bg-gradient-success ml-1" onclick="openTagModal(' + mdl.subProfileId + ', \'' + escapedRdsName + '\', ' + mdl.rdsSuperProfileId + ', \'' + escapedSuperName + '\'); openRDSModal();"><i class="fas fa-link"></i></button>';
    }

    return actionButtons;
}

    function openTagModal(subProfileId, rdsSuperName, superId, superName) {
        $("#profile_rds_name").text(rdsSuperName);
    $("#profile_Super_name").text(superName + ' (' + superId + ')');
    $("#modalRDS").data("subProfileId", subProfileId);

    $("#rdApprovedYes").prop("checked", true);
    toggleRemarks(false);
    }

    function toggleRemarks(show) {
        if (show) {
        $("#divremarks").show();
    $("#txtRemarks").val('');
        } else {
        $("#divremarks").hide();
    $("#txtRemarks").val('');
        }
    }

$("#btnRDSApprove").on("click", function () {
    var subProfileId = $("#modalRDS").data("subProfileId");
    var approved = document.querySelector('input[name="rdApproved"]:checked').value;
    var remarks = $("#txtRemarks").val();


    debugger;

    if (approved == "0" && remarks.trim() === "") {
        alert("Please provide remarks for rejection.");
        return;
    }

    if (confirm("Do you want to proceed with this action?")) {
        var payload = {
            subProfileId: subProfileId,
            _approved: parseInt(approved),
            _remarks: remarks,
            userType: localStorage.getItem("USP_GROUP_CODE"),
            USP_USER_ID: localStorage.getItem("USP_USER_ID"),
            USP_USER_IDN: localStorage.getItem("UspUserid")
        };

        secureApiCall("RDSOnboarding/ApproveRejectSubStockist", "POST", JSON.stringify(payload))
            .then(function (response) {
                if (response.isValid) {
                    alert("Action completed successfully!");
                    closeRDSModal();
                    loadSubStockistList();
                } else {
                    alert(response.errorMsg || "Action failed");
                }
            })
            .catch(function (error) {
                console.error("API Error:", error);
                alert("An error occurred while processing your request.");
            });
    }
});

function openRDSModal() {
    document.getElementById("modalRDS").style.display = "flex";
}

function closeRDSModal() {
    document.getElementById("modalRDS").style.display = "none";
}