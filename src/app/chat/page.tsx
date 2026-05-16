import { ChatRoom } from "@/components/ChatRoom";
import { getUsage } from "@/lib/usage";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function ChatPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const usage = await getUsage(user.id);

  return <ChatRoom initialUsage={usage} />;
}
