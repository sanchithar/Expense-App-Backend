const express = require('express');
const configureDB = require('./config/db');
const userCltr = require('./app/controller/user-controller');
const categoriesCltr = require('./app/controller/categories-controller');
const expenseCltr = require('./app/controller/expense-controller');
const authenticateUser = require('./app/middlewares/authenticateUser')
const authorizeUser = require('./app/middlewares/authorizeUser')
require('dotenv').config();
const cors = require('cors')

const port = process.env.PORT || 3050;
const app = express();
app.use(cors());
app.use(express.json());
configureDB();

//public route
app.post('/users/register', userCltr.register);
app.post('/users/login',userCltr.login);

//protected route - if token is provided it is protected route
app.get('/users/account',authenticateUser, userCltr.account);
app.get('/users',authenticateUser, authorizeUser(['admin','moderator']), userCltr.list)
app.delete('/users/:id',authenticateUser, authorizeUser(['admin']), userCltr.remove)
//app.post('/users/updatepassword', userCltr.updatePassword);
app.post('/api/category',authenticateUser,categoriesCltr.create);
app.get('/api/category', authenticateUser,categoriesCltr.list)
app.put('/api/category/:id',authenticateUser,categoriesCltr.update)
app.delete('/api/category/:id',authenticateUser, categoriesCltr.remove)

app.post('/api/expenses',authenticateUser, expenseCltr.create);
app.get('/api/expenses', authenticateUser, authorizeUser(['admin','user']), expenseCltr.list)
app.put('/api/expenses/:id',authenticateUser, expenseCltr.update);
app.delete('/api/expenses/:id',authenticateUser, expenseCltr.remove);
app.get('/api/expenses',authenticateUser, expenseCltr.show)

app.listen(port, () => {
    console.log('user auth server running on port', port);
});