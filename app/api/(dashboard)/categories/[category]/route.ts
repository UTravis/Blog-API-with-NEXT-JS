import connect from "@/app/lib/db";
import Category from "@/app/lib/modals/category";
import User from "@/app/lib/modals/users";
import { Types } from "mongoose";
import { NextResponse } from "next/server"

export const PATCH = async (request: Request, context: {params: Promise<{category: string}>}) => {
    const {searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    const {category} = await context.params;
    const categoryId = category;

    await connect();

    try {
        if(!userId || !Types.ObjectId.isValid(userId)){
            return new NextResponse(JSON.stringify({message: "Invalid user ID"}), {status: 400})
        }

        if(!categoryId || !Types.ObjectId.isValid(categoryId)){
            return new NextResponse(JSON.stringify({message: "Invalid category ID"}), {status: 400})
        }

        const user = await User.findById(userId);
        if(!user){
            return new NextResponse(JSON.stringify({message: "User not found"}), {status: 404})
        }

        const category = await Category.findOne(
            {_id: categoryId, user: userId}
        );

        if(!category){
            return new NextResponse(JSON.stringify({message: "Category with that user ID not found"}), {status: 500})
        }

        const body = await request.json();
        const { name } = body;    

        const updatedCategory = await Category.findByIdAndUpdate(
            categoryId,
            {name},
            {new: true}
        );

       return new NextResponse(JSON.stringify({message: "Category updated", updatedCategory}), {status:200});


    } catch (error) {
        console.error("Error encountered:", error);
        return new NextResponse(JSON.stringify({message: "Could not update category", error}), {status: 500});
    }
}


export const DELETE = async (request: Request, context: {params: Promise<{category: string}>}) => {
    const {category} = await context.params;
    const categoryId = category;

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    await connect();

    try {
        if(!userId || !Types.ObjectId.isValid(userId)){
            return new NextResponse(JSON.stringify({message: "Invalid user ID provided"}), {status: 400});
        }

        const user =  await User.findById(userId);
        if(!user){
            return new NextResponse(JSON.stringify({message: "User with ID not found!"}), {status: 404});
        }

        if(!categoryId || !Types.ObjectId.isValid(userId)){
            return new NextResponse(JSON.stringify({message: "Invalid Category ID provided"}), {status: 400});
        }

        const category = await Category.findOne(
            {_id: categoryId, user: userId}
        );

        if(!category){
            return new NextResponse(JSON.stringify({message: "Category with that user ID not found"}), {status: 404});
        }

        await Category.findByIdAndDelete(categoryId);

        return new NextResponse(JSON.stringify({message: "Category was deleted", category}), {status: 200})
    } catch (error) {
        console.error("Issue with deleting category", error);
        return new NextResponse(JSON.stringify({message: "Could not delete category", error}))
    }


}