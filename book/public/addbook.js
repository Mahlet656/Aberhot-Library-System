
document.getElementById('addBookForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const bookData = {
        title: document.getElementById('title').value,
        author: document.getElementById('author').value,
        isbn: document.getElementById('isbn').value,
        publication: document.getElementById('publication').value,
        purchaseDate: document.getElementById('purchaseDate').value,
        price: document.getElementById('price').value,
        quantity: document.getElementById('quantity').value,
        availability: document.getElementById('availability').value
    };

    try {
        const response = await fetch('/api/add-book', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bookData)
        });

        const result = await response.json();
        if (result.success) {
            alert("Success: Book added to Digital Library catalog!");
            document.getElementById('addBookForm').reset();
        } else {
            alert("Error: " + result.message);
        }
    } catch (error) {
        alert("Failed to connect to the server.");
    }

});
document.getElementById('addBookForm').addEventListener('submit', async (e) => {
    e.preventDefault(); // Stop the page from refreshing

    const bookData = { title: document.getElementById('title').value };

    // THIS IS THE CONNECTION TO SERVER.JS
    const response = await fetch('/api/add-book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookData) // Sending data to server
    });

    const result = await response.json();
    console.log(result.message); // Server sends back "Book added successfully"
});