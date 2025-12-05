import { NextRequest, NextResponse } from "next/server"
import { query, execute } from "@/lib/db"

export async function GET(
  request: NextRequest,
  { params }: { params: { postId: string } }
) {
  try {
    const comments = await query(`
      SELECT 
        c.*,
        u.username,
        u.full_name as author_name,
        u.avatar_url
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.post_id = ?
      ORDER BY c.created_at DESC
    `, [params.postId])

    return NextResponse.json(comments)
  } catch (error) {
    console.error("Error fetching comments:", error)
    return NextResponse.json(
      { error: "Erro ao buscar comentários" },
      { status: 500 }
    )
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { postId: string } }
) {
  try {
    const { userId, content } = await request.json()

    if (!userId || !content || !content.trim()) {
      return NextResponse.json(
        { error: "Conteúdo é obrigatório" },
        { status: 400 }
      )
    }

    // Inserir comentário usando execute para obter insertId
    const result = await execute(
      `INSERT INTO comments (post_id, user_id, content) 
       VALUES (?, ?, ?)`,
      [params.postId, userId, content.trim()]
    )

    // Buscar o comentário inserido com informações do usuário
    const comments = await query(`
      SELECT 
        c.*,
        u.username,
        u.full_name as author_name,
        u.avatar_url
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `, [result.insertId])

    const newComment = comments[0]

    // Atualizar contador de comentários do post
    await execute(
      `UPDATE posts SET comments_count = comments_count + 1 WHERE id = ?`,
      [params.postId]
    )

    return NextResponse.json(newComment)
  } catch (error) {
    console.error("Error creating comment:", error)
    return NextResponse.json(
      { error: "Erro ao criar comentário" },
      { status: 500 }
    )
  }
}