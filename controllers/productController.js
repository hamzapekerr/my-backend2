import productModel from '../models/productModels.js'
import {v2 as cloudinary} from 'cloudinary'








const addProduct = async(req, res) => {
    try {
        const {name, price, description, category} = req.body

        const image = req.file;
        let imageUrl = "";

        if(image){
            let result = await cloudinary.uploader.upload(image.path, {resource_type: "image"})
            imageUrl = result.secure_url
        }else {
            imageUrl = "https://via.placeholder.com/150"
        }

        // if(!image){
        //     return res.json({success:false, message: "Lütfen bir resim yükleyin"})
        // }

        // let result = await cloudinary.uploader.upload(image.path, {resource_type: "image"})

        const productData = {
            name,description,category,price: Number(price),
            image: imageUrl,
            // image: result.secure_url,
            date: Date.now()
        }

        console.log(productData);

        const product = new productModel(productData)
        await product.save();

        res.json({success:true, message: "Ürün başarıyla eklendi"})

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });

    }
}

const listProduct = async(req, res) => {
    try {
        const products = await productModel.find({})
        res.json({success:true, products})

    } catch (error) {
        console.log(error);
        res.json({success:false, message:error.message})
        
    }
}

const removeProduct = async(req, res) => {
    try {
        await productModel.findByIdAndDelete(req.body._id)
        res.json({success:true, message: "Ürün kaldırıldı"})

    } catch (error) {
        console.log(error)
        res.json({success:false, message: error.message})
        
    }
}


const singleProduct = async(req, res) => {
    try {
        const {productId} = req.body;

        const product = await productModel.findById(productId)
        res.json({success:true, product})

    } catch (error) {
        console.log(error)
        res.json({success:false, message: error.message})
        
    }
}




export const updateProductPrice = async (req, res) => {
  try {
    const { _id, price } = req.body

    if (!_id || !price) {
      return res.json({ success: false, message: "Eksik tuşlama" })
    }

    await productModel.findByIdAndUpdate(_id, { price })

    res.json({ success: true, message: "Ürün fiyatı güncellendi" })
  } catch (error) {
    console.error(error)
    res.json({ success: false, message: error.message })
  }
}

export {addProduct, listProduct, removeProduct, singleProduct}