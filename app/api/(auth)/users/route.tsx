import connect from "@/app/lib/db"
import User from "@/app/lib/modals/users";
import { NextResponse } from "next/server";
import { Types } from "mongoose";

const ObjectId = Types.ObjectId;

export const GET = async () => {
    //return new NextResponse("Hello, This is my first API!");
    //console.log("MONGODB_URI:", process.env.MONGODB_URI);

    try {
        await connect();

        const users = await User.find();
        return new NextResponse(JSON.stringify(users), {status: 200});
    }catch (error) {
        console.error("Error in fetching users", error);
        return new NextResponse("Error in fetching users " + error, {status: 500});
    }
}

export const POST = async (request: Request) => {
    try {
        const post = await request.json();
        await connect();

        const newUser = new User(post);
        await newUser.save();

        return new NextResponse(JSON.stringify({message: "User created", user: newUser}), {status: 201});
    }catch (error) {
        console.error("Error in creating user", error);
        return new NextResponse("Error in creating user " + error, {status: 500} );
    }
}

export const PATCH = async (request: Request) => {
    try {
        const {userId, newUsername} = await request.json();
        await connect();

        if(!userId || !newUsername) {
            return new NextResponse("UserId or newUsername missing", {status: 400});
        }

        if(!Types.ObjectId.isValid(userId)){
            return new NextResponse("Invalid userId", {status: 400});
        }

        const updatedUser = await User.findByIdAndUpdate(
            {_id: new ObjectId(userId)},
            {username: newUsername},
            {new: true}
        );

        if(!updatedUser) {
            return new NextResponse("User not found", {status: 404});
        }

        return new NextResponse(JSON.stringify({message: "Username updated", user: updatedUser}), {status: 200});

    }catch (error) {
        return new NextResponse("Error in updating username " + error, {status: 500} );
    }
}

export const DELETE = async (request: Request) => {
    try {
        const {searchParams} = new URL(request.url);
        const userId =  searchParams.get("userId");

        if(!userId) {
            return new NextResponse("UserId missing", {status: 400});
        }

        if(!Types.ObjectId.isValid(userId)){
            return new NextResponse("Invalid userId", {status: 400});
        }

        await connect();

        const deletedUser = await User.findByIdAndDelete( new Types.ObjectId(userId) );

        if(!deletedUser) {
            return new NextResponse("User not found", {status: 404});
        }

        return new NextResponse(JSON.stringify({message: "User deleted", user: deletedUser}), {status: 200});
    }catch (error) {
        return new NextResponse("Error in deleting user " + error, {status: 500} );
    }
}
