import { Dialog } from "@base-ui/react/dialog";
import { useEffect, useRef } from "react";
import { MdClose } from "react-icons/md";
import PAWSTabs from "./PAWSTabs";

export default function PAWS({
  openModal,
  setOpenModal,
}: {
  openModal: boolean;
  setOpenModal: (isOpen: boolean) => void;
}) {
  const ref = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    if (openModal) {
      ref.current?.showModal();
    } else {
      ref.current?.close();
    }
  }, [openModal]);

  return (
    <Dialog.Root open={openModal} onOpenChange={setOpenModal}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 min-h-dvh bg-black opacity-50 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-[-webkit-touch-callout:none]:absolute" />
        <Dialog.Popup className="text-white bg-gray-900 p-6 border border-gray-700 rounded absolute top-1/2 left-1/2 -translate-1/2 w-[80dvw] h-[80dvh] z-2 flex flex-col transition-[scale,opacity] duration-150 ease-out data-ending-style:scale-[0.90] data-ending-style:opacity-0 data-starting-style:scale-[0.90] data-starting-style:opacity-0">
          <div className="flex items-center justify-between gap-6 mb-6">
            <Dialog.Title className="text-3xl font-bold leading-6 mt-1">
              PAWS
              <br />
              <small className="font-normal text-base text-gray-500">
                Part Adding Worker Service
              </small>
            </Dialog.Title>
            <Dialog.Close
              type="button"
              onClick={() => setOpenModal(false)}
              className="border border-gray-500 rounded-full p-2 text-xl"
            >
              <MdClose />
            </Dialog.Close>
          </div>
          <PAWSTabs />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
