import express from 'express';
import { query, validationResult, body, matchedData } from 'express-validator';

const app = express();

app.use(express.json());

const loggingMiddleware = (request, response, next) => {
    console.log(`${request.method} - ${request.url}`)
    next();
}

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

const PORT = process.env.PORT || 3000;

const mockUsers = [
        { id: 1, username: 'anson', displayName: 'Anson'},
        { id: 2, username: 'jack', displayName: 'Jack'},
        { id: 3, username: 'adam', displayName: 'Adams'},
        { id: 4, username: 'tina', displayName: 'Tina'},
        { id: 5, username: 'henry', displayName: 'Henry'},
        { id: 6, username: 'marilyn', displayName: 'Marilyn'},
        { id: 7, username: 'jason', displayName: 'Jason'}
    ]

app.use(loggingMiddleware);
app.get('/',
    (request, response) => {
    response.status(201).send({ msg: "Hello!"});
})

app.get('/api/users', query("filter").isString().notEmpty().isLength({ min: 3, max: 10}), (request, response) => {
    const result = validationResult(request);
    console.log(request.query);
    const { query: {filter, value}, } = request
    if (!filter || !value) return response.send(mockUsers)
    else response.send(mockUsers.filter((user)=>user[filter].includes(value)))
});

app.post('/api/users', [body("username")
.notEmpty()
.withMessage("Username cannot be empty")
.isLength({ min: 5, max: 32})
.withMessage("Username must be between 5 and 32 characters in length"),
body("displayName").notEmpty()],
(request, response) => {
    const result = validationResult(request);
    console.log(result);
    if (result.notEmpty()){
        return response.status(400).send({ errors: result.array()})
    }
    const data = matchedData(request);
    const newUser = { id: mockUsers[mockUsers.length-1].id + 1, ...data }
    mockUsers.push(newUser)
    return response.status(201).send(newUser);
})

app.get('/api/products', (request, response) => {
    response.send(
        { id: 123, name: 'chicken breast', price: '$40.00'}
    )
});

app.get('/api/users/:id', resolveUserIndexById, (request, response) => {
    const { findUserIndex } = request;
    const findUser = mockUsers[findUserIndex]
    if (!findUser) return response.status(404)
    return response.status(201).send(findUser);

}) 

app.put('/api/users/:id', resolveUserIndexById, (request, response) => {
    const { body, findUserIndex } = request;
    mockUsers[findUserIndex] = { id: mockUsers[findUserIndex].id, ...body}
    response.status(200).send(mockUsers[findUserIndex])

})

app.patch('/api/users/:id',resolveUserIndexById, (request, response) => {
    const { body, findUserIndex } = request;
    mockUsers[findUserIndex] = { ...mockUsers[findUserIndex], ...body}
    response.status(200).send(mockUsers[findUserIndex])

})

app.delete('/api/users/:id', resolveUserIndexById, (request, response) => {
    mockUsers.splice((user) => user.id = parsedId, 1);
    response.send(200);
});


app.listen(PORT, () => {
    console.log(`Running on Port ${PORT}`);
});


//localhost:3000
//localhost:3000/users
//localhost:3000/products?key=value&key2=value2