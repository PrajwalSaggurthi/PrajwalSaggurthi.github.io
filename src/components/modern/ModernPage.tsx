import { BIO } from "../../content";
import { useReducedMotion } from "../../hooks";
import { Hero } from "../Hero";
import { Roles } from "../Roles";
import { ModernContact, ModernFaq } from "./ModernClose";
import { ModernExperience, ModernStack } from "./ModernHistory";
import { ModernProcess, ModernServices } from "./ModernServices";
import { ModernWork } from "./ModernWork";
import { ModernHero } from "./ModernHero";
import { RolesGallery } from "./RolesGallery";
import { Statement } from "./Statement";

export function ModernPage() {
  const reduce = useReducedMotion();
  return (
    <>
      {reduce ? (
        <>
          <Hero />
          <Roles />
        </>
      ) : (
        <>
          <ModernHero />
          <Statement text={BIO} />
          <RolesGallery />
        </>
      )}
      <ModernWork />
      <ModernServices />
      <ModernProcess />
      <ModernExperience />
      <ModernStack />
      <ModernFaq />
      <ModernContact />
    </>
  );
}
