import { Router } from "express";
import { query, validationResult, body, matchedData, checkSchema, check  } from 'express-validator';
import { createUserValidationSchema } from '../utils/validationSchemas.mjs'

const router = Router();

router.get('/api/products', (request, response) => {
  console.log(request.cookies)
  if (request.signedCookies.hello && request.signedCookies.hello==="world"){
    return response.send(
        { id: 123, name: 'chicken breast', price: '$40.00'}
    )
  }
    response.status(403).send(
        { msg: "Sorry you need the correct cookie"}
    )
});

export default router