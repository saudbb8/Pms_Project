        // Mobile navigation toggle
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');

        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });

        // Chat functionality
        const chatInput = document.getElementById('chatInput');
        const chatMessages = document.getElementById('chatMessages');
        const typingIndicator = document.getElementById('typingIndicator');

        chatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });

        function sendMessage() {
            const message = chatInput.value.trim();
            if (message) {
                addUserMessage(message);
                chatInput.value = '';
                
                // Show typing indicator
                showTypingIndicator();
                
                // Simulate AI response
                setTimeout(() => {
                    hideTypingIndicator();
                    const aiResponse = generateAIResponse(message);
                    addBotMessage(aiResponse);
                }, 1500);
            }
        }

        function addUserMessage(message) {
            const messageDiv = document.createElement('div');
            messageDiv.className = 'message user-message';
            messageDiv.innerHTML = `
                <div class="message-content">
                    <p>${message}</p>
                    <div class="message-time">${getCurrentTime()}</div>
                </div>
            `;
            chatMessages.insertBefore(messageDiv, typingIndicator);
            scrollToBottom();
        }

        function addBotMessage(message) {
            const messageDiv = document.createElement('div');
            messageDiv.className = 'message bot-message';
            messageDiv.innerHTML = `
                <i class="fas fa-robot"></i>
                <div class="message-content">
                    <p>${message}</p>
                    <div class="message-time">${getCurrentTime()}</div>
                </div>
            `;
            chatMessages.insertBefore(messageDiv, typingIndicator);
            scrollToBottom();
        }

        function showTypingIndicator() {
            typingIndicator.classList.add('show');
            scrollToBottom();
        }

        function hideTypingIndicator() {
            typingIndicator.classList.remove('show');
        }

        function scrollToBottom() {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }

        function getCurrentTime() {
            return new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        }

        function generateAIResponse(message) {
            const responses = {
                'hello': 'Hello! How can I assist you with your healthcare needs today?',
                'hi': 'Hi there! I\'m here to help with any questions about our hospital services.',
                'appointment': 'I can help you with appointments! You can book online through our Appointments page, or I can guide you through the process. What type of appointment do you need?',
                'book appointment': 'To book an appointment, please visit our Appointments page where you can select from available doctors and time slots. Would you like me to guide you there?',
                'billing': 'For billing inquiries, I can connect you with our billing department. They handle insurance claims, payment plans, and billing questions. Would you like their direct contact?',
                'insurance': 'We accept most major insurance providers including Medicare, Bupa, Medibank, HCF, and NIB. Please bring your insurance card to your appointment for verification.',
                'emergency': 'For life-threatening emergencies, please call 000 immediately. For hospital emergencies, call (03) 1234-9999. Our emergency department is open 24/7.',
                'hours': 'Our hospital operates 24/7 for emergency services. Regular appointments are available Monday-Friday 8AM-6PM, Saturday 9AM-1PM. Emergency department is always open.',
                'pain': 'I understand you\'re experiencing pain. For immediate severe pain, please contact our emergency services. For ongoing pain management, I recommend scheduling an appointment with one of our specialists.',
                'prescription': 'For prescription refills, you can contact your doctor\'s office directly or visit our pharmacy. Make sure to have your prescription number ready.',
                'medical records': 'You can access your medical records through your patient dashboard. For physical copies or detailed records, please submit a request through our records department.',
                'mental health': 'We offer comprehensive mental health services. I can help you schedule an appointment with one of our mental health specialists. Would you like to book a session?',
                'career counseling': 'Our career counseling services help with professional development and guidance. Would you like to schedule a session with one of our career counselors?',
                'help': 'I\'m here to help! I can assist with appointments, billing questions, medical records, prescription refills, and general hospital information. What do you need help with?',
                'default': 'Thank you for your question. For specific medical concerns, please consult with one of our healthcare professionals. I can help you book an appointment or connect you with the appropriate department. Is there anything else I can help you with?'
            };

            const lowerMessage = message.toLowerCase();
            
            for (const key in responses) {
                if (lowerMessage.includes(key)) {
                    return responses[key];
                }
            }
            
            return responses.default;
        }

        function sendQuickMessage(message) {
            addUserMessage(message);
            
            // Show typing indicator
            showTypingIndicator();
            
            setTimeout(() => {
                hideTypingIndicator();
                const aiResponse = generateAIResponse(message);
                addBotMessage(aiResponse);
            }, 1000);
        }

        // Support functions
        function createTicket() {
            alert('Support Ticket System\n\nThis would open a form where you can:\n• Describe your issue in detail\n• Attach relevant files\n• Set priority level\n• Track ticket status\n\nYou would receive a ticket ID for tracking purposes.');
        }

        function bookCounseling() {
            alert('Mental Health Counseling\n\nThis would connect you to:\n• Licensed mental health professionals\n• Various therapy options\n• Flexible scheduling\n• Confidential sessions\n\nWould you like to be redirected to the booking system?');
        }

        function bookCareerCounseling() {
            alert('Career Counseling Services\n\nOur services include:\n• Career assessment and planning\n• Resume and interview preparation\n• Job search strategies\n• Professional development\n\nWould you like to schedule a consultation?');
        }

        function callSupport() {
            alert('Phone Support\n\nCall us at: (03) 1234-5678\n\nSupport Hours:\n• Monday-Friday: 8AM-8PM\n• Saturday: 9AM-5PM\n• Sunday: 10AM-4PM\n\nFor emergencies, call (03) 1234-9999 (24/7)');
        }

        // FAQ functionality
        function toggleFAQ(element) {
            const answer = element.nextElementSibling;
            const icon = element.querySelector('i');
            
            // Close all other FAQs
            const allAnswers = document.querySelectorAll('.faq-answer');
            const allIcons = document.querySelectorAll('.faq-question i');
            
            allAnswers.forEach(ans => {
                if (ans !== answer) {
                    ans.classList.remove('show');
                }
            });
            
            allIcons.forEach(ic => {
                if (ic !== icon) {
                    ic.style.transform = 'rotate(0deg)';
                }
            });
            
            // Toggle current FAQ
            answer.classList.toggle('show');
            
            if (answer.classList.contains('show')) {
                icon.style.transform = 'rotate(180deg)';
            } else {
                icon.style.transform = 'rotate(0deg)';
            }
        }

        // Auto-scroll chat to bottom on load
        window.addEventListener('load', function() {
            scrollToBottom();
        });