// Step Logic for Multi-Step Form with Validation, Animation, and Progress Persistence

let stepNumber = 1;
let RoiUsercode = "";
let RoiUserId = "";
const forms = $('.form-common');
const stepTotalNumber = forms.length;

const stepTitles = [
  'Appointment Planning Summary',
  'Distributor & Competitive Sales Overview',
  'Operational Plan & Business Structure',
  'Condition 2 & 3: Infrastructure, Redistribution & Indirect Expenditure',
  'Investment Calculations',
  'Net Margin & ROI Calculations',
  'Final Declaration & Approval'
];

const stepIcons = [
  'fas fa-calendar-alt',
  'fas fa-chart-line',
  'fas fa-sitemap',
  'fas fa-coins',
  'fas fa-calculator',
  'fas fa-percent',
  'fas fa-user-check'
];

function updateStepUI() {
    const percentage = Math.round((stepNumber / stepTotalNumber) * 100) + '%';
  $('.step-number').html(stepNumber);
  $('.step-total-number').html(stepTotalNumber);
  $('.step-progress-text').html(percentage);
  $('.progress').css('width', percentage);
  $('.step-title-text').html(stepTitles[stepNumber - 1]);
    $('.form-section-title').html(`<i class="${stepIcons[stepNumber - 1]}"></i> <span>${stepTitles[stepNumber - 1]}</span>`);
    const urlParams = new URLSearchParams(window.location.search);
    const rdsSuperProfileId = urlParams.get('rdsSuperProfileId');
    if (rdsSuperProfileId > 0) {
        localStorage.setItem('RdsBussinessProposalStep_' + RoiUserId + rdsSuperProfileId, stepNumber); 
    }

}

function showForm(index) {
  forms.hide();
  forms.eq(index).fadeIn();
    updateStepUI();
    let $currentNav = forms.eq(index).find(".form-nav-buttons");
    if ($currentNav.length > 0) {
        $currentNav.find("#prevBtn").prop("disabled", index === 0);
        $currentNav.find("#nextBtn").prop("disabled", index === forms.length - 1);
    }
   
}

function isValidStep($form) {
  let isValid = true;
  $form.find('[data-required="true"]').each(function () {
    if (!$(this).val()) {
      $(this).addClass('is-invalid');
      isValid = false;
    } else {
      $(this).removeClass('is-invalid');
    }
  });
  return isValid;
}

// Restore step from localStorage if exists
//const savedStep = parseInt(localStorage.getItem('stepNumber'));
//if (savedStep && savedStep > 0 && savedStep <= stepTotalNumber) {
//  stepNumber = savedStep;
//}
//showForm(stepNumber - 1);


$('.form-common').each(function (index) {
    $(this).on('submit', function (event) {
        event.preventDefault();

        const config = stepFormMap[index];
        if (!config) return;
        // Step navigation handled internally or here based on outcome
        // Only navigate to next if form is valid (assume it returns true/false)
        // Optional: bindValidationAndSubmit could return a boolean

        const success = bindValidationAndSubmit($(config.selector), config.step, config.requestKey);
        if (success && index < Object.keys(stepFormMap).length - 1) {
            stepNumber = config.step + 1;
            showForm(index + 1);
        }
    });
});

// Handle Previous Step
$(document).on('click', '[id^="previous-to-"]', function () {
  const prevStep = parseInt(this.id.split('-').pop());
  if (prevStep >= 1 && prevStep <= stepTotalNumber) {
    stepNumber = prevStep;
    showForm(prevStep - 1);
  }
});


$(document).on('click', '.btn-cancel', function () {
    if (confirm('Are you sure you want to cancel? All unsaved data will be lost.')) {
      // Hide all forms
      $('.form-common').hide();
  
      $('.form-custom-1').fadeIn();
  
      stepNumber = 1;
      stepPercentage = (100 / stepTotalNumber).toFixed(2) + '%';
      $('.step-number').html(stepNumber);
      $('.step-progress-text').html(stepPercentage);
      $('.progress').css('width', stepPercentage);
      $('.step-title-text').html('Appointment Planning Summary');
      $('.form-section-title').html('<i class="fas fa-calendar-alt"></i> <span>Appointment Planning Summary</span>');
  
      // Optional: clear all form fields
      $('.form-common input').not('[readonly]').val('');
      $('.form-common select').val('');
      $('.form-common input').removeClass('is-invalid');
    }
  });



const stepFormMap = {
    0: { selector: '.form-custom-1', step: 1, requestKey: 'step1_RdsBussinessProposalForm' },
    1: { selector: '.form-custom-2', step: 2, requestKey: 'step2_RdsBussinessProposalForm' },
    2: { selector: '.form-custom-3', step: 3, requestKey: 'step3_RdsBussinessProposalForm' },
    3: { selector: '.form-custom-4', step: 4, requestKey: 'step4_RdsBussinessProposalForm' },
    4: { selector: '.form-custom-5', step: 5, requestKey: 'step5_RdsBussinessProposalForm' },
    5: { selector: '.form-custom-6', step: 6, requestKey: 'step6_RdsBussinessProposalForm' },
    6: { selector: '.form-custom-7', step: 7, requestKey: 'step7_RdsBussinessProposalForm' }
};

function addErrorSpans($form) {
    $form.find('input, textarea, select').each(function () {
        if (!$(this).next('.error-message').length) {
            $(this).after('<span class="error-message" style="display:none;color:#d9534f;font-size:0.9em;"></span>');
        }
    });
}

function isFieldRequired(input) {
    return input.data('required') === true || input.attr('data-required') === 'true';
}

function validateField(input) {
    const val = input.val();
    const type = input.attr('type');
    const required = isFieldRequired(input);
    let error = '';

    if (type === 'checkbox') {
        if (required && !input.is(':checked')) {
            error = 'This checkbox is required.';
        }
    } else if (required && (!val || val.trim() === '')) {
        error = 'This field is required.';
    }

    const errorSpan = input.next('.error-message');
    if (error) {
        errorSpan.text(error).show();
        input.addClass('is-invalid');
        return false;
    } else {
        errorSpan.text('').hide();
        input.removeClass('is-invalid');
        return true;
    }
}

function bindValidationAndSubmit($form, stepNumber, requestKey) {
    if (!$form || !$form.length) return false;

    // Add error spans only once
    addErrorSpans($form);

    // Attach blur/change validation
    $form.find('input, textarea, select').off('blur change').on('blur change', function () {
        validateField($(this));
    });

    // Validate all fields
    let isValid = true;
    $form.find('input, textarea, select').each(function () {
        if (!validateField($(this))) {
            isValid = false;
        }
    });

    if (!isValid) {
        const firstError = $form.find('.is-invalid').first();
        if (firstError.length) {
            $('html, body').animate({ scrollTop: firstError.offset().top - 100 }, 400);
            firstError.focus();
        }
        return false;
    }

    // Collect form data
    const formData = {};
    $form.find('input, textarea, select').each(function () {
        const el = $(this);
        const name = el.attr('name');
        if (!name) return;

        // These fields use type="number" for input UX/validation, but the API's DTO (Step3_RdsBussinessProposalForm)
        // declares them as `string?`, not numeric. Sending a bare JSON number for those throws in strict
        // System.Text.Json deserialization (400 Bad Request), so keep them as strings on the wire.
        const STRING_BACKED_NUMBER_FIELDS = ['routesWeekly', 'routesFortNight', 'outletsWeekly', 'outletsFortNight'];
        // giDays/giNorm are `int?` on the backend (Step5_RdsBussinessProposalForm), but our calculation
        // can produce fractional values (e.g. 18.33). Sending a non-integer JSON number into an int?
        // property throws during strict deserialization, so round these before sending.
        const INTEGER_FIELDS = ['giDays', 'giNorm'];

        if (el.is(':checkbox')) {
            formData[name] = el.is(':checked');
        } else if (el.is('select[multiple]')) {
            formData[name] = el.val();
        } else if (el.is('input[type="number"]') && !STRING_BACKED_NUMBER_FIELDS.includes(name)) {
            const rawVal = el.val();
            let numVal = rawVal === '' || rawVal == null ? 0 : Number(rawVal);
            if (INTEGER_FIELDS.includes(name)) numVal = Math.round(numVal);
            formData[name] = numVal;
        } else {
            formData[name] = el.val();
        }
    });

    console.log(`Form Data (Step ${stepNumber}):`, formData);

    const requestData = getBusinessProposalDefaultRequestData(rdsBusinessProposalId, stepNumber);
    requestData[requestKey] = formData;
    requestData.step1_RdsBussinessProposalForm.Usercode = RoiUsercode;
    requestData.step1_RdsBussinessProposalForm.UserId = RoiUserId;
    if (stepNumber = 4) {
        requestData.step4_RdsBussinessProposalForm.nofAutomated = $("#nofAutomated").val().toString();
        requestData.step4_RdsBussinessProposalForm.nofExclusive = $("#nofExclusive").val().toString();
    }
    SaveBusinessProposalStepWise(requestData);
    if (stepNumber == 2) {
        callSalesGenRetailHandler();
    }
    if (stepNumber == 5) {
        calcSubsidyPerc();
    }
    return true;
}
const ROIFormstepMessages = {
    1: {
        title:"",// "Step 1: Appointment Planning Summary Saved",
        message: "Appointment Planning Summary has been saved successfully."
    },
    2: {
        title: "",//"Step 2: Distributor & Competitive Sales Overview Saved",
        message: "Distributor & Competitive Sales Overview has been saved successfully."
    },
    3: {
        title: "",//"Step 3: Operational Plan & Business Structure Saved",
        message: "Operational Plan & Business Structure has been saved successfully."
    },
    4: {
        title: "",//"Step 4:Infrastructure, Redistribution & Indirect Expenditure Saved",
        message: "Condition 2 & 3: Infrastructure, Redistribution & Indirect Expenditure has been saved successfully."
    },
    5: {
        title: "",// "Step 5: Investment Calculations Saved",
        message: "Investment Calculations has been saved successfully."
    },
    6: {
        title: "",//"Step 6:Net Margin & ROI Calculations Saved",
        message: "Net Margin & ROI Calculations have been saved successfully."
    },
    7: {
        title: "All Steps Completed!",
        message: "Congratulations! You have successfully completed RDS Business Proposal."
    }
};
function ROIshowStepToast(stepNo) {
    const step = ROIFormstepMessages[stepNo];

    if (step) {
        iziToast.success({
            title: step.title,
            message: step.message,
            position: 'bottomRight',
            timeout: 4000,
            progressBar: true,
            close: true
        });

        // If it's the final step, show confirmation and redirect
        if (stepNo === 7) {
            iziToast.show({
                title: 'All Steps Completed!',
                message: 'Redirecting to onboarding...',
                color: 'green',
                position: 'bottomRight',
                timeout: 5000,
                close: false,
                onClosing: function () {
                    window.location.href = '/Onboarding/Index';
                }
            });
        }
    } else {
        console.warn("Invalid step number:", stepNo);
    }
}
function SaveBusinessProposalStepWise(data) {
    secureApiCall("RDSOnboarding/SaveBusinessProposalData", "POST", JSON.stringify(data))
        .then(response => {
            /*console.log("API Success:", response);*/
            if (response.isValid) {
                //Alert Confirm each step and final message of form //
                ROIshowStepToast(data.formNo);
                //Swal.fire({
                //    title: "Step " + data.formNo + " saved successfully !",
                //    showCancelButton: false,
                //    confirmButtonText: `OK`

                //}).then((result) => {
                //    if (result.isConfirmed) {
                       
                //        if (data.formNo == 7) {
                //            Swal.fire({
                //                title: "You have saved all steps successfully !",
                //                showCancelButton: false,
                //                confirmButtonText: `OK`

                //            }).then((result) => {
                //                if (result.isConfirmed) {

                //                    window.location.href = '/Onboarding/Index';
                //                }
                //            })

                //        }

                //    }
                //})
                //alert(response.successMsg); // optional
            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
            // You already alerted inside the function
        });
}

function getBusinessProposalDefaultRequestData(rdsBusinessProposalId, formNo) {
    return {
        "rdsBusinessProposalId": rdsBusinessProposalId,
        "formNo": formNo,
        "step1_RdsBussinessProposalForm": {
            "principalCo": "",
            "nameOfRDSSuperStockist": "",
            "dateOfEntry": null,
            "appointmentPlanId": null,
            "town": "",
            "district": "",
            "state": "",
            "town_Population": null,
            "town_classification": null,
            "pop_group": null,
            "Usercode": "",
            "UserId": ""
        },
        "step2_RdsBussinessProposalForm": {
            "salesGenRetail": 0,
            "salesKeyOutlet": 0,
            "salesWholesale": 0,
            "salesOther": 0,
            "salesTot": 0,
            "stockDayNormTotal": 0,
            "stockValueNormTotal": 0,
            "marketDiscCatGenRetail": 0,
            "marketDiscCatKeyOutlet": 0,
            "marketDiscCatWholesale": 0,
            "marketDiscCatOther": 0,
            "outletsGR": 0,
            "outletsKO": 0,
            "outletsW": 0,
            "outletsO": 0,
            "outletsTot": 0,
            "cdNormGR": 0,
            "cdNormKO": 0,
            "cdNormW": 0,
            "cdNormO": 0,
            "cdNormTot": 0,
            "cvNormGR": 0,
            "cvNormKO": 0,
            "cvNormW": 0,
            "cvNormO": 0,
            "cvNormTot": 0,
            "com1Tot": 0,
            "com2Tot": 0,
            "othersTot": 0,
            "comTot": 0
        },
        "step3_RdsBussinessProposalForm": {
            "routesWeekly": "",
            "routesFortNight": "",
            "routesTot": 0,
            "outletsWeekly": "",
            "outletsFortNight": "",
            "outletsTotal": 0,
            "salesWeekly": "",
            "salesFortNight": "",
            "salesTotal": 0,
            "ourShareOfBusiness": ""
        },
        "step4_RdsBussinessProposalForm": {
            "nofUnits": "",
            "nofAutomated": "",
            "nofManual": "",
            "nofExclusive": "",
            "nofShared": "",
            "unitShareAutomated": "",
            "unitShareManual": "",
            "driverAutomated": "",
            "driverManual": "",
            "helperAutomated": "",
            "helperManual": "",
            "unitRunningCostAutomated": "",
            "unitRunningCostManual": "",
            "totRedAuto": 0,
            "totRedManual": 0,
            "totUnit": 0,
            "salesmanSalary": 0,
            "salesmanTA": 0,
            "dsCost": 0,
            "godownAmount": 0,
            "godownRemarks": "",
            "computerAmount": 0,
            "computerRemarks": "",
            "officeAmount": 0,
            "officeRemarks": "",
            "overheadAmount": 0,
            "overheadRemarks": "",
            "accountingAmount": 0,
            "accountingRemarks": "",
            "sundryAmount": 0,
            "sundryRemarks": "",
            "totExpenditure": 0,
            "indirectCost": 0
        },
        "step5_RdsBussinessProposalForm": {
            "stockValueNormTotal": 0,
            "siDays": "",
            "siNorm": "",
            "moVal": 0,
            "moDays": "",
            "moNorm": "",
            "claimsVal": 0,
            "claimsDays": "",
            "claimsNorm": "",
            "giVal": 0,
            "giDays": null,
            "giNorm": null,
            "comCreditVal": 0,
            "niVal": 0,
            "annualRotations": null
        },
        "step6_RdsBussinessProposalForm": {
            "tmsOut": 0,
            "tmsRemarks": "",
            "marginPercent": 0,
            "marginRemarks": "",
            "giOut": 0,
            "giRemarks": "",
            "tmDiscount": 0,
            "tmRemarks": "",
            "geOut": 0,
            "reExpense": 0,
            "salesmanExpense": 0,
            "indirectExpense": 0,
            "grossExpenditure": 0,
            "netMargin": 0,
            "netMarginRemarks": "",
            "netMarginPercent": "",
            "netMarginPercentRemarks": "",
            "roiCalculation": "",
            "roiPlanPercent": "",
            "rdsSubsidyEstimated": 0,
            "rdsSubsidyProposed": 0,
            "subsidyPerc": 0
        },
        "step7_RdsBussinessProposalForm": {
            "bmApprovalStatus": "",
            "bmRemarks": "",
            "hosApprovalStatus": "",
            "hosRemarks": "",
            "isFormSubmited": IsFormSubmited
        }
    }
}
function bindForm1FromData(formData,formData2) {
    $('#principalCo').val(formData.principalCo ?? "");
    $('#nameOfRDSSuperStockist').val(formData.rdsSuperName ?? "");

    // Format date (yyyy-mm-dd)
    if (formData.dateOfEntry) {
        const date = new Date(formData.dateOfEntry);
        $('#dateOfEntry').val(date.toISOString().split('T')[0]);
    } else {
        $('#dateOfEntry').val("");
    }

    $('#appointmentPlanId').val(formData2.reasonForAppointment ?? "");
    $('#town').val(formData.town ?? "");
    $('#district').val(formData.district ?? "");
    $('#state').val(formData.state ?? "");
    $('#town_Population').val(formData2.populationOfTown ?? "");
    $('#town_classification').val(formData2.townClass ?? "");
    $('#pop_group').val(formData2.poP_GROUP ?? "");
}
let rdsBusinessProposalId = 0;
$(document).ready(function () {
    const urlParams = new URLSearchParams(window.location.search);
    const rdsSuperProfileId = urlParams.get('rdsSuperProfileId');
    RoiUserId = localStorage.getItem('UspUserid');
    RoiUsercode = localStorage.getItem('UspUseridUserCode');
    if (rdsSuperProfileId > 0) {
        rdsBusinessProposalId = rdsSuperProfileId;
        GetForm2RdsBussinessProposalData();
        // Restore step from localStorage if exists
        const savedStep = parseInt(localStorage.getItem('RdsBussinessProposalStep_' + RoiUserId + rdsSuperProfileId));
        if (savedStep && savedStep > 0 && savedStep <= stepTotalNumber) {
            stepNumber = savedStep;
        }
        showForm(stepNumber - 1);
       
    } else {
        showForm(stepNumber - 1);
    }
});
// The API's default JSON serializer (ASP.NET Core's built-in camelCase policy) mangles
// SCREAMING_SNAKE_CASE C# property names (e.g. SEC_USER_ENTRY_STATUS) into odd, easy-to-mistype
// keys (seC_USER_ENTRY_STATUS) instead of leaving them as-is. Rather than hand-typing that
// conversion at every call site (which is exactly how the seC_/thrD_ vs SEC_/THRD_ mismatch bug
// happened), look properties up case-insensitively using the real C# property name everywhere.
function getProp(obj, name) {
    if (!obj) return undefined;
    if (Object.prototype.hasOwnProperty.call(obj, name)) return obj[name];
    var lower = name.toLowerCase();
    for (var key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key) && key.toLowerCase() === lower) {
            return obj[key];
        }
    }
    return undefined;
}

function bindFormInputsFromData(selector, dataObject) {
    const $form = document.querySelector(selector); // supports .form-custom-1 or #form1
    if (!$form) return;

    for (let key in dataObject) {
        let $element = $form.querySelector(`[name='${key}']`);
       
        if (!$element) continue;

        const value = dataObject[key];

        if (["INPUT", "TEXTAREA", "SELECT"].includes($element.tagName)) {
            const type = $element.type?.toLowerCase();

            if (type === "checkbox") {
                $element.checked = !!value;
            } else if (type === "radio") {
                const radio = $form.querySelector(`input[name='${key}'][value='${value}']`);
                if (radio) radio.checked = true;
            } else if (type === "date") {
                $element.value = formatDateForInput(value);
            } else {
                $element.value = value != null ? value : '';
            }
        }
    }
}

let ApprovalStatusBM = '';
let ApprovalStatusHOS = '';
// Round-tripped from GetBusinessProposalById so it isn't lost/reset to 0 on the next SaveBusinessProposalData
// call - see getBusinessProposalDefaultRequestData()'s step7_RdsBussinessProposalForm.isFormSubmited.
let IsFormSubmited = 0;
function GetForm2RdsBussinessProposalData() {
    const urlParams = new URLSearchParams(window.location.search);

    
    const rdsSuperProfileId = urlParams.get('rdsSuperProfileId');
    if (rdsSuperProfileId > 0) {
        let data = { id: rdsSuperProfileId };
        secureApiCall("RDSOnboarding/GetBusinessProposalById", "GET", data)
            .then(response => {
                
                
                if (response.isValid) {
                    const dataForm = response.lastCallData;
                    // console.log(dataForm);
                    if (dataForm != null && response.lastCallData.rdsBusinessProposalId > 0) {
                        bindFormInputsFromData(".form-custom-1", dataForm);
                        bindFormInputsFromData(".form-custom-2", dataForm);
                        bindFormInputsFromData(".form-custom-3", dataForm);
                        bindFormInputsFromData(".form-custom-4", dataForm);
                        bindFormInputsFromData(".form-custom-5", dataForm);
                        bindFormInputsFromData(".form-custom-6", dataForm);
                        bindFormInputsFromData(".form-custom-7", dataForm);

                        // bindFormInputsFromData() sets every field (including the calculated/readonly
                        // ones like cvNormGR, tmDiscount, netMargin, ...) directly from the saved values,
                        // which can be stale relative to the current formulas. Recalculate everything now
                        // so the derived fields reflect the current calculation logic applied to the
                        // loaded inputs, not whatever was last saved.
                        if (typeof recalculateAll === 'function') {
                            recalculateAll();
                        }

                        // Round-trip isFormSubmited so a later save doesn't reset it back to 0.
                        IsFormSubmited = getProp(response.lastCallData, 'isFormSubmited') || 0;

                        //aproval status and remarks
                       
                       
                            if (getProp(response.lastCallData, 'SEC_USER_ENTRY_STATUS') == 1 && getProp(response.lastCallData, 'SEC_USER_GROUP_CODE') == "BM") {
                                $("#bmApprovalStatus").val("approved");
                                ApprovalStatusBM = "approved";
                            } else if (getProp(response.lastCallData, 'SEC_USER_ENTRY_STATUS') == 0 && getProp(response.lastCallData, 'SEC_USER_GROUP_CODE') == "BM") {
                                $("#bmApprovalStatus").val("Rejected");
                            } else {
                                $("#bmApprovalStatus").val("waiting for approval or rejection");
                            }
                            $("#bmRemarks").val(getProp(response.lastCallData, 'SEC_USER_REMARKS'));


                            if (getProp(response.lastCallData, 'THRD_USER_ENTRY_STATUS') == 1 && getProp(response.lastCallData, 'THRD_USER_GROUP_CODE') == "VP") {
                                $("#hosApprovalStatus").val("approved");
                                ApprovalStatusHOS = "approved";
                            } else if (getProp(response.lastCallData, 'THRD_USER_ENTRY_STATUS') == 0 && getProp(response.lastCallData, 'THRD_USER_GROUP_CODE') == "VP") {
                                $("#hosApprovalStatus").val("Rejected");
                            } else {
                                $("#hosApprovalStatus").val("waiting for approval or rejection");
                            }
                            $("#hosRemarks").val(getProp(response.lastCallData, 'THRD_USER_REMARKS'));
                        
                        /////////////////////////

                        if (localStorage.getItem('UspUseridUserCode') == "BM" || localStorage.getItem('UspUseridUserCode') == "VP") {


                            // Approve/Reject actions
                            $(document).on("click", "#approveBtn", function () {
                                Swal.fire({
                                    title: "You are going to approve this RDS Business Proposal  !",
                                    showCancelButton: true,
                                    confirmButtonText: `OK`

                                }).then((result) => {
                                    if (result.isConfirmed) {
                                        UpdateApproveRejectRdsBusinessProposal('approve')

                                    }
                                })
                            });
                            $(document).on("click", "#rejectBtn", function () {
                                Swal.fire({
                                    title: "You are going to reject this RDS Business Proposal   !",
                                    showCancelButton: true,
                                    confirmButtonText: `OK`

                                }).then((result) => {
                                    if (result.isConfirmed) {
                                        UpdateApproveRejectRdsBusinessProposal('reject')

                                    }
                                })
                            });
                            if (localStorage.getItem('UspUseridUserCode') == "VP") {
                                RdsProposalFormReadOnly();

                                if (ApprovalStatusHOS == "approved") {
                                    $("#approveRejectSection").hide();

                                } else {
                                    $(".rdsBussinessProposalHOSApprovalHistory").hide();
                                }
                                if (response.lastCallData.rdApproved == true && getProp(response.lastCallData, 'SEC_USER_ENTRY_STATUS') == 1 && (getProp(response.lastCallData, 'THRD_USER_ENTRY_STATUS') == null || getProp(response.lastCallData, 'THRD_USER_ENTRY_STATUS') == 0)) {
                                    $("#approveRejectSection").show();
                                } else {
                                    $("#approveRejectSection").hide();
                                    $(".rdsBussinessProposalBMApprovalHistory").hide();
                                    $(".approveRejectSectionRdsSubsidyApproved").hide();
                                }
                            }
                            if (localStorage.getItem('UspUseridUserCode') == "BM") {
                                RdsProposalFormReadOnly();
                                $(".rdsBussinessProposalBMApprovalHistory").hide();
                                $(".approveRejectSectionRdsSubsidyApproved").hide();
                                if (ApprovalStatusHOS == "approved" || ApprovalStatusBM == "approved") {
                                    $("#approveRejectSection").hide();
                                }

                                if (response.lastCallData.rdApproved == true && (getProp(response.lastCallData, 'SEC_USER_ENTRY_STATUS') == null || getProp(response.lastCallData, 'SEC_USER_ENTRY_STATUS') == 0)) {
                                    $("#approveRejectSection").show();
                                } else {
                                    $("#approveRejectSection").hide();
                                    $(".rdsBussinessProposalBMApprovalHistory").hide();
                                    $(".approveRejectSectionRdsSubsidyApproved").hide();
                                }

                            }

                            $(".form-custom-7 input[type='checkbox']")
                                .prop("checked", true)
                                .prop("disabled", true);

                        }
                        else if (localStorage.getItem('UspUseridUserCode') == "SO") {


                            if (response.lastCallData.rdApproved == true) {
                                RdsProposalFormReadOnly();
                                $("#approveRejectSection").hide();
                                $(".rdsBussinessProposalBMApprovalHistory").hide();
                                $(".approveRejectSectionRdsSubsidyApproved").hide();
                            }



                            // if (ApprovalStatusBM == "approved") {
                            //     RdsProposalFormReadOnly();
                            // }
                            // $("#approveRejectSection").hide();
                        }
                        else {
                            RdsProposalFormReadOnly();
                            $("#approveRejectSection").hide();
                            $(".rdsBussinessProposalBMApprovalHistory").hide();
                            $(".approveRejectSectionRdsSubsidyApproved").hide();
                        }
                        /////////////////////////
                       

                    } else {
                        GetForm1RdsBussinessProposalData();
                        
                        if (localStorage.getItem('UspUseridUserCode') != "SO") {
                            RdsProposalFormReadOnly();
                            $("#approveRejectSection").hide();
                            $(".rdsBussinessProposalBMApprovalHistory").hide();
                            $(".approveRejectSectionRdsSubsidyApproved").hide();
                        }
                    }
                    
                    
                } else {
                    alert(response.errorMsg || 'Something went wrong');
                }
            })
            .catch(error => {
                console.error("API Error:", error);
            });
    }
}


function GetForm1RdsBussinessProposalData() {
    const urlParams = new URLSearchParams(window.location.search);
    const rdsSuperProfileId = urlParams.get('rdsSuperProfileId');
    if (rdsSuperProfileId > 0) {
        let data = { rdsSuperProfileId: rdsSuperProfileId };
        secureApiCall("RDSOnboarding/getRDSSuperProfileByrdsSuperProfileId", "GET", data)
            .then(response => {
                if (response.isValid) {
                    const formData1 = response.lastCallData.rDSSuperProfileForm_1;
                    const formData2 = response.lastCallData.rDSSuperProfileForm_2;
                    bindForm1FromData(formData1, formData2); // <-- This is what binds the data
                } else {
                    alert(response.errorMsg || 'Something went wrong');
                }
            })
            .catch(error => {
                console.error("API Error:", error);
            });
    }
}

function UpdateApproveRejectRdsBusinessProposal(btntype) {
    var url = "RDSOnboarding/UpdateApproveRejectRdsBusinessProposal"
    let Approved = false;
    let msgalert = "";
    let ApproverLevel = 2;
    if (btntype == "reject") {
        msgalert = "Rejected successfully";
    } else if (btntype == "approve") {
        msgalert = "Approved successfully";
        Approved = true;
    }
    if (localStorage.getItem('UspUseridUserCode') == "VP") {
        ApproverLevel = 1;
    }
    var ApproveRejectdata = {
        "USP_USER_ID": localStorage.getItem('UspUseridUserCode'),
        "USP_USER_IDN": localStorage.getItem('UspUserid'),
        "APPROVED": Approved,
        "REMARKS": $("#remarks").val(),
        "ID": parseInt(rdsBusinessProposalId),
        "APPROVER_LEVEL": ApproverLevel,
        "APPROVEAMOUNT": parseFloat($("#rdsSubsidyApproved").val())
    }
    secureApiCall(url, "POST", JSON.stringify(ApproveRejectdata))
        .then(response => {
          /*  console.log("API Success:", response);*/
            if (response.isValid) {

                Swal.fire({
                    title: msgalert,
                    showCancelButton: false,
                    confirmButtonText: `OK`

                }).then((result) => {
                    if (result.isConfirmed) {
                        window.location.href = '/Onboarding/Index';

                    }
                })

            } else {
                alert(response.errorMsg || 'Something went wrong');
            }
        })
        .catch(error => {
            console.error("API Error:", error);
            // You already alerted inside the function
        });
}
function RdsProposalFormReadOnly() {
    calcSubsidyPerc();
    const forms = [
        ".form-custom-1",
        ".form-custom-2",
        ".form-custom-3",
        ".form-custom-4",
        ".form-custom-5",
        ".form-custom-6",
        ".form-custom-7"
    ];
    let currentIndex = 1;


    // Hide old buttons and append custom buttons
    forms.forEach((f, idx) => {
        let $form = $(f);
        $form.find(".form-nav-buttons").hide();

        // Clone approval buttons
        // Clone approval buttons
        let $nav = $("#approvalDivButtons").clone(true).show();

        // Append navigation buttons only inside form
        $form.append($nav);

        // Only disable form inputs **except the navigation buttons** and last form remarks/buttons
        $form.find(":input").not($nav.find(":input")).prop("disabled", true);

        if (idx === forms.length - 1) {
            const $remarksSection = $("#approveRejectSection").clone(true).show();
            $nav.before($remarksSection);
            $form.find("#remarks, #approveBtn, #rejectBtn").prop("disabled", false);
            
        }

        // Disable multiselect dropdowns
        $form.find("select[multiple]").each(function () {
            $(this).multipleSelect();
            $(this).multipleSelect("disable");
        });
    });



    // Navigation events
    $(document).on("click", "#nextBtn", function () {
       
        if (currentIndex < forms.length) {
            currentIndex++;
            stepNumber = currentIndex;
            showForm(stepNumber-1);
        }
    });
    $(document).on("click", "#prevBtn", function () {
        if (currentIndex > 0) {
            currentIndex--;
            stepNumber = currentIndex;
            if (stepNumber == 0) {
              
            } else {
                showForm(stepNumber - 1);
                
            }
            
        }
    });
    stepNumber = currentIndex;
    // Show initial form
    showForm(stepNumber-1);
}
