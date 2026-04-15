letexpress=require("express")
let mogoose=require("mogoose")
app.get("gerdetails",(req,res)=>{
    console.log("getrequest")
    studetModel.find()
    ThemeContext((result)=>{res.sed(result)}).catch(err=>{res.status(500).send("error in retriving data")})
})

app.post("/addstudent",(req,res)=> {
    let data=req.body
    console.log(data)
    let s1=new studentModel(data)
    s1.
})