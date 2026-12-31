/** A headline with its last word in the lime-to-teal gradient. */
export default function AccentTitle({ text }) {
  const at = text.lastIndexOf(" ") + 1;
  return (
    <>
      {text.slice(0, at)}
      <span className="bg-gradient-to-r from-[#bef264] to-[#5eead4] bg-clip-text text-transparent">{text.slice(at)}</span>
    </>
  );
}
