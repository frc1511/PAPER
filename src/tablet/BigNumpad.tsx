import { type ReactNode, useState } from "react";
import { MdArrowForward, MdBackspace } from "react-icons/md";
import { cnw } from "../lib/tailwindUtil";
import { USD } from "../lib/unifiedStaticData";
import { fusePartPrefix } from "../lib/util";

function NumpadButton({
  children,
  onClick,
  className = "",
}: {
  children: ReactNode;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cnw(
        "w-full aspect-square text-6xl rounded border border-gray-700 bg-gray-800 flex items-center justify-center",
        className,
      )}
    >
      {children}
    </button>
  );
}

export default function BigNumpad({
  defaultNumber,
  onSubmit,
  usePartPrefix = false,
}: {
  defaultNumber: number;
  onSubmit: (num: number) => void;
  usePartPrefix?: boolean;
}) {
  const [subteam, setSubteam] = useState<number>(0);
  const [num, setNumber] = useState<number>(defaultNumber);

  function smartSetNumber(setter: (old: number) => number) {
    setNumber((old) => {
      const newValue = setter(old);
      return Math.min(newValue, 4095);
    });
  }

  return (
    <div
      className={cnw(
        "rounded-xl border border-gray-700 bg-gray-900 p-6 w-100 max-h-full aspect-5/8",
        "aspect-6/8 w-130",
        usePartPrefix,
      )}
      style={{ fontFamily: "JetBrains Mono, monospace" }}
    >
      <input
        className={cnw(
          "w-full text-8xl my-6 mt-2 text-center",
          "text-9xl",
          !usePartPrefix,
        )}
        value={
          usePartPrefix
            ? `${USD.subteamPrefixes[subteam]}-${num.toString().padStart(3, "0")}`
            : num.toString()
        }
        onChange={(e) => {
          let value = parseInt(
            e.target.value.toLowerCase().match(/\d+/g)?.join("") ?? "",
            10,
          );
          if (value) {
            value = Math.min(value, 4095);
            setNumber(value);
            e.target.value = usePartPrefix
              ? `${USD.subteamPrefixes[subteam]}-${value.toString().padStart(3, "0")}`
              : value.toString();
          } else {
            setNumber(0);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter")
            onSubmit(usePartPrefix ? fusePartPrefix(subteam, num) : num);
        }}
      />
      <div
        className={cnw("grid grid-cols-3 gap-4", "grid-cols-4", usePartPrefix)}
      >
        {usePartPrefix && (
          <div className="row-span-4 grid grid-rows-subgrid">
            {USD.subteamPrefixes.map((prefix, index) => (
              <NumpadButton
                key={prefix}
                onClick={() => setSubteam(index)}
                className={cnw(
                  "transition-all",
                  "border-blue-500!",
                  index === subteam,
                  "scale-90 opacity-80",
                  index !== subteam,
                )}
              >
                {prefix}
              </NumpadButton>
            ))}
          </div>
        )}
        {Array.apply(null, Array(9)).map((_, index) => (
          <NumpadButton
            // biome-ignore lint/suspicious/noArrayIndexKey: Index represents the content of the cell and should be used as the key
            key={index}
            onClick={() => smartSetNumber((val) => val * 10 + index + 1)}
          >
            {index + 1}
          </NumpadButton>
        ))}
        <NumpadButton
          onClick={() => smartSetNumber((val) => Math.floor(val / 10))}
          className="bg-red-500!"
        >
          <MdBackspace />
        </NumpadButton>
        <NumpadButton onClick={() => smartSetNumber((val) => val * 10)}>
          0
        </NumpadButton>
        <NumpadButton
          onClick={() =>
            onSubmit(usePartPrefix ? fusePartPrefix(subteam, num) : num)
          }
          className="bg-blue-500!"
        >
          <MdArrowForward />
        </NumpadButton>
      </div>
    </div>
  );
}
