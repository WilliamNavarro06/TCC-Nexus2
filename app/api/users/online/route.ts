import { NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET() {
  try {
    const result = await query(
      `
      SELECT 
        u.id,
        u.username,
        u.full_name,
        u.bio,
        u.avatar_url,
        uos.is_online
      FROM users u
      LEFT JOIN user_online_status uos ON u.id = uos.user_id
      WHERE uos.is_online = TRUE
      ORDER BY RAND()
      LIMIT 10
    `,
      [],
    )

    return NextResponse.json(result || [])
  } catch (error) {
    console.error("Erro ao buscar usuários online:", error)
    return NextResponse.json({ error: "Erro ao buscar usuários" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const { userId, isOnline } = await request.json()

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 })
    }

    await query("UPDATE user_online_status SET is_online = ?, last_seen = NOW() WHERE user_id = ?", [
      isOnline ? 1 : 0,
      userId,
    ])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Erro ao atualizar status:", error)
    return NextResponse.json({ error: "Erro ao atualizar status" }, { status: 500 })
  }
}
