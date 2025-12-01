const Category = require('../model/category-model');
const categoryValidationSchema = require('../validations/category-validation');
const categoriesCltr = {};

categoriesCltr.create = async(req, res) => {
    const body = req.body;
    const { error, value } = categoryValidationSchema.validate(body, {abortEarly: false});
    if(error){
        return res.status(400).json({ error: error.details });
    }
    try{
        //categories.find(ele => ele.name == value.name && user == req.userId)
        const categoryInDB = await Category.findOne({ name: value.name, user: req.userId });
        if(categoryInDB){
            return res.status(400).json({error: 'category already created'});
        }
        const category = new Category();
        category.name = value.name;
        //OR  const category = new Category(value)
        //Assign the userId to the object before saving to the db
        category.user = req.userId;
        await category.save();
        res.json(category);    
    }catch(err){
        console.log(err);
        res.status(500).json({error:'Something went wrong!!'});
    }
}

categoriesCltr.list = async(req, res) => {
    try{
        const categories = await Category.find({ user: req.userId });
        res.json(categories);
    }catch(err){
        console.log(err);
        res.status(500).json({error:'Something went wrong!!'});
    }
}

categoriesCltr.remove = async(req, res) => {
    const id = req.params.id;
    try{
        const category = await Category.findOneAndDelete({ _id: id, user: req.userId });
        if(!category){
            return res.status(404).json({error: 'record not found'});
        }
        res.json(category);
    }catch(err){
        console.log(err);
        res.status(500).json({error:'Something went wrong!!'});
    }
}

categoriesCltr.update = async(req, res) => {
    const id = req.params.id;
    const body = req.body;
    const { error, value } = categoryValidationSchema.validate(body);
    if(error){
        return res.status(400).json({ error: error.details });
    }
    try{
        const category = await Category.findOneAndUpdate({ _id: id, user: req.userId }, value, { new: true });
        if(!category){
            return res.status(404).json({error: 'record not found'});
        }
        res.json(category)
    }catch(err){
        console.log(err);
        res.status(500).json({error:'Something went wrong!!'});
    }
}

module.exports = categoriesCltr;