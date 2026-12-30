import { motion, AnimatePresence } from "motion/react";
import idleGif from "../assets/gifs/study_munch_idle.gif";
import { BITE_AT } from "./use_welcome_intro";

// Sits behind everything. The GIF doesn't loop, so it stops on the fully cracked frame.
export function GlassCrack({ src }) {
  return (
    <img src={src} alt=""
      className="fixed inset-0 z-0 w-screen h-screen object-cover opacity-60 pointer-events-none" />
  );
}

// Flies in from the left and bites the middle of the screen, then drops out of view.
export function BigChomp({ show, src, onStart }) {
  return (
    <AnimatePresence>
      {show && (
        // The offsets put his teeth, not the middle of the image, on the center of the screen.
        // He starts with only the image's transparent right margin on screen: browsers pause GIFs
        // that are fully off screen, which would make the bite land after the cracks.
        <motion.img src={src} alt="" onLoad={onStart}
          className="fixed z-50 size-[80vmin] max-w-none pointer-events-none
            left-[calc(50vw-58vmin)] top-[calc(50vh-45vmin)]"
          initial={{ x: "calc(-50vw - 17vmin)" }}
          animate={{ x: "calc(0vw - 0vmin)", transition: { duration: BITE_AT / 1000, ease: "easeIn" } }}
          exit={{ y: "110vh", transition: { duration: 0.4, ease: "easeIn" } }} />
      )}
    </AnimatePresence>
  );
}

// Peeks over the top of the form. Note: must be inside a `relative` parent, before the form.
export function PeekingMunch({ show }) {
  if (!show) return null;
  return (
    // bottom-full sits him on the form's top edge; y then slides him down behind it,
    // stopping where his eye still clears the edge.
    <motion.img src={idleGif} alt=""
      className="absolute bottom-full left-1/2 z-0 size-96 max-w-none pointer-events-none"
      initial={{ x: "-50%", y: "88%", opacity: 0 }}
      animate={{ x: "-50%", y: "50%", opacity: 1 }}
      transition={{ delay: 0.35, type: "spring", stiffness: 140, damping: 16 }} />
  );
}
