import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request:NextRequest){
  const supabase=await createSupabaseServerClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:"Нэвтрэх шаардлагатай."},{status:401});
  const id=request.nextUrl.searchParams.get("id");
  let query=supabase.from("watch_progress").select("imdb_id,position_seconds,duration_seconds,updated_at").eq("user_id",user.id).order("updated_at",{ascending:false}).limit(50);
  if(id)query=query.eq("imdb_id",id);
  const {data,error}=await query;
  if(error)return NextResponse.json({error:"Үзсэн түүхийг уншиж чадсангүй."},{status:500});
  return NextResponse.json({items:data||[]});
}
export async function PUT(request:NextRequest){
  const supabase=await createSupabaseServerClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:"Нэвтрэх шаардлагатай."},{status:401});
  const body=await request.json().catch(()=>null);
  const imdb_id=typeof body?.imdb_id==="string"?body.imdb_id.slice(0,32):"";
  const position_seconds=Number(body?.position_seconds);
  const duration_seconds=body?.duration_seconds==null?null:Number(body.duration_seconds);
  if(!imdb_id||!Number.isInteger(position_seconds)||position_seconds<0||position_seconds>86400||!(duration_seconds===null||(Number.isInteger(duration_seconds)&&duration_seconds>=0&&duration_seconds<=86400)))
    return NextResponse.json({error:"Хугацааны мэдээлэл буруу байна."},{status:400});
  const {error}=await supabase.from("watch_progress").upsert({user_id:user.id,imdb_id,position_seconds,duration_seconds,updated_at:new Date().toISOString()},{onConflict:"user_id,imdb_id"});
  if(error)return NextResponse.json({error:"Үзсэн түүх хадгалж чадсангүй."},{status:500});
  return NextResponse.json({ok:true});
}
export async function DELETE(request:NextRequest){
  const supabase=await createSupabaseServerClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:"Нэвтрэх шаардлагатай."},{status:401});
  const id=request.nextUrl.searchParams.get("id");
  if(!id)return NextResponse.json({error:"Киноны ID шаардлагатай."},{status:400});
  const {error}=await supabase.from("watch_progress").delete().eq("user_id",user.id).eq("imdb_id",id);
  if(error)return NextResponse.json({error:"Түүх устгаж чадсангүй."},{status:500});
  return NextResponse.json({ok:true});
}
