$(document).ready(function () {

    if (localStorage.getItem('IsRememberPassword') == 'true') {
        $('#email').val(localStorage.getItem('UserId'));
        $('#password').val(localStorage[UserPassword]);
        $('#rememberMe').prop('checked', 'true');

    }
    const token = localStorage.getItem('userJWTTokenStorage');
    if (!token || token.trim() === "") {
       /* alert("Unauthorized: Token not found. Please login.");*/

    } else {
        if (!isTokenValid(token)) {
            alert("Session expired. Please login again.");
            /*window.location.href = '/Login/Index';*/

        }
        else {
            // Token exists, redirect to dashboard
            localStorage.removeItem('MenuListPerUser');
            localStorage.removeItem('loginselectedDepartmentId');
            window.location.href = '/DepartmentCardManagement/Index';
        } 
    }

    

    // LOGIN PAGE FUNCTIONALITY
    if ($('#loginForm').length) {
        
        // Real-time email validation
        //$('#email').on('blur', function() {
        //    const email = $(this).val().trim();
        //    if (email && !isValidEmail(email)) {
        //        showError('emailError', 'Please enter a valid email address');
        //    } else {
        //        hideError('emailError');
        //    }
        //});
        
        // Real-time password validation
        $('#password').on('blur', function() {
            const password = $(this).val();
            if (password && !isValidPassword(password)) {
                showError('passwordError', 'Password must be at least 6 characters long');
            } else {
                hideError('passwordError');
            }
        });
        
        // Login form submission
        $('#loginForm').on('submit', function(e) {
            e.preventDefault();
            
            const email = $('#email').val().trim();
            const password = $('#password').val();
            const rememberMe = $('#rememberMe').is(':checked');
            let isValid = true;
            
            // Clear previous errors
            hideError('emailError');
            hideError('passwordError');
            
            // Validate email
            if (!email) {
                showError('emailError', 'Email is required');
                isValid = false;
            }
            //else if (!isValidEmail(email)) {
            //    showError('emailError', 'Please enter a valid email address');
            //    isValid = false;
            //}
            
            // Validate password
            if (!password) {
                showError('passwordError', 'Password is required');
                isValid = false;
            } else if (!isValidPassword(password)) {
                showError('passwordError', 'Password must be at least 6 characters long');
                isValid = false;
            }
            
            if (!isValid) return;
            
            // Show loading state
            const submitBtn = $('#signInBtn');
            showLoading(submitBtn);
            
            // Simulate AJAX login call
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

                if (response.isValid) {
                    localStorage[userJWTTokenStorage] = response.lastCallSecondData;
                    localStorage[userProfileDetails] = JSON.stringify(response.lastCallData);
                    
                    localStorage[UserId] = email;
                    localStorage[UserPassword] = password;
                    localStorage[IsRememberPassword] = rememberMe;
                    var result = splitAlphaNumeric(response.lastCallData.uspUserId);
                    localStorage[UspUserid] = result.number;
                    localStorage[UspUseridUserCode] = result.alpha;
                    let approverLevelValue = response.lastCallData.approverLevel || '1';
                    localStorage.setItem('APPROVER_LEVEL', approverLevelValue);
                    localStorage.setItem('ZONE_STATE', response.lastCallData.zoneState || "");
                    localStorage.setItem('REGION', response.lastCallData.region || "");



                    window.location.href = '/DepartmentCardManagement/Index';

                } else {
                    showError('passwordError', response.errorMsg);
                }
                
         
            }).fail(function(xhr, status, error) {
                // Simulate login failure
                if (status === 'timeout') {
                    showError('passwordError', 'Request timed out. Please try again.');
                } 
            }).always(function() {
                hideLoading(submitBtn);
            });
        });
        
        // Reset password button
        //$('#resetPasswordBtn').on('click', function() {
        //    window.location.href = 'reset-password.html';
        //});
    }
    
    // FORGOT PASSWORD PAGE FUNCTIONALITY
    if ($('#forgotPasswordForm').length) {
        
        // Real-time email validation
        $('#email').on('blur', function() {
            const email = $(this).val().trim();
            if (email && !isValidEmail(email)) {
                showError('emailError', 'Please enter a valid email address');
            } else {
                hideError('emailError');
            }
        });
        
        // Forgot password form submission
        $('#forgotPasswordForm').on('submit', function(e) {
            e.preventDefault();
            
            const email = $('#email').val().trim();
            let isValid = true;
            
            // Clear previous errors
            hideError('emailError');
            $('#responseMessage').hide();
            
            // Validate email
            if (!email) {
                showError('emailError', 'Email is required');
                isValid = false;
            } else if (!isValidEmail(email)) {
                showError('emailError', 'Please enter a valid email address');
                isValid = false;
            }
            
            if (!isValid) return;
            
            // Show loading state
            const submitBtn = $('#sendResetBtn');
            showLoading(submitBtn);

            // Simulate AJAX login call
            $.ajax({
                url: API_BASE_URL + "Login/ForgotPasswordAction",
                type: "POST",
                contentType: "application/json",
                data: JSON.stringify({
                    emailAddress: email
                }),
            }).done(function (response) {
                console.log(response)
                if (response.isValid) {
                    showMessage(response.successMsg, 'success');
                } else {
                    showMessage(response.errorMsg, 'error');
                }
                // Clear the form
                $('#email').val('');
            }).fail(function (xhr, status, error) {
                // Simulate login failure
                if (status === 'timeout') {
                    showMessage(xhr.ErrorMsg, 'error');
                }
            }).always(function () {
                hideLoading(submitBtn);
            });


            //// Simulate AJAX call
            //$.ajax({
            //    url: API_BASE_URL + "Login/ForgotPasswordAction",
            //    type: "POST",
            //    contentType: "application/json",
            //    data: JSON.stringify({ emailAddress: email }),
            //    success: function (response) {
            //        console.log(response);
            //        hideLoading(submitBtn);
            //        if (response.isValid) {
            //            showMessage(response.successMsg, 'success');
            //        } else {
            //            showMessage(response.errorMsg, 'error');
            //        }
                    
            //        // Clear the form
            //        $('#email').val('');
            //    },
            //    error: function (xhr) {
            //        hideLoading(submitBtn);
            //        showMessage(xhr.ErrorMsg, 'error');
            //    }
            //});
        });
    }
    
    // RESET PASSWORD PAGE FUNCTIONALITY
    if ($('#resetPasswordForm').length) {
        
        // Real-time password validation and matching
        function validatePasswords() {
            /*const oldPassword = $('#oldPassword').val();*/
            const newPassword = $('#newPassword').val();
            const confirmPassword = $('#confirmPassword').val();
            let isValid = true;
            
            // Clear previous errors
           /* hideError('oldPasswordError');*/
            hideError('newPasswordError');
            hideError('confirmPasswordError');
            
            // Validate old password
            //if (!isValidPassword(oldPassword)) {
            //    showError('oldPasswordError', 'Current password must be at least 6 characters long');
            //    isValid = false;
            //}
            
            // Validate new password
            if (newPassword && !isValidPassword(newPassword)) {
                showError('newPasswordError', 'New password must be at least 6 characters long');
                isValid = false;
            }
            
            //// Check if new password is different from old password
            //if (newPassword && oldPassword === newPassword) {
            //    showError('newPasswordError', 'New password must be different from current password');
            //    isValid = false;
            //}
            
            // Validate password confirmation
            if (confirmPassword && newPassword !== confirmPassword) {
                showError('confirmPasswordError', 'Passwords do not match');
                isValid = false;
            }
            
            // Enable/disable submit button
            const allFieldsFilled = newPassword && confirmPassword;
            const updateBtn = $('#updatePasswordBtn');
            
            if (allFieldsFilled && isValid) {
                updateBtn.prop('disabled', false);
            } else {
                updateBtn.prop('disabled', true);
            }
            
            return isValid;
        }
        
        // Real-time validation on input
        $('#newPassword, #confirmPassword').on('input blur', function() {
            validatePasswords();
        });
        
        // Reset password form submission
        $('#updatePasswordBtn').on('click', function(e) {
            /*e.preventDefault();*/
            
            
            const newPassword = $('#newPassword').val();
            const confirmPassword = $('#confirmPassword').val();
            
            // Final validation
            if (!validatePasswords()) {
                return;
            }
            
            // Additional validation
            if (!newPassword || !confirmPassword) {
                alert('Please fill in all fields');
                return;
            }
            
            // Show loading state
            const submitBtn = $('#updatePasswordBtn');
            showLoading(submitBtn);
        /*    const API_BASE_URL = 'http://localhost:5177/api/';*/
            const url = 'Login/ChangePasswordExternal';
            const urlParams = new URLSearchParams(window.location.search);
            const UserToken = urlParams.get('accesstoken');
            let confirmPasswordforresetPasswordForm = $('#confirmPassword').val();
            let data = { Password: confirmPasswordforresetPasswordForm }
            $.ajax({
                url: API_BASE_URL + url,
                type: "PATCH",
                contentType: "application/json",
                headers: {
                    Authorization: "Bearer " + UserToken
                },
                data: JSON.stringify(data),
                //beforeSend: function () {
                //    showLoader();
                //},
                success: function (response) {
                    //if (response.errorMsg != "No record found") {
                    //    alert(response);
                    //} else {

                    //}
                    let errorsmsg = "";
                    if (response.isValid) {
                        errorsmsg = response.successMsg;
                    }else{
                        errorsmsg = response.errorMsg;
                    }
                    hideLoading(submitBtn);
                    $("#errormsgforresetPasswordForm").text(errorsmsg).show();

                    setTimeout(function () {
                        $("#errormsgforresetPasswordForm").fadeOut("slow", function () {
                            $(this).text("").show(); // clear text & reset for next time
                            window.location.href = '/Login/Index'; // redirect only after fade
                        });
                    }, 10000);
                   /* hideLoader();*/
                },
                error: function (xhr, status, error) {
                    if (xhr.status === 401) {
                        alert("Unauthorized: Invalid or expired token.");
                    } else {
                        alert("API Error: " + error);
                    }
                    //reject(xhr);
                    //hideLoader();
                }
            });
            //// Simulate AJAX call
            //setTimeout(function() {
            //    hideLoading(submitBtn);
                
            //    // Simulate password reset
            //    alert('Password updated successfully! Please login with your new password.');
                
            //    // Redirect to login page
            //    window.location.href = 'index.html';
            //}, 2000);
        });
        
        // Initial validation check
        validatePasswords();
    }
    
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
    
    // Apply debounced validation to input fields
    const debouncedValidation = debounce(function() {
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

