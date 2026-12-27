import { useState } from "react";
import { FunkyHero } from "./Hero";
import { Deck } from "./Deck";
import { FunkyWork } from "./Work";
import { Coupons, BoardGame } from "./Offers";
import { Scrapbook, StickerSheet, Notes, Postcard } from "./More";

export function FunkyPage() {
  /* Coupons torn off in Services travel down to the postcard and into the email. */
  const [picks, setPicks] = useState<string[]>([]);
  const toggle = (title: string) => setPicks((p) => (p.includes(title) ? p.filter((t) => t !== title) : [...p, title]));
  return (
    <>
      <FunkyHero />
      <Deck />
      <FunkyWork />
      <Coupons picks={picks} onToggle={toggle} />
      <BoardGame />
      <Scrapbook />
      <StickerSheet />
      <Notes />
      <Postcard picks={picks} onToggle={toggle} />
    </>
  );
}
