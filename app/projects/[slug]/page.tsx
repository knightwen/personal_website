import SpaceGassGallery from "../SpaceGassGallery";
import { notFound } from "next/navigation";
import { EngineeringVisual } from "../EngineeringVisual";

const cases = {
  "finite-elements": {
    visual: "field",
    zh: {
      title: "SPACE GASS 有限元建模",
      intro: "钢结构、料斗与溜槽等工程模型，可旋转和缩放查看构件细节。",
      sections: [],
    },
    en: {
      title: "SPACE GASS Finite Element Models",
      intro: "Explore steel frames, hoppers and chutes. Rotate and zoom to inspect the structural members.",
      sections: [],
    },
  },
  "structural-dynamics": {
    visual: "wave",
    zh: {
      title: "多自由度系统响应分析",
      intro: "建立运动方程，用 MATLAB 和 Python 求解结构动力响应。",
      sections: [
        ["构建动力系统", "选取能描述结构运动的自由度，以质量、阻尼和刚度矩阵表示各自由度之间的关系。"],
        ["求解与比较", "给定初始条件与外部激励，计算位移和速度时程。对比不同刚度或阻尼下的响应，观察振动周期和衰减的变化。"],
      ],
    },
    en: {
      title: "Multi-degree-of-freedom System Response",
      intro: "Formulating equations of motion and solving them in MATLAB and Python.",
      sections: [
        ["System formulation", "Choose the degrees of freedom that describe the motion and represent their interactions with mass, damping and stiffness matrices."],
        ["Solution and comparison", "Specify the initial conditions and forcing, then compute displacement and velocity histories. Compare the responses across stiffness and damping values to examine changes in period and decay."],
      ],
    },
  },
} as const;

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
};

async function getCase({ params, searchParams }: Props) {
  const { slug } = await params;
  if (slug !== "finite-elements" && slug !== "structural-dynamics") notFound();
  const english = (await searchParams).lang === "en";
  const item = cases[slug];
  return { slug, english, visual: item.visual, text: english ? item.en : item.zh };
}

export async function generateMetadata(props: Props) {
  const { text } = await getCase(props);
  return { title: text.title, description: text.intro };
}

export default async function EngineeringCase(props: Props) {
  const { text, english, slug, visual } = await getCase(props);
  return (
    <main className="case-page shell" lang={english ? "en" : "zh-CN"}>
      <header className="case-nav">
        <a href={english ? "/?lang=en#work" : "/#work"}>← {english ? "Selected Projects" : "精选项目"}</a>
        <a href={english ? `/projects/${slug}` : "?lang=en"}>{english ? "Chinese" : "英文"}</a>
      </header>
      <h1>{text.title}</h1>
      <p className="case-intro">{text.intro}</p>
      {slug === "finite-elements" ? <SpaceGassGallery english={english} /> : <div className="case-tool">
        <div>{text.sections.map(([title, body]) => (
          <section key={title}><h2>{title}</h2><p>{body}</p></section>
        ))}</div>
        <figure>
          <div className="project-visual" aria-hidden="true"><div className="visual-grid" /><EngineeringVisual kind={visual} /></div>
          <figcaption>{english ? "Concept illustration" : "分析示意图"}</figcaption>
        </figure>
      </div>}
    </main>
  );
}
