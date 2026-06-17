//Importing node libraries
require('dotenv').config({path: './Db.env'});
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

//Import the .js files
const apiRoutes = require('./api');
const portalView = require('./portal');
const adminView = require('./admin');
const studentView = require('./student');
const cartView = require('./cart');

const app = express();

app.use(express.json());
app.use(cors());
app.use(express.static('public'));



// Connecting to the AWS RDS 
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: 3306
});

apiRoutes(app,db);
app.get('/',portalView);
app.get('/admin-page',adminView);
app.get('/student-dashboard',studentView);
app.get('/cart-dashboard',cartView);

db.getConnection((err) => {
    if (err) //If got error connecting
        console.error("RDS Connection Failed: ",err);
    else 
        console.log("Successfull Linked to LibraryDB on RDS!");
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server is running click this -> http://localhost:3000'));