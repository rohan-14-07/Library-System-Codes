//Main page 
module.exports = (req,res) => {
    res.send(`
        <html>
        <head>
            <title>Library System Portal</title>
            <style>
                body { 
                    font-family: sans-serif; 
                    background: lightblue; 
                    display: flex; justify-content: 
                    center; align-items: center; 
                    height: 100vh; 
                    margin: 0; 
                }
                .card { 
                    background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); width: 100%; max-width: 380px; text-align: center; }
                .hidden { display: none; }
                button { width: 100%; padding: 12px; margin: 10px 0; border: none; border-radius: 6px; cursor: pointer; font-weight: bold; }
                .btn-primary { background: #3498db; color: white; }
                .btn-success { background: #27ae60; color: white; }
                .btn-link { background: transparent; color: #34495e; font-size: 13px; text-decoration: underline; }
                input { width: 100%; padding: 12px; margin-bottom: 10px; border: 1px solid #ddd; border-radius: 6px; box-sizing: border-box; }
                h2 { color: #2c3e50; margin-bottom: 10px; }
            </style>
        </head>
        <body>

            <div id="selection-screen" class="card">
                <img src="https://mydigitallibraryapp.s3.us-east-2.amazonaws.com/istockphoto-1270155083-612x612.jpg" alt="Library Logo" style="width: 100px; margin-bottom: 20px; border-radius: 8px;">
                <h2> Welcome to Library System </h2>
                <p>Select user type:</p>
                <button 
                    class="btn-primary" onclick="showLogin('admin')">Admin
                </button>
                <button 
                    class="btn-primary" onclick="showLogin('student')">Student
                </button>
            </div>

            <div id="login-page" class="card hidden">
                <h2 id="login-title">Login</h2>
                <input type="email" id="e-mail" placeholder="Email Address">
                <input type="password" id="pass" placeholder="Password">
                <button class="btn-success" onclick="handleLogin()">Sign In</button>
                <p style="font-size: 14px;">New here? <button class="btn-link" onclick="showRegister()">Create Account</button></p>
                <button class = "btn-link" onclick="showForget()">ForgetPassword?</button>
                <button class="btn-link" onclick="location.reload()">← Back to Selection</button>
            </div>

            <div id="register-page" class="card hidden">
                <h2 id="reg-title">Register</h2>
                <input type="text" id="r-name" placeholder="Full Name">
                <input type="email" id="r-email" placeholder="Email Address">
                <input type="password" id="r-pass" placeholder="Create Password">
                <button class="btn-success" onclick="handleRegister()">Create My Account</button>
                <button class="btn-link" onclick="goBackToLogin()">Already have an account? Login</button>
            </div>

            <div id ="forgetpass-page" class="card hidden">
                <h2>Reset Password</h2>
                <input type ="email" id="new-email" placeholder="Enter your email">
                <input type ="password" id="new-pass" placeholder="Enter a new password">
                <button class= "btn-primary" onclick="resetPassword()">Reset Password</button>
                <button onclick="goBackToLogin()">Back To Login</button>
            </div>


            <script>
                let activeRole = "";

                // Function that shows the admin or student login page 
                function showLogin(role) {
                    activeRole = role;
                    localStorage.setItem("activeRole", role);
                    document.getElementById('selection-screen').classList.add('hidden');
                    document.getElementById('register-page').classList.add('hidden');
                    document.getElementById('login-page').classList.remove('hidden');
                    document.getElementById('login-title').innerText = role.toUpperCase() + " LOGIN";
                }
                
                // Function reset password that works with database
                async function resetPassword(){
                    const email = document.getElementById('new-email').value.trim();
                    const newPassword = document.getElementById('new-pass').value;

                    const savedRole = localStorage.getItem("activeRole");
                    
                    const res = await fetch('/api/reset-password',{
                        method: 'POST',
                        headers: {'Content-Type': 'application/json'},
                        body: JSON.stringify({email, newPassword, role: savedRole })
                    });

                    const data = await res.json();
                  

                    if(data.success){
                        alert("Password updated!!!");

                        if(savedRole === 'student'){
                           localStorage.setItem('loggedUser', data.userId);
                           window.location.href = "/student-dashboard";
                        } else {
                            window.location.href = "/admin-page";    
                        }
                    } else {
                        alert(data.message);    
                    }

                }
                
                // Function to show the forget password page 
                function showForget(){
                    document.getElementById('login-page').classList.add('hidden');
                    document.getElementById('forgetpass-page').classList.remove('hidden');

                }

                // Function to show the register page 
                function showRegister() {
                    document.getElementById('login-page').classList.add('hidden');
                    document.getElementById('register-page').classList.remove('hidden');
                    document.getElementById('reg-title').innerText = "NEW " + activeRole.toUpperCase();
                }
                
                // Function to check if password is valid or not 
                function validPassword(password){
                    const special = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;
                    return special.test(password);
                
                }

                // Function to go back to login page
                function goBackToLogin() {
                    document.getElementById('register-page').classList.add('hidden');
                    document.getElementById('login-page').classList.remove('hidden');
                    document.getElementById('forgetpass-page').classList.add('hidden');
                }

                // Function that helps to handle register and work with database 
                async function handleRegister() {
                    const name = document.getElementById('r-name').value;
                    const email = document.getElementById('r-email').value;
                    const password = document.getElementById('r-pass').value;

                    const res = await fetch('/api/register', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ Name: name, Email: email, Password: password, role: activeRole })
                    });

                    const data = await res.json();

                    if(data.success){
                        alert("Account created successfully!");

                        if(activeRole === 'student'){
                            localStorage.setItem('loggedUser',data.userId);
                        }

                        if(activeRole === 'admin'){
                           window.location.href = "/admin-page";
                        } else {
                            window.location.href = "/student-dashboard";    
                        }
                    } else {
                        alert(data.message);    
                    }
                    
                }

                // Function that helps to handle login and work with database 
                async function handleLogin() {
                    const email = document.getElementById('e-mail').value;
                    const password = document.getElementById('pass').value;

                    const res = await fetch('/api/login', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email, password, role: activeRole })
                    });

                    const data = await res.json();
                    if(data.success) {
                        alert("Access Granted!");
                        if(activeRole === 'student'){
                            localStorage.setItem('loggedUser', data.user.id);
                        }
                        window.location.href = activeRole === 'admin' ? "/admin-page" : "/student-dashboard";
                    } else {
                        alert(data.message);
                    }
                }
            </script>
        </body>
        </html>
    `);
}