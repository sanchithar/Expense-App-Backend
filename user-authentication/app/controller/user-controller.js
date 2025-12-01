const User = require('../model/user-model');
const { userRegistrationValidationSchema,userLoginValidationSchema }  = require('../validations/user-validation');
const bcryptjs = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Category = require('../model/category-model');
const Expense = require('../model/expense-model');
//const transporter = require('../../mailer');
const userCltr = {}

userCltr.register = async(req, res) => {
    const body = req.body;
    const { error, value } = userRegistrationValidationSchema.validate(body, { abortEarly: false });
    if(error){
        return res.status(400).json({ error: error.details });
    }
    try{
        const userByEmail = await User.findOne({ email: value.email });
        if(userByEmail){
            return res.status(400).json({ error: 'email already exists' });
        }
        const user = new User(value);
        const salt = await bcryptjs.genSalt();
        const hash = await bcryptjs.hash(user.password, salt);
        user.password = hash;
        //check the user count
        const userCount = await User.countDocuments();
        if(userCount == 0){
            user.role = "admin";
        }
        await user.save();
        res.status(201).json(user);
        /*await transporter.sendMail({
            from: 'your_email@gmail.com',
            to: email,
            subject: 'Welcome!',
            text: 'Welcome to our service!'
        });
    
        res.status(201).send('Registered successfully');*/
    }catch(err){
        console.log(err);
        res.status(500).json({ error: 'something went wrong' });
    }
}

userCltr.login = async(req, res) => {
    const body = req.body;
    const { error, value } = userLoginValidationSchema.validate(body, { abortEarly: false });
    if(error){
        return res.status(400).json({ error: error.details })
    }
    const user = await User.findOne({ email: value.email });
    if(!user){
        return res.status(401).json({ error : 'invalid email/password' });
    }
    //Compare provided password with the stored hashed password to verify the user's credentials
    const passwordMatch = await bcryptjs.compare(value.password, user.password);
    //handling error/false case first, this only works if the () is true !false is true hence this will be executed
    if(!passwordMatch){
        return res.status(401).json({ error : 'invalid email/password' })
    }
    /*user.loginCount += 1;
    await user.save(); OR */
    await User.findByIdAndUpdate(user._id, { $inc : { loginCount: 1}}) //there is no $dec to decrease instead use -1 instead of 1

    //generate a JWT containing relevant information
    const tokenData = { userId : user._id, role: user.role };
    const token = jwt.sign(tokenData,'process.env.JWT_SECRET',{expiresIn : '7d'});
    res.json({ token })
    //token keeps changing due to iat - issued at time
}

userCltr.account = async(req, res) => {
    try{
        const user = await User.findById(req.userId);
        res.json(user);
    }catch(err){
        console.log(err);
        res.status(500).json({error:'something went wrong!!'});
    }
}

userCltr.list = async(req, res) => {
    try{
        const user = await User.find();
        res.json(user);
    }catch(err){
        console.log(err);
        res.status(500).json({error:'Something went wrong!!'});
    }
}

/*userCltr.updatePassword = (req, res) => {
    const { email, currentPassword, newPassword } = req.body;
    const user = User.findOne({ email: req.body.email });

    if (!user) return res.status(404).send('User not found');
    if (user.password !== currentPassword) return res.status(400).send('Current password wrong');
    if (currentPassword === newPassword) return res.status(400).send('New password must differ');

    user.password = newPassword;
    res.send('Password updated successfully');
};*/

userCltr.remove = async(req, res) => {
    const id = req.params.id;
    try{
        const user = await User.findByIdAndDelete(id);
        await Category.deleteMany({ user: id });
        await Expense.deleteMany({ user: id });
        res.json(user)
    }catch(err){
        console.log(err);
        res.status(500).json({error:'Something went wrong!!'});
    }
}




module.exports = userCltr;