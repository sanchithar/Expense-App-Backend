const Joi = require('joi');

const categoryValidationSchema = Joi.object({
    name : Joi.string().required().trim()
})

module.exports = categoryValidationSchema