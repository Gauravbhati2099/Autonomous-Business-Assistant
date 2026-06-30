import { Tooltip } from "@base-ui/react/tooltip";

export default function AssistantPage() {
  return (
    <div className="flex h-screen items-center justify-center">
      <Tooltip.Root>
        <Tooltip.Trigger className="rounded bg-blue-600 px-4 py-2 text-white">
          Hover me
        </Tooltip.Trigger>

        <Tooltip.Portal>
          <Tooltip.Positioner side="right">
            <Tooltip.Popup className="rounded bg-black px-3 py-2 text-white">
              Hello
              <Tooltip.Arrow className="size-2 rotate-45 bg-black" />
            </Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
    </div>
  );
}