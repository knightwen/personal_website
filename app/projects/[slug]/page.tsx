import { notFound } from "next/navigation";
import { EngineeringVisual } from "../EngineeringVisual";

const cases = {
  "finite-elements": {
    visual: "field",
    zh: {
      title: "结构静力与动力响应",
      intro: "用 ANSYS 建立结构模型，分析静载与动载下的结构响应。",
      sections: [
        ["建模与校核", "从载荷传递路径出发，确定材料、支承和荷载，将结构离散为有限元网格。"],
        ["响应分析", "静力分析关注位移和应力分布；动力分析关注响应随时间的变化。解读局部峰值时，需要结合网格与边界条件。"],
      ],
    },
    en: {
      title: "Static and Dynamic Structural Response",
      intro: "Modelling structures in ANSYS to study their response to static and dynamic loads.",
      sections: [
        ["Model setup", "Trace the load path, define material properties, supports and loads, then discretise the structure into finite elements."],
        ["Response analysis", "Static analysis examines displacement and stress distributions. Dynamic analysis considers how the response evolves over time. Local peaks are interpreted in the context of the mesh and boundary conditions."],
      ],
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
      <div className="case-tool">
        <div>{text.sections.map(([title, body]) => (
          <section key={title}><h2>{title}</h2><p>{body}</p></section>
        ))}</div>
        <figure>
          <div className="project-visual" aria-hidden="true"><div className="visual-grid" /><EngineeringVisual kind={visual} /></div>
          <figcaption>{english ? "Concept illustration" : "分析示意图"}</figcaption>
        </figure>
      </div>
    </main>
  );
}
