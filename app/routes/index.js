import Auth from './auth.js';
import express from "express";
import { Verify, VerifyRole } from "../middleware/verify.js";
import { Logout } from '../controllers/auth.js';


const Router=(server)=>{
    server.use('/app/auth', Auth);

    server.get('/app',(req,res)=>{
        try {
            res.status(200).json({
                status:"success",
                data:[],
                message:"welcome to api"
            });

            
        } catch (error) {
            res.status(500).json({
                status:"failed",
                data:[],
                message:"Internal Server Error"
            });
        }
    })
    server.get("/app/user", Verify, (req, res) => {
        res.status(200).json({
            status: "success",
            message: "Welcome to the your Dashboard!",
        });
    });
    server.get("/app/admin",Verify, VerifyRole, (req, res) => {
        res.status(200).json({
            status: "success",
            message: "Welcome to the your Dashboard!",
        });
    });
    server.get('/logout', Logout);

    
}




export default Router;
