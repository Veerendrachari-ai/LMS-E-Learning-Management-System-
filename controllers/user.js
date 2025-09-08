import {User} from "../models/user.js"
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import sendMail from "../middleware/sendMail.js"
import TryCatch from "../middleware/TryCatch.js"


export const register=TryCatch(async(req,res)=>{


     const {email,name,password}=req.body

    let user=await User.findOne({email});

    const hashpassword=await bcrypt.hash(password,10)


    if(user){
        return res.status(400).json({
            message:"User Aleready exists"
        })
    }

    user={
        name,
        email,
        password:hashpassword,

    }

    const otp=Math.floor(Math.random()*1000000);
    const activationToken=jwt.sign({
        user,
        otp,
    },process.env.Activation_Secret,{
        expiresIn:"5m"
    });


    const data={
        name,
        otp,
    };
    
   await sendMail(
    email,
    "E-Learning ",
    data,
   )
res.status(200).json({
    message:'Otp Send to Mail',
    activationToken,
})

})

export const verifyUser=TryCatch(async(req,res)=>{
const {otp,activationToken}=req.body

const verify=jwt.verify(activationToken,process.env.Activation_Secret)
if(!verify) return res.status(400).json({
    message:"Otp Expired"
});

if(verify.otp !== otp) return res.status(400).json({
    message:"You Can't Cheat me Ok..."
});

await User.create({
    name:verify.user.name,
    email:verify.user.email,
    password:verify.user.password,

})

res.json({
    message:"Sucessfully registered..!"
})

})


export const loginUser= TryCatch(async(req,res)=>{
    const {email,password}=req.body

    const user=await User.findOne({email})

    if(!user) return res.status(400).json({
        message:"No User With This Email..",

    })

    const mathPassword=await bcrypt.compare(password,user.password);
    if(!mathPassword) return res.status(400).json({
        message:"Wrong PassWord"
    })

    const token=await jwt.sign({_id:user._id},process.env.JWT_SEC,{
        expiresIn:"15d",
    });
   res.json({
  message: "Welcome Back " + user.name,
  token,
  user
});

})

export const myProfile=TryCatch(async(req,res)=>{
    const user=await User.findById(req.user._id)

    res.json({
        user
    });
})