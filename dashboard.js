        // Mobile navigation toggle
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');

        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });

        // Appointment management functions
        function rescheduleAppointment(appointmentId) {
            alert(`Reschedule Appointment ${appointmentId}\n\nThis would open a calendar interface allowing you to:\n• View available time slots\n• Select new date and time\n• Confirm reschedule\n• Receive confirmation email\n\nWould you like to proceed with rescheduling?`);
        }

        function cancelAppointment(appointmentId) {
            if (confirm('Are you sure you want to cancel this appointment?\n\nThis action cannot be undone, but you can book a new appointment anytime.')) {
                alert(`Appointment ${appointmentId} has been successfully cancelled.\n\nYou will receive a confirmation email shortly.\n\nIf you need to book a new appointment, please visit our Appointments page.`);
                
                // Here you would typically make an API call to cancel the appointment
                // For demo purposes, we'll just remove the appointment from the UI
                const appointmentItems = document.querySelectorAll('.appointment-item');
                if (appointmentItems[parseInt(appointmentId) - 1]) {
                    appointmentItems[parseInt(appointmentId) - 1].style.opacity = '0.5';
                    appointmentItems[parseInt(appointmentId) - 1].innerHTML += '<div style="color: red; font-weight: bold; text-align: center; margin-top: 10px;">CANCELLED</div>';
                }
            }
        }

        // Quick action functions
        function viewMedicalRecords() {
            alert('Medical Records\n\nThis would display:\n• Complete medical history\n• Past diagnoses and treatments\n• Allergies and medications\n• Doctor notes and observations\n• Downloadable PDF reports\n\nAccess requires additional authentication for security.');
        }

        function viewTestResults() {
            alert('Test Results\n\nAvailable results:\n• Blood Work (Mar 20, 2025) - Normal\n• X-Ray Chest (Mar 15, 2025) - Clear\n• ECG (Mar 10, 2025) - Normal\n• Urine Analysis (Mar 8, 2025) - Normal\n\nDetailed reports available for download.');
        }

        function viewPrescriptions() {
            alert('Current Prescriptions\n\n• Lisinopril 10mg - Blood Pressure\n  Next refill: Apr 1, 2025\n\n• Metformin 500mg - Diabetes\n  Next refill: Apr 5, 2025\n\n• Vitamin D3 1000IU - Supplement\n  Next refill: Apr 10, 2025\n\nRequest refills or view history.');
        }

        function viewDetailedMetrics() {
            alert('Detailed Health Metrics\n\nThis would show:\n• Historical trends and charts\n• Comparative analysis\n• Target ranges and goals\n• Medication impact tracking\n• Doctor recommendations\n• Export data options');
        }

        // Simulate real-time updates
        function updateDashboard() {
            // This would typically fetch fresh data from the server
            console.log('Dashboard updated with latest data');
            
            // Update last activity time
            const activityTimes = document.querySelectorAll('.activity-time');
            if (activityTimes[0]) {
                const now = new Date();
                activityTimes[0].textContent = `Today ${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
            }
        }

        // Auto-refresh dashboard every 5 minutes
        setInterval(updateDashboard, 300000);

        // Notification interactions
        document.addEventListener('click', function(e) {
            if (e.target.closest('.notification-item')) {
                const notification = e.target.closest('.notification-item');
                const title = notification.querySelector('.notification-title').textContent;
                const text = notification.querySelector('.notification-text').textContent;
                
                if (confirm(`${title}\n\n${text}\n\nWould you like to take action on this notification?`)) {
                    // Mark as read and handle action
                    notification.style.opacity = '0.7';
                    notification.style.borderLeftColor = '#e2e8f0';
                    
                    if (title.includes('Appointment')) {
                        // Navigate to appointments
                        window.location.href = 'appointment.html';
                    } else if (title.includes('Lab Results')) {
                        viewTestResults();
                    } else if (title.includes('Prescription')) {
                        viewPrescriptions();
                    }
                }
            }
        });

        // Initialize dashboard
        document.addEventListener('DOMContentLoaded', function() {
            // Animate stat cards on load
            const statCards = document.querySelectorAll('.stat-card');
            statCards.forEach((card, index) => {
                setTimeout(() => {
                    card.style.animation = 'fadeIn 0.5s ease-in';
                }, index * 100);
            });

            // Show welcome message with user's name (would come from session/API)
            const welcomeMessage = document.querySelector('.welcome-message');
            const currentHour = new Date().getHours();
            let greeting = 'Good day';
            
            if (currentHour < 12) {
                greeting = 'Good morning';
            } else if (currentHour < 17) {
                greeting = 'Good afternoon';
            } else {
                greeting = 'Good evening';
            }
            
            welcomeMessage.textContent = `${greeting}, Welcome to Deshboard`;
        });

        // Add CSS animation for fade-in effect
        const style = document.createElement('style');
        style.textContent = `
            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
            }
        `;
        document.head.appendChild(style);