import { Router } from "express";
import { query, validationResult, body, matchedData, checkSchema, check  } from 'express-validator';
import { createUserValidationSchema } from '../utils/validationSchemas.mjs'
import { mockUsers } from "../utils/constants.mjs";
import session from "express-session";
import { user } from "../mongoose/schemas/user.mjs"
import { hashPassword } from "../utils/helpers.mjs";

const router = Router();

const resolveUserIndexById = (request, response, next) => {
    const {
        body,
        params: { id },
    } = request
    const parsedId = parseInt(id);
    if (isNaN(parsedId)) return response.status(400).send( { msg: "Bad Request: Invalid ID"});

    const findUserIndex = mockUsers.findIndex(user => user.id===parsedId)
    if (findUserIndex===-1) if (isNaN(parsedId)) return response.status(400).send( { msg: "Bad Request: Invalid ID"});
    request.findUserIndex = findUserIndex;
    next();

}

router.get('/api/users', query("filter").isString().notEmpty().isLength({ min: 3, max: 10}), 
(request, response) => {
  console.log(request,session);
  console.log(request.session.id);
    const result = validationResult(request);
    console.log(request.query);
    const { query: {filter, value}, } = request
    if (!filter || !value) return response.send(mockUsers)
    else response.send(mockUsers.filter((user)=>user[filter].includes(value)))
});

router.post('/api/users',
  checkSchema(createUserValidationSchema),
async (request, response) => {
    const result = validationResult(request)
    if (!result.isEmpty()) return response.status(400).send({ error: result.array() })

    const data = matchedData(request);
    console.log(`Data: ${data}`)
    data.password = hashPassword(data.password);
    console.log(`Data after hashing: ${data}`)
    const newUser = new user(data);
    try {
      console.log("saving user into database")
      const savedUser = await newUser.save();
      return response.status(201).send(savedUser);
    } catch (err){
      return response.sendStatus(400);
    }
})

router.get('/api/users/:id', resolveUserIndexById, (request, response) => {
    const { findUserIndex } = request;
    const findUser = mockUsers[findUserIndex]
    if (!findUser) return response.status(404)
    return response.status(201).send(findUser);

}) 

router.put('/api/users/:id', resolveUserIndexById, (request, response) => {
    const { body, findUserIndex } = request;
    mockUsers[findUserIndex] = { id: mockUsers[findUserIndex].id, ...body}
    response.status(200).send(mockUsers[findUserIndex])

})

router.patch('/api/users/:id',resolveUserIndexById, (request, response) => {
    const { body, findUserIndex } = request;
    mockUsers[findUserIndex] = { ...mockUsers[findUserIndex], ...body}
    response.status(200).send(mockUsers[findUserIndex])

})

router.delete('/api/users/:id', resolveUserIndexById, (request, response) => {
    mockUsers.splice((user) => user.id = parsedId, 1);
    response.send(200);
});

export default router