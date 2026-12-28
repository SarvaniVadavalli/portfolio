import { Achievements } from "@/components/Achievements";
import { Contact } from "@/components/Contact";
import { Hero } from "@/components/Hero";
import { Projects } from "@/components/ProjectRow";
import { Skills } from "@/components/Skills";
import { Stats } from "@/components/Stats";

export default function Home() {
  return (
    <>
      <Hero />
      <Projects />
      <Skills />
      <Stats />
      <Achievements />
      <Contact />
    </>
  );
}
