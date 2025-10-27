// Facebook User Data Deletion Status Check
// エンドポイント: GET /facebook-data-deletion-status?id={confirmation_code}

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

serve(async (req) => {
  // CORS対応
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  try {
    // 環境変数取得
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Supabaseクライアント作成
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // クエリパラメータから確認コードを取得
    const url = new URL(req.url);
    const confirmationCode = url.searchParams.get("id");

    if (!confirmationCode) {
      return new Response(
        JSON.stringify({ error: "Missing confirmation code" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // データ削除ログからステータスを取得
    const { data, error } = await supabase
      .from("autopost_data_deletion_logs")
      .select("status, completed_at, error_message")
      .eq("confirmation_code", confirmationCode)
      .single();

    if (error || !data) {
      return new Response(
        JSON.stringify({ error: "Deletion request not found" }),
        {
          status: 404,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
        }
      );
    }

    // レスポンス返却
    return new Response(
      JSON.stringify({
        confirmation_code: confirmationCode,
        status: data.status,
        completed_at: data.completed_at,
        error_message: data.error_message,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  } catch (error) {
    console.error("Error checking deletion status:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
});
