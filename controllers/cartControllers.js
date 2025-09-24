import userModel from "../models/userModels.js"



const addToCart = async(req,res) => {
    try {
        const {userId, itemId} = req.body

        const userData =await userModel.findById(userId)
        let cartData = userData.cartData

        if(!userData){
            return res.json({success:false, message: 'Kullanıcı bulunamadı'})
        }

        if(cartData[itemId]){
            cartData[itemId] +=1;
        } else{
            cartData[itemId] =1;
        }

        await userModel.findByIdAndUpdate(userId, {cartData});
        res.json({success:true, message: "Ürün sepete eklendi"})
    } catch(error) {
        console.log(error);
        res.json({success:false, message:error.message})

    }

}

const updateCart = async(req,res) => {
    try {
        const {userId, itemId, quantity} = req.body

        const userData= await userModel.findById(userId)

        let cartData = await userData.cartData

        cartData[itemId] = quantity

        await userModel.findByIdAndUpdate(userId, {cartData})

        res.json({success:true, message: "Sepet güncellendi"})
    } catch (error) {
        console.log(error);
        res.json({success:false, message:error.message})
    }
}

const getUserCart = async(req,res) => {
    try {
        const {userId} =req.body;

        const userData = await userModel.findById(userId);
        if(!userData){
            return res.json({success:false, message: "Kullanıcı bulunamadı"})
        }

        const cartData = userData.cartData

        res.json({success:true, cartData})
    } catch (error) {
        console.log(error);
        res.json({success:false, message:error.message})
    }
}

export {addToCart, updateCart, getUserCart}