document.getElementById('addStudentForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const studentData = {
        enrollmentNo: document.getElementById('enrollmentNo').value,
        name: document.getElementById('fullName').value,
        email: document.getElementById('email').value,
        contactNo: document.getElementById('contactNo').value,
        department: document.getElementById('department').value,
        semester: document.getElementById('semester').value
    };

    try {
        const response = await fetch('/api/add-student', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(studentData)
        });

        const result = await response.json();
        
        if (result.success) {
            alert("Registration Successful: Student " + studentData.enrollmentNo + " is now a member!");
            document.getElementById('addStudentForm').reset();
        } else {
            alert("Error: " + result.message);
        }
    } catch (error) {
        alert("Failed to connect to the library server.");
    }
});
