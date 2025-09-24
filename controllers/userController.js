import userModel from '../models/userModels.js'
import validator from "validator"
import bcrypt from "bcrypt"
import jwt from 'jsonwebtoken'

const createToken = (id) => {
    return jwt.sign({id}, process.env.JWT_SECRET)
}

const loginUser = async (req, res)=> {
    
    try {
        const {email, password} = req.body;
        const user = await userModel.findOne({email});

        if(!user){
            return res.status(404).json({error: "Kullanıcı bulunamadı"})
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if(isMatch){
            const token = createToken(user._id);
            res.json({success:true, message: "Giriş Başarılı", token})
        }
        else {
            res.json({success:false, message: "Hatalı Şifre"})
        }

    } catch (error) {
        console.log(error);
        res.json({success:false, message:error.message})

    }
}

const registerUser = async(req, res)=> {
    
    try {
        const {name, email, password} = req.body;

        const exists = await userModel.findOne({email});
        if(exists) {
            return res.status(400).json({message: "Bu kullanıcı zaten kayıtlı"})
        }

        if(!validator.isEmail(email)){
            return res.status(400).json({success:false, message: "Geçersiz email adres"})
        }

        if(password.length < 8){
            return res.status(400).json({success:false, message: "Lütfen güçlü bir şifre girin"})
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        const newUser = new userModel({
            name, email, password: hashedPassword
        })

        const user = await newUser.save()

        const token = createToken(user._id)
        res.json({success:true, message: "Hesap başarıyla oluşturuldu", token})

    } catch (error) {
        console.log(error);
        res.json({success:false, message: error.message})

    }
}

const adminLogin = async (req, res)=> {
    try {
        const {email, password} = req.body

        if(email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD){
            const token = jwt.sign(email+password, process.env.JWT_SECRET)
            res.json({success:true, token})
        } else {
            res.json({success:false, message: 'Hatalı giriş bilgileri'})
        }

    } catch (error) {
        console.log(error)
        res.json({success:false, message: error.message})

    }
}

export {loginUser, registerUser, adminLogin}