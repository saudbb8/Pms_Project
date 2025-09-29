document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing form');
    let currentStep = 1;
    const totalSteps = 4;

    const nextBtn = document.getElementById('nextBtn');
    const prevBtn = document.getElementById('prevBtn');
    const submitBtn = document.getElementById('submitBtn');
    const form = document.getElementById('enrollmentForm');

    if (!form) console.error('Form not found');
    if (!nextBtn) console.error('Next button not found');
    if (!prevBtn) console.error('Previous button not found');
    if (!submitBtn) console.error('Submit button not found');

    showStep(currentStep);
    console.log('Showing step:', currentStep);

    nextBtn.addEventListener('click', function() {
        console.log('Next button clicked, current step:', currentStep);
        if (validateCurrentStep()) {
            if (currentStep < totalSteps) {
                currentStep++;
                showStep(currentStep);
                console.log('Moved to step:', currentStep);
            }
        } else {
            console.log('Validation failed');
        }
    });

    prevBtn.addEventListener('click', function() {
        if (currentStep > 1) {
            currentStep--;
            showStep(currentStep);
        }
    });
 
    // FORM SUBMISSION WITH DATABASE 
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        console.log('Form submitted');
        
        if (validateCurrentStep()) {
            submitBtn.textContent = 'Processing...';
            submitBtn.classList.add('loading');
            submitBtn.disabled = true;
            
            // Create FormData from the form
            const formData = new FormData(form);
            
            console.log('Submitting data to process-enrollment.php');
            
            // Send data to PHP using fetch
            fetch('process-enrollment.php', {
                method: 'POST',
                body: formData
            })
            .then(response => {
                console.log('Response received:', response.status);
                return response.json();
            })
            .then(data => {
                console.log('Response data:', data);
                
                // Reset button
                submitBtn.textContent = 'Complete Enrollment';
                submitBtn.classList.remove('loading');
                submitBtn.disabled = false;
                
                if (data.success) {
                    console.log('Registration successful!');
                    showNotification('Enrollment completed successfully! Patient ID: ' + data.patient_id, 'success');
                    
                    // Redirect to dashboard after 2 seconds
                    setTimeout(() => {
                        window.location.href = 'dashboard.php';
                    }, 2000);
                } else {
                    console.error('Registration failed:', data.message);
                    showNotification('Registration failed: ' + data.message, 'error');
                }
            })
            .catch(error => {
                console.error('Fetch error:', error);
                
                // Reset button
                submitBtn.textContent = 'Complete Enrollment';
                submitBtn.classList.remove('loading');
                submitBtn.disabled = false;
                
                showNotification('Error submitting form: ' + error.message, 'error');
            });
        }
    });

    function showStep(step) {
        const steps = document.querySelectorAll('.form-step');
        const stepIndicators = document.querySelectorAll('.step');
        steps.forEach(s => s.classList.remove('active'));
        stepIndicators.forEach(s => {
            s.classList.remove('active');
            s.classList.remove('completed');
        });
        const currentFormStep = document.querySelector(`[data-step="${step}"]`);
        if (currentFormStep) {
            currentFormStep.classList.add('active');
        }
        stepIndicators.forEach((indicator, index) => {
            if (index + 1 < step) {
                indicator.classList.add('completed');
            } else if (index + 1 === step) {
                indicator.classList.add('active');
            }
        });
        prevBtn.style.display = step === 1 ? 'none' : 'block';
        nextBtn.style.display = step === totalSteps ? 'none' : 'block';
        submitBtn.style.display = step === totalSteps ? 'block' : 'none';
        currentFormStep.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function validateCurrentStep() {
        const currentFormStep = document.querySelector(`.form-step[data-step="${currentStep}"]`);
        const requiredInputs = currentFormStep.querySelectorAll('input[required], select[required], textarea[required]');
        let isValid = true;
        currentFormStep.querySelectorAll('.form-group').forEach(group => {
            group.classList.remove('error', 'success');
            const errorMsg = group.querySelector('.error-message');
            if (errorMsg) errorMsg.remove();
        });
        requiredInputs.forEach(input => {
            const formGroup = input.closest('.form-group') || input.closest('.consent-group');
            if (!validateField(input)) {
                formGroup.classList.add('error');
                isValid = false;
            } else {
                formGroup.classList.add('success');
            }
        });
        if (currentStep === 1) {
            isValid = validateStep1() && isValid;
        } else if (currentStep === 4) {
            isValid = validateStep4() && isValid;
        }
        if (!isValid) {
            showNotification('Please fill in all required fields correctly.', 'error');
        }
        return isValid;
    }

    function validateField(field) {
        const value = field.value.trim();
        const type = field.type;
        if (field.hasAttribute('required') && !value) {
            showFieldError(field, 'This field is required');
            return false;
        }
        if (type === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                showFieldError(field, 'Please enter a valid email address');
                return false;
            }
        }
        if (type === 'tel' && value) {
            const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
            if (!phoneRegex.test(value)) {
                showFieldError(field, 'Please enter a valid phone number');
                return false;
            }
        }
        if (type === 'date' && value) {
            const date = new Date(value);
            const today = new Date();
            const minAge = new Date(today.getFullYear() - 120, today.getMonth(), today.getDate());
            if (date > today) {
                showFieldError(field, 'Date cannot be in the future');
                return false;
            }
            if (date < minAge) {
                showFieldError(field, 'Please enter a valid date');
                return false;
            }
        }
        return true;
    }

    function validateStep1() {
        let isValid = true;
        const postcode = document.getElementById('postcode');
        if (postcode.value) {
            const postcodeRegex = /^[0-9]{4}$/;
            if (!postcodeRegex.test(postcode.value)) {
                showFieldError(postcode, 'Please enter a valid 4-digit postcode');
                isValid = false;
            }
        }
        const medicare = document.getElementById('medicare');
        if (medicare.value) {
            const medicareRegex = /^[0-9]{4}\s?[0-9]{5}\s?[0-9]$/;
            if (!medicareRegex.test(medicare.value)) {
                showFieldError(medicare, 'Please enter a valid Medicare number (1234 56789 0)');
                isValid = false;
            }
        }
        return isValid;
    }

    function validateStep4() {
        let isValid = true;
        const username = document.getElementById('username');
        const password = document.getElementById('password');
        const confirmPassword = document.getElementById('confirmPassword');
        const termsConsent = document.querySelector('input[name="termsConsent"]');
        const healthConsent = document.querySelector('input[name="healthConsent"]');
        if (username.value && username.value.length < 3) {
            showFieldError(username, 'Username must be at least 3 characters long');
            isValid = false;
        }
        if (password.value) {
            const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
            if (!passwordRegex.test(password.value)) {
                showFieldError(password, 'Password must be at least 8 characters with uppercase, lowercase, and number');
                isValid = false;
            }
        }
        if (confirmPassword.value !== password.value) {
            showFieldError(confirmPassword, 'Passwords do not match');
            isValid = false;
        }
        if (!termsConsent.checked) {
            showFieldError(termsConsent, 'You must agree to the Terms of Service and Privacy Policy');
            isValid = false;
        }
        if (!healthConsent.checked) {
            showFieldError(healthConsent, 'You must consent to health information processing');
            isValid = false;
        }
        return isValid;
    }

    function showFieldError(field, message) {
        const formGroup = field.closest('.form-group') || field.closest('.consent-group');
        const existingError = formGroup.querySelector('.error-message');
        if (existingError) existingError.remove();
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.innerHTML = `${message}`;
        if (field.type === 'checkbox') {
            formGroup.appendChild(errorDiv);
        } else {
            field.parentNode.appendChild(errorDiv);
        }
    }

    const inputs = document.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.value.trim()) {
                validateField(this);
            }
        });
        input.addEventListener('input', function() {
            const formGroup = this.closest('.form-group') || this.closest('.consent-group');
            formGroup.classList.remove('error');
            const errorMsg = formGroup.querySelector('.error-message');
            if (errorMsg) errorMsg.remove();
        });
    });

    document.getElementById('medicare').addEventListener('input', function(e) {
        let value = e.target.value.replace(/\s/g, '');
        let formattedValue = '';
        for (let i = 0; i < value.length; i++) {
            if (i === 4 || i === 9) {
                formattedValue += ' ';
            }
            formattedValue += value[i];
        }
        e.target.value = formattedValue;
    });

    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.startsWith('61')) {
                value = value.substring(2);
            }
            if (value.startsWith('0')) {
                value = value.substring(1);
            }
            if (value.length >= 9) {
                if (value.startsWith('4')) {
                    e.target.value = `(04) ${value.substring(1, 5)} ${value.substring(5, 9)}`;
                } else {
                    e.target.value = `(0${value.substring(0, 1)}) ${value.substring(1, 5)} ${value.substring(5, 9)}`;
                }
            }
        });
    });

    document.getElementById('postcode').addEventListener('blur', function() {
        const postcode = this.value;
        const cityField = document.getElementById('city');
        const postcodeMap = {
            '3810': 'Pakenham',
            '3000': 'Melbourne',
            '3141': 'South Yarra',
            '3182': 'St Kilda',
            '3006': 'Southbank'
        };
        if (postcodeMap[postcode] && !cityField.value) {
            cityField.value = postcodeMap[postcode];
            cityField.classList.add('success');
        }
    });

    document.getElementById('password').addEventListener('input', function() {
        const password = this.value;
        const strengthDiv = document.getElementById('passwordStrength') || createPasswordStrength(this);
        let strength = 0;
        let feedback = [];
        if (password.length >= 8) strength++;
        else feedback.push('At least 8 characters');
        if (/[a-z]/.test(password)) strength++;
        else feedback.push('Lowercase letter');
        if (/[A-Z]/.test(password)) strength++;
        else feedback.push('Uppercase letter');
        if (/\d/.test(password)) strength++;
        else feedback.push('Number');
        if (/[@$!%*?&]/.test(password)) strength++;
        else feedback.push('Special character');
        updatePasswordStrength(strengthDiv, strength, feedback);
    });

    function createPasswordStrength(passwordInput) {
        const strengthDiv = document.createElement('div');
        strengthDiv.id = 'passwordStrength';
        strengthDiv.className = 'password-strength';
        passwordInput.parentNode.appendChild(strengthDiv);
        return strengthDiv;
    }
    
    function updatePasswordStrength(strengthDiv, strength, feedback) {
        const strengthLevels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
        const strengthColors = ['#ef4444', '#f59e0b', '#eab308', '#10b981', '#059669'];
        strengthDiv.innerHTML = `
            <div class="strength-bar">
                <div class="strength-fill" style="width: ${(strength / 5) * 100}%; background: ${strengthColors[strength - 1] || '#ef4444'}"></div>
            </div>
            <div class="strength-text">${strengthLevels[strength - 1] || 'Very Weak'}</div>
            ${feedback.length ? `<div class="strength-feedback">Missing: ${feedback.join(', ')}</div>` : ''}
        `;
    }

    window.showNotification = function(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${type === 'success' ? '✓' : type === 'error' ? '⚠️' : 'ℹ️'}</span>
                <span class="notification-message">${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem;
            border-radius: 8px;
            color: white;
            background: ${type === 'success' ? '#10B981' : type === 'error' ? '#EF4444' : '#4F8EF7'};
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            min-width: 300px;
        `;
        document.body.appendChild(notification);
        setTimeout(() => { notification.style.transform = 'translateX(0)'; }, 100);
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        });
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.transform = 'translateX(100%)';
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    };
});