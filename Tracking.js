let currentMethod = null;

        // Check-in method selection
        function showCheckinMethod(method) {
            // Remove active class from all cards
            const checkinCards = document.querySelectorAll('.checkin-card');
            checkinCards.forEach(card => {
                card.classList.remove('active');
            });

            // Add active class to selected card
            event.target.closest('.checkin-card').classList.add('active');

            // Show the check-in form
            const checkinForm = document.getElementById('checkinForm');
            checkinForm.classList.add('show');

            // Hide all methods
            const methods = document.querySelectorAll('.checkin-method');
            methods.forEach(m => {
                m.classList.remove('active');
            });

            // Show selected method
            const selectedMethod = document.getElementById(method + 'Checkin');
            if (selectedMethod) {
                selectedMethod.classList.add('active');
                currentMethod = method;
            }

            // Auto-start RFID scanning animation
            if (method === 'rfid') {
                setTimeout(() => {
                    startRFIDScanning();
                }, 500);
            }
        }

        // QR Code scanning functionality
        function startQRScan() {
            const qrScanning = document.getElementById('qrScanning');
            const scanButton = event.target;
            
            scanButton.textContent = 'Scanning...';
            scanButton.disabled = true;
            qrScanning.style.display = 'block';

            // Simulate scanning process
            setTimeout(() => {
                simulateQRSuccess();
                scanButton.textContent = 'Start Scanning';
                scanButton.disabled = false;
            }, 3000);
        }

        function simulateQRSuccess() {
            const qrScanning = document.getElementById('qrScanning');
            qrScanning.style.display = 'none';
            
            // Show success and redirect
            showSuccessMessage();
        }

        // RFID scanning functionality
        function startRFIDScanning() {
            const rfidStatus = document.getElementById('rfidStatus');
            rfidStatus.textContent = 'Ready to scan - Hold card close to reader';
        }

        function simulateRFIDScan() {
            const rfidStatus = document.getElementById('rfidStatus');
            
            rfidStatus.textContent = 'Card detected - Processing...';
            rfidStatus.style.color = '#ffa500';
            
            setTimeout(() => {
                rfidStatus.textContent = 'Processing successful!';
                rfidStatus.classList.add('success');
                
                setTimeout(() => {
                    showSuccessMessage();
                    // Reset RFID status
                    rfidStatus.textContent = 'Ready to scan';
                    rfidStatus.style.color = '';
                    rfidStatus.classList.remove('success');
                }, 1000);
            }, 2000);
        }

        // Manual form submission - FIXED VERSION
        document.addEventListener('DOMContentLoaded', function() {
            console.log('DOM loaded, setting up form listener');
            const manualForm = document.getElementById('manualForm');
            console.log('Manual form found:', manualForm);
            
            if (manualForm) {
                manualForm.addEventListener('submit', function(e) {
                    console.log('Form submitted!');
                    e.preventDefault();
                    
                    // Basic validation
                    const patientId = document.getElementById('patientId').value.trim();
                    const lastName = document.getElementById('lastName').value.trim();
                    
                    console.log('Patient ID:', patientId);
                    console.log('Last Name:', lastName);
                    
                    if (!patientId || !lastName) {
                        alert('Please fill in all required fields (Patient ID and Last Name)');
                        return;
                    }
                    
                    const submitBtn = this.querySelector('button[type="submit"]');
                    const originalText = submitBtn.textContent;
                    
                    submitBtn.textContent = 'Checking In...';
                    submitBtn.disabled = true;
                    
                    console.log('About to show success message in 2 seconds...');
                    
                    // Simulate API call
                    setTimeout(() => {
                        console.log('Calling showSuccessMessage()');
                        showSuccessMessage();
                        
                        // Reset button
                        submitBtn.textContent = originalText;
                        submitBtn.disabled = false;
                        
                        // Reset form
                        this.reset();
                    }, 2000);
                });
            } else {
                console.error('Manual form not found!');
            }
        });

        // Alternative direct function for manual check-in (backup method)
        function processManualCheckin() {
            console.log('Direct manual checkin called');
            
            const patientId = document.getElementById('patientId').value.trim();
            const lastName = document.getElementById('lastName').value.trim();
            
            if (!patientId || !lastName) {
                alert('Please fill in all required fields (Patient ID and Last Name)');
                return false;
            }
            
            const submitBtn = document.querySelector('#manualForm button[type="submit"]');
            const originalText = submitBtn.textContent;
            
            submitBtn.textContent = 'Checking In...';
            submitBtn.disabled = true;
            
            setTimeout(() => {
                showSuccessMessage();
                
                // Reset button
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
                
                // Reset form
                document.getElementById('manualForm').reset();
            }, 2000);
            
            return false;
        }

        let redirectTimer = null;

        // Show success message
        function showSuccessMessage() {
            const successMessage = document.getElementById('successMessage');
            const checkinForm = document.getElementById('checkinForm');
            const checkinOptions = document.getElementById('checkinOptions');
            
            // Hide check-in form and options, show success
            if (checkinForm) {
                checkinForm.classList.remove('show');
            }
            if (checkinOptions) {
                checkinOptions.style.display = 'none';
            }
            
            if (successMessage) {
                successMessage.classList.add('show');
                // Scroll to success message
                successMessage.scrollIntoView({ behavior: 'smooth' });
            }
            
            // Remove active state from cards
            const checkinCards = document.querySelectorAll('.checkin-card');
            checkinCards.forEach(card => {
                card.classList.remove('active');
            });
            
            console.log('Success message should now be visible');
            
            // Start countdown and redirect
            startCountdownRedirect();
        }

        // Start countdown and redirect to dashboard.php
        function startCountdownRedirect() {
            let countdown = 3;
            const countdownElement = document.getElementById('countdown');
            
            // Update countdown every second
            const countdownInterval = setInterval(() => {
                countdown--;
                if (countdownElement) {
                    countdownElement.textContent = countdown;
                }
                
                if (countdown <= 0) {
                    clearInterval(countdownInterval);
                    console.log('Redirecting to dashboard.php...');
                    window.location.href = 'dashboard.php';
                }
            }, 1000);
            
            // Store the interval so it can be cancelled
            redirectTimer = countdownInterval;
        }

        // Cancel redirect function
        function cancelRedirect() {
            if (redirectTimer) {
                clearInterval(redirectTimer);
                redirectTimer = null;
            }
            
            // Change the message to show redirect was cancelled
            const successMessage = document.getElementById('successMessage');
            if (successMessage) {
                successMessage.innerHTML = `
                    <i class="fas fa-check-circle"></i>
                    <h3>Check-In Successful!</h3>
                    <p>You have been successfully checked in. Please take a seat in the waiting area. We'll call you when it's time for your appointment.</p>
                    <p><strong>Redirect cancelled. You can stay on this page.</strong></p>
                    <button class="reset-btn" onclick="resetPage()">Check-In Another Patient</button>
                    <button class="btn btn-primary" onclick="window.location.href='dashboard.php'" style="margin-left: 10px;">Go to Dashboard</button>
                `;
            }
        }

        // Reset page function
        function resetPage() {
            const successMessage = document.getElementById('successMessage');
            const checkinOptions = document.getElementById('checkinOptions');
            const checkinForm = document.getElementById('checkinForm');
            
            // Hide success message
            if (successMessage) {
                successMessage.classList.remove('show');
            }
            
            // Show check-in options again
            if (checkinOptions) {
                checkinOptions.style.display = 'grid';
            }
            
            // Hide check-in form
            if (checkinForm) {
                checkinForm.classList.remove('show');
            }
            
            // Reset all methods
            const methods = document.querySelectorAll('.checkin-method');
            methods.forEach(m => {
                m.classList.remove('active');
            });
            
            // Remove active state from cards
            const checkinCards = document.querySelectorAll('.checkin-card');
            checkinCards.forEach(card => {
                card.classList.remove('active');
            });
            
            // Reset forms
            const manualForm = document.getElementById('manualForm');
            if (manualForm) {
                manualForm.reset();
            }
            
            currentMethod = null;
        }