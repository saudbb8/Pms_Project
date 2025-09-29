<?php
// process_appointment.php
session_start();

// Database connection
$host = "localhost";
$user = "root";
$pass = "";
$db   = "pms_system";

$conn = new mysqli($host, $user, $pass, $db);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    try {
        // Generate unique appointment ID
        $appointment_id = 'APT-' . date('Y') . '-' . str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT);
        
        // Check if appointment ID already exists
        while ($conn->query("SELECT id FROM appointments WHERE appointment_id = '$appointment_id'")->num_rows > 0) {
            $appointment_id = 'APT-' . date('Y') . '-' . str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT);
        }
        
        // Sanitize input data
        $doctor = mysqli_real_escape_string($conn, $_POST['doctor']);
        $doctor_name = mysqli_real_escape_string($conn, $_POST['doctor_name']);
        $date = mysqli_real_escape_string($conn, $_POST['date']);
        $time = mysqli_real_escape_string($conn, $_POST['time']);
        $reason = mysqli_real_escape_string($conn, $_POST['reason']);
        $patient_name = mysqli_real_escape_string($conn, $_POST['patient_name']);
        $patient_phone = mysqli_real_escape_string($conn, $_POST['patient_phone']);
        $patient_email = mysqli_real_escape_string($conn, $_POST['patient_email']);
        $notes = mysqli_real_escape_string($conn, $_POST['notes']);
        
        // Try to find patient_id and doctor_id from existing records
        $patient_id = NULL;
        $doctor_id = NULL;
        
        // Look for existing patient by email
        $patient_result = $conn->query("SELECT id FROM patients WHERE email = '$patient_email' LIMIT 1");
        if ($patient_result && $patient_result->num_rows > 0) {
            $patient_id = $patient_result->fetch_assoc()['id'];
        }
        
        // Look for existing doctor by name or ID
        $doctor_result = $conn->query("SELECT id FROM doctors WHERE doctor_id = '$doctor' OR CONCAT(first_name, ' ', last_name) = '$doctor_name' LIMIT 1");
        if ($doctor_result && $doctor_result->num_rows > 0) {
            $doctor_id = $doctor_result->fetch_assoc()['id'];
        }
        
        // Validate appointment date and time
        $appointment_datetime = $date . ' ' . $time;
        if (strtotime($appointment_datetime) < time()) {
            throw new Exception("Cannot book appointments in the past");
        }
        
        // Check for conflicting appointments
        $conflict_check = $conn->query("SELECT id FROM appointments WHERE doctor_id = '$doctor_id' AND appointment_date = '$date' AND appointment_time = '$time' AND status != 'cancelled'");
        if ($conflict_check && $conflict_check->num_rows > 0) {
            throw new Exception("This time slot is already booked. Please choose another time.");
        }
        
        // Insert appointment into database
        $sql = "INSERT INTO appointments (
                    appointment_id, patient_id, doctor_id, patient_name, doctor_name, 
                    appointment_date, appointment_time, reason, patient_phone, 
                    patient_email, notes, status, created_at
                ) VALUES (
                    '$appointment_id', " . ($patient_id ? "'$patient_id'" : "NULL") . ", " . ($doctor_id ? "'$doctor_id'" : "NULL") . ", 
                    '$patient_name', '$doctor_name', '$date', '$time', '$reason', 
                    '$patient_phone', '$patient_email', '$notes', 'scheduled', NOW()
                )";
        
        if ($conn->query($sql) === TRUE) {
            $new_appointment_id = $conn->insert_id;
            
            // Log activity in activity_logs table
            $activity_description = "Appointment scheduled: $patient_name with $doctor_name on $date at $time";
            $activity_sql = "INSERT INTO activity_logs (activity_type, description, related_id, created_at) 
                           VALUES ('appointment_scheduled', '$activity_description', $new_appointment_id, NOW())";
            $conn->query($activity_sql);
            
            // Set success session variables
            $_SESSION['appointment_success'] = true;
            $_SESSION['appointment_id'] = $appointment_id;
            $_SESSION['appointment_details'] = [
                'patient_name' => $patient_name,
                'doctor_name' => $doctor_name,
                'date' => $date,
                'time' => $time
            ];
            
            // Return appropriate response
            if (isset($_POST['ajax']) || !empty($_SERVER['HTTP_X_REQUESTED_WITH'])) {
                // AJAX response
                echo json_encode([
                    'success' => true,
                    'message' => 'Appointment booked successfully!',
                    'appointment_id' => $appointment_id,
                    'details' => [
                        'patient_name' => $patient_name,
                        'doctor_name' => $doctor_name,
                        'date' => $date,
                        'time' => $time
                    ]
                ]);
            } else {
                // Regular form submission - redirect to success page
                header('Location: appointment-success.html?appointment_id=' . urlencode($appointment_id));
            }
            exit;
            
        } else {
            throw new Exception("Database error: " . $conn->error);
        }
        
    } catch (Exception $e) {
        $_SESSION['appointment_error'] = $e->getMessage();
        
        if (isset($_POST['ajax']) || !empty($_SERVER['HTTP_X_REQUESTED_WITH'])) {
            // AJAX error response
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Appointment booking failed: ' . $e->getMessage()
            ]);
        } else {
            // Regular form submission - redirect back with error
            header('Location: appointments.html?error=' . urlencode($e->getMessage()));
        }
        exit;
    }
}

$conn->close();
?>