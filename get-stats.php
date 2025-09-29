<?php
// ajax/get-stats.php
header('Content-Type: application/json');

// Database connection
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "pms_system";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    die(json_encode(['error' => 'Connection failed']));
}

try {
    // Get dynamic stats
    $total_patients = $conn->query("SELECT COUNT(*) as count FROM patients WHERE status = 'active'")->fetch_assoc()['count'];
    $today_appointments = $conn->query("SELECT COUNT(*) as count FROM appointments WHERE appointment_date = CURDATE()")->fetch_assoc()['count'];
    $total_doctors = $conn->query("SELECT COUNT(*) as count FROM doctors WHERE status = 'active'")->fetch_assoc()['count'];
    $monthly_revenue = $conn->query("SELECT SUM(d.consultation_fee) as total FROM appointments a JOIN doctors d ON a.doctor_id = d.id WHERE MONTH(a.appointment_date) = MONTH(CURDATE()) AND a.status = 'completed'")->fetch_assoc()['total'] ?? 0;
    
    $stats = [
        'total_patients' => number_format($total_patients),
        'today_appointments' => $today_appointments,
        'total_doctors' => $total_doctors,
        'monthly_revenue' => number_format($monthly_revenue, 0)
    ];
    
    echo json_encode($stats);
    
} catch (Exception $e) {
    echo json_encode(['error' => $e->getMessage()]);
}

$conn->close();
?>