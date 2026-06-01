document.addEventListener('DOMContentLoaded', fetchStudents);

async function fetchStudents() {
    try {
        const response = await fetch('/api/students');
        const students = await response.json();
        
        displayStudents(students);
    } catch (error) {
        console.error("Error fetching students:", error);
        document.getElementById('studentTableBody').innerHTML = `<tr><td colspan="6" style="color:red; text-align:center;">Failed to load student data.</td></tr>`;
    }
}

function displayStudents(students) {
    const tableBody = document.getElementById('studentTableBody');
    tableBody.innerHTML = "";

    if (students.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No students registered yet.</td></tr>`;
        return;
    }

    students.forEach(student => {
        tableBody.innerHTML += `
            <tr class="student-row">
                <td><strong>${student.EnrollmentNo}</strong></td>
                <td>${student.Name}</td>
                <td>${student.Department}</td>
                <td>${student.Semester}</td>
                <td>${student.ContactNo}</td>
                <td>${student.Email}</td>
            </tr>
        `;
    });
}

// Simple live search functionality
function filterStudents() {
    const input = document.getElementById('studentSearch').value.toUpperCase();
    const rows = document.getElementsByClassName('student-row');

    for (let i = 0; i < rows.length; i++) {
        const text = rows[i].innerText.toUpperCase();
        rows[i].style.display = text.includes(input) ? "" : "none";
    }
}