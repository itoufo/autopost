// Facebook User Data Deletion Callback
// エンドポイント: POST /facebook-data-deletion

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

// Facebook signed_requestのデコード
function parseSignedRequest(signedRequest: string, appSecret: string): any {
  const [encodedSig, payload] = signedRequest.split(".", 2);

  // Base64 URLデコード
  const sig = base64UrlDecode(encodedSig);
  const data = JSON.parse(new TextDecoder().decode(base64UrlDecode(payload)));

  // 署名検証（HMAC-SHA256）
  const expectedSig = hmacSha256(appSecret, payload);

  if (sig !== expectedSig) {
    throw new Error("Invalid signature");
  }

  return data;
}

// Base64 URL デコード
function base64UrlDecode(str: string): Uint8Array {
  // URL-safe base64をstandard base64に変換
  str = str.replace(/-/g, "+").replace(/_/g, "/");
  // パディング追加
  while (str.length % 4) {
    str += "=";
  }
  return Uint8Array.from(atob(str), (c) => c.charCodeAt(0));
}

// HMAC-SHA256
async function hmacSha256(key: string, data: string): Promise<string> {
  const encoder = new TextEncoder();
  const keyData = encoder.encode(key);
  const dataBuffer = encoder.encode(data);

  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign("HMAC", cryptoKey, dataBuffer);
  return btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "");
}

// ユーザーデータを削除
async function deleteUserData(supabase: any, facebookUserId: string): Promise<void> {
  // 1. autopost_accountsからFacebook User IDに紐づくアカウントを取得
  const { data: accounts, error: fetchError } = await supabase
    .from("autopost_accounts")
    .select("id")
    .eq("facebook_user_id", facebookUserId);

  if (fetchError) {
    console.error("Error fetching accounts:", fetchError);
    throw new Error("Failed to fetch accounts");
  }

  if (!accounts || accounts.length === 0) {
    console.log(`No accounts found for Facebook User ID: ${facebookUserId}`);
    return;
  }

  const accountIds = accounts.map((acc: any) => acc.id);

  // 2. 関連データを削除
  // 2-1. ハッシュタグデータ削除
  await supabase
    .from("autopost_hashtags")
    .delete()
    .in("account_id", accountIds);

  // 2-2. 投稿データ削除
  await supabase
    .from("autopost_posts")
    .delete()
    .in("account_id", accountIds);

  // 2-3. プロフィール履歴削除
  await supabase
    .from("autopost_account_profiles")
    .delete()
    .in("account_id", accountIds);

  // 2-4. アカウント削除
  const { error: deleteError } = await supabase
    .from("autopost_accounts")
    .delete()
    .in("id", accountIds);

  if (deleteError) {
    console.error("Error deleting accounts:", deleteError);
    throw new Error("Failed to delete accounts");
  }

  console.log(`Successfully deleted data for Facebook User ID: ${facebookUserId}`);
}

serve(async (req) => {
  // CORS対応
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  try {
    // 環境変数取得
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const appSecret = Deno.env.get("INSTAGRAM_APP_SECRET")!;
    const functionUrl = Deno.env.get("FUNCTION_URL") || supabaseUrl.replace(".supabase.co", ".functions.supabase.co");

    // Supabaseクライアント作成
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // リクエストボディ取得
    const formData = await req.formData();
    const signedRequest = formData.get("signed_request") as string;

    if (!signedRequest) {
      return new Response(
        JSON.stringify({ error: "Missing signed_request" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // signed_requestをデコード
    const data = parseSignedRequest(signedRequest, appSecret);
    const facebookUserId = data.user_id;

    if (!facebookUserId) {
      return new Response(
        JSON.stringify({ error: "Missing user_id in signed_request" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // 確認コード生成
    const confirmationCode = crypto.randomUUID();

    // データ削除ログに記録
    const { error: logError } = await supabase
      .from("autopost_data_deletion_logs")
      .insert({
        facebook_user_id: facebookUserId,
        confirmation_code: confirmationCode,
        status: "processing",
        requested_at: new Date().toISOString(),
      });

    if (logError) {
      console.error("Error logging deletion request:", logError);
      throw new Error("Failed to log deletion request");
    }

    // ユーザーデータを削除
    try {
      await deleteUserData(supabase, facebookUserId);

      // ステータスを完了に更新
      await supabase
        .from("autopost_data_deletion_logs")
        .update({
          status: "deleted",
          completed_at: new Date().toISOString(),
        })
        .eq("confirmation_code", confirmationCode);
    } catch (error) {
      // エラー時はステータスを失敗に更新
      await supabase
        .from("autopost_data_deletion_logs")
        .update({
          status: "failed",
          error_message: error.message,
          completed_at: new Date().toISOString(),
        })
        .eq("confirmation_code", confirmationCode);

      throw error;
    }

    // レスポンス返却
    const statusUrl = `${functionUrl}/facebook-data-deletion-status?id=${confirmationCode}`;

    return new Response(
      JSON.stringify({
        url: statusUrl,
        confirmation_code: confirmationCode,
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
    console.error("Error processing deletion request:", error);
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
