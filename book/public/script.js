
/*function toggleForm() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (loginForm.style.display === "none") {
        loginForm.style.display = "block";
        registerForm.style.display = "none";
    } else {
        loginForm.style.display = "none";
        registerForm.style.display = "block";
    }
}

// Handle Login Submission
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const userData = {
        username: document.getElementById('loginUser').value,
        password: document.getElementById('loginPass').value
    };

    // This calls your Node.js API
    const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
    });

    const result = await response.json();
    if (result.success) {
        window.location.href = "dashboard.html"; // Redirect to your dashboard
    } else {
        alert("Invalid Login Credentials");
    }
});*/

// Function to handle Login
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('loginUser').value;
    const password = document.getElementById('loginPass').value;

    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const result = await response.json();

        if (result.success) {
            // Save user info in browser memory (sessionStorage)
            sessionStorage.setItem('isLoggedIn', 'true');
            sessionStorage.setItem('username', result.user.username);
            sessionStorage.setItem('role', result.user.role);

            // Redirect to Dashboard
            window.location.href = '/dashboard.html';
        } else {
            alert("Error: " + result.message);
        }
    } catch (error) {
        alert("Could not connect to the server. Make sure node server.js is running.");
    }
});