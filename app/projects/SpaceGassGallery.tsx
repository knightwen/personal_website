"use client";

import { createElement, useEffect, useState } from "react";

const models = [
  ["steel-frame-and-hopper", "钢框架与料斗组合结构", "Steel Frame and Hopper"],
  ["hopper", "料斗", "Hopper"],
  ["transfer-chute", "转运溜槽", "Transfer Chute"],
  ["mill-chute-assembly", "磨机溜槽总成", "Mill Chute Assembly"],
  ["steel-frame-structure", "钢框架结构", "Steel Frame Structure"],
  ["steel-support-structure", "钢支承结构", "Steel Support Structure"],
  ["steel-platform", "钢平台", "Steel Platform"],
  ["process-equipment", "工艺设备", "Process Equipment"],
  ["solar-panel", "光伏组件", "Solar Panel"],
] as const;

export default function SpaceGassGallery({ english }: { english: boolean }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    import("@google/model-viewer").catch(() => setFailed(true));
  }, []);
  return (
    <div className="model-gallery">
      {models.map(([slug, zh, en]) => (
        <figure key={slug}>
          {failed ? <p>{english ? "Viewer could not load." : "查看器加载失败。"}</p> : createElement("model-viewer", {
            src: "/models/spacegass/" + slug + ".glb",
            alt: english ? en : zh,
            "camera-controls": true,
            "touch-action": "pan-y",
            "camera-orbit": "35deg 67deg auto",
            "interaction-prompt": "none",
            loading: "lazy",
            exposure: "1.1",
          })}
          <figcaption><strong>{english ? en : zh}</strong><span>{english ? zh : en}</span></figcaption>
        </figure>
      ))}
    </div>
  );
}
