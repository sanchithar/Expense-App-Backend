const Joi = require('joi');

const expenseValidationSchema = Joi.object({
    expenseDate: Joi.date().required().less(new Date()),
    title: Joi.string().required(),
    amount: Joi.number().required().min(1),
    category: Joi.string().required().length(24),
    description: Joi.string()
});

module.exports = expenseValidationSchema;