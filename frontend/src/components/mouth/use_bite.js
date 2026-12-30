import { createContext, useContext } from "react";

export const BiteContext = createContext(null);

// Call inside <MonsterMouth>: const bite = useBite(); bite(() => navigate("/chat"))
export function useBite() {
  const bite = useContext(BiteContext);
  if (!bite) throw new Error("useBite must be used inside <MonsterMouth>");
  return bite;
}
