import express from 'express';
import { query, validationResult, body, matchedData, checkSchema, check  } from 'express-validator';
import { createUserValidationSchema } from './utils/validationSchemas.mjs'
import userRouter from './routes/users.mjs';
import productRouter from './routes/products.mjs';
import {PORT, mockUsers} from './utils/constants.mjs';
import cookieParser from "cookie-parser";
import session from 'express-session';
import passport from "passport";
import './strategies/local-strategy.mjs';
import mongoose from 'mongoose';

const app = express();

mongoose.connect("mongodb://localhost:27017/express_tutorial")
    .then(()=> console.log("Successfully connected to database"))
    .catch((err)=> console.log(`Error: ${err}`))

app.use(express.json());
app.use(cookieParser("helloworld"))
app.use(session({
    secret: 'noOneWillfindoutaboutthishahaha',
    saveUninitialized: false,
    resave: false,
    cookie: {
        maxAge: 60000*60,
    }
}))

app.use(passport.initialize());
app.use(passport.session());

const loggingMiddleware = (request, response, next) => {
    console.log(`${request.method} - ${request.url}`)
    next();
}

app.use(loggingMiddleware);
app.get('/',
    (request, response) => {
    console.log(request.session);
    console.log(request.session.id)
    request.session.visited = true;
    response.cookie('hello', 'world', { maxAge: 10000, signed: true})
    response.status(201).send({ msg: "Hello!"});
})

app.use(userRouter);

app.use(productRouter);

app.post('/api/auth', passport.authenticate('local'), (request, response) => {
    return response.send(200);
}
)

app.get('/api/auth/status', (request, response) => {
    return request.user ? response.send(request.user) : response.sendStatus(401)
}
)

app.post('/api/auth/logout', (request, response) => {
    if (!request.user) return response.sendStatus(401);
    request.logout((err)=> {
        if (err) return response.sendStatus(400);
        response.send(200);
    }
    )
}
)

app.post("/api/cart", (request, response) => {
    if (!request.session.user) return response.sendStatus(401);
    const { body: item } = request;

    const { cart } = request.session;
    if (cart){
        cart.push(item);
    }
    else {
        request.session.cart =[item];
    }
    return response.status(201).send(item);
})

app.get("/api/cart", (request, response) => {
    if (!request.session.user) return response.sendStatus(401);
    return response.status(request.session.cart ?? []);
})

app.listen(PORT, () => {
    console.log(`Running on Port ${PORT}`);
});


//localhost:3000
//localhost:3000/users
//localhost:3000/products?key=value&key2=value2