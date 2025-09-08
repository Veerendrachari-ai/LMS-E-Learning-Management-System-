import TryCatch from "../middleware/TryCatch.js";
import {Courses} from "../models/Courses.js"
import { Lecture } from "../models/Lecture.js";
import {User} from '../models/user.js'
import {rm} from 'fs';
import { promisify } from 'util'
import fs from 'fs'
// Admin can create Courses

export const createCourse = TryCatch(async (req, res) => {

  const {title, description, category, createdBy, duration, price} = req.body
  const image=req.file;

  await Courses.create({
    title,
    description,
    category,
    createdBy,
    image:image?.path,
    duration,
    price
  })


  res.status(201).json({
    message:"Course Created Sucessfully..."
  })


});


// Adding lectures by Admin


export const addLectures= TryCatch(async(req,res)=>{
  const course=await Courses.findById(req.params.id)

  if(!course)return res.status(404).json({
    message:"No Course With this Id "
  })
  const {title,description}=req.body

  const file=req.file

  const lecture=await Lecture.create({
    title,
    description,
    video:file?.path,
    course:course._id,

  });

  res.status(201).json({
    message:"Lecture Added Sucessfully",
    lecture,
  })


})


// delete Lecture

export const deleteLecture=TryCatch(async(req,res)=>{

  const lecture=await Lecture.findById(req.params.id)

  rm(lecture.video,()=>{
    console.log("Lecture is Deleted.....")
  })
await lecture.deleteOne()

res.json({
  message:"Lecture Deleted"
})


})

// delete Course

const unlinkAsync=promisify(fs.unlink)


export const deleteCourse=TryCatch(async(req,res)=>{
 const course=await Courses.findById(req.params.id)

 const lectures=await Lecture.find({course:course._id})

 await Promise.all(
  lectures.map(async(lecture)=>{
    await unlinkAsync(lecture.video);
    console.log("Video Deleted....")
  })
 )
   rm(course.image,()=>{
    console.log("Image is Deleted.....")
  })

  await Lecture.find({course:req.params.id}).deleteMany()

  await course.deleteOne()

  await User.updateMany({},{$pull:{subscription:req.params.id}});
  res.json({
    message:"Course Deleted...."
  })

})


//getting all ststistics 

export const getAllstats=TryCatch(async(req,res)=>{
  const totalCourses=(await Courses.find()).length;
  const totalLectures=(await Lecture.find()).length;
  const totalUser=(await User.find()).length;

  const stats={
    totalCourses,
    totalLectures,
    totalUser,
  }

  res.json({
    stats,
  })

})

export const getAllusers=TryCatch(async(req,res)=>{
  const users=await User.find({_id:{$ne:req.user._id}}).select(
    "-password"
  )

  res.json({users})
})
export const updateRole=TryCatch(async(req,res)=>{
  const user=await User.findById(req.params.id)

  if(user.role==="user"){
    user.role="admin"

    await user.save()
    return res.json({
      message:`${user.name} is Now ADMIN`,
    })
  }
   if(user.role==="admin"){
    user.role="user"

    await user.save()
    return res.json({
      message:`${user.name} is No Loger a ADMIN`,
    })
  }
})