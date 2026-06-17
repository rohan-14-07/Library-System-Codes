//Admin dashboard 
module.exports = (req, res) => {
    res.send(`
    <html>
    <head><title>Admin Dashboard</title></head>
    <body style="background:#f0f2f5; padding:20px; font-family: sans-serif;">

        <h1 id="welcome-msg" style="color: blue; margin-bottom: 25px;">Welcome to Admin Dashboard!</h1>
        
        <div style="display:flex; gap:20px; margin-bottom:30px;">
            <div style="background:white; padding:15px; border-radius:8px; flex:1; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
                <h3>Add Book</h3>
                <input id="bTitle" placeholder="Title" style="width:100%; margin-bottom:5px; padding:8px;">
                <input id="bAuthor" placeholder="Author" style="width:100%; margin-bottom:5px; padding:8px;">
                <input id="bGenre" placeholder="Genre" style="width:100%; margin-bottom:10px; padding:8px;">
                <button onclick="addBook()" style="background:#27ae60; color:white; border:none; padding:10px 20px; cursor:pointer;">Add</button>
            </div>
        </div>

        <div id="view-layer"></div>

        <script>
            async function renderLibrary() {          // Function that works with the database to update the library 
                const response = await fetch('/api/library-data');
                const data = await response.json();
                const layer = document.getElementById('view-layer');
                layer.innerHTML = ""; 

                // === ADMINS TABLE ===
                layer.innerHTML += "<h3>Admins Table</h3>";
                layer.appendChild(buildTable(data.Admins || [], 
                    ["Admin_id", "Admin_name", "Email"], 
                    "#2c3e50", false, false, true));  // isAdminTable = true

                // === STUDENT TABLE ===
                layer.innerHTML += "<h3>Student Table</h3>";
                layer.appendChild(buildTable(data.Student, 
                    ["Student_id", "Student_name", "Email"], 
                    "#2c3e50", false, true));

                // === BOOKS TABLE ===
                layer.innerHTML += "<h3>Books Table</h3>";
                layer.appendChild(buildTable(data.Books, 
                    ["Book_id", "Title", "Author", "Genre", "Availability_id"], 
                    "#27ae60", true));
            }

            // Function that works with database to Add Books
            async function addBook() {
                const title = document.getElementById('bTitle').value;
                const author = document.getElementById('bAuthor').value;
                const genre = document.getElementById('bGenre').value;
                await fetch('/api/books', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ Title: title, Author: author, Genre: genre })
                });
                renderLibrary();
            }

            // Function that works with database to change the borrow status of the book 
            async function changeStatus(bookId, currentStatus){
                let studentId = null;
                const newStatus = currentStatus === 'Available' ? 'Borrowed' : 'Available';
                
                if (newStatus === 'Borrowed') {
                    studentId = prompt("Enter Student ID to assign this book:");
                    if (!studentId) return;
                }
                
                await fetch('/api/books/' + bookId, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json'},
                    body: JSON.stringify({ 
                        Availability_id: newStatus,
                        Student_id: studentId 
                    })
                });
                renderLibrary();
            }

            // Function that works with database to delete the books 
            async function deleteBook(bookId){
                if(!confirm("Are you sure you want to delete this book?")) return;
                await fetch('/api/books/' + bookId, { method: 'DELETE' });
                renderLibrary();
            }

            // Function that works with database to delete student
            async function deleteStudent(studentId){
                if(!confirm("Are you sure you want to delete this student?")) return;
                await fetch('/api/student/' + studentId, { method: 'DELETE' });  // Fixed route
                renderLibrary();
            }

            // Function that works with database to delete the admin
            async function deleteAdmin(adminId){
                if(!confirm("Are you sure you want to delete this admin?")) return;
                await fetch('/api/admin/' + adminId, { method: 'DELETE' });
                renderLibrary();
            }

            // Function to display the tables in the admin dashboard
            function buildTable(rows, cols, color, isBookTable = false, isStudentTable = false, isAdminTable = false) {
                const table = document.createElement('table');
                table.style.width = '100%'; 
                table.style.borderCollapse = 'collapse';
                table.style.marginBottom = '30px'; 
                table.style.background = 'white';
                table.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
                
                let headerHTML = '<tr style="background:' + color + '; color:white;">';
                cols.forEach(c => {
                    headerHTML += '<th style="padding:12px 15px; text-align:left; text-transform: uppercase; font-size:13px;">' + c.replace('_', ' ') + '</th>';
                });
                if (isBookTable || isStudentTable || isAdminTable) {
                    headerHTML += '<th style="padding:12px 15px; text-align:left;">ACTIONS</th>';
                }
                table.innerHTML = headerHTML + "</tr>";
                
                rows.forEach(item => {
                    const tr = document.createElement('tr');
                    tr.style.borderBottom = '1px solid #eee';
                    let rowHTML = ""; 

                    cols.forEach(c => {
                        const val = item[c] || "";
                        const style = (c === 'Availability_id') ? ' style="color:' + (val === 'Available' ? 'green' : 'red') + '; font-weight:bold;"' : '';
                        rowHTML += '<td' + style + ' style="padding:12px 15px;">' + val + '</td>';
                    });

                    if (isBookTable) {
                        rowHTML += '<td>' + 
                            '<button onclick="changeStatus(' + item.Book_id + ', \\'' + item.Availability_id + '\\')">Toggle</button>' +
                            '<button onclick="deleteBook(' + item.Book_id + ')" style="background:red; color:white; margin-left:5px;">Delete</button>' +
                        '</td>';
                    }
                    if (isStudentTable) {
                        rowHTML += '<td>' + 
                            '<button onclick="deleteStudent(' + item.Student_id + ')" style="background:red; color:white; margin-left:5px;">Delete</button>' +
                        '</td>';
                    }
                    if (isAdminTable) {
                        rowHTML += '<td>' + 
                            '<button onclick="deleteAdmin(' + item.Admin_id + ')" style="background:red; color:white; margin-left:5px;">Delete</button>' +
                        '</td>';
                    }

                    tr.innerHTML = rowHTML;
                    table.appendChild(tr);
                });
                return table;
            }

            renderLibrary();

            // Log out function 
            function logout(){
                if(confirm("Are you sure you want to log out?")){
                    localStorage.removeItem('loggedUser');
                    window.location.href = '/';
                }
            }
        </script>

        <div style="display:flex; justify-content:center; margin-bottom:40px;">
            <button onclick="logout()" style="background:red; color:white; border:none; padding:10px 20px; cursor:pointer; border-radius:4px; font-weight:bold;">
                Log Out
            </button>
        </div>
    </body>
    </html>
    `);
};

