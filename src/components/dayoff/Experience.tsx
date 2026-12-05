"use client";

import { ScrollRevealText } from "@/components/ui/ScrollRevealText";
import { useDayoff } from "@/lib/store";
import { LoopVideo, Parallax, Reveal, Tag, img } from "./ui";

function Shot({ id, n, name, ratio, still }: { id: string; n: string; name: string; ratio: string; still?: boolean }) {
  return (
    <figure>
      <div className={`overflow-hidden rounded-[6px] bg-midnight/10 ${ratio}`}>
        {still ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img(id)} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <LoopVideo id={id} />
        )}
      </div>
      <figcaption className="label mt-3 flex items-center gap-3">
        <span className="text-sunburn">({n})</span>
        {name}
      </figcaption>
    </figure>
  );
}

export function Experience() {
  const { openPanel } = useDayoff();
  return (
    <section id="experience" className="relative bg-salt px-4 pb-24 pt-24 md:px-8 md:pb-40 md:pt-36">
      <Reveal>
        <Tag className="text-sunburn">The experience</Tag>
      </Reveal>

      {/* a headline atravessa a primeira imagem */}
      <div className="relative mt-8 md:mt-10">
        <h2 className="display relative z-10 text-[19vw] text-midnight mix-blend-multiply md:text-[15.5vw]">Good days.</h2>
        <div className="relative z-0 -mt-[6vw] md:-mt-[5.5vw] md:ml-[30%] md:w-[70%]">
          <Parallax speed={30}>
            <Shot id="brinde" n="01" name="The toast" ratio="aspect-[16/10]" />
          </Parallax>
        </div>
        <h2 className="display relative z-10 -mt-[2vw] text-right text-[13.2vw] text-sunburn md:-mt-[9vw] md:mr-[34%] md:text-left md:text-[10.4vw]">
          Better<br />offshore.
        </h2>
      </div>

      <div className="mt-14 grid gap-10 md:mt-24 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-5 md:col-start-2">
          <ScrollRevealText
            body="Tem dias que merecem ser vividos de outro jeito. Longe da rotina, perto de quem importa e com o oceano como cenário."
            from="color-mix(in srgb, var(--midnight) 22%, transparent)"
            to="var(--midnight)"
            className="[&_p]:!text-[26px] [&_p]:!font-semibold [&_p]:!leading-[1.18] [&_p]:tracking-tight md:[&_p]:!text-[40px]"
          />
          <button type="button" onClick={() => openPanel("film")} className="label mt-8 inline-flex h-12 items-center gap-3 rounded-full border border-midnight/40 px-5 hover:border-sunburn hover:bg-sunburn hover:text-salt">
            <span aria-hidden className="h-2 w-2 rounded-full bg-sunburn" /> Assista ao filme · 44 s
          </button>
        </div>
        <Parallax speed={70} className="md:col-span-4 md:col-start-9 md:-mt-24">
          <Shot id="rosto" n="02" name="The feeling" ratio="aspect-[4/5]" />
        </Parallax>
      </div>

      <div className="mt-12 grid gap-10 md:mt-10 md:grid-cols-12 md:gap-8">
        <Parallax speed={20} className="md:col-span-7">
          <Shot id="taste_b" n="03" name="The taste" ratio="aspect-[16/10]" />
        </Parallax>
        <Parallax speed={90} className="w-[62%] md:col-span-3 md:col-start-9 md:mt-40 md:w-auto">
          <Shot id="f_taste_a" n="03" name="Limão, brasa, sal" ratio="aspect-square" still />
        </Parallax>
      </div>

      <div className="mt-12 grid items-end gap-10 md:mt-28 md:grid-cols-12 md:gap-8">
        <Parallax speed={60} className="ml-auto w-[70%] md:col-span-3 md:col-start-2 md:w-auto">
          <Shot id="picole" n="05" name="O picolé da canoa" ratio="aspect-[4/5]" />
        </Parallax>
        <Parallax speed={25} className="md:col-span-7 md:col-start-6">
          <Shot id="mergulhos" n="04" name="The dive" ratio="aspect-[16/9]" />
        </Parallax>
      </div>

    </section>
  );
}
