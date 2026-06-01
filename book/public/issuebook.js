
document.addEventListener('DOMContentLoaded', () => {
    // Set default Issue Date to today
    document.getElementById('issueDate').valueAsDate = new Date();
});

document.getElementById('issueBookForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const issueData = {
        enrollmentNo: document.getElementById('enrollmentNo').value,
        bookId: document.getElementById('bookId').value,
        issueDate: document.getElementById('issueDate').value,
        dueDate: document.getElementById('dueDate').value
    };

    try {
        const response = await fetch('/api/issue-book', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(issueData)
        });

        const result = await response.json();
        
        const statusDiv = document.getElementById('issueStatus');
        if (result.success) {
            statusDiv.innerHTML = `<span style="color: green;">✔ Book ${issueData.bookId} successfully issued to ${issueData.enrollmentNo}</span>`;
            document.getElementById('issueBookForm').reset();
            document.getElementById('issueDate').valueAsDate = new Date();
        } else {
            statusDiv.innerHTML = `<span style="color: red;">✘ Error: ${result.message}</span>`;
        }
    } catch (error) {
        alert("Server error. Please check if your Node.js server is running.");
    }
});