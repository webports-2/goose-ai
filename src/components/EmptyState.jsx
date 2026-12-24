import FruitLogo from "./FruitLogo";

const IDEAS = [
  "Explain something hard like I'm five",
  "Help me fix a bug in my code",
  "Give me 5 game ideas",
  "Write a message for me",
];

export default function EmptyState({ onPick }) {
  return (
    <div className="flex-1 overflow-y-auto flex flex-col items-center px-4 animate-[fade-in_0.3s_ease-out]">
      <div className="my-auto flex flex-col items-center w-full max-w-[560px]">
        <FruitLogo size={96} className="shadow-lg rounded-[22px]" />
        <h1 className="text-2xl font-bold text-text-primary mt-4 mb-6">What can Fruit AI do for you?</h1>
        <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-2 w-full">
          {IDEAS.map((idea) => (
            <button
              key={idea}
              onClick={() => onPick(idea)}
              className="text-left text-sm text-text-secondary p-3 rounded-2xl border border-border hover:bg-action-bg transition-colors"
            >
              {idea}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
