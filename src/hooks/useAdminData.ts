import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import type { ClientPackage } from "@/lib/client-packages";

export type GiftCard = Tables<"gift_cards">;
export const PACKAGES_KEY = ["client-packages-admin"];
export const GIFT_CARDS_KEY = ["gift-cards-admin"];

/** admin-only lists; the database refuses them for anyone but coach z */
export const useClientPackages = () =>
  useQuery({
    queryKey: PACKAGES_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("client_packages")
        .select("*, package_sessions(id, session_date, worked_on, created_at)")
        .order("purchased_on", { ascending: false })
        .order("id");
      if (error) throw error;
      return data as ClientPackage[];
    },
  });

export const useGiftCards = () =>
  useQuery({
    queryKey: GIFT_CARDS_KEY,
    queryFn: async () => {
      const { data, error } = await supabase.from("gift_cards").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data as GiftCard[];
    },
  });
