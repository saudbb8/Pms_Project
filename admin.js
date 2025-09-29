// Admin Dashboard JavaScript Functions

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('Admin dashboard loading...');
    
    // Initialize search functionality
    initializeSearch();
    
    // Set default active tab
    showAdminSection('overview');
    
    console.log('Admin dashboard loaded successfully');
});

// Show/hide admin content sections
function showAdminSection(sectionId) {
    console.log('Switching to section:', sectionId);
    
    const contents = document.querySelectorAll('.admin-content');
    const tabs = document.querySelectorAll('.admin-tab');

    // Hide all content sections
    contents.forEach(content => {
        content.classList.remove('active');
    });
    
    // Remove active class from all tabs
    tabs.forEach(tab => {
        tab.classList.remove('active');
    });

    // Show selected content section
    const selectedContent = document.getElementById(sectionId);
    if (selectedContent) {
        selectedContent.classList.add('active');
        console.log('Section', sectionId, 'is now active');
    } else {
        console.error('Section not found:', sectionId);
    }
    
    // Activate corresponding tab
    tabs.forEach(tab => {
        const onclick = tab.getAttribute('onclick');
        if (onclick && onclick.includes(sectionId)) {
            tab.classList.add('active');
        }
    });
}

// Search functionality
function filterTable(searchInputId, tableId) {
    const input = document.getElementById(searchInputId);
    const table = document.getElementById(tableId);
    
    if (!input || !table) {
        console.warn('Search input or table not found:', searchInputId, tableId);
        return;
    }
    
    const filter = input.value.toLowerCase();
    const tbody = table.querySelector('tbody');
    if (!tbody) {
        console.warn('Table tbody not found');
        return;
    }
    
    const rows = tbody.getElementsByTagName('tr');
    
    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const textContent = row.textContent || row.innerText;
        
        if (textContent.toLowerCase().indexOf(filter) > -1) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    }
}

// Initialize search functionality
function initializeSearch() {
    const searchInputs = [
        { inputId: 'patientSearch', tableId: 'patientsTable' },
        { inputId: 'appointmentSearch', tableId: 'appointmentsTable' },
        { inputId: 'doctorSearch', tableId: 'doctorsTable' },
        { inputId: 'reportSearch', tableId: 'reportsTable' }
    ];
    
    searchInputs.forEach(search => {
        const input = document.getElementById(search.inputId);
        if (input) {
            input.addEventListener('keyup', function() {
                filterTable(search.inputId, search.tableId);
            });
            console.log('Search initialized for:', search.inputId);
        }
    });
}

// Patient Management Functions
function addNewPatient() {
    if (confirm('Redirect to patient registration form?')) {
        window.location.href = 'patient-enrolment.html';
    }
}

function viewPatient(patientId) {
    alert(`Viewing patient details for ID: ${patientId}`);
    // TODO: Implement patient details modal or page
    // Example: window.location.href = `patient-details.php?id=${patientId}`;
}

function editPatient(patientId) {
    alert(`Editing patient with ID: ${patientId}`);
    // TODO: Implement patient edit form
    // Example: window.location.href = `edit-patient.php?id=${patientId}`;
}

// Appointment Management Functions
function addNewAppointment() {
    if (confirm('Redirect to appointment booking form?')) {
        window.location.href = 'appointments.html';
    }
}

function viewAppointment(appointmentId) {
    alert(`Viewing appointment details for ID: ${appointmentId}`);
    // TODO: Implement appointment details view
}

function rescheduleAppointment(appointmentId) {
    if (confirm(`Are you sure you want to reschedule appointment ${appointmentId}?`)) {
        // TODO: Implement AJAX call to reschedule
        alert(`Appointment ${appointmentId} rescheduled successfully!`);
        location.reload();
    }
}

function cancelAppointment(appointmentId) {
    if (confirm(`Are you sure you want to cancel appointment ${appointmentId}?`)) {
        // TODO: Implement AJAX call to cancel
        alert(`Appointment ${appointmentId} cancelled successfully!`);
        location.reload();
    }
}

// Doctor Management Functions
function addNewDoctor() {
    alert('Add new doctor functionality will be implemented here.');
    // TODO: Create doctor registration form
}

function viewDoctor(doctorId) {
    alert(`Viewing doctor details for ID: ${doctorId}`);
    // TODO: Implement doctor details view
}

function editDoctor(doctorId) {
    alert(`Editing doctor with ID: ${doctorId}`);
    // TODO: Implement doctor edit form
}

// Report Management Functions
function generateReport() {
    const reportType = prompt('Enter report type (monthly/weekly/yearly):');
    if (reportType) {
        alert(`Generating ${reportType} report...`);
        // TODO: Implement report generation
    }
}

function viewReport(reportId) {
    alert(`Viewing report with ID: ${reportId}`);
    // TODO: Implement report viewing
    // Example: window.open(`view-report.php?id=${reportId}`, '_blank');
}

function downloadReport(reportId) {
    alert(`Downloading report with ID: ${reportId}`);
    // TODO: Implement report download
    // Example: window.location.href = `download-report.php?id=${reportId}`;
}

// AJAX Functions for dynamic updates
function updatePatientStatus(patientId, newStatus) {
    fetch('ajax/update-patient-status.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            patient_id: patientId,
            status: newStatus
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            location.reload();
        } else {
            alert('Error updating patient status: ' + (data.message || 'Unknown error'));
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Network error occurred');
    });
}

function refreshStats() {
    fetch('ajax/get-stats.php')
    .then(response => response.json())
    .then(data => {
        // Update stats cards with new data
        const elements = {
            patients: document.querySelector('.admin-stat-card.patients .stat-number'),
            appointments: document.querySelector('.admin-stat-card.appointments .stat-number'),
            doctors: document.querySelector('.admin-stat-card.doctors .stat-number'),
            revenue: document.querySelector('.admin-stat-card.revenue .stat-number')
        };
        
        if (elements.patients) elements.patients.textContent = data.total_patients;
        if (elements.appointments) elements.appointments.textContent = data.today_appointments;
        if (elements.doctors) elements.doctors.textContent = data.total_doctors;
        if (elements.revenue) elements.revenue.textContent = '$' + data.monthly_revenue;
        
        console.log('Stats refreshed successfully');
    })
    .catch(error => {
        console.error('Error refreshing stats:', error);
    });
}

// Utility Functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-AU');
}

function formatTime(timeString) {
    return new Date('1970-01-01T' + timeString + 'Z').toLocaleTimeString('en-AU', {
        timeZone: 'UTC',
        hour12: true,
        hour: 'numeric',
        minute: '2-digit'
    });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-AU', {
        style: 'currency',
        currency: 'AUD'
    }).format(amount);
}

// Auto-refresh stats every 5 minutes
setInterval(refreshStats, 300000);

// Navigation Menu Toggle for Mobile
function toggleNavMenu() {
    const navMenu = document.getElementById('navMenu');
    const navToggle = document.getElementById('navToggle');
    
    if (navMenu && navToggle) {
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
    }
}

// Add click event for mobile menu toggle
document.addEventListener('DOMContentLoaded', function() {
    const navToggle = document.getElementById('navToggle');
    if (navToggle) {
        navToggle.addEventListener('click', toggleNavMenu);
    }
});

// Export functions for global access
window.showAdminSection = showAdminSection;
window.filterTable = filterTable;
window.addNewPatient = addNewPatient;
window.viewPatient = viewPatient;
window.editPatient = editPatient;
window.addNewAppointment = addNewAppointment;
window.rescheduleAppointment = rescheduleAppointment;
window.cancelAppointment = cancelAppointment;
window.addNewDoctor = addNewDoctor;
window.viewDoctor = viewDoctor;
window.editDoctor = editDoctor;
window.generateReport = generateReport;
window.viewReport = viewReport;
window.downloadReport = downloadReport;
window.refreshStats = refreshStats;