import {clerkMiddleware} from "@clerk/nextjs/server";
import {NextResponse} from "next/server";
export default clerkMiddleware(async(auth,req)=>{if(req.nextUrl.pathname.startsWith("/admin")){const {userId}=await auth();if(!userId)return NextResponse.redirect(new URL("/sign-in",req.url));if(!process.env.ADMIN_USER_ID||userId!==process.env.ADMIN_USER_ID)return new NextResponse("Forbidden",{status:403})}});
export const config={matcher:["/admin/:path*","/sign-in/:path*"]};