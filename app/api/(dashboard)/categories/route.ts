import connect from "@/app/lib/db";
import Category from "@/app/lib/modals/category";
import User from "@/app/lib/modals/users";
import { Types } from "mongoose";
import { NextResponse } from "next/server"

// GET api/categories?userId=...
export const GET = async (request: Request) => {
    const {searchParams} = new URL(request.url);
    const userId = searchParams.get("userId");

    await connect();

    if(!userId || !Types.ObjectId.isValid(userId)){
        return new NextResponse(JSON.stringify({message: "Invalid user ID"}), {status: 400})
    };

    try {
        const user = await User.findById(userId);
        if(!user){
            return new NextResponse(JSON.stringify({message: "User not founf"}), {status: 404});
        }

        const categories = await Category.find({user: new Types.ObjectId(userId)});
        return new NextResponse(JSON.stringify(categories), {status: 200})
    } catch (error) {
        console.error("Error fetching categories:", error);
        return new NextResponse(JSON.stringify({message: "Error in finding categories", error}), {status: 500})
    }
}


// POST api/categories?userId=...
export const POST = async (request: Request) => {
    const {searchParams} = new URL(request.url);
    const userId = searchParams.get("userId");
    
    await connect();

    if(!userId || !Types.ObjectId.isValid(userId)){
        return new NextResponse(JSON.stringify({message: "Invalid user ID"}), {status: 400})
    }

    try {
        const user = await User.findById(userId);
        if(!user){
            return new NextResponse(JSON.stringify({message: "User not found"}), {status: 404})
        }

        const {name} = await request.json();

        const category = await new Category(
            {name, user: new Types.ObjectId(userId)}
        )

        await category.save();

        return new NextResponse(JSON.stringify({message: "Category created successfully", category}), {status: 201})
        
    } catch (error) {
        console.error("Error creating category:", error);
        return new NextResponse(JSON.stringify({message: "Error in creating category", error}), {status: 500})
    }
}