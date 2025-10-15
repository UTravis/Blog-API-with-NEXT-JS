import connect from "@/app/lib/db";
//import User from "@/app/lib/modals/users";
//import Category from "@/app/lib/modals/category";
import Blog from "@/app/lib/modals/blog";
import { Types } from "mongoose";
import { NextResponse } from "next/server";


export const GET = async (request: Request, context: {params: Promise<{id: string}>}) => {
    await connect();

    const {id} = await context.params;

    const blogId = id;

    const {searchParams} = new URL(request.url);
    const userId = searchParams.get("userId");
    const categoryId = searchParams.get("categoryId");

    if(!blogId || !Types.ObjectId.isValid(blogId))
    {
        return new NextResponse(JSON.stringify({message: "Invalid blog ID provided"}), {status: 400});
    }

    if(!userId || !Types.ObjectId.isValid(userId)){
        return new NextResponse(JSON.stringify({message: "Invalid or missing User Id provided"}), {status: 400});
    }

    if(!categoryId || !Types.ObjectId.isValid(categoryId))
    {
        return new NextResponse(JSON.stringify({message: "Invalid or missing category Id provided"}), {status: 400});
    }


    try {
        const blog = await Blog.findOne({
            _id: blogId,
            user: userId,
            category: categoryId
        })

        if(!blog){
            return new NextResponse(JSON.stringify({message: "Blog with id not found!"}), {status: 400});
        }

        return new NextResponse(JSON.stringify(blog), {status: 201});
    } catch (error) {
        console.error("Could not fetch blog", error);
        return new NextResponse(JSON.stringify({message: "Could not fetch blog!"}), {status: 500});
    }
}



export const PATCH = async (request: Request, context: {params: Promise<{id: string}>}) => {
    await connect();

    const {id} = await context.params;
    const blogId = id;

    const {searchParams} = new URL(request.url);
    const userId = searchParams.get("userId");
    const categoryId = searchParams.get("categoryId");

    if(!blogId || !Types.ObjectId.isValid(blogId))
    {
        return new NextResponse(JSON.stringify({message: "Invalid blog ID provided"}), {status: 400});
    }

    if(!userId || !Types.ObjectId.isValid(userId)){
        return new NextResponse(JSON.stringify({message: "Invalid or missing User Id provided"}), {status: 400});
    }

    if(!categoryId || !Types.ObjectId.isValid(categoryId))
    {
        return new NextResponse(JSON.stringify({message: "Invalid or missing category Id provided"}), {status: 400});
    }

    try {
        const {title, description} = await request.json();

        const newBlog = await Blog.findByIdAndUpdate(
            {_id: blogId},
            {title, description, user: userId, category: categoryId},
            {new: true}
        )

        return new NextResponse(JSON.stringify({message: "Blog updated successfully", newBlog}), {status: 201});
    } catch (error) {
        console.error("Could not patch blog", error);
        return new NextResponse(JSON.stringify({message: "Could not patch blog"}), {status: 500})
    }
}

export const DELETE = async(request: Request, context: {params: Promise<{id: string}>})  => {
    const {id} = await context.params;

    const blogId = id;

    const {searchParams} = new URL(request.url);
    const userId = searchParams.get("userId");
    const categoryId = searchParams.get("categoryId");

    if(!blogId || !Types.ObjectId.isValid(blogId))
    {
        return new NextResponse(JSON.stringify({message: "Invalid blog ID provided"}), {status: 400});
    }

    if(!userId || !Types.ObjectId.isValid(userId)){
        return new NextResponse(JSON.stringify({message: "Invalid or missing User Id provided"}), {status: 400});
    }

    if(!categoryId || !Types.ObjectId.isValid(categoryId))
    {
        return new NextResponse(JSON.stringify({message: "Invalid or missing category Id provided"}), {status: 400});
    }


    try {
        await Blog.findByIdAndDelete(blogId);
        return new NextResponse(JSON.stringify({message: "Blog deleted successfully"}), {status: 201});
    } catch (error) {
        console.error("Error deleting blog", error);
        return new NextResponse(JSON.stringify({message: "Could not delete blog"}), {status: 500})
    }

}