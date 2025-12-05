import { type NextRequest, NextResponse } from "next/server"
import { getSavedPosts, savePost } from "@/lib/db-utils"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")
    const limit = Number.parseInt(searchParams.get("limit") || "20")
    const offset = Number.parseInt(searchParams.get("offset") || "0")

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 })
    }

    const posts = await getSavedPosts(Number.parseInt(userId), limit, offset)
    return NextResponse.json(posts)
  } catch (error) {
    console.error("Error fetching saved posts:", error)
    return NextResponse.json({ error: "Failed to fetch saved posts" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, postId } = body

    if (!userId || !postId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const success = await savePost(Number.parseInt(userId), Number.parseInt(postId))
    return NextResponse.json({ success })
  } catch (error) {
    console.error("Error saving post:", error)
    return NextResponse.json({ error: "Failed to save post" }, { status: 500 })
  }
}
