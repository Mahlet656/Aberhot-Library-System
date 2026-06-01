
document.addEventListener('DOMContentLoaded', async () => {
    // Fetch counts from the Backend
    try {
        const response = await fetch('/api/stats');
        const data = await response.json();

        // Update UI with database values
        document.getElementById('totalBooks').innerText = data.bookCount || 0;
        document.getElementById('totalStudents').innerText = data.studentCount || 0;
        document.getElementById('issuedBooks').innerText = data.issuedCount || 0;
        
        // Load some dummy transactions for the table
        loadRecentTransactions();
    } catch (error) {
        console.error("Error loading stats:", error);
    }
});

function loadRecentTransactions() {
    const table = document.getElementById('transactionTable');
    // Example row
    table.innerHTML = `
        <tr>
            <td>B001</td>
            <td>Abebe Kebede</td>
            <td>2024-01-28</td>
            <td><span style="color: green;">Issued</span></td>
        </tr>
    `;
}