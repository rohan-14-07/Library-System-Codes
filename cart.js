//Cart dashboard
module.exports = (req,res) => {
    res.send(`
        <html>
        <body style="background:#f0f2f5; padding:20px; font-family:sans-serif;">
            <div style="max-width:500px; margin:auto; background:white; padding:25px; border-radius:10px;">
                <h2> Confirm Selection</h2>
                <div id="cart-layer"></div>
                <button id="confirm-btn" onclick="confirmOrder()" style="display:none; background:#27ae60; color:white; border:none; padding:15px; width:100%; cursor:pointer; border-radius:4px; margin-top:20px;">Confirm & Borrow</button>
                <button onclick="location.href='/student-dashboard'" style="width:100%; margin-top:10px; border:none; background:none; color:#3498db; cursor:pointer;">Back</button>
            </div>
            <script>
                const studentId = localStorage.getItem('loggedUser');

                // Function to update the cart 
                async function renderCart() {
                    const res = await fetch('/api/library-data');
                    const data = await res.json();
                    const myCart = data.Pending.filter(p => p.Student_id == studentId);
                    
                    const layer = document.getElementById('cart-layer');
                    layer.innerHTML = myCart.length ? "" : "Cart is empty";
                    document.getElementById('confirm-btn').style.display = myCart.length ? 'block' : 'none';

                    myCart.forEach(item => {
                        const book = data.Books.find(b => b.Book_id === item.Book_id);
                        layer.innerHTML += \`<div style="padding:10px; border-bottom:1px solid #eee; display:flex; justify-content:space-between;">
                            <span>\${book.Title}</span>
                            <button onclick="remove(\${book.Book_id})" style="color:red; border:none; background:none; cursor:pointer;">Remove</button>
                        </div>\`;
                    });
                }
                
                // Function that works with database to remove from cart 
                async function remove(id) {
                    await fetch('/api/cart/remove', {
                        method: 'POST',
                        headers: {'Content-Type': 'application/json'},
                        body: JSON.stringify({ Book_id: id, Student_id: studentId })
                    });
                    renderCart();
                }

                // Function that works with database to confirm the books they want to borrow 
                async function confirmOrder() {
                    const res = await fetch('/api/cart/confirm', {
                        method: 'POST',
                        headers: {'Content-Type': 'application/json'},
                        body: JSON.stringify({ Student_id: studentId })
                    });
                    const data = await res.json();
                    alert(data.message);
                    if (data.success) window.location.href = '/student-dashboard';
                    else renderCart();
                }
                renderCart();
            </script>
        </body>
        </html>
    `);
}