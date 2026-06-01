
const DAILY_FINE_RATE = 5; // 5 ETB per day

async function searchBorrows() {
    const enrollmentNo = document.getElementById('searchEnrollment').value;
    if(!enrollmentNo) return alert("Please enter Enrollment No");

    const response = await fetch(`/api/active-borrows/${enrollmentNo}`);
    const borrows = await response.json();
    
    const tableBody = document.getElementById('borrowResults');
    tableBody.innerHTML = "";

    if (borrows.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;">No active borrows found for this student.</td></tr>`;
        return;
    }

    borrows.forEach(item => {
        const today = new Date();
        const dueDate = new Date(item.DueDate);
        let fine = 0;

        if (today > dueDate) {
            const diffTime = Math.abs(today - dueDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            fine = diffDays * DAILY_FINE_RATE;
        }

        tableBody.innerHTML += `
            <tr>
                <td>${item.BookID}</td>
                <td>${item.IssueDate}</td>
                <td>${item.DueDate}</td>
                <td>${fine > 0 ? `<span style="color:red; font-weight:bold;">Late: ${fine} ETB</span>` : '<span style="color:green;">On Time</span>'}</td>
                <td>
                    <button class="btn-save" style="padding: 5px 10px; font-size: 12px; background:#27ae60;" 
                        onclick="processReturn(${item.TransactionID}, ${item.BookID}, ${fine})">
                        Return Book
                    </button>
                </td>
            </tr>
        `;
    });
}

async function processReturn(transactionId, bookId, fineAmount) {
    if(!confirm(`Confirm return for Book ${bookId}? ${fineAmount > 0 ? 'Fine: ' + fineAmount + ' ETB' : ''}`)) return;

    const response = await fetch('/api/return-book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            transactionId,
            bookId,
            returnDate: new Date().toISOString().split('T')[0],
            fineAmount
        })
    });

    const result = await response.json();
    if(result.success) {
        alert("Book returned successfully!");
        searchBorrows(); // Refresh the list
    }
}