module.exports = function(app,db) {
    // CRUD FUNCTIONS

    // READ: get all the tables data
    app.get('/api/library-data', (req, res) => {
        const q1 = "SELECT * FROM Student";
        const q2 = "SELECT * FROM Books";
        const q3 = "SELECT * FROM Borrow";
        const q4 = "SELECT * FROM Pending";
        const q5 = "SELECT * FROM Admins";

        db.query(q1, (err, students) => {
            if (err){
                console.error("Error getting student data", err); 
                return res.status(500).json(err);
            }
            db.query(q2, (err, books) => {
                if (err){
                    console.error("Error getting books data", err); 
                    return res.status(500).json(err);
                }
                db.query(q3, (err, borrows) => {
                    if (err){ 
                        console.error("Error getting borrowing data", err); 
                        return res.status(500).json(err);
                    }
                    db.query(q4, (err, pending) => {
                        if (err){ 
                            console.error("Error getting pending data", err); 
                            return res.status(500).json(err);
                        }
                        db.query(q5, (err, admins) => {
                        if (err){ 
                            console.error("Error getting admins data", err); 
                            return res.status(500).json(err);
                        }
                        res.json({ Student: students, Books: books, Borrow: borrows, Pending: pending, Admins:admins });
                        });
                    });
                });
            });
        });
    });
    // Book
    // CREATE: Add new Book
    app.post('/api/books', (req, res) => {
        const { Title, Author, Genre } = req.body;
        const sql = "INSERT INTO Books (Title, Author, Genre, Availability_id) VALUES (?, ?, ?, 'Available')";
        db.query(sql, [Title, Author, Genre], (err) => {
            if (err) {
                console.error("Failed to create new book",err);
                return res.status(500).json(err);
            }
            res.json({ message: "Book added!" });
        });
    });

    // UPDATE: Change Book Status
    app.put('/api/books/:id', (req, res) => {
        const { Availability_id, Student_id} = req.body;
        const bookId = req.params.id;

        const sqlUpdateBook = "UPDATE Books SET Availability_id = ? WHERE Book_id = ?";
        db.query(sqlUpdateBook, [Availability_id, bookId], (err) => {
            if (err) {
                console.error("Failed to update the availability status", err);
                return res.status(500).json(err);
            }
            //This for update the book from borrowed to available
            if (Availability_id === 'Available') {
                const sqlDeleteBorrow = "DELETE FROM Borrow WHERE Book_id = ?";
                db.query(sqlDeleteBorrow, [bookId], (err2) => {
                    if (err2) {
                        console.error("Failed to clear borrow record", err2);
                        return res.status(500).json(err2);
                    }
                    res.json({ message: "Book set to Available!" });
                });
            //This for update book status from available to borrowed, by pop out a message and choose what id gonna get the book
            } else if (Availability_id === 'Borrowed' && Student_id) {
                const sqlUpdateBorrow = "INSERT INTO Borrow (Book_id, Student_id, Borrow_date) VALUES (?, ?, CURRENT_DATE)";
                db.query(sqlUpdateBorrow, [bookId, Student_id], (err2) => {
                    if (err2) {
                        console.error("Manual Borrow Error:", err2);
                        return res.status(500).json({ message: "Failed to link to Student ID" });
                    }
                    res.json({ message: `Book assigned to Student ${Student_id}` });
                });
            } else {
                res.json({ message: "Availability updated!" });
            }
        });
    });

    // DELETE: Remove Book
    app.delete('/api/books/:id', (req, res) => {
        const deletedId = parseInt(req.params.id);

        db.query("DELETE FROM Books WHERE Book_id = ?", [deletedId], (err) => {
            if (err) return res.status(500).json(err);

            const shiftSql = "UPDATE Books SET Book_id = Book_id - 1 WHERE Book_id > ?";
            db.query(shiftSql, [deletedId], (err2) => {
                if (err2) return res.status(500).json(err2);

                db.query("ALTER TABLE Books AUTO_INCREMENT = 1", (err3) => { // this is to reorder back the id when a book is deleted
                    res.json({ message: "Book deleted and IDs re-ordered!" }); 
                });
            });
        });
    });
    
    //Student
    //Create student details
    app.post('/api/student', (req, res) => {
        const {Student_name, Email, Password} = req.body;
        const sql = "INSERT INTO Student (Student_name, Email, Password ) VALUES (?, ?, ?)";
        db.query(sql, [Student_name, Email, Password ], (err) => {
            if (err) {
                console.error("Cannot add student details !!")
                return res.status(500).json(err);
            }
            res.json({ message: "New student added!" });
        });
    });

    //Update student details 
    app.put('/api/student/:id', (req, res) => {
        const {Student_name, Email, Password} = req.body;
        const sql = "UPDATE Student SET Student_name = ?, Email = ?, Password = ?  WHERE Student_id = ?";
        db.query(sql, [Student_name, Email, Password, req.params.id], (err) => {
            if (err) {
                console.error("Update Error: ", err);
                return res.status(500).json(err);
            }
            res.json({ message: "Student details updated!" });
        });
    });

    //Delete student details
    app.delete('/api/student/:id', (req, res) => {
        const deletedId = parseInt(req.params.id);

        const deleteSql = "DELETE FROM Student WHERE Student_id = ?";
        db.query(deleteSql, [deletedId], (err) => {
            if (err) {
                console.error("Cannot delete student info: ", err);
                return res.status(500).json(err);
            }

            const shiftSql = "UPDATE Student SET Student_id = Student_id - 1 WHERE Student_id > ?";
            db.query(shiftSql, [deletedId], (err2) => {
                if (err2) {
                    console.error("Error re-ordering Student IDs: ", err2);
                    return res.status(500).json(err2);
                }

                const resetAiSql = "ALTER TABLE Student AUTO_INCREMENT = 1"; // this is to reorder back the id when a student is deleted
                db.query(resetAiSql, (err3) => {
                    if (err3) {
                        console.error("Auto-increment reset failed", err3);
                    }
                    res.json({ message: "Student deleted and IDs re-ordered successfully!" });
                });
            });
        });
    });

    // DELETE Admin
    app.delete('/api/admin/:id', (req, res) => {
        const deletedId = parseInt(req.params.id);

        db.query("DELETE FROM Admins WHERE Admin_id = ?", [deletedId], (err) => {
            if (err) return res.status(500).json(err);

            const shiftSql = "UPDATE Admins SET Admin_id = Admin_id - 1 WHERE Admin_id > ?";
            db.query(shiftSql, [deletedId], (err2) => {
                if (err2) return res.status(500).json(err2);

                db.query("ALTER TABLE Admins AUTO_INCREMENT = 1", (err3) => {  // this is to reorder back the id when a admin is deleted
                    res.json({ message: "Admin deleted and IDs re-ordered!" });
                });
            });
        });
    });

    //Borrow
    //Create borrow details 
    app.post('/api/borrow', (req, res) => {
        const {Book_id, Student_id} = req.body;
        const sql = "INSERT INTO Borrow (Book_id, Student_id, Borrow_date) VALUES (?, ?, CURRENT_DATE)";
        db.query(sql, [Book_id, Student_id ], (err) => {
            if (err) {
                console.error("Cannot add new borrow details !!")
                return res.status(500).json(err);
            }
            res.json({ message: "Borrowed successfully!" });
        });
    });

    //Update borrow details 
    app.put('/api/borrow/:id', (req, res) => {
        const {Book_id, Student_id} = req.body;
        const sql = "UPDATE Borrow SET Book_id = ?, Student_id = ? , Borrow_date = CURRENT_DATE WHERE Borrow_id = ?";
        db.query(sql, [Book_id, Student_id, req.params.id], (err) => {
            if (err) {
                console.error("Cannot update borrowing details: ", err);
                return res.status(500).json(err);
            }
            res.json({ message: "Borrow details updated!" });
        });
    });

    //Delete borrow details
    app.delete('/api/borrow/:id', (req, res) => {
        const sql = "DELETE FROM Borrow WHERE Borrow_id = ?";
        db.query(sql, [req.params.id], (err) => {
            if (err){
                console.error("Cannot delete borrow info: ",err);
                return res.status(500).json(err);
            }
            res.json({ message: "Borrow details deleted successfully!" });
        });
    });

    // Register
    app.post('/api/register', (req, res) => {
        const { Name, Email, Password, role } = req.body;
        const special = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;
        if (!special.test(Password)){
            return res.json({
                success: false,
                message: "Password must be at least 8 characters and needs a special character."
            })
        }
            
        // Determine table based on the role
        const table = (role === 'admin') ? 'Admins' : 'Student';
        const nameColumn = (role === 'admin') ? 'Admin_name' : 'Student_name';
        
        // Check whether email already exist or not 
        const checkSql = "SELECT * FROM " + table + " WHERE Email = ?";
        db.query(checkSql,[Email], (err,results) => {
            if(err){
                console.error("Check Email Error:" , err);   
                return res.status(500).json({ success: false, message: "Database Error" });
            }

            if(results.length > 0){
                return res.json({
                    success: false,
                    message: "Email already exist!"
                });
            }
            // If the email dont exist then insert it 
            const insertSql = `INSERT INTO ${table} (${nameColumn}, Email, Password) VALUES (?, ?, ?)`;

            db.query(insertSql, [Name, Email, Password], (err, result) => {
                if (err) {
                    console.error("Registration Error:", err);
                    return res.status(500).json({
                        success: false,
                        message: "Database Error: " + err.code
                    });
                }
                res.json({success: true,message: role + " Account created successfully!",userId: result.insertId });
            });
        });
    });

    // Login
    app.post('/api/login', (req, res) => {
        const { email, password, role } = req.body;
        //This is for choosing admin or student based on the role
        const table = (role === 'admin') ? 'Admins' : 'Student';
        const sql = "SELECT * FROM " + table + " WHERE Email = ? AND Password = ?";

        db.query(sql, [email, password], (err, results) => {
            if (err) {
                console.error("Login Error: ", err);
                return res.status(500).json({ success: false, message: "Database Error" });
            }
            if (results.length > 0) {
                const userId = (role === 'admin') ? results[0].Admin_id : results[0].Student_id;
                res.json({ 
                    success: true, 
                    user: {
                        id: userId,
                        role: role
                    }
                });
            } else {
                res.status(401).json({ success: false, message: "Invalid Email or Password" });
            }
        });
    });

    //Forget Password
    app.post('/api/reset-password', async (req, res) => {
        const { email, newPassword, role} = req.body;
        const table = (role==='admin') ? 'Admins' : 'Student';
        const emailC = (role==='admin') ? 'Email' : 'Email';
        const passC = (role==='admin') ? 'Password' : 'Password';
        const special = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

        if (!special.test(newPassword)){
            return res.json({
                success: false,
                message: "Password must be at least 8 characters and needs a special character."
            })
        }
            
        //Check the email whether it is correct or not
        const checkQuery = `SELECT ${passC} FROM ${table} WHERE ${emailC} = ?`;

        db.query(checkQuery, [email], (err, results) => {
            if (err) {
                return res.json({ success: false, message: "Database error"});
            }
            if(results.length === 0){
                return res.json({success: false, message:"Email not found"});
            }
            if(results[0][passC] === newPassword){
                return res.json({
                    success: false,
                    message: "New password cannot be same as old password"
                });
            }

            //Update the new password into the database
            const updateQuery = `UPDATE ${table} SET ${passC} = ? WHERE ${emailC} = ?`;
            db.query(updateQuery, [newPassword, email], (err2, result) => {
                if(err2){
                    return res.json({success: false, message: "Update failed"});   
                }
                res.json({success: true, message: "Password updated successfully!"});

                })
            });
    });

    //Student Page
    //for add books into cart
    app.post('/api/cart/add', (req, res) => {
        const { Book_id, Student_id } = req.body;
        const sql = "INSERT INTO Pending (Book_id, Student_id) VALUES (?, ?)";
        db.query(sql, [Book_id, Student_id], (err) => {
            if (err) return res.status(500).json(err);
            res.json({ success: true });
        });
    });
    //for remove books from cart
    app.post('/api/cart/remove', (req, res) => {
        const { Book_id, Student_id } = req.body;
        const sql = "DELETE FROM Pending WHERE Book_id = ? AND Student_id = ? LIMIT 1";
        db.query(sql, [Book_id, Student_id], (err) => {
            if (err) return res.status(500).json(err);
            res.json({ success: true });
        });
    });
    //for asking confirmation that u want to add books
    app.post('/api/cart/confirm', (req, res) => {
        const { Student_id } = req.body;
        const confirmDate = new Date().toISOString().split('T')[0]; //take the date format (dateTtimeZ)
        
        //For check whether that book is borrowed by others
        const checkSql = `
            SELECT p.Book_id, b.Title FROM Pending p
            JOIN Books b ON p.Book_id = b.Book_id 
            WHERE p.Student_id = ? AND b.Availability_id = 'Borrowed'`;

        db.query(checkSql, [Student_id], (err, unavailable) => {
            if (err) return res.status(500).json(err);
            if (unavailable.length > 0) {
                const names = unavailable.map(b => b.Title).join(", ");
                return res.json({ success: false, message: `Already borrowed by others: ${names}` });
            }
            //take the books in Pending table, move to Boorow table
            const moveBookSql = `INSERT INTO Borrow (Book_id, Student_id, Borrow_date)
                                SELECT Book_id, Student_id, ? FROM Pending WHERE Student_id = ?`;
            //update the choosen book status to borrowed in Books table 
            const updateBookSql = `UPDATE Books SET Availability_id = 'Borrowed' 
                                WHERE Book_id IN (SELECT Book_id FROM Pending WHERE Student_id = ?)`;
            //after finish everything delete the Pending table data
            const cleanSql = "DELETE FROM Pending WHERE Student_id = ?";

            db.query(moveBookSql, [confirmDate, Student_id], (err) => {
                if (err) return res.status(500).json(err);
                db.query(updateBookSql, [Student_id], (err) => {
                    if (err) return res.status(500).json(err);
                    db.query(cleanSql, [Student_id], (err) => {
                        if (err) return res.status(500).json(err);
                        res.json({ success: true, message: "Books borrowed successfully!" });
                    });
                });
            });
        });
    });
    //for return back theb borrowed book
    app.post('/api/borrow/return', (req, res) => {
        const { Book_id, Student_id } = req.body;
        //delee Borrow table books
        db.query("DELETE FROM Borrow WHERE Book_id = ? AND Student_id = ?", [Book_id, Student_id], (err) => {
            //update Books status to Available
            db.query("UPDATE Books SET Availability_id = 'Available' WHERE Book_id = ?", [Book_id], (err) => {
                res.json({ success: true, message: "Returned Successfully!" });
            });
        });
    });
};