const Expense = require('../model/expense-model');
const expenseValidationSchema = require('../validations/expense-validation');
const expenseCltr = {};

expenseCltr.create = async(req, res) => {
    const body = req.body;
    const { error, value } = expenseValidationSchema.validate(body);
    if(error){
        return res.status(400).json({ error: error.details });
    }try{
        const expense = new Expense(value);
        expense.user = req.userId;
        await expense.save();
        // const expensePopulated = await Expense.findById(expense._id).populate('category', ['_id', 'name'])
        // res.json(expensePopulated);
        res.json(expense)
    }catch(err){
        console.log(err);
        res.status(500).json({error:'Something went wrong!!'});
    }
}

expenseCltr.update = async(req, res) => {
    const id = req.params.id;
    const body = req.body;
    const { error, value } = expenseValidationSchema.validate(body);
    if(error){
        return res.status(400).json({ error: error.details });
    }
    try{
        const expense = await Expense.findOneAndUpdate({ _id: id, user: req.userId }, value, { new: true });
        if(!expense){
            return res.status(404).json({error: 'record not found'});
        }
        res.json(expense);
    }catch(err){
        console.log(err);
        res.status(500).json({error:'Something went wrong!!'});
    }
}

expenseCltr.remove = async(req, res) => {
    const id = req.params.id;
    try{
        const expense = await Expense.findOneAndDelete({ _id: id, user: req.userId });
        if(!expense){
            return res.status(404).json({error: 'record not found'});
        }
        res.json(expense);
    }catch(err){
        console.log(err);
        res.status(500).json({error:'Something went wrong!!'});
    }
}

expenseCltr.list = async(req, res) => {
    try{
        let expenses;
        if(req.role == 'admin'){
            expenses = await Expense.find();
        }else{
            expenses = await Expense.find({user: req.userId})
        }
        res.json(expenses);
    }catch(err){
        console.log(err);
        res.status(500).json({error:'Something went wrong!!'});
    }
}

expenseCltr.show = async(req, res) => {
    try{
        const expense = await Expense.find({user: req.userId});
        res.json(expense);
    }catch(err){
        console.log(err);
        res.status(500).json({error:'Something went wrong!!'});
    }
}

module.exports = expenseCltr;