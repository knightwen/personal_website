export function EngineeringVisual({ kind }: { kind: "field" | "wave" }) {
  return kind === "field" ? (
    <><div className="field field-a" /><div className="field field-b" /><div className="field field-c" /></>
  ) : (
    <div className="wave"><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
  );
}
