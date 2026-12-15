import { NextRequest,NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
export async function GET(){
 const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:"Нэвтрэх шаардлагатай."},{status:401});
 const {data,error}=await supabase.from("watchlist").select("imdb_id,title,poster_url,created_at").eq("user_id",user.id).order("created_at",{ascending:false});
 if(error)return NextResponse.json({error:"Жагсаалт уншиж чадсангүй."},{status:500});
 return NextResponse.json({items:data||[]});
}
export async function POST(request:NextRequest){
 const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:"Нэвтрэх шаардлагатай."},{status:401});
 const b=await request.json().catch(()=>null);
 if(typeof b?.imdb_id!=="string"||typeof b?.title!=="string"||b.imdb_id.length>32||b.title.length>250)return NextResponse.json({error:"Мэдээлэл буруу байна."},{status:400});
 const {error}=await supabase.from("watchlist").upsert({user_id:user.id,imdb_id:b.imdb_id,title:b.title,poster_url:typeof b.poster_url==="string"?b.poster_url.slice(0,1000):null},{onConflict:"user_id,imdb_id"});
 if(error)return NextResponse.json({error:"Жагсаалтад хадгалж чадсангүй."},{status:500});
 return NextResponse.json({ok:true});
}
export async function DELETE(request:NextRequest){
 const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:"Нэвтрэх шаардлагатай."},{status:401});
 const id=request.nextUrl.searchParams.get("id");if(!id)return NextResponse.json({error:"Киноны ID шаардлагатай."},{status:400});
 const {error}=await supabase.from("watchlist").delete().eq("user_id",user.id).eq("imdb_id",id);
 if(error)return NextResponse.json({error:"Жагсаалтаас хасаж чадсангүй."},{status:500});
 return NextResponse.json({ok:true});
}
