import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const q = searchParams.get("q")

    if (!q || q.trim().length < 2) {
      return NextResponse.json([])
    }

    const searchTerm = `%${q}%`

    const [users, posts] = await Promise.all([
      query("SELECT id, full_name, username, avatar_url FROM users WHERE full_name LIKE ? OR username LIKE ? LIMIT 5", [
        searchTerm,
        searchTerm,
      ]),
      query("SELECT id, content as title, user_id FROM posts WHERE content LIKE ? LIMIT 5", [searchTerm]),
    ])

    const results = [
      ...(Array.isArray(users)
        ? users.map((u: any) => ({
            id: u.id,
            name: u.full_name,
            username: u.username,
            avatar_url: u.avatar_url,
            type: "user",
          }))
        : []),
      ...(Array.isArray(posts)
        ? posts.map((p: any) => ({
            id: p.id,
            title: p.title.substring(0, 50),
            preview: p.title,
            type: "post",
          }))
        : []),
    ]

    return NextResponse.json(results)
  } catch (error) {
    console.error("[v0] Search error:", error)
    return NextResponse.json({ error: "Search failed" }, { status: 500 })
  }
}
