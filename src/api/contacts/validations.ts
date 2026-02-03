import { Request, Response, NextFunction } from 'express'
import { validate } from 'super-easy-validator'
import { IContact } from './models'

function postContact(req: Request, res: Response, next: NextFunction) {
  try {
    const rules = {
      name: 'string|min:3',
      email: 'email',
      description:'string',
      address:'string',
      phone:'phone'
    }
    const { errors } = validate(rules, req.body)
    if (errors) {
      return res.status(400).json({ message: errors[0] })
    }
    return next()
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'server error' })
  }
}

const validations = {
  postContact,

}

export default validations
