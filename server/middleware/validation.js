const Joi = require('joi');

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation Error',
        details: error.details.map(detail => detail.message)
      });
    }
    next();
  };
};

const schemas = {
  register: Joi.object({
    username: Joi.string().alphanum().min(3).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    fullName: Joi.string().min(2).max(100).required()
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  transaction: Joi.object({
    type: Joi.string().valid('expense', 'income', 'investment').required(),
    categoryId: Joi.number().integer().positive().required(),
    name: Joi.string().min(1).max(200).required(),
    amount: Joi.number().positive().precision(2).required(),
    date: Joi.date().required(),
    description: Joi.string().max(500).allow('')
  }),

  category: Joi.object({
    name: Joi.string().min(1).max(100).required(),
    type: Joi.string().valid('expense', 'income', 'investment').required(),
    icon: Joi.string().max(50).allow(''),
    color: Joi.string().pattern(/^#[0-9A-F]{6}$/i).allow('')
  }),

  futureExpense: Joi.object({
    name: Joi.string().min(1).max(200).required(),
    totalAmount: Joi.number().positive().precision(2).required(),
    startDate: Joi.date().required(),
    paymentDate: Joi.date().required(),
    monthlyContribution: Joi.number().positive().precision(2).required()
  }),

  recurringTransaction: Joi.object({
    type: Joi.string().valid('expense', 'income', 'investment').required(),
    categoryId: Joi.number().integer().positive().required(),
    name: Joi.string().min(1).max(200).required(),
    amount: Joi.number().positive().precision(2).required(),
    dayOfMonth: Joi.number().integer().min(1).max(31).required(),
    description: Joi.string().max(500).allow(''),
    isActive: Joi.boolean()
  })
};

module.exports = { validate, schemas };