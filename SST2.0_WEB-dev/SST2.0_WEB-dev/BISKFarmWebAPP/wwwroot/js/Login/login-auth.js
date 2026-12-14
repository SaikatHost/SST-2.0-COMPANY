$(document).ready(function () {
    function cancelAndResetLogin() {
        $('#contactModal').fadeOut(200);

        localStorage.removeItem('userJWTTokenStorage');
        localStorage.removeItem('userProfileDetails');
        localStorage.removeItem('IsContactDetailsPending');
        localStorage.removeItem('APPROVER_LEVEL');
        localStorage.removeItem('ZONE_STATE');
        localStorage.removeItem('REGION');

        $('#contactDetailsModalForm')[0].reset();
        $('#modalPhoneError, #modalWhatsappError, #modalEmailError').text('');

        $('#password').val('');
        $('#email').focus();
    }

    // Dono buttons par event attach karein
    $('#btnCloseContactModal, #btnSwitchAccount').on('click', function () {
        cancelAndResetLogin();
    });
    if (localStorage.getItem('IsRememberPassword') == 'true') {
        $('#email').val(localStorage.getItem('UserId'));
        $('#password').val(localStorage[UserPassword]);
        $('#rememberMe').prop('checked', 'true');
    }

    // Page the user tried to open before login (e.g. /Onboarding/IsrSiRouteRequest)
    const returnUrl = getSafeReturnUrl();
    // Pages without the layout (no sidebar/menu) don't need a department
    const STANDALONE_PAGES = ['/onboarding/isrsirouterequest'];
    function isStandalonePage(url) {
        const path = url.split(/[?#]/)[0].toLowerCase().replace(/\/+$/, '');
        return STANDALONE_PAGES.indexOf(path) !== -1;
    }
    function goAfterLogin() {
        if (!returnUrl) {
            window.location.href = '/DepartmentCardManagement/Index';
            return;
        }
        // Pages need a department first; DepartmentCardManagement continues to returnUrl after selection
        if (!isStandalonePage(returnUrl) && !(parseInt(localStorage.getItem('loginselectedDepartmentId')) > 0)) {
            sessionStorage.setItem('pendingReturnUrl', returnUrl);
            window.location.href = '/DepartmentCardManagement/Index';
            return;
        }
        window.location.href = returnUrl;
    }

    const token = localStorage.getItem('userJWTTokenStorage');
    const isContactPending = localStorage.getItem('IsContactDetailsPending') === 'true';

    if (!token || token.trim() === "") {
    } else {
        if (!isTokenValid(token)) {
            alert("Session expired. Please login again.");
            localStorage.removeItem('IsContactDetailsPending');
        }
        else {
            if (isContactPending) {
                let userDetails = null;
                try {
                    userDetails = JSON.parse(localStorage[userProfileDetails]);
                } catch (e) { }

                if (userDetails && userDetails.emailAddress) {
                    $('#modalEmail').val(userDetails.emailAddress);
                }
                $('#contactModal').fadeIn(200);
            }
            else if (returnUrl) {
                // Already logged in: open the requested page directly
                goAfterLogin();
            }
            else {
                localStorage.removeItem('MenuListPerUser');
                localStorage.removeItem('loginselectedDepartmentId');
                window.location.href = '/DepartmentCardManagement/Index';
            }
        }
    }

    if ($('#loginForm').length) {

        $('#password').on('blur', function () {
            const password = $(this).val();
            if (password && !isValidPassword(password)) {
                showError('passwordError', 'Password must be at least 6 characters long');
            } else {
                hideError('passwordError');
            }
        });

        $('#loginForm').on('submit', function (e) {
            e.preventDefault();

            const email = $('#email').val().trim();
            const password = $('#password').val();
            const rememberMe = $('#rememberMe').is(':checked');
            let isValid = true;

            hideError('emailError');
            hideError('passwordError');

            if (!email) {
                showError('emailError', 'Email is required');
                isValid = false;
            }

            if (!password) {
                showError('passwordError', 'Password is required');
                isValid = false;
            } else if (!isValidPassword(password)) {
                showError('passwordError', 'Password must be at least 6 characters long');
                isValid = false;
            }

            if (!isValid) return;

            const submitBtn = $('#signInBtn');
            showLoading(submitBtn);

            $.ajax({
                url: API_BASE_URL + "Login/LoginAction",
                type: "POST",
                contentType: "application/json",
                data: JSON.stringify({
                    username: email,
                    password: password
                })
            }).done(function (response) {
                console.log(response.lastCallData);

                debugger;
                if (response.isValid) {
                    debugger;
                    localStorage[userJWTTokenStorage] = response.lastCallSecondData;
                    localStorage[userProfileDetails] = JSON.stringify(response.lastCallData);

                    localStorage[UserId] = email;
                    localStorage[UserPassword] = password;
                    localStorage[IsRememberPassword] = rememberMe;


                    localStorage.setItem('USP_USER_ID', response.lastCallData.uspUserId);
                    localStorage.setItem('USP_USER_IDN', response.lastCallData.uspUserIdN);
                    localStorage.setItem('IS_CRA', response.lastCallData.iS_CRA);

                    var result = splitAlphaNumeric(response.lastCallData.uspUserId);
                    localStorage[UspUserid] = result.number;
                    localStorage[UspUseridUserCode] = result.alpha;
                    let approverLevelValue = response.lastCallData.approverLevel || '1';
                    localStorage.setItem('APPROVER_LEVEL', approverLevelValue);
                    localStorage.setItem('ZONE_STATE', response.lastCallData.zoneState || "");
                    localStorage.setItem('REGION', response.lastCallData.region || "");
                    localStorage.setItem('USP_GROUP_CODE', response.lastCallData.usP_GROUP_CODE || "");
                    
                    localStorage.setItem('IS_ADMIN', response.lastCallData.isAdmin || "");
                    //localStorage.setItem('ROLE_HIERARCHY_INDEX', response.lastCallData.roleHierarchyIndex ?? "");

                    if (response.lastCallThirdData === true) {
                        localStorage.setItem('IsContactDetailsPending', 'true');

                        if (response.lastCallData && response.lastCallData.emailAddress) {
                            $('#modalEmail').val(response.lastCallData.emailAddress);
                        } else {
                            $('#modalEmail').val(email);
                        }
                        $('#contactModal').fadeIn(200);
                    } else {
                        localStorage.removeItem('IsContactDetailsPending');
                        goAfterLogin();
                    }

                } else {
                    showError('passwordError', response.errorMsg);
                }

            }).fail(function (xhr, status, error) {
                if (status === 'timeout') {
                    showError('passwordError', 'Request timed out. Please try again.');
                } else if (xhr.responseJSON && xhr.responseJSON.errorMsg) {
                    showError('passwordError', xhr.responseJSON.errorMsg);
                } else {
                    showError('passwordError', 'Invalid username or password.');
                }
            }).always(function () {
                hideLoading(submitBtn);
            });
        });
    }


    $('#contactDetailsModalForm').on('submit', function (e) {
        e.preventDefault();

        const phone = $('#modalPhone').val().trim();
        const whatsapp = $('#modalWhatsapp').val().trim();
        const emailVal = $('#modalEmail').val().trim();
        const token = localStorage.getItem('userJWTTokenStorage') || localStorage[userJWTTokenStorage];

        const uspUserId = localStorage.getItem('LoginUspUserId') || $('#email').val().trim();

        let hasError = false;

        if (!/^[0-9]{10}$/.test(phone)) {
            $('#modalPhoneError').text('Please enter a valid 10-digit phone number.');
            hasError = true;
        } else {
            $('#modalPhoneError').text('');
        }

        if (!/^[0-9]{10}$/.test(whatsapp)) {
            $('#modalWhatsappError').text('Please enter a valid 10-digit WhatsApp number.');
            hasError = true;
        } else {
            $('#modalWhatsappError').text('');
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
            $('#modalEmailError').text('Please enter a valid email address.');
            hasError = true;
        } else {
            $('#modalEmailError').text('');
        }

        if (hasError) return;

        const submitBtn = $('#btnSaveContactModal');
        submitBtn.prop('disabled', true).text('Saving...');

        $.ajax({
            url: API_BASE_URL + "Login/UpdateContactDetails",
            type: "POST",
            contentType: "application/json",
            headers: {
                "Authorization": "Bearer " + token
            },
            data: JSON.stringify({
                UspUserId: uspUserId,
                PhoneNumber: phone,
                WhatsAppNumber: whatsapp,
                EmailAddress: emailVal
            })
        }).done(function (res) {
            if (res.isValid) {
                localStorage.removeItem('IsContactDetailsPending');
                $('#contactModal').fadeOut(200);
                goAfterLogin();
            } else {
                alert(res.errorMsg || 'Failed to update details');
                submitBtn.prop('disabled', false).text('Save & Proceed');
            }
        }).fail(function (xhr, status, error) {
            alert('Error updating contact details. Please try again.');
            submitBtn.prop('disabled', false).text('Save & Proceed');
        });
    });

    if ($('#forgotPasswordForm').length) {

        $('#email').on('blur', function () {
            const email = $(this).val().trim();
            if (email && !isValidEmail(email)) {
                showError('emailError', 'Please enter a valid email address');
            } else {
                hideError('emailError');
            }
        });

        $('#forgotPasswordForm').on('submit', function (e) {
            e.preventDefault();

            const email = $('#email').val().trim();
            let isValid = true;

            hideError('emailError');
            $('#responseMessage').hide();

            if (!email) {
                showError('emailError', 'Email is required');
                isValid = false;
            } else if (!isValidEmail(email)) {
                showError('emailError', 'Please enter a valid email address');
                isValid = false;
            }

            if (!isValid) return;

            const submitBtn = $('#sendResetBtn');
            showLoading(submitBtn);

            $.ajax({
                url: API_BASE_URL + "Login/ForgotPasswordAction",
                type: "POST",
                contentType: "application/json",
                data: JSON.stringify({
                    emailAddress: email
                }),
            }).done(function (response) {
                if (response.isValid) {
                    showMessage(response.successMsg, 'success');
                } else {
                    showMessage(response.errorMsg, 'error');
                }
                $('#email').val('');
            }).fail(function (xhr, status, error) {
                if (status === 'timeout') {
                    showMessage(xhr.ErrorMsg, 'error');
                }
            }).always(function () {
                hideLoading(submitBtn);
            });
        });
    }

    if ($('#resetPasswordForm').length) {

        function validatePasswords() {
            const newPassword = $('#newPassword').val();
            const confirmPassword = $('#confirmPassword').val();
            let isValid = true;

            hideError('newPasswordError');
            hideError('confirmPasswordError');

            if (newPassword && !isValidPassword(newPassword)) {
                showError('newPasswordError', 'New password must be at least 6 characters long');
                isValid = false;
            }

            if (confirmPassword && newPassword !== confirmPassword) {
                showError('confirmPasswordError', 'Passwords do not match');
                isValid = false;
            }

            const allFieldsFilled = newPassword && confirmPassword;
            const updateBtn = $('#updatePasswordBtn');

            if (allFieldsFilled && isValid) {
                updateBtn.prop('disabled', false);
            } else {
                updateBtn.prop('disabled', true);
            }

            return isValid;
        }

        $('#newPassword, #confirmPassword').on('input blur', function () {
            validatePasswords();
        });

        $('#updatePasswordBtn').on('click', function (e) {
            const newPassword = $('#newPassword').val();
            const confirmPassword = $('#confirmPassword').val();

            if (!validatePasswords()) {
                return;
            }

            if (!newPassword || !confirmPassword) {
                alert('Please fill in all fields');
                return;
            }

            const submitBtn = $('#updatePasswordBtn');
            showLoading(submitBtn);
            const url = 'Login/ChangePasswordExternal';
            const urlParams = new URLSearchParams(window.location.search);
            const UserToken = urlParams.get('accesstoken');
            let confirmPasswordforresetPasswordForm = $('#confirmPassword').val();
            let data = { Password: confirmPasswordforresetPasswordForm };

            $.ajax({
                url: API_BASE_URL + url,
                type: "PATCH",
                contentType: "application/json",
                headers: {
                    Authorization: "Bearer " + UserToken
                },
                data: JSON.stringify(data),
                success: function (response) {
                    let errorsmsg = "";
                    if (response.isValid) {
                        errorsmsg = response.successMsg;
                    } else {
                        errorsmsg = response.errorMsg;
                    }
                    hideLoading(submitBtn);
                    $("#errormsgforresetPasswordForm").text(errorsmsg).show();

                    setTimeout(function () {
                        $("#errormsgforresetPasswordForm").fadeOut("slow", function () {
                            $(this).text("").show();
                            window.location.href = '/Login/Index';
                        });
                    }, 10000);
                },
                error: function (xhr, status, error) {
                    if (xhr.status === 401) {
                        alert("Unauthorized: Invalid or expired token.");
                    } else {
                        alert("API Error: " + error);
                    }
                }
            });
        });

        validatePasswords();
    }

    if ($('#loginForm').length) {
        $('.demo-accounts').on('click', 'strong', function () {
            const email = $(this).text();
            if (email.includes('@')) {
                $('#email').val(email).trigger('blur');
                $('#password').focus();
            } else if (email === 'password123') {
                $('#password').val(email).trigger('blur');
            }
        });
    }

    const debouncedValidation = debounce(function () {
        if ($('#resetPasswordForm').length) {
            validatePasswords();
        }
    }, 300);
    $('#oldPassword, #newPassword, #confirmPassword').on('input', debouncedValidation);

});

function splitAlphaNumeric(input) {
    var match = input.match(/^([A-Za-z]+)(\d+)$/);
    if (match) {
        return {
            alpha: match[1],
            number: match[2]
        };
    } else {
        return {
            alpha: '',
            number: ''
        };
    }
}