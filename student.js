//Student dashboard
module.exports = (req,res) => {
 res.send(`
        <html>
        <head>
            <style>
                body { background:#f0f2f5; padding:20px; font-family:sans-serif; }
                .navbar { display:flex; justify-content:space-between; align-items:center; margin-bottom:20px; }
                .section-title { border-bottom: 2px solid #3498db; padding-bottom: 5px; margin-top: 30px; color: #2c3e50; }
                .book-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 15px; margin-top:15px; }
                .book-card { background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 5px rgba(0,0,0,0.1); text-align: center; border-top: 4px solid #3498db; }
                .borrow-card { border-top: 4px solid #27ae60; } 
                .genre-badge { font-size: 0.7em; background: #ecf0f1; color: darkblue; padding: 2px 12px; border-radius: 12px; display: inline-flex; align-item: center; justify-content: center; margin-top: 8px auto 12px auto; text-transform: uppercase; font-weight: bold; }
                .btn-add { background:#3498db; color:white; border:none; padding:8px; width:100%; cursor:pointer; border-radius:4px; font-weight:bold; }
                .btn-return { background:#e74c3c; color:white; border:none; padding:5px; width:100%; cursor:pointer; border-radius:4px; margin-top:10px; font-size:0.8em; }
                .btn-disabled { background:#dfe6e9; color:#b2bec3; border:none; padding:8px; width:100%; border-radius:4px; cursor:not-allowed; }
            </style>
        </head>
        <body>
            <div class="navbar">
                <h2> Digital Library</h2>
                <button onclick="location.href='/cart-dashboard'" style="background:#f39c12; color:white; border:none; padding:10px 20px; cursor:pointer; border-radius:4px; font-weight:bold;">
                     My Cart (<span id="cart-count">0</span>)
                </button>
                <button onclick ="logout()" style="background:red; color:white; border:none; padding:10px 20px; cursor:pointer; border-radius:4px; font-weight:bold;">
                    Log Out
                </button>
            </div>

            <h3 class="section-title"> My Borrowed Books</h3>
            <div id="my-borrowed-books" class="book-grid"></div>

            <h3 class="section-title"> Available Books</h3>
            <div id="available-books" class="book-grid"></div>

            <script>
                const currentStudentId = localStorage.getItem('loggedUser');  //Tracks the session so that the system knows which account to link the request to the AWS
                if(!currentStudentId || currentStudentId === "undefined") window.location.href = '/';

                // Function to update the library 
                async function renderLibrary() {
                    const response = await fetch('/api/library-data');
                    const data = await response.json();
                    
                    const myCart = data.Pending.filter(p => p.Student_id == currentStudentId);
                    document.getElementById('cart-count').innerText = myCart.length;

                    const borrowedLayer = document.getElementById('my-borrowed-books');
                    const myBorrows = data.Borrow.filter(b => b.Student_id == currentStudentId);
                    borrowedLayer.innerHTML = myBorrows.length ? "" : "<p>No borrowed books.</p>";
                    
                    myBorrows.forEach(record => {
                        const book = data.Books.find(b => b.Book_id === record.Book_id);
                        if(book) {
                            borrowedLayer.innerHTML += \`
                                <div class="book-card borrow-card">
                                    <b>\${book.Title}</b><br><small>\${book.Author}</small><br>
                                    <span class="genre-badge">\${book.Genre || 'General'}</span><br>
                                    <button class="btn-return" onclick="returnBook(\${book.Book_id})">Return Book</button>
                                </div>\`;
                        }
                    });

                    const availLayer = document.getElementById('available-books');
                    availLayer.innerHTML = "";
                    data.Books.forEach(book => {
                        if(book.Availability_id === 'Available') {
                            const inCart = myCart.some(item => item.Book_id === book.Book_id);
                            availLayer.innerHTML += \`
                                <div class="book-card" >
                                    <b>\${book.Title}</b><br><small>\${book.Author}</small><br><br>
                                    <span class="genre-badge">\${book.Genre || 'General'}</span><br>
                                    \${inCart ? '<button class="btn-disabled">In Cart</button>' : \`<button class="btn-add" onclick="addToCart(\${book.Book_id})">Add to Cart</button>\`}
                                </div>\`;
                        }
                    });
                }

                //Function that works with database where the student can add the bpoks they want to borrow to the cart
                async function addToCart(id) {
                    await fetch('/api/cart/add', {
                        method: 'POST',
                        headers: {'Content-Type': 'application/json'},
                        body: JSON.stringify({ Book_id: id, Student_id: currentStudentId })
                    });
                    renderLibrary();
                }

                // Function that works with database for students to return the book 
                async function returnBook(id) {
                    if(!confirm("Return this book?")) return;
                    await fetch('/api/borrow/return', {
                        method: 'POST',
                        headers: {'Content-Type': 'application/json'},
                        body: JSON.stringify({ Book_id: id, Student_id: currentStudentId })
                    });
                    renderLibrary();
                }
                renderLibrary();

                function logout(){
                    if(confirm("Are you srue you want to log out?")){
                        localStorage.removeItem('loggedUser');
                        window.location.href = '/';
                    }
                }
            </script>
        </body>
        </html>
    `);
}