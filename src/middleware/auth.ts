import type { NextFunction, Request, Response } from "express";

const auth = (req:Request, res:Response, next:NextFunction) => {
    //check if token exist
const token =req.headers.authorization 
if(!token){
    res.status(401).json({
        success:false,
        message:"Unauthorized acess"
    })
}
//   console.log(req.headers.authorization);
  next();
};

export default auth;
