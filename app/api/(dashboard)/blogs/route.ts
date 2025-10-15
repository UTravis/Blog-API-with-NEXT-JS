import connect from "@/app/lib/db";
import Blog from "@/app/lib/modals/blog";
import User from "@/app/lib/modals/users";
import Category from "@/app/lib/modals/category";
import { FilterQuery, Types } from "mongoose";
import { NextResponse } from "next/server";
import { IBlog } from "@/app/lib/modals/blog";

export const GET = async (request: Request) => {
    await connect();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const categoryId = searchParams.get("categoryId");

    
    const searchKeywords = searchParams.get("keywords") as string;
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");


    try {
        //validates user id
        if(!userId || !Types.ObjectId.isValid(userId))
        {
            return new NextResponse(JSON.stringify({message: "Invalid or missing User Id provided"}), {status: 400});
        }

        const user = await User.findById(userId);
        if(!user){
            return new NextResponse(JSON.stringify({message: "User not found!"}), {status: 404});
        }
        //validated category id
        if(!categoryId || !Types.ObjectId.isValid(categoryId))
        {
            return new NextResponse(JSON.stringify({message: "Invalid or missing category Id provided"}), {status: 400});
        }

        const category = await Category.findById(categoryId);
        if(!category)
        {
            return new NextResponse(JSON.stringify({message: "Category not found!"}), {status: 404});
        }

        const filter: FilterQuery<IBlog> = {
            user: new Types.ObjectId(userId),
            category: new Types.ObjectId(categoryId),
        }


        // keyword search via search parameter
        if(searchKeywords){
            filter.$or = [
                {
                    title: {$regex: searchKeywords, $options: 'i'}
                },
                {
                    description: {$regex: searchKeywords, $options: 'i'}
                }
            ]
        }

        // sorting by date via query parameter
        if(startDate && endDate){
            filter.createdAt = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            }
        }else if(startDate){
            filter.createdAt = {
                $gte: new Date(startDate)
            }
        }else if(endDate) {
            filter.createdAt = {
                $lte: new Date(endDate)
            }
        }

        //pagination
        const skip = (page - 1) * limit;

        //const blogs = await Blog.find(filter);
        //const blogs = await Blog.find(filter).sort({ createdAt: "desc" }); //sorting asc or desc
        const blogs = await Blog.find(filter)
        .sort({ createdAt: "desc" })
        .skip(skip)
        .limit(limit);

        return new NextResponse(JSON.stringify(blogs), {status: 200});
        
    } catch (error) {
        console.error("Error encountered fetching blogs", error);
        return new NextResponse(JSON.stringify({message: "Could not fetch blogs"}), {status: 500})
    }
}


export const POST = async (request: Request) => {
    await connect();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const categoryId = searchParams.get("categoryId");

    try {
        if(!userId || !Types.ObjectId.isValid(userId)){
            return new NextResponse(JSON.stringify({message: "Invalid or missing User Id provided"}), {status: 400});
        }

        const user = await User.findById(userId);
        if(!user){
            return new NextResponse(JSON.stringify({message: "User not found!"}), {status: 404});
        }
        //validated category id
        if(!categoryId || !Types.ObjectId.isValid(categoryId))
        {
            return new NextResponse(JSON.stringify({message: "Invalid or missing category Id provided"}), {status: 400});
        }

        const category = await Category.findById(categoryId);
        if(!category)
        {
            return new NextResponse(JSON.stringify({message: "Category not found!"}), {status: 404});
        }

        const {title, description} = await request.json();

        const blog = await new Blog({title, description, user: new Types.ObjectId(userId), category: new Types.ObjectId(categoryId)});
        await blog.save();

        return new NextResponse(JSON.stringify({message: "Blog created successfulyy", blog}), {status: 200})


    } catch (error) {
        console.error("Error posting blog", error);
        return new NextResponse(JSON.stringify({message: "Could not post blog"}), {status: 500})
    }


}