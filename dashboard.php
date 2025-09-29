<?php
// dashboard.php
session_start();

// Check if user is logged in (uncomment in production)
// if (!isset($_SESSION['user_logged_in']) || $_SESSION['user_logged_in'] !== true) {
//     header('Location: login.php');
//     exit;
// }

// Get user data from session
$userName = isset($_SESSION['user_name']) ? $_SESSION['user_name'] : 'Administrator';
$userEmail = isset($_SESSION['user_email']) ? $_SESSION['user_email'] : '';
$patientId = isset($_SESSION['patient_id']) ? $_SESSION['patient_id'] : 'PAK-2024-001';

// Handle logout
if (isset($_GET['logout'])) {
    session_destroy();
    header('Location: index.html');
    exit;
}

// Database connection
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "pms_system";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Helper function to calculate time elapsed
function time_elapsed_string($datetime, $full = false) {
    $now = new DateTime;
    $ago = new DateTime($datetime);
    $diff = $now->diff($ago);

    $diff->w = floor($diff->d / 7);
    $diff->d -= $diff->w * 7;

    $string = array(
        'y' => 'year',
        'm' => 'month',
        'w' => 'week',
        'd' => 'day',
        'h' => 'hour',
        'i' => 'minute',
        's' => 'second',
    );
    foreach ($string as $k => &$v) {
        if ($diff->$k) {
            $v = $diff->$k . ' ' . $v . ($diff->$k > 1 ? 's' : '');
        } else {
            unset($string[$k]);
        }
    }

    if (!$full) $string = array_slice($string, 0, 1);
    return $string ? implode(', ', $string) . ' ago' : 'just now';
}

// Get dynamic stats
$total_patients = 0;
$today_appointments = 0;
$total_doctors = 0;
$monthly_revenue = 0;

$result = $conn->query("SELECT COUNT(*) as count FROM patients WHERE status = 'active'");
if ($result) {
    $total_patients = $result->fetch_assoc()['count'];
}

$result = $conn->query("SELECT COUNT(*) as count FROM appointments WHERE appointment_date = CURDATE()");
if ($result) {
    $today_appointments = $result->fetch_assoc()['count'];
}

$result = $conn->query("SELECT COUNT(*) as count FROM doctors WHERE status = 'active'");
if ($result) {
    $total_doctors = $result->fetch_assoc()['count'];
}

$result = $conn->query("SELECT SUM(d.consultation_fee) as total FROM appointments a JOIN doctors d ON a.doctor_id = d.id WHERE MONTH(a.appointment_date) = MONTH(CURDATE()) AND a.status = 'completed'");
if ($result) {
    $row = $result->fetch_assoc();
    $monthly_revenue = $row['total'] ?? 0;
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Admin Dashboard - Pakenham Hospital PMS</title>
  <link rel="stylesheet" href="css/style.css">
  <link rel="stylesheet" href="css/admin.css">
  <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
</head>
<body>
  <!-- Header / Navigation -->
  <header class="header">
    <nav class="navbar">
      <div class="nav-container">
        <a href="index.html" class="nav-logo">
          <i class="fas fa-hospital"></i>
          <span>Pakenham Hospital</span>
        </a>
        <div class="nav-menu" id="navMenu">
          <a href="index.html" class="nav-link">Home</a>
          <a href="patient-enrolment.html" class="nav-link">Register</a>
          <a href="appointments.html" class="nav-link">Appointments</a>
          <a href="Tracking.html" class="nav-link">Tracking</a>
          <a href="support.html" class="nav-link">Support</a>
          <a href="dashboard.php" class="nav-link active">Dashboard</a>
          <button class="login-btn" onclick="window.location.href='login.html'">Login</button>
        </div>
        <div class="nav-toggle" id="navToggle">
          <span class="bar"></span>
          <span class="bar"></span>
          <span class="bar"></span>
        </div>
      </div>
    </nav>
  </header>

  <!-- Main Content -->
  <main>
    <section class="admin-section">
      <div class="container">
        <!-- Admin Header -->
        <div class="admin-header">
          <h2><i class="fas fa-user-shield"></i> Admin Dashboard</h2>
          <p class="admin-welcome">Welcome, <?php echo htmlspecialchars($userName); ?>. Manage your hospital operations here.</p>
        </div>

        <!-- Admin Stats (Dynamic) -->
        <div class="admin-stats">
          <div class="admin-stat-card patients">
            <i class="fas fa-users"></i>
            <div class="stat-number"><?php echo number_format($total_patients); ?></div>
            <div class="stat-label">Total Patients</div>
            <div class="stat-change positive">Active patients</div>
          </div>
          <div class="admin-stat-card appointments">
            <i class="fas fa-calendar-check"></i>
            <div class="stat-number"><?php echo $today_appointments; ?></div>
            <div class="stat-label">Today's Appointments</div>
            <div class="stat-change positive">Scheduled today</div>
          </div>
          <div class="admin-stat-card doctors">
            <i class="fas fa-user-md"></i>
            <div class="stat-number"><?php echo $total_doctors; ?></div>
            <div class="stat-label">Active Doctors</div>
            <div class="stat-change positive">Available</div>
          </div>
          <div class="admin-stat-card revenue">
            <i class="fas fa-dollar-sign"></i>
            <div class="stat-number">$<?php echo number_format($monthly_revenue, 0); ?></div>
            <div class="stat-label">Monthly Revenue</div>
            <div class="stat-change positive">This month</div>
          </div>
        </div>

        <!-- Admin Tabs -->
        <div class="admin-nav-tabs">
          <button class="admin-tab active" onclick="showAdminSection('overview')"><i class="fas fa-chart-dashboard"></i> Overview</button>
          <button class="admin-tab" onclick="showAdminSection('patients')"><i class="fas fa-users"></i> Patients</button>
          <button class="admin-tab" onclick="showAdminSection('appointments')"><i class="fas fa-calendar-alt"></i> Appointments</button>
          <button class="admin-tab" onclick="showAdminSection('doctors')"><i class="fas fa-user-md"></i> Doctors</button>
          <button class="admin-tab" onclick="showAdminSection('reports')"><i class="fas fa-chart-line"></i> Reports</button>
        </div>

        <!-- Overview Section (Dynamic) -->
        <div id="overview" class="admin-content active">
          <div class="admin-grid">
            <div class="admin-card">
              <h3><i class="fas fa-clock"></i> Recent Activity</h3>
              <div class="activity-list">
                <?php
                $activities = $conn->query("SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 10");
                if ($activities && $activities->num_rows > 0) {
                    while ($activity = $activities->fetch_assoc()) {
                        $icon = '';
                        $color = '';
                        switch ($activity['activity_type']) {
                            case 'patient_registered':
                                $icon = 'fas fa-user-plus';
                                $color = '#48bb78';
                                break;
                            case 'appointment_scheduled':
                                $icon = 'fas fa-calendar-check';
                                $color = '#4299e1';
                                break;
                            case 'appointment_completed':
                                $icon = 'fas fa-check-circle';
                                $color = '#38a169';
                                break;
                            default:
                                $icon = 'fas fa-info-circle';
                                $color = '#718096';
                        }
                        $time_ago = time_elapsed_string($activity['created_at']);
                        echo "<div class='activity-item'>
                                <i class='$icon' style='color:$color;margin-right:0.5rem;'></i>
                                " . htmlspecialchars($activity['description']) . "
                                <small style='color: var(--text-light); margin-left:auto;'>$time_ago</small>
                              </div>";
                    }
                } else {
                    echo "<div class='activity-item'><i class='fas fa-info-circle' style='color:#718096;margin-right:0.5rem;'></i>No recent activities found <small style='color: var(--text-light); margin-left:auto;'>-</small></div>";
                }
                ?>
              </div>
            </div>
          </div>
        </div>

        <!-- Patients Section (Dynamic) -->
        <div id="patients" class="admin-content">
          <div class="admin-card">
            <div class="admin-controls">
              <div class="search-box"><i class="fas fa-search"></i><input type="text" placeholder="Search patients..." id="patientSearch"></div>
              <button class="btn btn-primary" onclick="addNewPatient()"><i class="fas fa-plus"></i> Add Patient</button>
            </div>
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Patient ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Last Visit</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <?php
                $patients_query = "SELECT p.*, MAX(a.appointment_date) as last_visit 
                                  FROM patients p 
                                  LEFT JOIN appointments a ON p.id = a.patient_id 
                                  GROUP BY p.id 
                                  ORDER BY p.created_at DESC";
                $patients_result = $conn->query($patients_query);

                if ($patients_result && $patients_result->num_rows > 0) {
                    while ($patient = $patients_result->fetch_assoc()) {
                        $status_class = $patient['status'] == 'active' ? 'status-active' : 
                                       ($patient['status'] == 'pending' ? 'status-pending' : 'status-inactive');
                        
                        echo "<tr>";
                        echo "<td>" . htmlspecialchars($patient['patient_id'] ?? '#P' . str_pad($patient['id'], 3, '0', STR_PAD_LEFT)) . "</td>";
                        echo "<td>" . htmlspecialchars($patient['first_name'] . ' ' . $patient['last_name']) . "</td>";
                        echo "<td>" . htmlspecialchars($patient['email']) . "</td>";
                        echo "<td>" . htmlspecialchars($patient['phone']) . "</td>";
                        echo "<td>" . htmlspecialchars($patient['last_visit'] ?? 'No visits') . "</td>";
                        echo "<td><span class='status-badge $status_class'>" . ucfirst($patient['status']) . "</span></td>";
                        echo "<td>
                                <div class='action-buttons'>
                                  <button class='btn btn-success btn-small' onclick='viewPatient(" . $patient['id'] . ")'>View</button>
                                  <button class='btn btn-warning btn-small' onclick='editPatient(" . $patient['id'] . ")'>Edit</button>
                                </div>
                              </td>";
                        echo "</tr>";
                    }
                } else {
                    echo "<tr><td colspan='7'>No patients found</td></tr>";
                }
                ?>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Appointments Section (Dynamic from DB) -->
        <div id="appointments" class="admin-content">
          <div class="admin-card">
            <div class="admin-controls">
              <div class="search-box"><i class="fas fa-search"></i><input type="text" placeholder="Search appointments..." id="appointmentSearch"></div>
              <button class="btn btn-success" onclick="addNewAppointment()"><i class="fas fa-plus"></i> Add Appointment</button>
            </div>
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Appointment ID</th><th>Patient</th><th>Doctor</th><th>Date & Time</th><th>Reason</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <?php
                $sql = "SELECT * FROM appointments ORDER BY appointment_date DESC, appointment_time DESC";
                $result = $conn->query($sql);

                if ($result && $result->num_rows > 0) {
                    while ($row = $result->fetch_assoc()) {
                        echo "<tr>";
                        echo "<td>#A" . $row['id'] . "</td>";
                        echo "<td>" . htmlspecialchars($row['patient_name']) . "</td>";
                        echo "<td>" . htmlspecialchars($row['doctor_name']) . "</td>";
                        echo "<td>" . htmlspecialchars($row['appointment_date']) . " " . htmlspecialchars($row['appointment_time']) . "</td>";
                        echo "<td>" . htmlspecialchars($row['reason']) . "</td>";
                        echo "<td><span class='status-badge status-active'>Confirmed</span></td>";
                        echo "<td>
                                <div class='action-buttons'>
                                  <button class='btn btn-success btn-small'>Reschedule</button>
                                  <button class='btn btn-danger btn-small'>Cancel</button>
                                </div>
                              </td>";
                        echo "</tr>";
                    }
                } else {
                    echo "<tr><td colspan='7'>No appointments found</td></tr>";
                }
                ?>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Doctors Section (Dynamic) -->
        <div id="doctors" class="admin-content">
          <div class="admin-card">
            <div class="admin-controls">
              <div class="search-box"><i class="fas fa-search"></i><input type="text" placeholder="Search doctors..." id="doctorSearch"></div>
              <button class="btn btn-primary" onclick="addNewDoctor()"><i class="fas fa-plus"></i> Add Doctor</button>
            </div>
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Doctor ID</th><th>Name</th><th>Specialization</th><th>Department</th><th>Email</th><th>Phone</th><th>Fee</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <?php
                $doctors_result = $conn->query("SELECT * FROM doctors ORDER BY created_at DESC");

                if ($doctors_result && $doctors_result->num_rows > 0) {
                    while ($doctor = $doctors_result->fetch_assoc()) {
                        $status_class = $doctor['status'] == 'active' ? 'status-active' : 
                                       ($doctor['status'] == 'on_leave' ? 'status-pending' : 'status-inactive');
                        
                        echo "<tr>";
                        echo "<td>" . htmlspecialchars($doctor['doctor_id']) . "</td>";
                        echo "<td>Dr. " . htmlspecialchars($doctor['first_name'] . ' ' . $doctor['last_name']) . "</td>";
                        echo "<td>" . htmlspecialchars($doctor['specialization']) . "</td>";
                        echo "<td>" . htmlspecialchars($doctor['department']) . "</td>";
                        echo "<td>" . htmlspecialchars($doctor['email']) . "</td>";
                        echo "<td>" . htmlspecialchars($doctor['phone'] ?? 'N/A') . "</td>";
                        echo "<td>$" . number_format($doctor['consultation_fee'], 2) . "</td>";
                        echo "<td><span class='status-badge $status_class'>" . ucfirst(str_replace('_', ' ', $doctor['status'])) . "</span></td>";
                        echo "<td>
                                <div class='action-buttons'>
                                  <button class='btn btn-success btn-small' onclick='viewDoctor(" . $doctor['id'] . ")'>View</button>
                                  <button class='btn btn-warning btn-small' onclick='editDoctor(" . $doctor['id'] . ")'>Edit</button>
                                </div>
                              </td>";
                        echo "</tr>";
                    }
                } else {
                    echo "<tr><td colspan='9'>No doctors found</td></tr>";
                }
                ?>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Reports Section (Dynamic) -->
        <div id="reports" class="admin-content">
          <div class="admin-card">
            <h3><i class="fas fa-chart-line"></i> System Reports</h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem;">
              <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                <div style="font-size: 1.5rem; font-weight: bold; color: #4299e1;"><?php echo $total_patients; ?></div>
                <div style="color: #718096;">Total Patients</div>
              </div>
              <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                <div style="font-size: 1.5rem; font-weight: bold; color: #48bb78;">
                  <?php 
                  $total_appointments_result = $conn->query("SELECT COUNT(*) as count FROM appointments");
                  echo $total_appointments_result ? $total_appointments_result->fetch_assoc()['count'] : 0;
                  ?>
                </div>
                <div style="color: #718096;">Total Appointments</div>
              </div>
              <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                <div style="font-size: 1.5rem; font-weight: bold; color: #ed64a6;"><?php echo $total_doctors; ?></div>
                <div style="color: #718096;">Active Doctors</div>
              </div>
              <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                <div style="font-size: 1.5rem; font-weight: bold; color: #f56565;">$<?php echo number_format($monthly_revenue); ?></div>
                <div style="color: #718096;">Monthly Revenue</div>
              </div>
            </div>
            <p style="color: #718096; font-style: italic;">Detailed reports functionality will be implemented here.</p>
          </div>
        </div>

      </div>
    </section>
  </main>

  <!-- Updated Footer -->
  <footer class="footer">
    <div class="footer-container">
      <div class="footer-section">
        <h4>Pakenham Hospital</h4>
        <p>Leading healthcare with modern technology and compassionate care.</p>
        <p>Your health and wellbeing are our top priorities.</p>
        <div class="social-icons">
          <a href="#" class="social-icon facebook"><i class="fab fa-facebook-f"></i></a>
          <a href="#" class="social-icon twitter"><i class="fab fa-twitter"></i></a>
          <a href="#" class="social-icon instagram"><i class="fab fa-instagram"></i></a>
          <a href="#" class="social-icon linkedin"><i class="fab fa-linkedin-in"></i></a>
        </div>
      </div>

      <div class="footer-section">
        <h4>Quick Links</h4>
        <ul>
          <li><a href="patient-enrolment.html">Patient Registration</a></li>
          <li><a href="appointments.html">Book Appointment</a></li>
          <li><a href="support.html">Patient Support</a></li>
          <li><a href="dashboard.php">Patient Dashboard</a></li>
          <li><a href="Tracking.html">Tracking</a></li>
        </ul>
      </div>

      <div class="footer-section">
        <h4>Contact Info</h4>
        <div class="contact-item">
          <i class="fas fa-map-marker-alt"></i>
          <span>123 Hospital St, Pakenham VIC 3810</span>
        </div>
        <div class="contact-item">
          <i class="fas fa-phone"></i>
          <span>(03) 1234-5678</span>
        </div>
        <div class="contact-item">
          <i class="fas fa-envelope"></i>
          <span>info@pakenhamhospital.com.au</span>
        </div>
        <div class="contact-item">
          <i class="fas fa-clock"></i>
          <span>24/7 Emergency Services</span>
        </div>
      </div>

      <div class="footer-section">
        <h4>Emergency</h4>
        <div class="emergency-number">
          <span class="emergency-text">000</span>
        </div>
        <p>For life-threatening emergencies</p>
        <div class="hospital-emergency">
          <strong>(03) 1234-9999</strong>
          <p>Hospital Emergency Department</p>
        </div>
      </div>
    </div>

    <div class="footer-bottom">
      <p>&copy; 2025 Pakenham Hospital. All rights reserved. | <a href="#">Privacy Policy</a> | <a href="#">Terms of Service</a></p>
    </div>
  </footer>

  <script src="js/admin.js"></script>
</body>
</html>

<?php
$conn->close();
?>