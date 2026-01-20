import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ALLOWED_ROLES = new Set(["owner", "editor", "viewer"]);

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization header" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const token = authHeader.replace(/^Bearer\s+/i, "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid user token", details: userError?.message || null }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { propertyId, email, password, role } = await req.json();

    if (!propertyId || !email || !password) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!ALLOWED_ROLES.has(role)) {
      return new Response(JSON.stringify({ error: "Invalid role" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (role === "owner") {
      const { data: ownerRow } = await supabase
        .from("site_members")
        .select("id")
        .eq("property_id", propertyId)
        .eq("role", "owner")
        .maybeSingle();

      if (ownerRow) {
        return new Response(JSON.stringify({ error: "Owner already exists" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    const { data: ownerRow, error: ownerError } = await supabase
      .from("site_members")
      .select("id")
      .eq("property_id", propertyId)
      .eq("user_id", user.id)
      .eq("role", "owner")
      .maybeSingle();

    if (ownerError || !ownerRow) {
      return new Response(JSON.stringify({ error: "Not authorized for this property" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let memberUserId: string | null = null;

    let existingUser = null;
    let page = 1;
    const perPage = 1000;
    while (!existingUser) {
      const { data: usersData, error: listError } = await supabase.auth.admin.listUsers({
        page,
        perPage,
      });
      if (listError) {
        console.error("Error listing users:", listError);
        break;
      }
      const users = usersData?.users || [];
      existingUser = users.find((u) => (u.email || "").toLowerCase() === email.toLowerCase()) || null;
      if (users.length < perPage) {
        break;
      }
      page += 1;
    }

    if (existingUser) {
      memberUserId = existingUser.id;
      const { error: updateError } = await supabase.auth.admin.updateUserById(memberUserId, {
        password,
        email_confirm: true,
      });
      if (updateError) {
        console.error("Error updating user password:", updateError);
        return new Response(JSON.stringify({ error: "Failed to update user" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    } else {
      const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

      if (createError || !newUser?.user) {
        console.error("Error creating user:", createError);
        return new Response(JSON.stringify({ error: "Failed to create user" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      memberUserId = newUser.user.id;
    }

    const { data: existingMembership } = await supabase
      .from("site_members")
      .select("id, property_id, user_id, role, email")
      .eq("property_id", propertyId)
      .eq("user_id", memberUserId)
      .maybeSingle();

    if (existingMembership) {
      return new Response(JSON.stringify({ membership: existingMembership }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: membership, error: membershipError } = await supabase
      .from("site_members")
      .insert({
        property_id: propertyId,
        user_id: memberUserId,
        role,
        email,
      })
      .select("id, property_id, user_id, role, email")
      .single();

    if (membershipError) {
      console.error("Error creating membership:", membershipError);
      return new Response(JSON.stringify({ error: "Failed to create membership" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ membership }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Edge function error:", error);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
