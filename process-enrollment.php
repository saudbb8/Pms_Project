<?php
// process-enrollment.php - Complete Working Version
error_reporting(E_ALL);
ini_set('display_errors', 1);

session_start();
header('Content-Type: application/json');

// Database connection
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "pms_system";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo json_encode([
        'success' => false,
        'message' => 'Database connection failed: ' . $conn->connect_error
    ]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    try {
        // Generate unique patient ID
        $patient_id = 'PAK-' . date('Y') . '-' . str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT);
        
        // Check if patient ID already exists
        $check_stmt = $conn->prepare("SELECT id FROM patients WHERE patient_id = ?");
        $check_stmt->bind_param("s", $patient_id);
        $check_stmt->execute();
        
        while ($check_stmt->get_result()->num_rows > 0) {
            $patient_id = 'PAK-' . date('Y') . '-' . str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT);
            $check_stmt->bind_param("s", $patient_id);
            $check_stmt->execute();
        }
        $check_stmt->close();
        
        // Get and sanitize all form data
        $first_name = isset($_POST['firstName']) ? trim($_POST['firstName']) : '';
        $last_name = isset($_POST['lastName']) ? trim($_POST['lastName']) : '';
        $email = isset($_POST['email']) ? trim($_POST['email']) : '';
        $phone = isset($_POST['phone']) ? trim($_POST['phone']) : '';
        $date_of_birth = isset($_POST['dateOfBirth']) ? trim($_POST['dateOfBirth']) : '';
        $gender = isset($_POST['gender']) ? trim($_POST['gender']) : '';
        $address = isset($_POST['address']) ? trim($_POST['address']) : '';
        $city = isset($_POST['city']) ? trim($_POST['city']) : '';
        $state = isset($_POST['state']) ? trim($_POST['state']) : '';
        $postcode = isset($_POST['postcode']) ? trim($_POST['postcode']) : '';
        $medicare = isset($_POST['medicare']) ? trim($_POST['medicare']) : '';
        
        // Medical History
        $medical_conditions = isset($_POST['medicalConditions']) ? trim($_POST['medicalConditions']) : '';
        $medications = isset($_POST['medications']) ? trim($_POST['medications']) : '';
        $allergies = isset($_POST['allergies']) ? trim($_POST['allergies']) : '';
        $previous_surgeries = isset($_POST['previousSurgeries']) ? trim($_POST['previousSurgeries']) : '';
        $height = !empty($_POST['height']) ? intval($_POST['height']) : null;
        $weight = !empty($_POST['weight']) ? intval($_POST['weight']) : null;
        
        // Lifestyle factors
        $lifestyle_factors = '';
        if (isset($_POST['lifestyle']) && is_array($_POST['lifestyle'])) {
            $lifestyle_factors = implode(', ', $_POST['lifestyle']);
        }
        
        // Emergency Contacts
        $emergency_name1 = isset($_POST['emergencyName1']) ? trim($_POST['emergencyName1']) : '';
        $emergency_relationship1 = isset($_POST['emergencyRelationship1']) ? trim($_POST['emergencyRelationship1']) : '';
        $emergency_phone1 = isset($_POST['emergencyPhone1']) ? trim($_POST['emergencyPhone1']) : '';
        $emergency_email1 = isset($_POST['emergencyEmail1']) ? trim($_POST['emergencyEmail1']) : '';
        
        $emergency_name2 = isset($_POST['emergencyName2']) ? trim($_POST['emergencyName2']) : '';
        $emergency_relationship2 = isset($_POST['emergencyRelationship2']) ? trim($_POST['emergencyRelationship2']) : '';
        $emergency_phone2 = isset($_POST['emergencyPhone2']) ? trim($_POST['emergencyPhone2']) : '';
        $emergency_email2 = isset($_POST['emergencyEmail2']) ? trim($_POST['emergencyEmail2']) : '';
        $special_instructions = isset($_POST['specialInstructions']) ? trim($_POST['specialInstructions']) : '';
        
        // Account Setup
        $username_field = isset($_POST['username']) ? trim($_POST['username']) : '';
        $password_plain = isset($_POST['password']) ? $_POST['password'] : '';
        $password_hash = !empty($password_plain) ? password_hash($password_plain, PASSWORD_DEFAULT) : '';
        $security_question = isset($_POST['securityQuestion']) ? trim($_POST['securityQuestion']) : '';
        $security_answer_plain = isset($_POST['securityAnswer']) ? trim($_POST['securityAnswer']) : '';
        $security_answer = !empty($security_answer_plain) ? password_hash($security_answer_plain, PASSWORD_DEFAULT) : '';
        
        // Consent checkboxes
        $terms_consent = isset($_POST['termsConsent']) ? 1 : 0;
        $health_consent = isset($_POST['healthConsent']) ? 1 : 0;
        $communication_consent = isset($_POST['communicationConsent']) ? 1 : 0;
        
        // Validate required fields
        if (empty($first_name) || empty($last_name) || empty($email) || empty($phone) || 
            empty($date_of_birth) || empty($gender) || empty($address) || empty($city) || 
            empty($state) || empty($postcode) || empty($emergency_name1) || 
            empty($emergency_relationship1) || empty($emergency_phone1) || 
            empty($username_field) || empty($password_plain) || empty($security_question) || 
            empty($security_answer_plain) || !$terms_consent || !$health_consent) {
            throw new Exception("All required fields must be completed");
        }
        
        // Check for existing email
        $stmt = $conn->prepare("SELECT id FROM patients WHERE email = ?");
        $stmt->bind_param("s", $email);
        $stmt->execute();
        if ($stmt->get_result()->num_rows > 0) {
            throw new Exception("Email address already registered");
        }
        $stmt->close();
        
        // Check for existing username
        $stmt = $conn->prepare("SELECT id FROM patients WHERE username = ?");
        $stmt->bind_param("s", $username_field);
        $stmt->execute();
        if ($stmt->get_result()->num_rows > 0) {
            throw new Exception("Username already taken");
        }
        $stmt->close();
        
        // Prepare INSERT statement
        $sql = "INSERT INTO patients (
                    patient_id, first_name, last_name, email, phone, date_of_birth, 
                    gender, address, city, state, postcode, medicare,
                    medical_history, current_medications, allergies, previous_surgeries,
                    height, weight, lifestyle_factors,
                    emergency_name1, emergency_relationship1, emergency_phone1, emergency_email1,
                    emergency_name2, emergency_relationship2, emergency_phone2, emergency_email2,
                    special_instructions,
                    username, password_hash, security_question, security_answer,
                    terms_consent, health_consent, communication_consent, 
                    status, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', NOW(), NOW())";
        
        $stmt = $conn->prepare($sql);
        
        if (!$stmt) {
            throw new Exception("Prepare failed: " . $conn->error);
        }
        
        // Bind parameters
        $stmt->bind_param("sssssssssssssssiissssssssssssssiiii",
            $patient_id, $first_name, $last_name, $email, $phone, $date_of_birth,
            $gender, $address, $city, $state, $postcode, $medicare,
            $medical_conditions, $medications, $allergies, $previous_surgeries,
            $height, $weight, $lifestyle_factors,
            $emergency_name1, $emergency_relationship1, $emergency_phone1, $emergency_email1,
            $emergency_name2, $emergency_relationship2, $emergency_phone2, $emergency_email2,
            $special_instructions,
            $username_field, $password_hash, $security_question, $security_answer,
            $terms_consent, $health_consent, $communication_consent
        );
        
        // Execute the statement
        if ($stmt->execute()) {
            $new_patient_id = $conn->insert_id;
            $stmt->close();
            
            // Log activity
            $activity_description = "New patient registered: $first_name $last_name (ID: $patient_id)";
            $activity_sql = "INSERT INTO activity_logs (activity_type, description, related_id, created_at) VALUES (?, ?, ?, NOW())";
            $stmt2 = $conn->prepare($activity_sql);
            
            if ($stmt2) {
                $activity_type = 'patient_registered';
                $stmt2->bind_param("ssi", $activity_type, $activity_description, $new_patient_id);
                $stmt2->execute();
                $stmt2->close();
            }
            
            // Set session variables
            $_SESSION['registration_success'] = true;
            $_SESSION['patient_id'] = $patient_id;
            $_SESSION['patient_name'] = $first_name . ' ' . $last_name;
            $_SESSION['user_name'] = $first_name . ' ' . $last_name;
            $_SESSION['user_email'] = $email;
            
            // Return success response
            echo json_encode([
                'success' => true,
                'message' => 'Patient registered successfully',
                'patient_id' => $patient_id,
                'patient_name' => $first_name . ' ' . $last_name
            ]);
            
        } else {
            throw new Exception("Database insertion failed: " . $stmt->error);
        }
        
    } catch (Exception $e) {
        echo json_encode([
            'success' => false,
            'message' => $e->getMessage()
        ]);
    }
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid request method'
    ]);
}

$conn->close();
?>