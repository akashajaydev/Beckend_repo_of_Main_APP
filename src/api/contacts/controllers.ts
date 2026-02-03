import { Request, Response } from 'express'
import { type IContact, Contact } from './models'


async function postContact(req: Request, res: Response) {
  try {
    const {  name, email, phone,description,address } = req.body
    let _user = await Contact.findOne({
      $or: [{ email }],
    })
    if (_user) {
      return res.status(409).json({ message: 'contact already exist with this email/username' })
    }

    const user = await Contact.create({
      name,
      email,
      phone,
      address,
      description
    })
    return res.status(201).json({ user })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: 'server error' })
  }
}


const controllers = {
  postContact

}

export default controllers
