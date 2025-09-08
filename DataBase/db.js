import mongoose  from "mongoose";

export const connectDb=async()=>{
    try{
        await mongoose.connect(process.env.DB)
        console.log("DataBase Connect ayindhi rooooo..😍😍😍")

    }
    catch(error)
    {
        console.log("Database looo error vachindhi😢😢😢😢😢 ",error)
    }
}