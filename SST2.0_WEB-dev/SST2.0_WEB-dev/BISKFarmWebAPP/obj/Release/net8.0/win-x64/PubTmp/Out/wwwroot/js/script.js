
// Email validation function

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Password strength validation
function isValidPassword(password) {
    return password.length >= 6;
}

// Show error message
function showError(elementId, message) {
    const errorElement = $('#' + elementId);
    errorElement.text(message).addClass('show');
}

// Hide error message
function hideError(elementId) {
    const errorElement = $('#' + elementId);
    errorElement.removeClass('show');
}

// Show loading state on button
function showLoading(buttonElement) {
    buttonElement.addClass('loading').prop('disabled', true);
}

// Hide loading state on button
function hideLoading(buttonElement) {
    buttonElement.removeClass('loading').prop('disabled', false);
}

// Show message
function showMessage(message, type = 'success') {
    const messageElement = $('#responseMessage');
    messageElement.removeClass('success error').addClass(type).text(message).show();

    // Auto hide after 5 seconds
    setTimeout(function () {
        messageElement.hide();
    }, 5000);
}
// Performance optimization: Debounce input validation
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

$(document).ready(function () {
    
    // Password toggle functionality
    $('.password-toggle').on('click', function() {
        const passwordInput = $(this).siblings('input[type="password"], input[type="text"]');
        const isPassword = passwordInput.attr('type') === 'password';
        
        if (isPassword) {
            passwordInput.attr('type', 'text');
            $(this).addClass('hidden');
        } else {
            passwordInput.attr('type', 'password');
            $(this).removeClass('hidden');
        }
    });
    
    
    
    // $('input').on('keypress', function(e) {
    //     if (e.which === 13) {
    //         const form = $(this).closest('form');
    //         const submitBtn = form.find('button[type="submit"]');

    //         if (!submitBtn.prop('disabled')) {
    //             form.submit();
    //         }
    //     }
    // });

    $('input').on('keypress', function (e) {
        if (e.which === 13) { 
            const form = $(this).closest('form');

            if (form.attr('id') === 'mainRdsForm') {
                $('#btnSubmitForm').click();
                return;
            }

            const submitBtn = form.find('button[type="submit"]');
            if (submitBtn.length && !submitBtn.prop('disabled')) {
                form.submit();
            }
        }
    });
    
    // Tab navigation enhancement
    $('input, button, a').on('focus', function() {
        $(this).addClass('focused');
    }).on('blur', function() {
        $(this).removeClass('focused');
    });
    
    // ADDITIONAL ENHANCEMENTS
    
    // Auto-fill demo account on login page
    if ($('#loginForm').length) {
        $('.demo-accounts').on('click', 'strong', function() {
            const email = $(this).text();
            if (email.includes('@')) {
                $('#email').val(email).trigger('blur');
                $('#password').focus();
            } else if (email === 'password123') {
                $('#password').val(email).trigger('blur');
            }
        });
    }
    
    // Smooth transitions for form elements
    $('input').on('focus', function() {
        $(this).parent().addClass('focused');
    }).on('blur', function() {
        $(this).parent().removeClass('focused');
    });
    
    // Prevent form submission on disabled buttons
    $('button[disabled]').on('click', function(e) {
        e.preventDefault();
        return false;
    });
    
    // Auto-hide error messages after 10 seconds
    $('.error-message').each(function() {
        const errorElement = $(this);
        if (errorElement.hasClass('show')) {
            setTimeout(function() {
                errorElement.removeClass('show');
            }, 10000);
        }
    });
    
    // Add ripple effect to buttons
    $('.btn').on('click', function(e) {
        const button = $(this);
        const ripple = $('<span class="ripple"></span>');
        
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.css({
            width: size + 'px',
            height: size + 'px',
            left: x + 'px',
            top: y + 'px',
            position: 'absolute',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.3)',
            transform: 'scale(0)',
            animation: 'ripple 0.6s linear',
            pointerEvents: 'none'
        });
        
        button.append(ripple);
        
        setTimeout(function() {
            ripple.remove();
        }, 600);
    });
    
    // Add CSS for ripple animation
    if (!$('#ripple-styles').length) {
        $('<style id="ripple-styles">@keyframes ripple { to { transform: scale(4); opacity: 0; } }</style>').appendTo('head');
    }
    
    // Handle browser back/forward navigation
    $(window).on('popstate', function() {
        // Clear any loading states
        $('.btn').removeClass('loading').prop('disabled', false);
        $('.error-message').removeClass('show');
        $('#responseMessage').hide();
    });
    
    
    
    //// Apply debounced validation to input fields
    //const debouncedValidation = debounce(function() {
    //    if ($('#resetPasswordForm').length) {
    //        validatePasswords();
    //    }
    //}, 300);
    
    //$('#newPassword, #confirmPassword').on('input', debouncedValidation);
    
});

// Additional utility functions outside of document ready

// Function to check if device is mobile
function isMobile() {
    return window.innerWidth <= 767;
}

// Function to handle responsive behavior
function handleResize() {
    const container = $('.container');
    const loginBox = $('.login-box, .forgot-password-box, .reset-password-box');
    
    if (isMobile()) {
        container.addClass('mobile');
        loginBox.addClass('mobile');
    } else {
        container.removeClass('mobile');
        loginBox.removeClass('mobile');
    }
}

// Handle window resize
$(window).on('resize', debounce(handleResize, 250));

// Initial resize check
$(document).ready(function() {
    handleResize();
});

// Service Worker registration for offline functionality (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        // This would register a service worker for offline functionality
        // navigator.serviceWorker.register('/sw.js');
    });
}



// APP LAYOUT FUNCTIONALITY
$(document).ready(function() {
    const sidebar = $(".sidebar");
    const mainContent = $(".main-content");
    const sidebarToggle = $(".sidebar-toggle");

    sidebarToggle.on("click", function() {
        sidebar.toggleClass("collapsed");
        mainContent.toggleClass("expanded");
        $(this).find("i").toggleClass("fa-chevron-left fa-chevron-right");
    });

    // CREATE USER PAGE FUNCTIONALITY
    if ($("#createUserForm").length) {
        $("#createUserForm").on("submit", function(e) {
            e.preventDefault();
            let isValid = true;

            // Clear previous errors
            $(".error-message").removeClass("show").text("");

            // Validate Full Name
            const fullName = $("#fullName").val().trim();
            if (!fullName) {
                showError("fullNameError", "Full Name is required");
                isValid = false;
            }

            // Validate Email Address
            const emailAddress = $("#emailAddress").val().trim();
            if (!emailAddress) {
                showError("emailAddressError", "Email Address is required");
                isValid = false;
            } else if (!isValidEmail(emailAddress)) {
                showError("emailAddressError", "Please enter a valid email address");
                isValid = false;
            }

            // Validate Phone Number
            const phoneNumber = $("#phoneNumber").val().trim();
            if (!phoneNumber) {
                showError("phoneNumberError", "Phone Number is required");
                isValid = false;
            } else if (!/^[0-9]{10}$/.test(phoneNumber)) {
                showError("phoneNumberError", "Please enter a valid 10-digit phone number");
                isValid = false;
            }

            // Validate Designation
            const designation = $("#designation").val();
            if (!designation) {
                showError("designationError", "Designation is required");
                isValid = false;
            }

            // Validate Department
            const department = $("#department").val();
            if (!department) {
                showError("departmentError", "Department is required");
                isValid = false;
            }

            // Validate Joining Date
            const joiningDate = $("#joiningDate").val();
            if (!joiningDate) {
                showError("joiningDateError", "Joining Date is required");
                isValid = false;
            }

            // Validate Username
            const username = $("#username").val().trim();
            if (!username) {
                showError("usernameError", "Username is required");
                isValid = false;
            }

            // Validate Password
            const password = $("#password").val();
            if (!password) {
                showError("passwordError", "Password is required");
                isValid = false;
            } else if (!isValidPassword(password)) {
                showError("passwordError", "Password must be at least 6 characters long");
                isValid = false;
            }

            // Validate Assigned Roles
            const assignedRoles = $("#assignedRoles").val();
            if (!assignedRoles || assignedRoles.length === 0) {
                showError("assignedRolesError", "At least one role must be assigned");
                isValid = false;
            }

            if (!isValid) return;

            const submitBtn = $("#createUserBtn");
            showLoading(submitBtn);

            // Simulate AJAX call for user creation
            setTimeout(function() {
                hideLoading(submitBtn);
                alert("User created successfully!");
                window.location.href = "users.html";
            }, 2000);
        });
    }

    // MODULES & REPORTS MANAGEMENT PAGE FUNCTIONALITY
    if ($(".module-report-management").length) {
        $(".tab-btn").on("click", function() {
            const tabId = $(this).data("tab");

            $(".tab-btn").removeClass("active");
            $(this).addClass("active");

            $(".tab-content").addClass("hidden");
            $("\#" + tabId).removeClass("hidden");
        });
    }

    // RDS ONBOARDING PAGE FUNCTIONALITY
    if ($(".onboarding-list").length) {
        // Simulate sorting
        $(".onboarding-list th i").on("click", function() {
            alert("Sorting functionality would be implemented here.");
        });

        // Simulate pagination
        $(".pagination button").on("click", function() {
            if (!$(this).hasClass("active") && !$(this).prop("disabled")) {
                alert("Pagination functionality would be implemented here.");
                $(".pagination button").removeClass("active");
                $(this).addClass("active");
            }
        });
    }
});




// RDS SUPER PROFILE STEPPER FUNCTIONALITY
$(document).ready(function() {
    let currentStep = 1;
    const totalSteps = 7;

    function showStep(step) {
        $(".step-content").removeClass("active");
        $(".step-content[data-step=" + step + "]").addClass("active");

        $(".progress-indicator .step").removeClass("active");
        for (let i = 1; i <= step; i++) {
            $(".progress-indicator .step[data-step=" + i + "]").addClass("active");
        }

        const progress = (step / totalSteps) * 100;
        $(".progress-bar").css("width", progress + "%");
        $(".progress-text").text(progress.toFixed(0) + "% Complete");

        if (step === 1) {
            $("#prevStep").hide();
        } else {
            $("#prevStep").show();
        }

        if (step === totalSteps) {
            $("#nextStep").hide();
            $("#submitForm").show();
            updateReviewSummary();
        } else {
            $("#nextStep").show();
            $("#submitForm").hide();
        }
    }

    function validateStep(step) {
        let isValid = true;
        $(".step-content[data-step=" + step + "] .error-message").removeClass("show").text("");

        $(".step-content[data-step=" + step + "] :input[required]").each(function() {
            const input = $(this);
            const errorMessageId = input.attr("id") + "Error";
            if (!input.val().trim()) {
                showError(errorMessageId, "This field is required");
                isValid = false;
            }

            // Specific validations
            if (input.attr("type") === "email" && input.val().trim() && !isValidEmail(input.val().trim())) {
                showError(errorMessageId, "Please enter a valid email address");
                isValid = false;
            }
            if (input.attr("id") === "date" && input.val().trim() && !/^\d{2}\/\d{2}\/\d{4}$/.test(input.val().trim())) {
                showError(errorMessageId, "Please enter a valid date in MM/DD/YYYY format");
                isValid = false;
            }
        });
        return isValid;
    }

    function updateReviewSummary() {
        $("#reviewPrincipalCompanyName").text($("#principalCompanyName").val());
        $("#reviewRdsSuperStockistName").text($("#rdsSuperStockistName").val());
        $("#reviewDate").text($("#date").val());
        $("#reviewProprietor1Name").text($("#proprietor1Name").val());
        $("#reviewProprietor2Name").text($("#proprietor2Name").val());
        $("#reviewResidenceAddress1").text($("#residenceAddress1").val());
        $("#reviewResidenceAddress2").text($("#residenceAddress2").val());
        $("#reviewContactNumber1").text($("#contactNumber1").val());
        $("#reviewContactNumber2").text($("#contactNumber2").val());
        $("#reviewEmailAddress").text($("#emailAddress").val());
        $("#reviewClosingDay").text($("#closingDay option:selected").text());

        $("#reviewBusinessName").text($("#businessName").val());
        $("#reviewBusinessType").text($("#businessType option:selected").text());
        $("#reviewBusinessAddress").text($("#businessAddress").val());
        $("#reviewCity").text($("#city").val());
        $("#reviewState").text($("#state").val());
        $("#reviewZipCode").text($("#zipCode").val());
        $("#reviewYearsInBusiness").text($("#yearsInBusiness").val());

        $("#reviewBankName").text($("#bankName").val());
        $("#reviewAccountNumber").text($("#accountNumber").val());
        $("#reviewIfscCode").text($("#ifscCode").val());
        $("#reviewBranchAddress").text($("#branchAddress").val());

        $("#reviewPanNumber").text($("#panNumber").val());
        $("#reviewGstNumber").text($("#gstNumber").val());
        $("#reviewAadhaarNumber").text($("#aadhaarNumber").val());
        $("#reviewDrugLicense").text($("#drugLicense").val());

        $("#reviewPreferredProducts").text($("#preferredProducts option:selected").map(function() { return $(this).text(); }).get().join(", "));
        $("#reviewServiceAreas").text($("#serviceAreas").val());
        $("#reviewStorageCapacity").text($("#storageCapacity").val());

        $("#reviewAgreementDate").text($("#agreementDate").val());
        $("#reviewUploadPan").text($("#uploadPan").val().split("\\").pop());
        $("#reviewUploadGst").text($("#uploadGst").val().split("\\").pop());
        $("#reviewUploadAadhaar").text($("#uploadAadhaar").val().split("\\").pop());
        $("#reviewUploadBankStatement").text($("#uploadBankStatement").val().split("\\").pop());
    }

    $("#nextStep").on("click", function() {
        if (validateStep(currentStep)) {
            currentStep++;
            showStep(currentStep);
        }
    });

    $("#prevStep").on("click", function() {
        currentStep--;
        showStep(currentStep);
    });

    $("#onboardingForm").on("submit", function(e) {
        e.preventDefault();
        if (validateStep(totalSteps)) {
            const submitBtn = $("#submitForm");
            showLoading(submitBtn);
            setTimeout(function() {
                hideLoading(submitBtn);
                alert("RDS Super Profile created successfully!");
                window.location.href = "onboarding.html";
            }, 2000);
        }
    });

    showStep(currentStep);
});

